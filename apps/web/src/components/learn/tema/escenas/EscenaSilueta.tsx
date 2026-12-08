/** @jsxImportSource @solidjs/web */
import { For, Match, Show, Switch, createEffect, onSettled } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import {
  RECURRENCIAS_ROTAS,
  costoTotal,
  esPotenciaDe,
  razon,
  rotuloNivel,
  trazarArbol,
  trazarExponente,
  trazarForma,
  trazarMaestro,
  trazarRoto,
  uniforme,
  type CasoRoto,
  type FaseSilueta,
  type Nivel,
  type PasoExponente,
  type PasoMaestro,
  type PasoRoto,
  type PasoSilueta,
} from "@lib/study/escenas/divide-y-venceras";
import { cifra } from "@lib/study/escenas/merge-sort";
import { Lateral, reducido } from "./comun";
import {
  CampoDatos,
  Dato,
  Relato,
  Vuelo,
  usarAncho,
  usarPasos,
} from "./alg-pasos";
import type { crearGraficaMedida, Medida } from "./alg-grafica";

export type Capitulo =
  | "arbol"
  | "potencias"
  | "formas"
  | "karatsuba"
  | "exponente"
  | "maestro"
  | "condiciones";

const CODIGO: { texto: string; fases?: readonly FaseSilueta[] }[] = [
  { texto: "función costo(n):" },
  { texto: "    nivel ← [n]", fases: ["inicio"] },
  { texto: "    total ← 0" },
  { texto: "    mientras nivel no esté vacío:", fases: ["nivel"] },
  {
    texto: "        total ← total + lo que paga cada llamada",
    fases: ["nivel", "suma"],
  },
  { texto: "        nivel ← las llamadas que estas lanzan", fases: ["nivel"] },
  { texto: "    devolver total", fases: ["fin"] },
];

const CLASE = "escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5";
const CANAL_ARBOL = 64;
const FILA_ARBOL = 58;
const ALTO_ARBOL = 34;
const ALTO_REGLA = 58;

const lineasCodigo = (paso: () => PasoSilueta, oculto: () => boolean) =>
  CODIGO.map((l) => ({
    texto: l.texto,
    activa: !oculto() && (l.fases?.includes(paso().fase) ?? false),
  }));

interface Caja {
  clave: string;
  nivel: number;
  x: number;
  ancho: number;
  texto?: string | undefined;
  hijoDe?: number | undefined;
}

function cajasSilueta(l: Nivel, lienzo: number, mayor: number): Caja[] {
  const fila = Math.max(3, (lienzo * l.trabajo) / mayor);
  const inicio = (lienzo - fila) / 2;
  const unaAUna = l.llamadas >= 1 && l.llamadas * 3 <= fila;
  const cajas: Caja[] = [];
  let x = inicio;
  l.grupos.forEach((g, k) => {
    const parte = (fila * (g.veces * g.paga)) / l.trabajo;
    if (!unaAUna) {
      cajas.push({ clave: `${l.nivel}-${k}`, nivel: l.nivel, x, ancho: parte });
      x += parte;
      return;
    }
    const w = parte / g.veces;
    for (let j = 0; j < g.veces; j++) {
      cajas.push({
        clave: `${l.nivel}-${k}-${j}`,
        nivel: l.nivel,
        x,
        ancho: w,
        texto: w >= 34 ? String(g.paga) : undefined,
      });
      x += w;
    }
  });
  return cajas;
}

function cajasArbol(l: Nivel, lienzo: number, partes: number): Caja[] {
  const g = l.grupos[0]!;
  const ranura = lienzo / g.veces;
  const ancho = Math.min(52, ranura - 4);
  return Array.from({ length: g.veces }, (_, j) => ({
    clave: `${l.nivel}-0-${j}`,
    nivel: l.nivel,
    x: j * ranura + (ranura - ancho) / 2,
    ancho,
    texto: String(g.paga),
    hijoDe: l.nivel > 0 ? Math.floor(j / partes) : undefined,
  }));
}

