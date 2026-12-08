/** @jsxImportSource @solidjs/web */
import { For, Match, Show, Switch } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import {
  rangos,
  trazarAbanico,
  trazarClases,
  trazarContar,
  trazarHilos,
  trazarUnaVez,
  type ClaseInversion,
  type FilaContar,
  type PasoAbanico,
  type PasoClases,
  type PasoContar,
  type PasoHilos,
  type PasoUnaVez,
  type VarianteContar,
} from "@lib/study/escenas/divide-y-venceras";
import { inversiones } from "@lib/study/escenas/insercion";
import { lista } from "@lib/study/escenas/merge-sort";
import { Lateral } from "./comun";
import {
  CampoDatos,
  Dato,
  Relato,
  Vuelo,
  usarAncho,
  usarPasos,
} from "./alg-pasos";

export type Capitulo =
  "hilos" | "clases" | "una-vez" | "abanico" | "entero" | "errores";

const CLASE = "escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5";
const INICIAL = "5, 2, 6, 1, 3, 4";
const EJEMPLO = [5, 2, 6, 1, 3, 4];
const EJEMPLOS = [
  { nombre: "De acuerdo", texto: "1, 2, 3, 4, 5" },
  { nombre: "Al revés", texto: "5, 4, 3, 2, 1" },
  { nombre: "Con 8 valores", texto: "4, 7, 1, 8, 3, 6, 2, 5" },
];
const leer = (texto: string) =>
  leerNumeros(texto, { min: 0, max: 99, largoMin: 2, largoMax: 8 });

const ALTO = 40;
const Y_ARRIBA = 22;
const Y_ABAJO = 170;
const HUECO_CLASES = 18;

const clavePar = (i: number, j: number) => `${i}-${j}`;

function usarTelar(
  raiz: () => HTMLElement | undefined,
  a: () => readonly number[],
  corte: () => number | undefined,
) {
  const ancho = usarAncho(raiz);
  const lienzo = () => ancho() - 40;
  const n = () => a().length;
  const hueco = () => (corte() === undefined ? 0 : HUECO_CLASES);
  const celda = createMemo(() => Math.min(66, (lienzo() - hueco()) / n()));
  const x0 = () => (lienzo() - n() * celda() - hueco()) / 2;
  const rango = createMemo(() => rangos(a()));
  const xArriba = (r: number) => x0() + hueco() / 2 + r * celda() + celda() / 2;
  const xAbajo = (p: number) => {
    const c = corte();
    return (
      x0() +
      p * celda() +
      celda() / 2 +
      (c !== undefined && p >= c ? hueco() : 0)
    );
  };
  const y1 = Y_ARRIBA + ALTO;
  const y2 = Y_ABAJO;
  const cruce = (i: number, j: number) => {
    const [ai, bi] = [xArriba(rango()[i]!), xAbajo(i)];
    const [aj, bj] = [xArriba(rango()[j]!), xAbajo(j)];
    const t = (aj - ai) / (bi - ai - (bj - aj));
    return { x: ai + (bi - ai) * t, y: y1 + (y2 - y1) * t };
  };
  return { lienzo, n, celda, rango, xArriba, xAbajo, cruce, y1, y2 };
}

type Telar = ReturnType<typeof usarTelar>;

function Ficha(props: {
  cx: number;
  y: number;
  lado: number;
  valor: number;
  foco: boolean;
}) {
  return (
    <g>
      <rect
        x={props.cx - props.lado / 2}
        y={props.y}
        width={props.lado}
        height={ALTO}
        rx="9"
        stroke-width="1.5"
        data-foco={props.foco ? "" : undefined}
        class="escena-cubeta transition-colors duration-200"
      />
      <text
        x={props.cx}
        y={props.y + ALTO / 2}
        text-anchor="middle"
        dominant-baseline="central"
        class="fill-current font-mono text-[17px] font-semibold"
      >
        {props.valor}
      </text>
    </g>
  );
}

