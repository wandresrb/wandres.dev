/** @jsxImportSource @solidjs/web */
import { For, Match, Show, Switch } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import {
  trazarReceta,
  trazarTotal,
  type AlgoritmoReceta,
  type FaseReceta,
  type PasoReceta,
  type PasoTotal,
} from "@lib/study/escenas/divide-y-venceras";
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

export type Capitulo = "receta" | "total";

const ALGORITMOS: { id: AlgoritmoReceta; nombre: string }[] = [
  { id: "merge", nombre: "Merge sort" },
  { id: "quick", nombre: "Quicksort" },
];

const CODIGO: Record<
  AlgoritmoReceta,
  { texto: string; fases?: readonly FaseReceta[] }[]
> = {
  merge: [
    { texto: "función ordenar(a):" },
    { texto: "    si longitud(a) ≤ 1: devolver a" },
    { texto: "    # dividir", fases: ["dividir"] },
    { texto: "    izq, der ← las dos mitades de a", fases: ["dividir"] },
    { texto: "    # vencer", fases: ["vencer"] },
    { texto: "    izq ← ordenar(izq)", fases: ["vencer"] },
    { texto: "    der ← ordenar(der)", fases: ["vencer"] },
    { texto: "    # combinar", fases: ["combinar"] },
    { texto: "    devolver mezclar(izq, der)", fases: ["combinar"] },
  ],
  quick: [
    { texto: "función ordenar(a):" },
    { texto: "    si longitud(a) ≤ 1: devolver a" },
    { texto: "    # dividir", fases: ["dividir"] },
    { texto: "    menores, p, mayores ← repartir(a)", fases: ["dividir"] },
    { texto: "    # vencer", fases: ["vencer"] },
    { texto: "    menores ← ordenar(menores)", fases: ["vencer"] },
    { texto: "    mayores ← ordenar(mayores)", fases: ["vencer"] },
    { texto: "    # combinar: nada que hacer", fases: ["combinar"] },
    { texto: "    devolver menores, p, mayores", fases: ["combinar"] },
  ],
};

const CLASE = "escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5";
const INICIAL = "5, 2, 9, 1, 7, 3";
const EJEMPLOS = [
  { nombre: "Ya ordenado", texto: "1, 2, 3, 4, 5, 6" },
  { nombre: "Al revés", texto: "8, 7, 6, 5, 4, 3, 2, 1" },
  { nombre: "Con repetidos", texto: "4, 2, 4, 1, 2" },
];
const leer = (texto: string) =>
  leerNumeros(texto, { largoMin: 2, largoMax: 8 });
const valoresIniciales = () => {
  const l = leer(INICIAL);
  return l.ok ? l.valores : [2, 1];
};

const ALTO_FICHA = 54;
const HUECO = 22;
const ARRIBA = 20;

function Selector(props: {
  actual: () => AlgoritmoReceta;
  elegir: (a: AlgoritmoReceta) => void;
}) {
  return (
    <div role="group" aria-label="El algoritmo" class="flex flex-wrap gap-2">
      <For each={ALGORITMOS}>
        {(a) => (
          <button
            type="button"
            aria-pressed={props.actual() === a.id ? "true" : "false"}
            data-activa={props.actual() === a.id ? "" : undefined}
            class="escena-estacion min-h-11 flex-1 rounded-2xl px-3 py-2 text-sm whitespace-nowrap focus-ring"
            onClick={() => props.elegir(a.id)}
          >
            {a.nombre}
          </button>
        )}
      </For>
    </div>
  );
}