function Escenario(props: { paso: () => PasoSilueta; lienzo: () => number }) {
  const paso = props.paso;
  const lienzo = props.lienzo;
  const arbol = () => paso().modo === "arbol";
  const uso = () => lienzo() - (arbol() ? CANAL_ARBOL : 0);
  const niveles = () => paso().niveles;
  const mayor = () => Math.max(...niveles().map((l) => l.trabajo));
  const total = () => costoTotal(niveles());
  const filaSilueta = () => (niveles().length > 7 ? 42 : 50);
  const altoCaja = () => filaSilueta() - 22;
  const partes = () =>
    niveles()[1] ? niveles()[1]!.llamadas / niveles()[0]!.llamadas : 1;

  const planos = createMemo(() => {
    const mapa = new Map<string, Caja>();
    for (const l of niveles()) {
      const cajas = arbol()
        ? cajasArbol(l, uso(), Math.max(1, partes()))
        : cajasSilueta(l, lienzo(), mayor());
      for (const c of cajas) mapa.set(c.clave, c);
    }
    return mapa;
  });
  const claves = createMemo(() => [...planos().keys()]);
  const yCaja = (nivel: number) =>
    arbol() ? nivel * FILA_ARBOL : nivel * filaSilueta() + 18;
  const alto = () => (arbol() ? ALTO_ARBOL : altoCaja());
  const altoNiveles = () =>
    niveles().length * (arbol() ? FILA_ARBOL : filaSilueta());
  const yRegla = () => altoNiveles() + 8;
  const visible = (nivel: number) => nivel < paso().hasta;

  const tramos = createMemo(() => {
    let x = 0;
    return niveles()
      .slice(0, paso().regla)
      .map((l) => {
        const ancho = (lienzo() * l.trabajo) / total();
        const t = { x, ancho, trabajo: l.trabajo, nivel: l.nivel };
        x += ancho;
        return t;
      });
  });

  const centro = (c: Caja) => c.x + c.ancho / 2;
  const padre = (c: Caja) =>
    c.hijoDe === undefined
      ? undefined
      : planos().get(`${c.nivel - 1}-0-${c.hijoDe}`);

  return (
    <svg
      role="img"
      aria-label={`${paso().formula}, con n = ${paso().n}. Trabajo por nivel: ${niveles()
        .slice(0, paso().hasta)
        .map((l) => l.trabajo)
        .join(", ")}.`}
      viewBox={`0 0 ${lienzo()} ${yRegla() + ALTO_REGLA}`}
      class="h-auto w-full text-foreground"
    >
      <Show when={arbol()}>
        <For each={claves()}>
          {(clave) => {
            const c = () => planos().get(clave);
            return (
              <Show when={c() && padre(c()!) && visible(c()!.nivel)}>
                <line
                  x1={centro(padre(c()!)!)}
                  y1={yCaja(c()!.nivel - 1) + ALTO_ARBOL}
                  x2={centro(c()!)}
                  y2={yCaja(c()!.nivel)}
                  stroke-width="1.25"
                  class="stroke-border"
                />
              </Show>
            );
          }}
        </For>
        <For each={niveles()}>
          {(l) => (
            <Show when={visible(l.nivel)}>
              <text
                x={lienzo()}
                y={yCaja(l.nivel) + ALTO_ARBOL / 2}
                text-anchor="end"
                dominant-baseline="central"
                class="fill-foreground font-mono text-[15px] font-semibold"
              >
                = {cifra(l.trabajo)}
              </text>
            </Show>
          )}
        </For>
      </Show>
      <Show when={!arbol()}>
        <For each={niveles()}>
          {(l) => (
            <Show when={visible(l.nivel)}>
              <text
                x={0}
                y={yCaja(l.nivel) - 5}
                class="fill-muted-foreground text-[12.5px]"
              >
                {l.imposible
                  ? "½ llamada: no existe"
                  : `${l.nivel}. ${rotuloNivel(l)}`}
              </text>
            </Show>
          )}
        </For>
      </Show>
      <For each={claves()}>
        {(clave) => {
          const c = () => planos().get(clave);
          const nivel = () => c()?.nivel ?? 0;
          const imposible = () => niveles()[nivel()]?.imposible;
          return (
            <Show when={c() && visible(nivel())}>
              <Vuelo x={() => c()?.x ?? 0} y={() => yCaja(nivel())}>
                <rect
                  width={Math.max(2, (c()?.ancho ?? 2) - 1.5)}
                  height={alto()}
                  rx={(c()?.ancho ?? 0) < 10 ? 1 : 6}
                  stroke-width={imposible() ? 2 : 1}
                  stroke-dasharray={imposible() ? "5 4" : undefined}
                  class={
                    imposible()
                      ? "fill-none stroke-destructive"
                      : "fill-gold/25 stroke-gold transition-[width] duration-500 motion-reduce:transition-none"
                  }
                />
                <Show when={c()?.texto}>
                  <text
                    x={(c()?.ancho ?? 0) / 2}
                    y={alto() / 2}
                    text-anchor="middle"
                    dominant-baseline="central"
                    class="fill-current font-mono text-[14px] font-semibold"
                  >
                    {c()?.texto}
                  </text>
                </Show>
              </Vuelo>
            </Show>
          );
        }}
      </For>
      <Show when={paso().regla > 0}>
        <text
          x={0}
          y={yRegla() + 12}
          class="fill-muted-foreground text-[12.5px]"
        >
          Los niveles, uno tras otro: total {cifra(total())}
        </text>
        <For each={tramos()}>
          {(t) => (
            <g>
              <rect
                x={t.x + 1}
                y={yRegla() + 20}
                width={Math.max(1, t.ancho - 2)}
                height={30}
                rx="4"
                class={t.nivel % 2 === 0 ? "fill-gold/70" : "fill-gold/30"}
              />
              <Show when={t.ancho >= 34}>
                <text
                  x={t.x + t.ancho / 2}
                  y={yRegla() + 35}
                  text-anchor="middle"
                  dominant-baseline="central"
                  class="fill-current font-mono text-[13px] font-semibold"
                >
                  {cifra(t.trabajo)}
                </text>
              </Show>
            </g>
          )}
        </For>
      </Show>
    </svg>
  );
}

