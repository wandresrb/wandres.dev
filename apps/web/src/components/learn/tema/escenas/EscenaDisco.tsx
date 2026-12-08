/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import {
  bloquesDe,
  leerDisco,
  pedirRegistros,
  recorrerDisco,
  type PasoPedir,
  type PasoRecorrer,
  type Tamanos,
  type VistaDisco,
} from "@lib/study/escenas/datos-masivos";
import { Lateral } from "./comun";
import {
  CampoDatos,
  Dato,
  Relato,
  Vuelo,
  usarAncho,
  usarPasos,
} from "./alg-pasos";

export type Capitulo = "pedir" | "recorrer" | "cache";

const SEPARA = 6;
const ROTULO = 20;

function rejilla(lienzo: number, N: number, B: number) {
  const c = Math.min(30, Math.floor(lienzo / B));
  const w = B * c;
  const porFila = Math.max(1, Math.floor((lienzo + SEPARA) / (w + SEPARA)));
  const total = bloquesDe(N, B);
  const lugar = (b: number) => ({
    x: (b % porFila) * (w + SEPARA),
    fila: Math.floor(b / porFila),
  });
  return {
    c,
    w,
    porFila,
    total,
    lugar,
    filas: (n: number) => Math.ceil(n / porFila),
  };
}

const PEDIR_CODIGO = [
  "función pedir(r):",
  "    b ← ⌊r / B⌋",
  "    si b está en memoria:",
  "        devolver r  # no cuesta nada",
  "    traer el bloque b del disco  # una transferencia",
  "    devolver r",
];