function CapituloReceta() {
  let raiz: HTMLDivElement | undefined;
  const [algoritmo, setAlgoritmo] = createSignal<AlgoritmoReceta>("merge");
  const [a, setA] = createSignal<readonly number[]>(valoresIniciales());
  const [error, setError] = createSignal("");
  const r = usarPasos<PasoReceta>(
    () => raiz,
    () => trazarReceta(a(), algoritmo()),
  );
  const paso = r.paso;
  const ancho = usarAncho(() => raiz);
  const lienzo = () => ancho() - 40;
  const n = () => paso().piezas.length;
  const celda = createMemo(() => Math.min(64, (lienzo() - 2 * HUECO) / n()));
  const grupos = createMemo(() =>
    [...new Set(paso().piezas.map((p) => p.grupo))].sort((x, y) => x - y),
  );
  const x0 = () =>
    (lienzo() - n() * celda() - (grupos().length - 1) * HUECO) / 2;
  const xDe = (pos: number, grupo: 0 | 1 | 2) =>
    x0() + pos * celda() + grupos().indexOf(grupo) * HUECO;
  const ids = createMemo(() => paso().piezas.map((p) => p.id));
  const pieza = (id: number) => paso().piezas.find((p) => p.id === id)!;
  const yDe = (id: number) => ARRIBA + (pieza(id).grupo === 1 ? -14 : 0) + 14;
  const rotulos = createMemo(() =>
    grupos()
      .filter(() => grupos().length > 1)
      .map((g) => {
        const propias = paso().piezas.filter((p) => p.grupo === g);
        const desde = Math.min(...propias.map((p) => p.pos));
        const nombre =
          g === 1
            ? "pivote"
            : algoritmo() === "merge"
              ? g === 0
                ? "izq"
                : "der"
              : g === 0
                ? "menores"
                : "mayores";
        return {
          nombre,
          x: xDe(desde, g) + (propias.length * celda()) / 2,
          ancho: propias.length * celda(),
        };
      }),
  );

  const cargar = (v: readonly number[], alg: AlgoritmoReceta) =>
    r.cargar(trazarReceta(v, alg));
  const enviar = (texto: string) => {
    const l = leer(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    setA(l.valores);
    cargar(l.valores, algoritmo());
  };
  const elegir = (alg: AlgoritmoReceta) => {
    setAlgoritmo(alg);
    cargar(a(), alg);
  };
  const lineas = () =>
    CODIGO[algoritmo()].map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.fases?.includes(paso().fase) ?? false),
    }));
  const orden = () =>
    [...paso().piezas].sort((x, y) => x.pos - y.pos).map((p) => p.valor);

  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE}>
      <Selector actual={algoritmo} elegir={elegir} />
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre="1. Dividir, comparaciones"
          valor={String(paso().enDividir)}
          activa={paso().fase === "dividir"}
        />
        <Dato
          nombre="2. Vencer"
          valor="recursión"
          activa={paso().fase === "vencer"}
        />
        <Dato
          nombre="3. Combinar, comparaciones"
          valor={String(paso().enCombinar)}
          activa={paso().fase === "combinar"}
        />
      </div>

      <svg
        role="img"
        aria-label={`Paso ${paso().fase}. Los valores van en este orden: ${lista(orden())}.`}
        viewBox={`0 0 ${lienzo()} ${ARRIBA + ALTO_FICHA + 44}`}
        class="h-auto w-full text-foreground"
      >
        <For each={ids()}>
          {(id) => (
            <Vuelo
              x={() => xDe(pieza(id).pos, pieza(id).grupo)}
              y={() => yDe(id)}
            >
              <rect
                x={2}
                width={celda() - 4}
                height={ALTO_FICHA}
                rx="10"
                stroke-width="1.5"
                data-foco={pieza(id).grupo === 1 ? "" : undefined}
                class="escena-cubeta transition-colors duration-200"
              />
              <text
                x={celda() / 2}
                y={ALTO_FICHA / 2}
                text-anchor="middle"
                dominant-baseline="central"
                class="fill-current font-mono text-[18px] font-semibold"
              >
                {pieza(id).valor}
              </text>
            </Vuelo>
          )}
        </For>
        <For each={rotulos()}>
          {(g) => (
            <g>
              <line
                x1={g.x - g.ancho / 2 + 4}
                x2={g.x + g.ancho / 2 - 4}
                y1={ARRIBA + ALTO_FICHA + 22}
                y2={ARRIBA + ALTO_FICHA + 22}
                stroke-width="2"
                class="stroke-border"
              />
              <text
                x={g.x}
                y={ARRIBA + ALTO_FICHA + 38}
                text-anchor="middle"
                class="fill-muted-foreground font-mono text-[12.5px]"
              >
                {g.nombre}
              </text>
            </g>
          )}
        </For>
      </svg>

      <CampoDatos
        etiqueta="Tu array"
        inicial={INICIAL}
        accion="Ejecutar"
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