const leerCuatro = (texto: string) =>
  leerNumeros(texto, { min: 0, max: 4096, largoMin: 4, largoMax: 4 });

function leerRecurrencia(texto: string) {
  const l = leerCuatro(texto);
  if (!l.ok)
    return {
      ok: false as const,
      error: "Escribe cuatro enteros: a, b, c y n. Por ejemplo 3, 2, 1, 16.",
    };
  const [a, b, c, n] = l.valores as [number, number, number, number];
  const mal = (error: string) => ({ ok: false as const, error });
  if (a < 1) return mal("a debe ser al menos 1: no existe media llamada.");
  if (a > 8) return mal("Usa como mucho 8 partes: a ≤ 8.");
  if (b < 2 || b > 4)
    return mal("Usa b entre 2 y 4: las partes deben encoger.");
  if (c > 3) return mal("Usa c entre 0 y 3.");
  if (n < 2 || n > 1024) return mal("Usa n entre 2 y 1024.");
  if (!esPotenciaDe(n, b))
    return mal(
      `n debe ser una potencia de b, para que las partes sean exactas.`,
    );
  return { ok: true as const, a, b, c, n };
}

function Formula(props: { texto: () => string }) {
  return <p class="m-0 font-mono text-base font-semibold">{props.texto()}</p>;
}

interface Opcion {
  id: string;
  nombre: string;
  formula: string;
  a: number;
  b: number;
  c: number;
  n: number;
}

const opcion = (
  id: string,
  nombre: string,
  a: number,
  b: number,
  c: number,
  n: number,
): Opcion => ({ id, nombre, formula: uniforme(a, b, c).formula, a, b, c, n });

const POTENCIAS: Opcion[] = [
  opcion("a", "potencia_a", 2, 2, 0, 8),
  opcion("b", "potencia_b", 1, 2, 0, 8),
];

const FORMAS: Opcion[] = [
  opcion("igual", "r = 1", 2, 2, 1, 8),
  opcion("crece", "r = 2", 4, 2, 1, 8),
  opcion("baja", "r = 1/2", 2, 2, 2, 16),
];