function EscenaPedir() {
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const [errorPide, setErrorPide] = createSignal("");
  let tamanos: Tamanos = { N: 12, M: 6, B: 3 };
  let peticiones = [4, 5, 3, 7, 11, 4];
  const r = usarPasos<PasoPedir>(
    () => raiz,
    () => pedirRegistros(peticiones, tamanos),
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const t = () => paso().tamanos;
  const largo = () => ancho() - 40;
  const g = createMemo(() => rejilla(largo(), t().N, t().B));
  const yDisco = () => {
    const marcos = paso().marcos.length;
    return ROTULO + g().filas(marcos) * (g().c + 10) + ROTULO + 8;
  };
  const alto = () => yDisco() + g().filas(g().total) * (g().c + 8) + 2;
  const enMarco = (k: number) => {
    const l = g().lugar(k);
    return { x: l.x, y: ROTULO + l.fila * (g().c + 10) };
  };
  const enDisco = (b: number) => {
    const l = g().lugar(b);
    return { x: l.x, y: yDisco() + l.fila * (g().c + 8) };
  };
  const dondeEsta = (b: number) => {
    const k = paso().marcos.indexOf(b);
    return k >= 0 ? enMarco(k) : enDisco(b);
  };
  const ids = createMemo(() => Array.from({ length: g().total }, (_, b) => b));

  const volver = () => r.cargar(pedirRegistros(peticiones, tamanos));
  const enviarTamanos = (texto: string) => {
    const l = leerDisco(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    tamanos = l.tamanos;
    const validas = peticiones.filter((p) => p < tamanos.N);
    peticiones = validas.length ? validas : [0];
    volver();
  };
  const enviarPedidos = (texto: string) => {
    const l = leerNumeros(texto, {
      min: 0,
      max: tamanos.N - 1,
      largoMin: 1,
      largoMax: 10,
    });
    if (!l.ok) return setErrorPide(l.error);
    setErrorPide("");
    peticiones = l.valores;
    volver();
  };
  const activas = () => {
    const p = paso();
    if (r.espera() || p.fase !== "pide") return [];
    return p.acierto ? [1, 2, 3] : [1, 2, 4, 5];
  };
  const lineas = () =>
    PEDIR_CODIGO.map((texto, k) => ({ texto, activa: activas().includes(k) }));

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="N" valor={String(t().N)} />
        <Dato nombre="M" valor={String(t().M)} />
        <Dato nombre="B" valor={String(t().B)} />
        <Dato
          nombre="Transferencias"
          valor={String(paso().transferencias)}
          activa={paso().fase === "pide" && paso().acierto === false}
        />
      </div>

      <svg
        role="img"
        aria-label={`Memoria con ${paso().marcos.length} huecos de bloque, ${paso().residentes.length} ocupados. Disco de ${g().total} bloques. ${paso().transferencias} transferencias.`}
        viewBox={`0 0 ${largo()} ${alto()}`}
        class="h-auto w-full text-foreground"
      >
        <text x={0} y={13} class="fill-muted-foreground text-[13px]">
          Memoria: {t().M} registros
        </text>
        <text x={0} y={yDisco() - 7} class="fill-muted-foreground text-[13px]">
          Disco: {g().total} bloques de {t().B}
        </text>
        <For keyed={false} each={paso().marcos}>
          {(_, k) => (
            <rect
              x={enMarco(k).x}
              y={enMarco(k).y}
              width={g().w}
              height={g().c}
              rx="6"
              stroke-width="1.5"
              class="escena-cubeta"
            />
          )}
        </For>
        <For each={ids()}>
          {(b) => (
            <rect
              x={enDisco(b).x}
              y={enDisco(b).y}
              width={g().w}
              height={g().c}
              rx="6"
              stroke-width="1.5"
              class="escena-cubeta"
            />
          )}
        </For>
        <For each={ids()}>
          {(b) => (
            <Vuelo
              x={() => dondeEsta(b).x}
              y={() => dondeEsta(b).y}
              class="pieza"
            >
              <For
                each={Array.from(
                  { length: t().B },
                  (_, i) => b * t().B + i,
                ).filter((id) => id < t().N)}
              >
                {(id, i) => (
                  <g>
                    <rect
                      x={i() * g().c + 1}
                      y={1}
                      width={g().c - 2}
                      height={g().c - 2}
                      rx="5"
                      stroke-width="1.5"
                      class={
                        paso().pedido === id
                          ? "fill-gold/30 stroke-gold"
                          : "fill-card stroke-border"
                      }
                    />
                    <text
                      x={i() * g().c + g().c / 2}
                      y={g().c / 2}
                      text-anchor="middle"
                      dominant-baseline="central"
                      class="fill-current font-mono text-[13px] font-semibold"
                    >
                      {id}
                    </text>
                  </g>
                )}
              </For>
            </Vuelo>
          )}
        </For>
      </svg>

      <CampoDatos
        etiqueta="Registros que pides, uno tras otro"
        inicial={peticiones.join(", ")}
        accion="Pedir"
        error={errorPide}
        alEnviar={enviarPedidos}
        ejemplos={[
          { nombre: "De seguido", texto: "0, 1, 2, 3, 4, 5, 6, 7" },
          { nombre: "Saltando", texto: "0, 9, 3, 11, 6, 1" },
        ]}
      />
      <CampoDatos
        etiqueta="N, M, B"
        inicial="12, 6, 3"
        accion="Cambiar"
        error={error}
        alEnviar={enviarTamanos}
        ejemplos={[
          { nombre: "Un solo bloque en memoria", texto: "12, 3, 3" },
          { nombre: "Bloques de 4", texto: "24, 8, 4" },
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

const RECORRER_CODIGO = [
  "# de seguido",
  "para cada i de 0 a N − 1:",
  "    leer el registro i",
  "# lista enlazada",
  "nodo ← primero",
  "mientras nodo ≠ nada:",
  "    leer nodo",
  "    nodo ← nodo.siguiente",
];

const TITULO = 24;
const MARGEN = 3;

function Vista(props: {
  vista: () => VistaDisco;
  t: () => Tamanos;
  g: () => ReturnType<typeof rejilla>;
  largo: () => number;
  y0: () => number;
  unidad: string;
}) {
  const v = props.vista;
  const celdas = createMemo(() => {
    const visita = new Map(v().orden.map((slot, i) => [slot, i]));
    return Array.from({ length: props.t().N }, (_, s) => ({
      s,
      orden: visita.get(s) ?? 0,
    }));
  });
  const ahora = () => {
    const a = v().actual;
    return a === undefined ? -1 : v().orden.indexOf(a);
  };
  const xy = (s: number) => {
    const b = Math.floor(s / props.t().B);
    const l = props.g().lugar(b);
    return {
      x: l.x + MARGEN + (s % props.t().B) * props.g().c,
      y: props.y0() + TITULO + l.fila * (props.g().c + 8),
    };
  };
  const cursor = () => xy(v().actual ?? 0);
  return (
    <g>
      <text x={0} y={props.y0() + 15} class="fill-current text-[14px]">
        {v().nombre}
      </text>
      <text
        x={props.largo()}
        y={props.y0() + 15}
        text-anchor="end"
        class="fill-current font-mono text-[14px] font-semibold"
      >
        {v().transferencias} {props.unidad}
      </text>
      <For each={Array.from({ length: props.g().total }, (_, b) => b)}>
        {(b) => (
          <rect
            x={props.g().lugar(b).x + MARGEN - 2}
            y={xy(b * props.t().B).y - 2}
            width={props.g().w + 4}
            height={props.g().c + 4}
            rx="6"
            stroke-width="1.5"
            class={
              v().residentes.includes(b)
                ? "fill-foreground/15 stroke-foreground transition-colors duration-200"
                : "fill-none stroke-border transition-colors duration-200"
            }
          />
        )}
      </For>
      <For each={celdas()}>
        {(c) => (
          <g>
            <rect
              x={xy(c.s).x + 1}
              y={xy(c.s).y + 1}
              width={props.g().c - 2}
              height={props.g().c - 2}
              rx="5"
              stroke-width="1"
              class={
                c.orden < ahora()
                  ? "fill-foreground/25 stroke-border"
                  : "fill-card stroke-border"
              }
            />
            <text
              x={xy(c.s).x + props.g().c / 2}
              y={xy(c.s).y + props.g().c / 2 + 5}
              text-anchor="middle"
              class="fill-current font-mono text-[13px]"
            >
              {c.orden}
            </text>
          </g>
        )}
      </For>
      <Show when={v().actual !== undefined}>
        <Vuelo x={() => cursor().x} y={() => cursor().y}>
          <rect
            width={props.g().c}
            height={props.g().c}
            rx="6"
            stroke-width="3"
            class="fill-gold/25 stroke-gold"
          />
        </Vuelo>
      </Show>
    </g>
  );
}

function EscenaRecorrer(props: { capitulo: "recorrer" | "cache" }) {
  let raiz: HTMLDivElement | undefined;
  const cache = props.capitulo === "cache";
  const nombres = cache
    ? { bloque: "línea", bloques: "líneas" }
    : { bloque: "bloque", bloques: "bloques" };
  const inicial = cache ? "24, 16, 8" : "12, 3, 3";
  const [error, setError] = createSignal("");
  const r = usarPasos<PasoRecorrer>(
    () => raiz,
    () => {
      const l = leerDisco(inicial);
      return recorrerDisco(l.ok ? l.tamanos : { N: 12, M: 3, B: 3 }, nombres);
    },
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const t = () => paso().tamanos;
  const largo = () => ancho() - 40;
  const g = createMemo(() => rejilla(largo() - 2 * MARGEN, t().N, t().B));
  const altoVista = () => TITULO + g().filas(g().total) * (g().c + 8) + 14;

  const enviar = (texto: string) => {
    const l = leerDisco(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(recorrerDisco(l.tamanos, nombres));
  };
  const activas = () => {
    if (r.espera() || paso().fase !== "salta") return [] as number[];
    return [2, 6];
  };
  const lineas = () =>
    RECORRER_CODIGO.map((texto, k) => ({
      texto,
      activa: activas().includes(k),
    }));

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="N" valor={String(t().N)} />
        <Dato nombre="M" valor={String(t().M)} />
        <Dato nombre="B" valor={String(t().B)} />
        <Dato
          nombre="Memoria"
          valor={`${Math.floor(t().M / t().B)} ${Math.floor(t().M / t().B) === 1 ? nombres.bloque : nombres.bloques}`}
        />
      </div>

      <svg
        role="img"
        aria-label={`Recorrido de ${t().N} registros. De seguido: ${paso().vistas[0]!.transferencias} transferencias. Lista repartida: ${paso().vistas[1]!.transferencias} transferencias.`}
        viewBox={`0 0 ${largo()} ${altoVista() * 2}`}
        class="h-auto w-full text-foreground"
      >
        <Vista
          vista={() => paso().vistas[0]!}
          t={t}
          y0={() => 0}
          g={g}
          largo={largo}
          unidad="lecturas"
        />
        <Vista
          vista={() => paso().vistas[1]!}
          t={t}
          y0={altoVista}
          g={g}
          largo={largo}
          unidad="lecturas"
        />
      </svg>
      <p class="m-0 type-caption text-muted-foreground">
        Cada casilla lleva el turno en que se visita. El recuadro marcado es
        {cache ? " una línea" : " un bloque"} en memoria.
      </p>

      <CampoDatos
        etiqueta="N, M, B"
        inicial={inicial}
        accion="Recorrer"
        error={error}
        alEnviar={enviar}
        ejemplos={
          cache
            ? [
                { nombre: "Caché diminuta", texto: "24, 8, 8" },
                { nombre: "Caché grande", texto: "24, 24, 8" },
              ]
            : [
                { nombre: "Más memoria", texto: "12, 6, 3" },
                { nombre: "Todo cabe", texto: "12, 12, 3" },
                { nombre: "Bloques de 4", texto: "24, 4, 4" },
              ]
        }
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

export default function EscenaDisco(props: { capitulo: Capitulo }) {
  return (
    <Show
      when={props.capitulo === "pedir"}
      fallback={
        <EscenaRecorrer
          capitulo={props.capitulo === "cache" ? "cache" : "recorrer"}
        />
      }
    >
      <EscenaPedir />
    </Show>
  );
}