function Fichas(props: {
  t: Telar;
  a: () => readonly number[];
  foco: (p: number) => boolean;
}) {
  const t = props.t;
  const lado = () => t.celda() - 6;
  const ordenados = createMemo(() =>
    [...props.a().keys()].sort((x, y) => t.rango()[x]! - t.rango()[y]!),
  );
  return (
    <>
      <text x={0} y={12} class="fill-muted-foreground text-[13px]">
        Primera persona
      </text>
      <text
        x={0}
        y={Y_ABAJO + ALTO + 18}
        class="fill-muted-foreground text-[13px]"
      >
        Segunda persona
      </text>
      <For each={ordenados()}>
        {(p, r) => (
          <Ficha
            cx={t.xArriba(r())}
            y={Y_ARRIBA}
            lado={lado()}
            valor={props.a()[p]!}
            foco={props.foco(p)}
          />
        )}
      </For>
      <For each={[...props.a().keys()]}>
        {(p) => (
          <Ficha
            cx={t.xAbajo(p)}
            y={Y_ABAJO}
            lado={lado()}
            valor={props.a()[p]!}
            foco={props.foco(p)}
          />
        )}
      </For>
    </>
  );
}

function Cruce(props: { t: Telar; i: number; j: number; foco: boolean }) {
  const c = () => props.t.cruce(props.i, props.j);
  return (
    <circle
      cx={c().x}
      cy={c().y}
      r={props.foco ? 6 : 4}
      class={props.foco ? "fill-gold" : "fill-foreground"}
    />
  );
}

function Hilo(props: {
  t: Telar;
  p: number;
  foco: () => boolean;
  tenue: () => boolean;
}) {
  const t = props.t;
  return (
    <line
      x1={t.xArriba(t.rango()[props.p]!)}
      y1={t.y1}
      x2={t.xAbajo(props.p)}
      y2={t.y2}
      stroke-width={props.foco() ? 2.5 : 1.25}
      class={`transition-opacity duration-200 motion-reduce:transition-none ${
        props.foco()
          ? "stroke-gold"
          : props.tenue()
            ? "stroke-muted-foreground opacity-40"
            : "stroke-muted-foreground"
      }`}
    />
  );
}