function Elegir<T extends { id: string; nombre: string }>(props: {
  opciones: readonly T[];
  actual: () => string;
  elegir: (o: T) => void;
  etiqueta: string;
}) {
  return (
    <div role="group" aria-label={props.etiqueta} class="flex flex-wrap gap-2">
      <For each={props.opciones}>
        {(o) => (
          <button
            type="button"
            aria-pressed={props.actual() === o.id ? "true" : "false"}
            data-activa={props.actual() === o.id ? "" : undefined}
            class="escena-estacion min-h-11 flex-1 rounded-2xl px-3 py-2 text-sm whitespace-nowrap focus-ring"
            onClick={() => props.elegir(o)}
          >
            {o.nombre}
          </button>
        )}
      </For>
    </div>
  );
}

function CapituloArbol(props: { potencias: boolean }) {
  let raiz: HTMLDivElement | undefined;
  const conOpciones = props.potencias;
  const [actual, setActual] = createSignal(POTENCIAS[0]!);
  const [error, setError] = createSignal("");
  const trazar = (o: Opcion, n: number) =>
    trazarArbol(uniforme(o.a, o.b, o.c), n);
  const base = () => (conOpciones ? actual() : opcion("m", "", 2, 2, 1, 8));
  const r = usarPasos<PasoSilueta>(
    () => raiz,
    () => trazar(base(), 8),
  );
  const paso = r.paso;
  const ancho = usarAncho(() => raiz);
  const lienzo = () => ancho() - 40;
  const trabajoActual = () => paso().niveles[paso().hasta - 1]!.trabajo;
  const elegir = (o: Opcion) => {
    setActual(o);
    r.cargar(trazar(o, paso().n));
  };
  const enviar = (texto: string) => {
    const l = leerNumeros(texto, { min: 2, max: 16, largoMin: 1, largoMax: 1 });
    if (!l.ok || !esPotenciaDe(l.valores[0]!, 2))
      return setError(
        "Usa n = 2, 4, 8 o 16: más llamadas no caben a la vista.",
      );
    setError("");
    r.cargar(trazar(base(), l.valores[0]!));
  };
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE}>
      <Show when={conOpciones}>
        <Elegir
          opciones={POTENCIAS}
          actual={() => actual().id}
          elegir={elegir}
          etiqueta="La función"
        />
      </Show>
      <Formula texto={() => `${paso().formula}, con T(1) = 1`} />
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="Niveles a la vista" valor={String(paso().hasta)} />
        <Dato
          nombre="Último nivel"
          valor={cifra(trabajoActual())}
          activa={paso().fase === "nivel"}
        />
        <Dato
          nombre="Total"
          valor={paso().regla > 0 ? cifra(costoTotal(paso().niveles)) : "?"}
          activa={paso().regla > 0}
        />
      </div>
      <Escenario paso={paso} lienzo={lienzo} />
      <p class="m-0 type-caption text-muted-foreground">
        Dentro de cada caja, lo que paga esa llamada por sí misma. A la derecha,
        la suma de su nivel.
      </p>
      <CampoDatos
        etiqueta="Tu n"
        inicial="8"
        accion="Dibujar"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "n = 4", texto: "4" },
          { nombre: "n = 16", texto: "16" },
        ]}
      />
      <Lateral
        ancla={() => raiz}
        codigo={() => lineasCodigo(paso, () => Boolean(r.espera()))}
      >
        <Relato
          paso={paso}
          espera={r.espera}
          aviso={r.aviso}
          responder={r.responder}
          corriendo={r.corriendo}
        />
      </Lateral>
    </div>
  );
}