const CODIGO_TOTAL: { texto: string; fases?: readonly PasoTotal["fase"][] }[] =
  [
    { texto: "para cada nivel de la recursión:", fases: ["nivel"] },
    { texto: "    sumar las comparaciones al dividir", fases: ["nivel"] },
    { texto: "    sumar las comparaciones al combinar", fases: ["nivel"] },
    { texto: "comparar las dos barras", fases: ["fin"] },
  ];

const ALTO_BARRA = 40;
const FILA_BARRA = 84;

function CapituloTotal() {
  let raiz: HTMLDivElement | undefined;
  const [algoritmo, setAlgoritmo] = createSignal<AlgoritmoReceta>("merge");
  const [a, setA] = createSignal<readonly number[]>(valoresIniciales());
  const [error, setError] = createSignal("");
  const r = usarPasos<PasoTotal>(
    () => raiz,
    () => trazarTotal(a(), algoritmo()),
  );
  const paso = r.paso;
  const ancho = usarAncho(() => raiz);
  const lienzo = () => ancho() - 40;
  const barras = () => [
    { nombre: "Al dividir", tramos: paso().dividir },
    { nombre: "Al combinar", tramos: paso().combinar },
  ];
  const sumaDe = (t: readonly number[]) => t.reduce((s, v) => s + v, 0);
  const tramos = (t: readonly number[]) => {
    let hecho = 0;
    return t
      .filter((v) => v > 0)
      .map((v) => {
        const x = (lienzo() * hecho) / paso().escala;
        hecho += v;
        return { x, ancho: (lienzo() * v) / paso().escala, v };
      });
  };
  const enviar = (texto: string) => {
    const l = leer(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    setA(l.valores);
    r.cargar(trazarTotal(l.valores, algoritmo()));
  };
  const elegir = (alg: AlgoritmoReceta) => {
    setAlgoritmo(alg);
    r.cargar(trazarTotal(a(), alg));
  };
  const lineas = () =>
    CODIGO_TOTAL.map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.fases?.includes(paso().fase) ?? false),
    }));

  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE}>
      <Selector actual={algoritmo} elegir={elegir} />
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre="Niveles sumados"
          valor={String(paso().dividir.length)}
          activa={paso().fase === "nivel"}
        />
        <Dato
          nombre="Comparaciones"
          valor={String(sumaDe(paso().dividir) + sumaDe(paso().combinar))}
        />
      </div>
      <svg
        role="img"
        aria-label={`Comparaciones al dividir: ${sumaDe(paso().dividir)}. Al combinar: ${sumaDe(paso().combinar)}.`}
        viewBox={`0 0 ${lienzo()} ${2 * FILA_BARRA}`}
        class="h-auto w-full text-foreground"
      >
        <For each={barras()}>
          {(b, k) => {
            const y = () => k() * FILA_BARRA;
            return (
              <g>
                <text y={y() + 16} class="fill-foreground text-[14px]">
                  {b.nombre}
                </text>
                <text
                  x={lienzo()}
                  y={y() + 16}
                  text-anchor="end"
                  class="fill-foreground font-mono text-[14px] font-semibold"
                >
                  {sumaDe(b.tramos)}
                </text>
                <rect
                  y={y() + 26}
                  width={lienzo()}
                  height={ALTO_BARRA}
                  rx="8"
                  stroke-width="1"
                  stroke-dasharray="4 3"
                  class="fill-none stroke-border"
                />
                <For each={tramos(b.tramos)}>
                  {(t) => (
                    <g>
                      <rect
                        x={t.x + 1}
                        y={y() + 26}
                        width={Math.max(1, t.ancho - 2)}
                        height={ALTO_BARRA}
                        rx="6"
                        class="fill-gold/40"
                      />
                      <Show when={t.ancho > 26}>
                        <text
                          x={t.x + t.ancho / 2}
                          y={y() + 26 + ALTO_BARRA / 2}
                          text-anchor="middle"
                          dominant-baseline="central"
                          class="fill-current font-mono text-[13px]"
                        >
                          {t.v}
                        </text>
                      </Show>
                    </g>
                  )}
                </For>
              </g>
            );
          }}
        </For>
      </svg>
      <p class="m-0 type-caption text-muted-foreground">
        Cada tramo de la barra es un nivel de la recursión.
      </p>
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

export default function EscenaReceta(props: { capitulo: Capitulo }) {
  return (
    <Switch fallback={<CapituloReceta />}>
      <Match when={props.capitulo === "total"}>
        <CapituloTotal />
      </Match>
    </Switch>
  );
}