function CapituloHilos() {
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const r = usarPasos<PasoHilos>(
    () => raiz,
    () => trazarHilos(EJEMPLO, 2),
  );
  const paso = r.paso;
  const a = () => paso().a;
  const t = usarTelar(
    () => raiz,
    a,
    () => undefined,
  );
  const hilos = createMemo(() => [...a().keys()]);
  const enFoco = (p: number) =>
    paso().mirando === p || paso().foco.some(([i, j]) => i === p || j === p);
  const focos = createMemo(
    () => new Set(paso().foco.map(([i, j]) => clavePar(i, j))),
  );
  const enviar = (texto: string) => {
    const l = leer(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(trazarHilos(l.valores, 2));
  };
  const lineas = () =>
    [
      { texto: "función contar_pares(a):", fases: [] as string[] },
      { texto: "    c ← 0", fases: ["inicio"] },
      { texto: "    para i desde 0 hasta longitud(a) − 2:", fases: ["mira"] },
      {
        texto: "        para j desde i + 1 hasta longitud(a) − 1:",
        fases: ["mira"],
      },
      { texto: "            si a[i] > a[j]:", fases: ["mira"] },
      { texto: "                c ← c + 1", fases: ["mira"] },
      { texto: "    devolver c", fases: ["fin"] },
    ].map((l) => ({
      texto: l.texto,
      activa: !r.espera() && l.fases.includes(paso().fase),
    }));
  const n = () => a().length;
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre="Pares mirados"
          valor={`${paso().pares} de ${(n() * (n() - 1)) / 2}`}
        />
        <Dato
          nombre="Cruces"
          valor={String(paso().visibles.length)}
          activa={paso().fase === "mira"}
        />
      </div>
      <svg
        role="img"
        aria-label={`Orden de la segunda persona: ${lista(a())}. ${paso().visibles.length} cruces marcados.`}
        viewBox={`0 0 ${t.lienzo()} ${Y_ABAJO + ALTO + 24}`}
        class="h-auto w-full text-foreground"
      >
        <For each={hilos()}>
          {(p) => (
            <Hilo
              t={t}
              p={p}
              foco={() => enFoco(p)}
              tenue={() => paso().mirando !== undefined}
            />
          )}
        </For>
        <For each={paso().visibles}>
          {([i, j]) => (
            <Cruce t={t} i={i} j={j} foco={focos().has(clavePar(i, j))} />
          )}
        </For>
        <Fichas t={t} a={a} foco={enFoco} />
      </svg>
      <p class="m-0 type-caption text-muted-foreground">
        Un punto es un cruce: dos películas que estas personas ordenan al revés.
      </p>
      <CampoDatos
        etiqueta="El orden de la segunda persona"
        inicial={INICIAL}
        accion="Contar"
        error={error}
        alEnviar={enviar}
        ejemplos={EJEMPLOS}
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

const RECETA: { texto: string; clases?: readonly ClaseInversion[] }[] = [
  { texto: "función contar(a):" },
  { texto: "    m ← ⌊longitud(a) / 2⌋" },
  { texto: "    x ← contar(izquierda)  # recursión", clases: ["izq"] },
  { texto: "    y ← contar(derecha)    # recursión", clases: ["der"] },
  { texto: "    c ← las cruzadas       # combinar", clases: ["cruzada"] },
  { texto: "    devolver x + y + c" },
];

function CapituloClases() {
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const r = usarPasos<PasoClases>(
    () => raiz,
    () => trazarClases(EJEMPLO),
  );
  const paso = r.paso;
  const a = () => paso().a;
  const corte = () => Math.floor(a().length / 2);
  const t = usarTelar(() => raiz, a, corte);
  const hilos = createMemo(() => [...a().keys()]);
  const focos = createMemo(
    () => new Set(paso().foco.map(([i, j]) => clavePar(i, j))),
  );
  const enFoco = (p: number) =>
    paso().foco.some(([i, j]) => i === p || j === p);
  const xCorte = () => (t.xAbajo(corte() - 1) + t.xAbajo(corte())) / 2;
  const enviar = (texto: string) => {
    const l = leer(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(trazarClases(l.valores));
  };
  const lineas = () =>
    RECETA.map((l) => ({
      texto: l.texto,
      activa: paso().clase !== undefined && !!l.clases?.includes(paso().clase!),
    }));
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre="Dentro de izq"
          valor={String(paso().cuentas.izq)}
          activa={paso().clase === "izq"}
        />
        <Dato
          nombre="Dentro de der"
          valor={String(paso().cuentas.der)}
          activa={paso().clase === "der"}
        />
        <Dato
          nombre="Cruzadas"
          valor={String(paso().cuentas.cruzada)}
          activa={paso().clase === "cruzada"}
        />
      </div>
      <svg
        role="img"
        aria-label={`Array partido en dos: ${lista(a().slice(0, corte()))} y ${lista(a().slice(corte()))}. ${paso().cuentas.izq} inversiones a la izquierda, ${paso().cuentas.der} a la derecha y ${paso().cuentas.cruzada} cruzadas.`}
        viewBox={`0 0 ${t.lienzo()} ${Y_ABAJO + ALTO + 24}`}
        class="h-auto w-full text-foreground"
      >
        <For each={hilos()}>
          {(p) => (
            <Hilo
              t={t}
              p={p}
              foco={() => enFoco(p)}
              tenue={() => paso().foco.length > 0}
            />
          )}
        </For>
        <For each={paso().visibles}>
          {([i, j]) => (
            <Cruce t={t} i={i} j={j} foco={focos().has(clavePar(i, j))} />
          )}
        </For>
        <Fichas t={t} a={a} foco={enFoco} />
        <line
          x1={xCorte()}
          x2={xCorte()}
          y1={Y_ABAJO - 12}
          y2={Y_ABAJO + ALTO + 8}
          stroke-width="2"
          stroke-dasharray="5 4"
          class="stroke-foreground"
        />
      </svg>
      <CampoDatos
        etiqueta="Tu array"
        inicial={INICIAL}
        accion="Partir"
        error={error}
        alEnviar={enviar}
        ejemplos={EJEMPLOS}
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

const FILA_CORCHETE = 34;
const Y_CORCHETE = Y_ABAJO + ALTO + 34;

function CapituloUnaVez() {
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const r = usarPasos<PasoUnaVez>(
    () => raiz,
    () => trazarUnaVez(EJEMPLO),
  );
  const paso = r.paso;
  const a = () => paso().a;
  const t = usarTelar(
    () => raiz,
    a,
    () => undefined,
  );
  const hilos = createMemo(() => [...a().keys()]);
  const pares = createMemo(() => inversiones(a()));
  const hondura = () => Math.max(...paso().llamadas.map((l) => l.nivel)) + 1;
  const alto = () => Y_CORCHETE + hondura() * FILA_CORCHETE;
  const caida = (i: number, j: number) =>
    paso().caidos.find((c) => c[0] === i && c[1] === j)?.[2];
  const yLlamada = (k: number) =>
    Y_CORCHETE + 8 + paso().llamadas[k]!.nivel * FILA_CORCHETE;
  const notch = (k: number) => {
    const l = paso().llamadas[k]!;
    return (t.xAbajo(l.mitad - 1) + t.xAbajo(l.mitad)) / 2;
  };
  const enFoco = (p: number) =>
    paso().par !== undefined && (paso().par![0] === p || paso().par![1] === p);
  const llamadaEnFoco = () => {
    const par = paso().par;
    return par ? caida(par[0], par[1]) : undefined;
  };
  const enviar = (texto: string) => {
    const l = leer(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(trazarUnaVez(l.valores));
  };
  const lineas = () =>
    [
      { texto: "para cada par de posiciones i < j:", fases: ["par"] },
      { texto: "    mientras i y j caigan del mismo lado:", fases: ["par"] },
      { texto: "        bajar a ese lado", fases: ["par"] },
      { texto: "    contarlo en esta llamada", fases: ["par"] },
      { texto: "cada par acaba en una sola llamada", fases: ["fin"] },
    ].map((l) => ({
      texto: l.texto,
      activa: !r.espera() && l.fases.includes(paso().fase),
    }));
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre="Cruces por repartir"
          valor={String(pares().length - paso().caidos.length)}
        />
        <Dato
          nombre="Ya en su llamada"
          valor={String(paso().caidos.length)}
          activa={paso().fase === "par"}
        />
      </div>
      <svg
        role="img"
        aria-label={`Inversiones de ${lista(a())}, repartidas entre ${paso().llamadas.length} llamadas: ${paso().cuentas.join(", ")}.`}
        viewBox={`0 0 ${t.lienzo()} ${alto()}`}
        class="h-auto w-full text-foreground"
      >
        <For each={hilos()}>
          {(p) => (
            <Hilo
              t={t}
              p={p}
              foco={() => enFoco(p)}
              tenue={() => paso().par !== undefined}
            />
          )}
        </For>
        <Fichas t={t} a={a} foco={enFoco} />
        <For each={[...paso().llamadas.keys()]}>
          {(k) => {
            const l = () => paso().llamadas[k]!;
            const izquierda = () => t.xAbajo(l().lo) - t.celda() / 2 + 4;
            const derecha = () => t.xAbajo(l().hi - 1) + t.celda() / 2 - 4;
            const foco = () => llamadaEnFoco() === k;
            return (
              <path
                d={`M${izquierda()} ${yLlamada(k) - 8} v8 H${derecha()} v-8`}
                fill="none"
                stroke-width={foco() ? 2.5 : 1.25}
                class={foco() ? "stroke-gold" : "stroke-border"}
              />
            );
          }}
        </For>
        <For each={pares()}>
          {([i, j]) => {
            const c = () => t.cruce(i, j);
            const k = () => caida(i, j);
            const foco = () =>
              llamadaEnFoco() === k() && enFoco(i) && enFoco(j);
            return (
              <Vuelo
                x={() => {
                  const destino = k();
                  return destino === undefined ? c().x : notch(destino);
                }}
                y={() => {
                  const destino = k();
                  return destino === undefined ? c().y : yLlamada(destino);
                }}
              >
                <circle
                  r={foco() ? 6 : 4}
                  class={foco() ? "fill-gold" : "fill-foreground"}
                />
              </Vuelo>
            );
          }}
        </For>
        <For each={[...paso().llamadas.keys()]}>
          {(k) => (
            <g>
              <circle
                cx={notch(k)}
                cy={yLlamada(k)}
                r={12}
                stroke-width="1.5"
                data-foco={llamadaEnFoco() === k ? "" : undefined}
                class="escena-cubeta transition-colors duration-200"
              />
              <text
                x={notch(k)}
                y={yLlamada(k)}
                text-anchor="middle"
                dominant-baseline="central"
                class="fill-current font-mono text-[13px] font-semibold"
              >
                {paso().cuentas[k]}
              </text>
            </g>
          )}
        </For>
      </svg>
      <p class="m-0 type-caption text-muted-foreground">
        Cada corchete es una llamada, y su círculo, por dónde parte y cuántos
        cruces se le han contado.
      </p>
      <CampoDatos
        etiqueta="Tu array"
        inicial={INICIAL}
        accion="Repartir"
        error={error}
        alEnviar={enviar}
        ejemplos={EJEMPLOS}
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

type Linea = { texto: string; fases?: readonly string[] };

const contarConError = (v: VarianteContar): Linea => ({
  texto:
    v === "sin-c"
      ? "            # falta sumar a c"
      : v === "suma-uno"
        ? "            c ← c + 1  # error"
        : "            c ← c + (longitud(izq) − i)",
  fases: ["der", "mezcla"],
});

const codigoContar = (v: VarianteContar): Linea[] => [
  { texto: "función contar(a):" },
  { texto: "    si longitud(a) ≤ 1:" },
  { texto: "        devolver (a, 0)" },
  { texto: "    m ← ⌊longitud(a) / 2⌋", fases: ["entra"] },
  { texto: "    (izq, x) ← contar(a[0 .. m − 1])", fases: ["entra"] },
  { texto: "    (der, y) ← contar(a[m .. longitud(a) − 1])", fases: ["entra"] },
  { texto: "    salida ← vacía", fases: ["inicio"] },
  { texto: "    i ← 0", fases: ["inicio"] },
  { texto: "    j ← 0", fases: ["inicio"] },
  { texto: "    c ← 0", fases: ["inicio"] },
  {
    texto: "    mientras i < longitud(izq) o j < longitud(der):",
    fases: ["compara", "mezcla"],
  },
  {
    texto:
      "        si j = longitud(der) o (i < longitud(izq) y izq[i] ≤ der[j]):",
    fases: ["compara", "mezcla"],
  },
  { texto: "            agregar izq[i] a salida", fases: ["izq"] },
  { texto: "            i ← i + 1", fases: ["izq"] },
  { texto: "        si no:" },
  contarConError(v),
  { texto: "            agregar der[j] a salida", fases: ["der"] },
  { texto: "            j ← j + 1", fases: ["der"] },
  { texto: "    devolver (salida, x + y + c)", fases: ["fin"] },
];

const Y_FRENTES = 26;
const Y_SALIDA = 158;
const ALTO_MESA = 48;
const HUECO_MESA = 26;

function CapituloAbanico() {
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const r = usarPasos<PasoAbanico>(
    () => raiz,
    () => trazarAbanico(EJEMPLO),
  );
  const paso = r.paso;
  const ancho = usarAncho(() => raiz);
  const lienzo = () => ancho() - 40;
  const izq = () => paso().izq;
  const der = () => paso().der;
  const n = () => izq().length + der().length;
  const celda = createMemo(() => Math.min(56, (lienzo() - HUECO_MESA) / n()));
  const x0 = () => (lienzo() - n() * celda() - HUECO_MESA) / 2;
  const xIzq = (k: number) => x0() + k * celda();
  const xDer = (k: number) => x0() + (izq().length + k) * celda() + HUECO_MESA;
  const xSalida = (k: number) => (lienzo() - n() * celda()) / 2 + k * celda();
  const piezas = createMemo(() => [
    ...izq().map((_, k) => `izq-${k}`),
    ...der().map((_, k) => `der-${k}`),
  ]);
  const datos = (id: string) => {
    const [lado, k] = id.split("-");
    const i = Number(k);
    return { lado, i, valor: lado === "izq" ? izq()[i]! : der()[i]! };
  };
  const lugar = (id: string) => {
    const s = paso().salida.indexOf(id);
    if (s >= 0) return { x: xSalida(s), y: Y_SALIDA };
    const d = datos(id);
    return { x: d.lado === "izq" ? xIzq(d.i) : xDer(d.i), y: Y_FRENTES };
  };
  const enFoco = (id: string) => {
    const p = paso();
    if (p.fase === "compara") return id === `izq-${p.i}` || id === `der-${p.j}`;
    return (p.fase === "izq" || p.fase === "der") && p.salida.at(-1) === id;
  };
  const rayos = createMemo(() => {
    const p = paso();
    if (p.abanico.length === 0) return [];
    const destino = xSalida(p.salida.length - 1) + celda() / 2;
    return p.abanico.map((k) => ({
      x1: destino,
      x2: xIzq(k) + celda() / 2,
    }));
  });
  const enviar = (texto: string) => {
    const l = leer(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(trazarAbanico(l.valores));
  };
  const lineas = () =>
    codigoContar("correcta")
      .slice(10)
      .map((l) => ({
        texto: l.texto,
        activa: !r.espera() && (l.fases?.includes(paso().fase) ?? false),
      }));

  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre="c"
          valor={String(paso().c)}
          activa={paso().fase === "der"}
        />
        <Dato nombre="Quedan en izq" valor={String(izq().length - paso().i)} />
      </div>
      <svg
        role="img"
        aria-label={`Mezcla de ${lista(izq())} con ${lista(der())}. c vale ${paso().c}.`}
        viewBox={`0 0 ${lienzo()} ${Y_SALIDA + ALTO_MESA + 8}`}
        class="h-auto w-full text-foreground"
      >
        <text
          x={xIzq(0) + 3}
          y={Y_FRENTES - 8}
          class="fill-muted-foreground font-mono text-[13px]"
        >
          izq
        </text>
        <text
          x={xDer(0) + 3}
          y={Y_FRENTES - 8}
          class="fill-muted-foreground font-mono text-[13px]"
        >
          der
        </text>
        <text
          x={xSalida(0) + 3}
          y={Y_SALIDA - 8}
          class="fill-muted-foreground font-mono text-[13px]"
        >
          salida
        </text>
        <For each={rayos()}>
          {(l) => (
            <line
              x1={l.x1}
              y1={Y_SALIDA}
              x2={l.x2}
              y2={Y_FRENTES + ALTO_MESA}
              stroke-width="2"
              class="stroke-gold"
            />
          )}
        </For>
        <For each={piezas()}>
          {(id) => (
            <Vuelo x={() => lugar(id).x} y={() => lugar(id).y}>
              <rect
                x={2}
                width={celda() - 4}
                height={ALTO_MESA}
                rx="10"
                stroke-width="1.5"
                data-foco={enFoco(id) ? "" : undefined}
                class="escena-cubeta transition-colors duration-200"
              />
              <text
                x={celda() / 2}
                y={ALTO_MESA / 2}
                text-anchor="middle"
                dominant-baseline="central"
                class="fill-current font-mono text-[17px] font-semibold"
              >
                {datos(id).valor}
              </text>
            </Vuelo>
          )}
        </For>
      </svg>
      <p class="m-0 min-h-6 font-mono text-sm text-muted-foreground">
        <Show when={paso().sumandos.length > 0}>
          c = {paso().sumandos.join(" + ")}
        </Show>
      </p>
      <p class="m-0 type-caption text-muted-foreground">
        Las líneas salen del valor que acaba de bajar y llegan a todos los que
        cruza de golpe.
      </p>
      <CampoDatos
        etiqueta="Tu array: se ordena cada mitad y se mezclan"
        inicial={INICIAL}
        accion="Mezclar"
        error={error}
        alEnviar={enviar}
        ejemplos={EJEMPLOS}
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

const VARIANTES: { id: VarianteContar; nombre: string }[] = [
  { id: "correcta", nombre: "Correcta" },
  { id: "sin-c", nombre: "Olvidar c" },
  { id: "suma-uno", nombre: "Sumar solo 1" },
];

const Y_FILA = 34;
const ALTO_RANGO = 48;

function FilaMezcla(props: { fila: FilaContar; actual: boolean }) {
  const f = props.fila;
  return (
    <li
      data-activa={props.actual ? "" : undefined}
      class="escena-estacion flex flex-wrap justify-between gap-x-3 rounded-lg px-2 py-1 font-mono text-[13px]"
    >
      <span>
        {lista(f.izq)} {lista(f.der)}
      </span>
      <span class="font-semibold">
        {f.sumandos.length > 1 ? `${f.sumandos.join(" + ")} = ${f.c}` : f.c}
      </span>
    </li>
  );
}

function CapituloEntero(props: { errores: boolean }) {
  let raiz: HTMLDivElement | undefined;
  const conErrores = props.errores;
  const [variante, setVariante] = createSignal<VarianteContar>(
    conErrores ? "sin-c" : "correcta",
  );
  const [a, setA] = createSignal<readonly number[]>(EJEMPLO);
  const [error, setError] = createSignal("");
  const r = usarPasos<PasoContar>(
    () => raiz,
    () => trazarContar(a(), variante()),
  );
  const paso = r.paso;
  const ancho = usarAncho(() => raiz);
  const lienzo = () => ancho() - 40;
  const n = () => paso().a.length;
  const celda = createMemo(() => Math.min(64, lienzo() / n()));
  const x0 = () => (lienzo() - n() * celda()) / 2;
  const ids = createMemo(() => [...paso().a.keys()]);
  const enTramo = (s: number) => {
    const f = paso().fila;
    return !!f && s >= f.lo && s < f.hi;
  };
  const enviar = (texto: string) => {
    const l = leer(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    setA(l.valores);
    r.cargar(trazarContar(l.valores, variante()));
  };
  const elegir = (v: VarianteContar) => {
    setVariante(v);
    r.cargar(trazarContar(a(), v));
  };
  const lineas = () =>
    codigoContar(variante()).map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.fases?.includes(paso().fase) ?? false),
    }));
  const tramos = () => {
    const f = paso().fila;
    if (!f) return [];
    return paso().fase === "entra"
      ? [
          { nombre: "izq", lo: f.lo, hi: f.mitad },
          { nombre: "der", lo: f.mitad, hi: f.hi },
        ]
      : [{ nombre: `cruzadas: ${f.c}`, lo: f.lo, hi: f.hi }];
  };
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE}>
      <Show when={conErrores}>
        <div
          role="group"
          aria-label="La versión de contar"
          class="flex flex-wrap gap-2"
        >
          <For each={VARIANTES}>
            {(v) => (
              <button
                type="button"
                aria-pressed={variante() === v.id ? "true" : "false"}
                data-activa={variante() === v.id ? "" : undefined}
                class="escena-estacion min-h-11 flex-1 rounded-2xl px-3 py-2 text-sm whitespace-nowrap focus-ring"
                onClick={() => elegir(v.id)}
              >
                {v.nombre}
              </button>
            )}
          </For>
        </div>
      </Show>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre="Mezclas"
          valor={`${paso().hechas.length} de ${n() - 1}`}
          activa={paso().fase === "mezcla"}
        />
        <Dato
          nombre={conErrores ? "Devuelve" : "Inversiones contadas"}
          valor={String(paso().total)}
          activa={paso().fase === "fin"}
        />
        <Show when={conErrores}>
          <Dato nombre="Inversiones de verdad" valor={String(paso().reales)} />
        </Show>
      </div>
      <svg
        role="img"
        aria-label={`El array va así: ${lista(paso().actual)}. Inversiones contadas: ${paso().total}.`}
        viewBox={`0 0 ${lienzo()} ${Y_FILA + ALTO_RANGO + 6}`}
        class="h-auto w-full text-foreground"
      >
        <For each={tramos()}>
          {(t) => (
            <g>
              <path
                d={`M${x0() + t.lo * celda() + 3} ${Y_FILA - 4} v-6 H${x0() + t.hi * celda() - 3} v6`}
                fill="none"
                stroke-width="1.5"
                class="stroke-gold"
              />
              <text
                x={x0() + ((t.lo + t.hi) * celda()) / 2}
                y={Y_FILA - 16}
                text-anchor="middle"
                class="fill-foreground font-mono text-[12.5px]"
              >
                {t.nombre}
              </text>
            </g>
          )}
        </For>
        <For each={ids()}>
          {(id) => (
            <Vuelo
              x={() => x0() + paso().orden.indexOf(id) * celda()}
              y={() => Y_FILA}
            >
              <rect
                x={2}
                width={celda() - 4}
                height={ALTO_RANGO}
                rx="10"
                stroke-width="1.5"
                data-foco={enTramo(paso().orden.indexOf(id)) ? "" : undefined}
                class="escena-cubeta transition-colors duration-200"
              />
              <text
                x={celda() / 2}
                y={ALTO_RANGO / 2}
                text-anchor="middle"
                dominant-baseline="central"
                class="fill-current font-mono text-[17px] font-semibold"
              >
                {paso().a[id]}
              </text>
            </Vuelo>
          )}
        </For>
      </svg>
      <ol class="m-0 flex min-h-8 list-none flex-col gap-1 p-0">
        <For each={paso().hechas}>
          {(f) => <FilaMezcla fila={f} actual={f === paso().fila} />}
        </For>
      </ol>
      <CampoDatos
        etiqueta="Tu array"
        inicial={INICIAL}
        accion="Contar"
        error={error}
        alEnviar={enviar}
        ejemplos={EJEMPLOS}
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

export default function EscenaHilosCruzados(props: { capitulo: Capitulo }) {
  return (
    <Switch fallback={<CapituloHilos />}>
      <Match when={props.capitulo === "clases"}>
        <CapituloClases />
      </Match>
      <Match when={props.capitulo === "una-vez"}>
        <CapituloUnaVez />
      </Match>
      <Match when={props.capitulo === "abanico"}>
        <CapituloAbanico />
      </Match>
      <Match when={props.capitulo === "entero"}>
        <CapituloEntero errores={false} />
      </Match>
      <Match when={props.capitulo === "errores"}>
        <CapituloEntero errores />
      </Match>
    </Switch>
  );
}