function CapituloFormas(props: { karatsuba: boolean }) {
  let raiz: HTMLDivElement | undefined;
  const kara = props.karatsuba;
  const primera = kara ? opcion("k", "", 3, 2, 1, 16) : FORMAS[0]!;
  const [actual, setActual] = createSignal(primera.id);
  const [datos, setDatos] = createSignal(primera);
  const [error, setError] = createSignal("");
  const trazar = (o: Opcion) => trazarForma(o.a, o.b, o.c, o.n);
  const r = usarPasos<PasoSilueta>(
    () => raiz,
    () => trazar(primera),
  );
  const paso = r.paso;
  const ancho = usarAncho(() => raiz);
  const lienzo = () => ancho() - 40;
  const oculto = () => Boolean(r.espera());
  const cargar = (o: Opcion) => {
    setDatos(o);
    r.cargar(trazar(o));
  };
  const elegir = (o: Opcion) => {
    setActual(o.id);
    setError("");
    cargar(o);
  };
  const enviar = (texto: string) => {
    const l = leerRecurrencia(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    setActual("");
    cargar(opcion("", "", l.a, l.b, l.c, l.n));
  };
  const ultimo = () => paso().niveles[paso().hasta - 1]!.trabajo;
  const raizPorNiveles = () =>
    paso().niveles[0]!.trabajo * paso().niveles.length;
  const acabado = () => paso().fase === "fin";
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE}>
      <Show when={!kara}>
        <Elegir
          opciones={FORMAS}
          actual={actual}
          elegir={elegir}
          etiqueta="La recurrencia"
        />
      </Show>
      <Formula texto={() => `${paso().formula}, con n = ${paso().n}`} />
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre="r = a / b^c"
          valor={oculto() ? "?" : razon(datos().a, datos().b, datos().c).texto}
          activa={!oculto()}
        />
        <Dato nombre="Último nivel" valor={cifra(ultimo())} />
        <Dato
          nombre="Raíz × niveles"
          valor={acabado() ? cifra(raizPorNiveles()) : "?"}
        />
        <Dato
          nombre="Total real"
          valor={acabado() ? cifra(costoTotal(paso().niveles)) : "?"}
          activa={acabado()}
        />
      </div>
      <Escenario paso={paso} lienzo={lienzo} />
      <CampoDatos
        etiqueta="a, b, c, n"
        inicial={`${primera.a}, ${primera.b}, ${primera.c}, ${primera.n}`}
        accion="Dibujar"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "2T(n/2) + n", texto: "2, 2, 1, 64" },
          { nombre: "3T(n/2) + n", texto: "3, 2, 1, 16" },
          { nombre: "T(n/2) + n", texto: "1, 2, 1, 32" },
        ]}
      />
      <Lateral ancla={() => raiz} codigo={() => lineasCodigo(paso, oculto)}>
        <Relato
          paso={paso}
          espera={r.espera}
          aviso={r.aviso}
          responder={r.responder}
          corriendo={r.corriendo}
        />
      </Lateral>
    </div>
  );
}

const CASOS = [
  {
    caso: 1,
    condicion: "r > 1: c menor que log_b a",
    donde: "hojas",
    costo: "Θ(n^(log_b a))",
  },
  {
    caso: 2,
    condicion: "r = 1: c igual a log_b a",
    donde: "todos los niveles",
    costo: "Θ(n^c · log n)",
  },
  {
    caso: 3,
    condicion: "r menor que 1: c mayor que log_b a",
    donde: "raíz",
    costo: "Θ(n^c)",
  },
] as const;

function CapituloMaestro() {
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const r = usarPasos<PasoMaestro>(
    () => raiz,
    () => trazarMaestro(3, 2, 1, 16),
  );
  const paso = r.paso;
  const ancho = usarAncho(() => raiz);
  const lienzo = () => ancho() - 40;
  const oculto = () => Boolean(r.espera());
  const enviar = (texto: string) => {
    const l = leerRecurrencia(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(trazarMaestro(l.a, l.b, l.c, l.n));
  };
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE}>
      <Formula
        texto={() =>
          paso().caso ? `${paso().formula}: ${paso().costo}` : paso().formula
        }
      />
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="a" valor={String(paso().a)} />
        <Dato nombre="b^c" valor={String(paso().b ** paso().c)} />
        <Dato nombre="log_b a" valor={paso().exponente} />
        <Dato nombre="r" valor={paso().r} activa />
      </div>
      <ol class="m-0 flex list-none flex-col gap-1.5 p-0">
        <For each={CASOS}>
          {(c) => (
            <li
              data-activa={paso().caso === c.caso ? "" : undefined}
              class="escena-estacion flex flex-wrap items-baseline justify-between gap-x-3 rounded-xl px-3 py-1.5 text-sm"
            >
              <span>
                <span class="font-semibold">Caso {c.caso}.</span> {c.condicion}
              </span>
              <span class="font-mono text-[13px] text-muted-foreground">
                {c.donde}, {c.costo}
              </span>
            </li>
          )}
        </For>
      </ol>
      <Escenario paso={paso} lienzo={lienzo} />
      <CampoDatos
        etiqueta="a, b, c, n"
        inicial="3, 2, 1, 16"
        accion="Clasificar"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "2, 2, 1, 16", texto: "2, 2, 1, 16" },
          { nombre: "4, 2, 3, 16", texto: "4, 2, 3, 16" },
          { nombre: "8, 2, 2, 16", texto: "8, 2, 2, 16" },
          { nombre: "9, 3, 2, 27", texto: "9, 3, 2, 27" },
        ]}
      />
      <Lateral
        ancla={() => raiz}
        codigo={() => [
          {
            texto: "r ← a / b^c",
            activa: !oculto() && paso().fase === "inicio",
          },
          {
            texto: "si r > 1: caso 1, mandan las hojas",
            activa: paso().caso === 1,
          },
          {
            texto: "si r = 1: caso 2, todos los niveles",
            activa: paso().caso === 2,
          },
          {
            texto: "si r < 1: caso 3, manda la raíz",
            activa: paso().caso === 3,
          },
        ]}
      >
        <Relato
          paso={paso}
          espera={r.espera}
          aviso={r.aviso}
          responder={r.responder}
          corriendo={r.corriendo}
        />
      </Lateral>
    </div>
  );
}

const ROTAS = (Object.keys(RECURRENCIAS_ROTAS) as CasoRoto[]).map((id) => ({
  id,
  nombre: RECURRENCIAS_ROTAS[id].nombre,
}));

function CapituloCondiciones() {
  let raiz: HTMLDivElement | undefined;
  const [caso, setCaso] = createSignal<CasoRoto>("desiguales");
  const r = usarPasos<PasoRoto>(
    () => raiz,
    () => trazarRoto("desiguales"),
  );
  const paso = r.paso;
  const ancho = usarAncho(() => raiz);
  const lienzo = () => ancho() - 40;
  const elegir = (o: { id: CasoRoto }) => {
    setCaso(o.id);
    r.cargar(trazarRoto(o.id));
  };
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE}>
      <Elegir
        opciones={ROTAS}
        actual={caso}
        elegir={elegir}
        etiqueta="La recurrencia que no encaja"
      />
      <Formula texto={() => `${paso().formula}, con n = ${paso().n}`} />
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="Niveles a la vista" valor={String(paso().hasta)} />
        <Dato
          nombre="Total"
          valor={paso().regla > 0 ? cifra(costoTotal(paso().niveles)) : "?"}
          activa={paso().regla > 0}
        />
      </div>
      <Escenario paso={paso} lienzo={lienzo} />
      <Show when={caso() === "entre-dos"}>
        <p class="m-0 font-mono text-sm text-muted-foreground">
          Cada nivel entre el anterior: {paso().cocientes.join(", ")}. No hay un
          solo r.
        </p>
      </Show>
      <Lateral
        ancla={() => raiz}
        codigo={() => lineasCodigo(paso, () => false)}
      >
        <Relato
          paso={paso}
          espera={r.espera}
          aviso={r.aviso}
          responder={r.responder}
          corriendo={r.corriendo}
        />
      </Lateral>
    </div>
  );
}

function CapituloExponente() {
  let raiz: HTMLDivElement | undefined;
  let lienzo: HTMLDivElement | undefined;
  const [grafica, setGrafica] =
    createSignal<ReturnType<typeof crearGraficaMedida>>();
  const [error, setError] = createSignal("");
  const r = usarPasos<PasoExponente>(
    () => raiz,
    () => trazarExponente(3),
  );
  const paso = r.paso;
  const oculto = () => Boolean(r.espera());
  const vista = (): Medida => ({
    forma: "linea",
    marcas: paso().marcas,
    ejeX: "n",
    ejeY: "T(n)",
    log: true,
    compacto: true,
    series: [
      {
        nombre: `${paso().a} partes`,
        valores: paso().propias,
        tono: "heroe",
      },
      {
        nombre: `${paso().otra.a} partes`,
        valores: paso().otra.costos,
        tono: "referencia",
      },
    ],
    hasta: paso().hasta,
  });
  createEffect(
    () => [grafica(), (() => r.pasos())(), (() => paso().hasta)()] as const,
    ([g], antes) => {
      g?.pintar(vista(), !antes || antes[1] !== r.pasos(), !reducido());
    },
  );
  onSettled(() => {
    if (!lienzo) return;
    let vivo = true;
    const tema = new MutationObserver(() => grafica()?.retintar());
    tema.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "data-theme"],
    });
    const tamano = new ResizeObserver(() => grafica()?.medir());
    tamano.observe(lienzo);
    void import("./alg-grafica").then(({ crearGraficaMedida }) => {
      if (vivo) setGrafica(crearGraficaMedida(lienzo!));
    });
    return () => {
      vivo = false;
      tema.disconnect();
      tamano.disconnect();
      grafica()?.cerrar();
    };
  });
  const enviar = (texto: string) => {
    const l = leerNumeros(texto, { min: 3, max: 8, largoMin: 1, largoMax: 1 });
    if (!l.ok) return setError("Usa de 3 a 8 partes.");
    setError("");
    r.cargar(trazarExponente(l.valores[0]!));
  };
  const lineas = () =>
    [
      { texto: "para cada n = 2, 4, 8, …:", fases: ["marca"] },
      { texto: "    medir ← costo(a, n)  # suma el árbol", fases: ["marca"] },
      {
        texto: "    factor ← medir / medida anterior",
        fases: ["marca", "fin"],
      },
    ].map((l) => ({
      texto: l.texto,
      activa: !oculto() && l.fases.includes(paso().fase),
    }));
  const ultimaMarca = () => paso().marcas[paso().hasta - 1]!;
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="n" valor={cifra(ultimaMarca())} />
        <Dato
          nombre={`T(n), ${paso().a} partes`}
          valor={cifra(paso().propias[paso().hasta - 1]!)}
        />
        <Dato
          nombre="Factor al duplicar n"
          valor={
            paso().factor === undefined
              ? "?"
              : paso().factor!.toFixed(2).replace(".", ",")
          }
          activa={paso().factor !== undefined}
        />
      </div>
      <div
        ref={lienzo}
        role="img"
        aria-label={`Costo medido de ${paso().a} partes contra ${paso().otra.a} partes hasta n = ${ultimaMarca()}, en escala logarítmica.`}
        class="h-72 w-full sm:h-80"
      />
      <CampoDatos
        etiqueta="Tu número de partes de n / 2"
        inicial="3"
        accion="Medir"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "4 partes", texto: "4" },
          { nombre: "7 partes", texto: "7" },
        ]}
      />
      <Lateral ancla={() => raiz} codigo={lineas}>
        <Relato
          paso={paso}
          espera={r.espera}
          aviso={r.aviso}
          responder={r.responder}
          corriendo={r.corriendo}
        />
      </Lateral>
    </div>
  );
}

export default function EscenaSilueta(props: { capitulo: Capitulo }) {
  return (
    <Switch fallback={<CapituloArbol potencias={false} />}>
      <Match when={props.capitulo === "potencias"}>
        <CapituloArbol potencias />
      </Match>
      <Match when={props.capitulo === "formas"}>
        <CapituloFormas karatsuba={false} />
      </Match>
      <Match when={props.capitulo === "karatsuba"}>
        <CapituloFormas karatsuba />
      </Match>
      <Match when={props.capitulo === "exponente"}>
        <CapituloExponente />
      </Match>
      <Match when={props.capitulo === "maestro"}>
        <CapituloMaestro />
      </Match>
      <Match when={props.capitulo === "condiciones"}>
        <CapituloCondiciones />
      </Match>
    </Switch>
  );
}
