/** @jsxImportSource @solidjs/web */
import {
  For,
  Show,
  createEffect,
  createMemo,
  createSignal,
  flush,
  onCleanup,
} from "solid-js";
import { gsap } from "gsap";
import {
  leerAristas,
  type Arista,
  type Caja,
  type Grafo,
} from "@lib/study/escenas/alg-grafo";
import {
  REJILLA_TRAMPA,
  TRAMPA,
  colocarSeguro,
  num,
} from "@lib/study/escenas/caminos-con-negativos";
import {
  ANILLO,
  CICLO_LEJOS,
  CICLO_MENOS,
  DEPENDENCIAS,
  EJEMPLO,
  EJEMPLO_CAMBIADO,
  REJILLA_ANILLO,
  REJILLA_CAMBIADO,
  REJILLA_CICLO,
  REJILLA_DEPENDENCIAS,
  REJILLA_EJEMPLO,
  REJILLA_LEJOS,
  TEXTO_CICLO,
  TEXTO_DEPENDENCIAS,
  TEXTO_EJEMPLO,
  TEXTO_LEJOS,
  leerOrden,
  trazarCamino,
  trazarClausura,
  trazarCruz,
  trazarDiagonal,
  trazarDosCasos,
  trazarFilas,
  trazarFloyd,
  trazarInvariante,
  trazarLlenado,
  trazarMatriz,
  trazarOrdenMalo,
  trazarPermitidos,
  trazarRenumerar,
  trazarSiguiente,
  trazarSubproblemas,
  trazarVuelta,
  ver,
  type Celda,
  type PasoTablero,
  type VueloCelda,
} from "@lib/study/escenas/todos-los-pares";
import { Lateral, reducido } from "./comun";
import {
  CampoDatos,
  Dato,
  Relato,
  Vuelo,
  usarAncho,
  usarPasos,
} from "./alg-pasos";
import {
  DibujoGrafo,
  type EstadoArista,
  type EstadoVertice,
} from "./alg-grafo";
import { Selector } from "./rec-partes";

export type Capitulo =
  | "filas"
  | "matriz"
  | "permitidos"
  | "dos-casos"
  | "vuelta"
  | "cruz"
  | "orden"
  | "resuelto"
  | "siguiente"
  | "camino"
  | "renumerar"
  | "diagonal"
  | "libre"
  | "invariante"
  | "llenado"
  | "subproblema"
  | "clausura";

interface Linea {
  texto: string;
  claves?: readonly string[];
}

const FLOYD: Linea[] = [
  { texto: "función floyd_warshall(d):", claves: ["inicio"] },
  { texto: "    n ← número de vértices" },
  { texto: "    para k desde 0 hasta n − 1:", claves: ["k"] },
  { texto: "        para i desde 0 hasta n − 1:" },
  { texto: "            para j desde 0 hasta n − 1:" },
  {
    texto: "                si d[i][k] y d[k][j] no son nada:",
    claves: ["compara", "escribe"],
  },
  {
    texto: "                    si d[i][j] es nada o",
    claves: ["compara", "escribe"],
  },
  {
    texto: "                       d[i][k] + d[k][j] < d[i][j]:",
    claves: ["compara", "escribe"],
  },
  {
    texto: "                        d[i][j] ← d[i][k] + d[k][j]",
    claves: ["escribe"],
  },
  { texto: "    devolver d", claves: ["fin"] },
];

const ELEGIR_K: Linea[] = [
  { texto: "# un camino de i a j con k permitido:" },
  { texto: "# no pasa por k", claves: ["sin"] },
  { texto: "sin_k ← d_k[i][j]", claves: ["sin"] },
  { texto: "# sí pasa: dos trozos", claves: ["con"] },
  { texto: "con_k ← d_k[i][k] + d_k[k][j]", claves: ["con"] },
  { texto: "d_(k+1)[i][j] ← menor(sin_k, con_k)", claves: ["formula"] },
];

const CODIGOS: Record<Capitulo, readonly Linea[]> = {
  filas: [
    { texto: "función todos_los_pares(g):" },
    { texto: "    para cada vértice s en g:", claves: ["para"] },
    { texto: "        fila[s] ← dijkstra(g, s)", claves: ["corre"] },
    { texto: "    devolver las filas", claves: ["fin"] },
  ],
  matriz: [
    { texto: "función matriz(g):" },
    { texto: "    d ← matriz de n × n", claves: ["crear"] },
    { texto: "    d[i][i] ← 0 en cada vértice", claves: ["diagonal"] },
    { texto: "    para cada (u, v, w) en aristas:", claves: ["arista"] },
    { texto: "        d[u][v] ← w", claves: ["arista"] },
    { texto: "    lo demás ← nada", claves: ["nada"] },
    { texto: "    devolver d" },
  ],
  permitidos: [
    {
      texto: "d_k[i][j] = el menor peso de un camino de i a j",
      claves: ["def"],
    },
    { texto: "           cuyos vértices intermedios", claves: ["def"] },
    { texto: "           son todos menores que k", claves: ["def"] },
  ],
  "dos-casos": ELEGIR_K,
  vuelta: FLOYD,
  cruz: [
    { texto: "# en la vuelta de k:", claves: ["k"] },
    { texto: "d[k][k] es 0", claves: ["k"] },
    { texto: "# fila de k" },
    { texto: "d[k][k] + d[k][j] = d[k][j]", claves: ["fila"] },
    { texto: "# columna de k" },
    { texto: "d[i][k] + d[k][k] = d[i][k]", claves: ["columna"] },
    { texto: "# leer antes o después da lo mismo", claves: ["fin"] },
  ],
  orden: [
    { texto: "función mal_ordenado(d):  # el error", claves: ["inicio"] },
    { texto: "    para i desde 0 hasta n − 1:" },
    { texto: "        para j desde 0 hasta n − 1:", claves: ["celda"] },
    { texto: "            para k desde 0 hasta n − 1:", claves: ["celda"] },
    { texto: "                d[i][j] ← menor(d[i][j],", claves: ["celda"] },
    { texto: "                    d[i][k] + d[k][j])", claves: ["celda"] },
    { texto: "    devolver d", claves: ["fin"] },
  ],
  resuelto: FLOYD,
  siguiente: [
    { texto: "siguiente[u][v] ← v en cada arista", claves: ["inicio"] },
    { texto: "para k, i, j, como antes:" },
    { texto: "    si d[i][k] + d[k][j] < d[i][j]:", claves: ["copia"] },
    { texto: "        d[i][j] ← d[i][k] + d[k][j]", claves: ["copia"] },
    { texto: "        siguiente[i][j] ← siguiente[i][k]", claves: ["copia"] },
    { texto: "devolver d, siguiente", claves: ["fin"] },
  ],
  camino: [
    { texto: "función camino(siguiente, i, j):", claves: ["inicio"] },
    { texto: "    resultado ← lista con i", claves: ["inicio"] },
    { texto: "    mientras i ≠ j:", claves: ["salta"] },
    { texto: "        i ← siguiente[i][j]", claves: ["salta"] },
    { texto: "        agregar i a resultado", claves: ["salta"] },
    { texto: "    devolver resultado", claves: ["fin"] },
  ],
  renumerar: FLOYD,
  diagonal: [
    ...FLOYD.slice(0, 3),
    { texto: "        ...las tres vueltas de siempre", claves: ["k"] },
    { texto: "    para i desde 0 hasta n − 1:", claves: ["diagonal", "avisa"] },
    { texto: "        si d[i][i] < 0:", claves: ["diagonal", "avisa"] },
    {
      texto: '            devolver "hay un ciclo negativo"',
      claves: ["avisa"],
    },
    { texto: "    devolver d", claves: ["fin"] },
  ],
  libre: FLOYD,
  invariante: [
    {
      texto: "antes de la vuelta k, d[i][j] es el menor peso",
      claves: ["inicio", "k", "fin"],
    },
    { texto: "entre los caminos de i a j", claves: ["inicio", "k", "fin"] },
    {
      texto: "cuyos intermedios son todos menores que k",
      claves: ["inicio", "k", "fin"],
    },
  ],
  llenado: FLOYD,
  subproblema: [
    { texto: "# Bellman-Ford", claves: ["aristas"] },
    { texto: "subproblema: cuántas aristas usa", claves: ["aristas"] },
    { texto: "" },
    { texto: "# Floyd-Warshall", claves: ["vertices"] },
    { texto: "subproblema: qué vértices hay en medio", claves: ["vertices"] },
  ],
  clausura: [
    { texto: "función alcanza(a):", claves: ["inicio"] },
    { texto: "    para k desde 0 hasta n − 1:", claves: ["k"] },
    { texto: "        para i desde 0 hasta n − 1:", claves: ["k"] },
    { texto: "            para j desde 0 hasta n − 1:", claves: ["k"] },
    { texto: "                si a[i][k] y a[k][j]:", claves: ["k"] },
    { texto: "                    a[i][j] ← verdadero", claves: ["k"] },
    { texto: "    devolver a" },
  ],
};

interface Variante {
  id: string;
  nombre: string;
  grafo: Grafo;
  rejilla?: Record<string, readonly [number, number]>;
}

const LEER = {
  dirigido: true,
  pesos: "si",
  maxVertices: 6,
  maxAristas: 12,
  pesoMin: -30,
  pesoMax: 30,
} as const;

const DEL_TEMA: Variante = {
  id: "tema",
  nombre: "El del tema",
  grafo: EJEMPLO,
  rejilla: REJILLA_EJEMPLO,
};

const VARIANTES: Partial<
  Record<Capitulo, { etiqueta: string; opciones: readonly Variante[] }>
> = {
  filas: {
    etiqueta: "El grafo",
    opciones: [
      DEL_TEMA,
      {
        id: "atajo",
        nombre: "Un atajo negativo",
        grafo: TRAMPA,
        rejilla: REJILLA_TRAMPA,
      },
    ],
  },
  orden: {
    etiqueta: "El grafo",
    opciones: [
      {
        id: "cambiado",
        nombre: "El del tema con 2 y 3 cambiados",
        grafo: EJEMPLO_CAMBIADO,
        rejilla: REJILLA_CAMBIADO,
      },
      DEL_TEMA,
    ],
  },
  diagonal: {
    etiqueta: "El grafo",
    opciones: [
      { ...DEL_TEMA, nombre: "Aristas negativas, sin ciclo" },
      {
        id: "ciclo",
        nombre: "Ciclo que resta",
        grafo: CICLO_MENOS,
        rejilla: REJILLA_CICLO,
      },
      {
        id: "lejos",
        nombre: "Ciclo lejos del 0",
        grafo: CICLO_LEJOS,
        rejilla: REJILLA_LEJOS,
      },
    ],
  },
};

const NOTAS: Record<Capitulo, string> = {
  filas:
    "Cada fila es lo que sale de un vértice. Un borde punteado es una celda equivocada.",
  matriz: "Fila: de dónde sale. Columna: adónde llega.",
  permitidos:
    "Toca una celda para seguirla. Los vértices punteados no se pueden usar en medio.",
  "dos-casos":
    "Toca una celda y elige k. El camino punteado es el que se pierde o no alcanza.",
  vuelta: "La franja es la cruz de k. Lo que tiene ∞ en la cruz se apaga.",
  cruz: "La franja es la cruz de k: su fila y su columna.",
  orden: "Un borde punteado es una celda que quedó mal.",
  resuelto: "La marca en la esquina es una celda que esta vuelta mejoró.",
  siguiente:
    "Cada celda dice a qué vértice saltar primero. Un punto es una celda sin camino.",
  camino: "Toca otra celda para leer otro camino. La matriz es siguiente.",
  renumerar:
    "Las vueltas cambian con el orden. Mira cuántas celdas mejora cada una.",
  diagonal: "El borde punteado marca la diagonal.",
  libre: "Pesos enteros de −30 a 30, hasta 6 vértices y 12 aristas.",
  invariante:
    "La fuerza bruta prueba todos los caminos sin repetir vértices, aparte de la matriz.",
  llenado: "Seis vértices en un anillo: casi no hay aristas.",
  subproblema: "Cambia de subproblema y compara las matrices de en medio.",
  clausura: "«sí»: se puede llegar. Un punto: no se puede.",
};

const REJILLAS: Record<string, Variante["rejilla"]> = {
  [TEXTO_EJEMPLO]: REJILLA_EJEMPLO,
  [TEXTO_CICLO]: REJILLA_CICLO,
  [TEXTO_LEJOS]: REJILLA_LEJOS,
  [TEXTO_DEPENDENCIAS]: REJILLA_DEPENDENCIAS,
};

const NOTA = "m-0 type-caption text-muted-foreground";
const CEL_MAX = 76;
const ALTO_MIN = 44;
const ALTO_MAX = 56;
const IZQUIERDA = 30;
const DERECHA = 4;
const CABEZA = 28;
const ANCHO_DOBLE = 600;

const textoCelda = (
  p: PasoTablero,
  vertices: readonly string[],
  i: number,
  j: number,
) => {
  const v = p.d[i]?.[j] ?? null;
  if (p.formato === "alcanza") return v === null ? "·" : "sí";
  if (p.formato === "vertice") return v === null ? "·" : (vertices[v] ?? "·");
  return ver(v);
};

const esta = (lista: readonly Celda[], i: number, j: number) =>
  lista.some(([a, b]) => a === i && b === j);

function Ficha(props: {
  vuelo: () => VueloCelda | undefined;
  origen: (c: Celda) => { x: number; y: number };
  destino: () => { x: number; y: number } | undefined;
  retraso: number;
}) {
  let pieza: SVGGElement | undefined;
  let linea: gsap.core.Timeline | undefined;
  const texto = () => props.vuelo()?.texto ?? "";
  createEffect(
    () => {
      const v = props.vuelo();
      return { v, a: v && props.origen(v.desde), b: props.destino() };
    },
    ({ v, a, b }, antes) => {
      if (antes && antes.v === v) return;
      linea?.kill();
      if (!pieza) return;
      if (!a || !b || reducido()) {
        gsap.set(pieza, { opacity: 0 });
        return;
      }
      linea = gsap
        .timeline({ delay: props.retraso })
        .set(pieza, { x: a.x, y: a.y, opacity: 1 })
        .to(pieza, { x: b.x, y: b.y, duration: 0.5, ease: "power2.inOut" })
        .to(pieza, { opacity: 0, duration: 0.2 });
    },
    { defer: true },
  );
  onCleanup(() => linea?.kill());
  return (
    <g ref={pieza} opacity="0" aria-hidden="true">
      <rect
        x={-(texto().length * 4.5 + 7)}
        y={-12}
        width={texto().length * 9 + 14}
        height={24}
        rx="12"
        stroke-width="1.5"
        class="fill-background stroke-foreground"
      />
      <text
        text-anchor="middle"
        dominant-baseline="central"
        class="fill-foreground font-mono text-[14px] font-semibold"
      >
        {texto()}
      </text>
    </g>
  );
}

function CeldaMatriz(props: {
  i: number;
  j: number;
  x: () => number;
  y: () => number;
  ancho: () => number;
  alto: () => number;
  paso: () => PasoTablero;
  vertices: () => readonly string[];
  alElegir: ((c: Celda) => void) | undefined;
}) {
  let onda: SVGRectElement | undefined;
  const { i, j } = props;
  const p = props.paso;
  const texto = () => textoCelda(p(), props.vertices(), i, j);
  const oculta = () => esta(p().ocultas, i, j);
  const foco = () => p().celda?.[0] === i && p().celda?.[1] === j;
  const lee = () => esta(p().lee, i, j);
  const mala = () => esta(p().malas, i, j);
  const nueva = () => esta(p().cambiadas, i, j);
  const fuera = () => {
    const k = p().k;
    if (k === i || k === j) return false;
    return p().filasFuera.includes(i) || p().columnasFuera.includes(j);
  };
  createEffect(
    () => texto(),
    () => {
      if (!onda || reducido()) return;
      gsap.fromTo(onda, { opacity: 0.8 }, { opacity: 0, duration: 0.7 });
    },
    { defer: true },
  );
  onCleanup(() => onda && gsap.killTweensOf(onda));
  const elegir = () => props.alElegir?.([i, j]);
  const nombre = () =>
    `Celda ${props.vertices()[i]}, ${props.vertices()[j]}: ${oculta() ? "vacía" : texto()}`;
  return (
    <g
      role={props.alElegir ? "button" : undefined}
      tabindex={props.alElegir ? 0 : undefined}
      aria-label={props.alElegir ? nombre() : undefined}
      aria-pressed={
        props.alElegir ? (foco() ? "true" : "false") : undefined
      }
      onClick={elegir}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          elegir();
        }
      }}
      class={[
        "transition-opacity duration-200",
        { "opacity-30": fuera() },
        props.alElegir ? "cursor-pointer focus-ring" : "",
      ]}
    >
      <rect
        x={props.x() + 2}
        y={props.y() + 2}
        width={props.ancho() - 4}
        height={props.alto() - 4}
        rx="9"
        stroke-width="1.5"
        data-foco={foco() ? "" : undefined}
        class="escena-cubeta transition-colors duration-200"
      />
      <rect
        ref={onda}
        x={props.x() + 2}
        y={props.y() + 2}
        width={props.ancho() - 4}
        height={props.alto() - 4}
        rx="9"
        opacity="0"
        class="fill-gold"
      />
      <Show when={p().diagonal && i === j && !mala()}>
        <rect
          x={props.x() + 5}
          y={props.y() + 5}
          width={props.ancho() - 10}
          height={props.alto() - 10}
          rx="7"
          fill="none"
          stroke-width="1.5"
          stroke-dasharray="4 4"
          class="stroke-muted-foreground"
        />
      </Show>
      <Show when={lee()}>
        <rect
          x={props.x() + 3}
          y={props.y() + 3}
          width={props.ancho() - 6}
          height={props.alto() - 6}
          rx="8"
          fill="none"
          stroke-width="2.5"
          class="stroke-foreground"
        />
      </Show>
      <Show when={mala()}>
        <rect
          x={props.x() + 3}
          y={props.y() + 3}
          width={props.ancho() - 6}
          height={props.alto() - 6}
          rx="8"
          fill="none"
          stroke-width="2.5"
          stroke-dasharray="5 4"
          class="stroke-destructive"
        />
      </Show>
      <Show when={nueva() && !oculta()}>
        <path
          d={`M${props.x() + props.ancho() - 17} ${props.y() + 6} h11 v11 Z`}
          class="fill-foreground"
        />
      </Show>
      <text
        x={props.x() + props.ancho() / 2}
        y={props.y() + props.alto() / 2}
        text-anchor="middle"
        dominant-baseline="central"
        class={[
          "font-mono font-semibold",
          texto().length > 3 ? "text-[13px]" : "text-[16px]",
          mala()
            ? "fill-destructive"
            : p().formato !== "peso" && texto() === "·"
              ? "fill-muted-foreground"
              : "fill-foreground",
        ]}
      >
        {oculta() ? "" : texto()}
      </text>
    </g>
  );
}

function Tablilla(props: {
  paso: () => PasoTablero;
  vertices: () => readonly string[];
  alElegir: ((c: Celda) => void) | undefined;
}) {
  let caja: HTMLDivElement | undefined;
  const ancho = usarAncho(() => caja, 340);
  const p = props.paso;
  const n = () => props.vertices().length;
  const cel = createMemo(() =>
    Math.min(CEL_MAX, (ancho() - IZQUIERDA - DERECHA) / n()),
  );
  const alto = createMemo(() =>
    Math.min(ALTO_MAX, Math.max(ALTO_MIN, cel() * 0.72)),
  );
  const x0 = () => (ancho() - IZQUIERDA - cel() * n()) / 2 + IZQUIERDA;
  const xDe = (j: number) => x0() + j * cel();
  const yDe = (i: number) => CABEZA + i * alto();
  const altoTotal = () => CABEZA + n() * alto() + 4;
  const centro = ([i, j]: Celda) => ({
    x: xDe(j) + cel() / 2,
    y: yDe(i) + alto() / 2,
  });
  const k = () => p().k;
  const conCruz = () => k() !== null;
  const posK = () => k() ?? 0;
  const indices = createMemo(() => Array.from({ length: n() }, (_, t) => t));
  const vuelo = (t: number) => () => p().vuelos[t];
  const destino = () => {
    const c = p().celda;
    return c ? centro(c) : undefined;
  };
  const resumen = () =>
    `Matriz de ${n()} por ${n()}${k() === null ? "" : `, con k = ${props.vertices()[k()!]}`}. ${indices()
      .map(
        (i) =>
          `Fila ${props.vertices()[i]}: ${indices()
            .map((j) =>
              esta(p().ocultas, i, j)
                ? "vacía"
                : textoCelda(p(), props.vertices(), i, j),
            )
            .join(", ")}`,
      )
      .join(". ")}.`;
  return (
    <div ref={caja} class="w-full">
      <svg
        role={props.alElegir ? "group" : "img"}
        aria-label={resumen()}
        viewBox={`0 0 ${ancho()} ${altoTotal()}`}
        class="block h-auto w-full text-foreground"
      >
        <g
          class={[
            "transition-opacity duration-200",
            { "opacity-0": !conCruz() },
          ]}
        >
          <Vuelo x={() => 0} y={() => yDe(posK())}>
            <rect
              x={x0() - IZQUIERDA + 2}
              y={0}
              width={cel() * n() + IZQUIERDA - 2}
              height={alto()}
              rx="10"
              class="fill-foreground/10"
            />
          </Vuelo>
          <Vuelo x={() => xDe(posK())} y={() => 0}>
            <rect
              x={0}
              y={2}
              width={cel()}
              height={altoTotal() - 4}
              rx="10"
              class="fill-foreground/10"
            />
          </Vuelo>
        </g>
        <For each={indices()} keyed={false}>
          {(t) => (
            <>
              <text
                x={xDe(t()) + cel() / 2}
                y={17}
                text-anchor="middle"
                class={[
                  "font-mono text-[14px]",
                  t() === k()
                    ? "fill-foreground font-bold"
                    : "fill-muted-foreground",
                ]}
              >
                {props.vertices()[t()]}
              </text>
              <text
                x={x0() - 6}
                y={yDe(t()) + alto() / 2}
                text-anchor="end"
                dominant-baseline="central"
                class={[
                  "font-mono text-[14px]",
                  t() === k()
                    ? "fill-foreground font-bold"
                    : "fill-muted-foreground",
                ]}
              >
                {props.vertices()[t()]}
              </text>
            </>
          )}
        </For>
        <For each={indices()}>
          {(i) => (
            <For each={indices()}>
              {(j) => (
                <CeldaMatriz
                  i={i}
                  j={j}
                  x={() => xDe(j)}
                  y={() => yDe(i)}
                  ancho={cel}
                  alto={alto}
                  paso={p}
                  vertices={props.vertices}
                  alElegir={props.alElegir}
                />
              )}
            </For>
          )}
        </For>
        <Ficha vuelo={vuelo(0)} origen={centro} destino={destino} retraso={0} />
        <Ficha
          vuelo={vuelo(1)}
          origen={centro}
          destino={destino}
          retraso={0.12}
        />
      </svg>
    </div>
  );
}

const tramos = (ruta: readonly string[]) =>
  new Set(ruta.slice(1).map((v, t) => `${ruta[t]}>${v}`));

export default function EscenaIntermedio(props: { capitulo: Capitulo }) {
  const c = props.capitulo;
  let raiz: HTMLDivElement | undefined;
  const opciones = VARIANTES[c];
  const inicial = (): Variante =>
    opciones?.opciones[0] ??
    (c === "llenado"
      ? { id: "", nombre: "", grafo: ANILLO, rejilla: REJILLA_ANILLO }
      : c === "clausura"
        ? {
            id: "",
            nombre: "",
            grafo: DEPENDENCIAS,
            rejilla: REJILLA_DEPENDENCIAS,
          }
        : DEL_TEMA);
  const [variante, setVariante] = createSignal(inicial().id);
  const [g, setG] = createSignal(inicial().grafo);
  const [rejilla, setRejilla] = createSignal(inicial().rejilla);
  const [celda, setCelda] = createSignal<Celda>([0, 3]);
  const [k, setK] = createSignal(c === "dos-casos" ? 2 : 1);
  const [bucle, setBucle] = createSignal<"i" | "k">("i");
  const [sub, setSub] = createSignal<"vertices" | "aristas">("vertices");
  const [orden, setOrden] = createSignal<readonly number[]>([3, 1, 0, 2]);
  const [error, setError] = createSignal("");

  const correr = (): PasoTablero[] => {
    const [i, j] = celda();
    switch (c) {
      case "filas":
        return trazarFilas(g());
      case "matriz":
        return trazarMatriz(g());
      case "permitidos":
        return trazarPermitidos(g(), i, j);
      case "dos-casos":
        return trazarDosCasos(g(), i, j, k());
      case "vuelta":
        return trazarVuelta(g(), k());
      case "cruz":
        return trazarCruz(g(), k());
      case "orden":
        return bucle() === "i"
          ? trazarOrdenMalo(g())
          : trazarFloyd(g(), { detalle: () => "mejoras" });
      case "resuelto":
        return trazarFloyd(g(), {
          detalle: () => "mejoras",
          preguntar: (x) => x > 0,
        });
      case "siguiente":
        return trazarSiguiente(g());
      case "camino":
        return trazarCamino(g(), i, j);
      case "renumerar":
        return trazarRenumerar(g(), orden());
      case "diagonal":
        return trazarDiagonal(g());
      case "libre":
        return trazarFloyd(g(), { detalle: () => "mejoras", diagonal: true });
      case "invariante":
        return trazarInvariante(g());
      case "llenado":
        return trazarLlenado(g());
      case "subproblema":
        return trazarSubproblemas(g(), sub());
      case "clausura":
        return trazarClausura(g());
    }
  };

  const r = usarPasos<PasoTablero>(() => raiz, correr);
  const paso = r.paso;
  const lanzar = () => r.cargar(correr());
  const ancho = usarAncho(() => raiz);
  const doble = () => ancho() >= ANCHO_DOBLE;
  const vertices = () => g().vertices;

  const alto = () => (g().vertices.length > 4 ? 270 : 240);
  const colocacion = (m: Caja) => colocarSeguro(g(), rejilla(), m);

  const extremos = () => {
    const p = paso();
    const cel = p.celda;
    if (!cel || p.formato === "vertice") return { i: undefined, j: undefined };
    return { i: vertices()[cel[0]], j: vertices()[cel[1]] };
  };
  const vertice = (v: string): EstadoVertice => {
    const p = paso();
    const lugar = vertices().indexOf(v);
    const esK = p.k !== null && vertices()[p.k] === v;
    const { i, j } = extremos();
    const permitido = p.permitidos?.includes(lugar) ?? false;
    const nota = esK
      ? "k"
      : v === i && v === j
        ? "i=j"
        : v === i
          ? "i"
          : v === j
            ? "j"
            : undefined;
    const enCiclo = p.ciclo.includes(v);
    return {
      tono: enCiclo
        ? "alerta"
        : esK || p.foco === v
          ? "foco"
          : permitido
            ? "hecho"
            : p.prohibir && v !== i && v !== j
              ? "apagado"
              : "normal",
      nota,
      resaltado: esK || p.foco === v,
      detalle: esK ? "es k" : permitido ? "permitido en medio" : "",
    };
  };
  const arista = (a: Arista): EstadoArista => {
    const p = paso();
    const rotulo = a.peso === undefined ? undefined : num(a.peso);
    const base = rotulo === undefined ? {} : { rotulo };
    const clave = `${a.a}>${a.b}`;
    if (
      p.ciclo.some(
        (u, t) => u === a.a && p.ciclo[(t + 1) % p.ciclo.length] === a.b,
      )
    )
      return { ...base, tono: "alerta", resaltada: true };
    if (tramos(p.rutaNueva).has(clave))
      return p.mejora === false
        ? { ...base, tono: "apagada" }
        : { ...base, tono: "foco", resaltada: true };
    if (tramos(p.ruta).has(clave))
      return p.mejora
        ? { ...base, tono: "apagada" }
        : { ...base, tono: "hecha" };
    return base;
  };

  const codigo = () => (c === "orden" && bucle() === "k" ? FLOYD : CODIGOS[c]);
  const lineas = () =>
    codigo().map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.claves?.includes(paso().clave) ?? false),
    }));

  const elegirVariante = (id: string) => {
    const v = opciones?.opciones.find((o) => o.id === id);
    if (!v) return;
    setVariante(id);
    setG(v.grafo);
    setRejilla(v.rejilla);
    flush();
    lanzar();
  };
  const elegirCelda = (x: Celda) => {
    setCelda(x);
    flush();
    lanzar();
  };
  const enviar = (texto: string) => {
    const l = leerAristas(
      texto,
      c === "clausura" ? { ...LEER, pesos: "no" } : LEER,
    );
    if (!l.ok) return setError(l.error);
    setError("");
    setG(l.grafo);
    setRejilla(REJILLAS[texto]);
    flush();
    lanzar();
  };
  const enviarOrden = (texto: string) => {
    const l = leerOrden(texto, g().vertices.length);
    if (!l.ok) return setError(l.error);
    setError("");
    setOrden(l.orden);
    flush();
    lanzar();
  };

  const conK = c === "dos-casos" || c === "vuelta" || c === "cruz";
  const conCelda = c === "permitidos" || c === "dos-casos" || c === "camino";

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <Show when={opciones}>
        {(o) => (
          <Selector
            etiqueta={o().etiqueta}
            opciones={o().opciones.map(({ id, nombre }) => ({ id, nombre }))}
            valor={variante}
            alElegir={elegirVariante}
          />
        )}
      </Show>
      <Show when={c === "orden"}>
        <Selector
          etiqueta="Qué bucle va por fuera"
          opciones={[
            { id: "i", nombre: "i, y k por dentro" },
            { id: "k", nombre: "k, como debe ser" },
          ]}
          valor={bucle}
          alElegir={(v) => {
            setBucle(v);
            flush();
            lanzar();
          }}
        />
      </Show>
      <Show when={c === "subproblema"}>
        <Selector
          etiqueta="El subproblema"
          opciones={[
            { id: "vertices", nombre: "Vértices en medio" },
            { id: "aristas", nombre: "Número de aristas" },
          ]}
          valor={sub}
          alElegir={(v) => {
            setSub(v);
            flush();
            lanzar();
          }}
        />
      </Show>
      <Show when={conK}>
        <Selector
          etiqueta="El valor de k"
          opciones={vertices().map((v, t) => ({ id: String(t), nombre: v }))}
          valor={() => String(k())}
          alElegir={(v) => {
            setK(Number(v));
            flush();
            lanzar();
          }}
        />
      </Show>

      <div class="flex flex-wrap items-stretch gap-2">
        <For each={paso().datos} keyed={false}>
          {(d) => (
            <Dato nombre={d().nombre} valor={d().valor} activa={d().activa} />
          )}
        </For>
      </div>

      <div
        class={
          doble()
            ? "grid grid-cols-2 items-center gap-4"
            : "flex flex-col gap-3"
        }
      >
        <DibujoGrafo
          grafo={g}
          alto={alto}
          colocacion={colocacion}
          descripcion={() =>
            `Grafo dirigido de ${vertices().length} vértices y ${g().aristas.length} aristas.${
              paso().ruta.length > 1
                ? ` Camino: ${paso().ruta.join(", ")}.`
                : ""
            }`
          }
          vertice={vertice}
          arista={arista}
        />
        <Tablilla
          paso={paso}
          vertices={vertices}
          alElegir={conCelda ? elegirCelda : undefined}
        />
      </div>

      <p class={NOTA}>{NOTAS[c]}</p>

      <Show when={c === "matriz" || c === "libre" || c === "clausura"}>
        <CampoDatos
          etiqueta={
            c === "clausura"
              ? "Tus dependencias, como a->b"
              : "Tu grafo: aristas con peso, como a->b 4"
          }
          inicial={c === "clausura" ? TEXTO_DEPENDENCIAS : TEXTO_EJEMPLO}
          accion="Ejecutar"
          error={error}
          alEnviar={enviar}
          ejemplos={
            c === "clausura"
              ? [
                  { nombre: "Cadena", texto: "a->b, b->c, c->d" },
                  {
                    nombre: "Dependencia circular",
                    texto: "a->b, b->c, c->a, c->d",
                  },
                ]
              : [
                  { nombre: "El del tema", texto: TEXTO_EJEMPLO },
                  { nombre: "Con ciclo negativo", texto: TEXTO_CICLO },
                  { nombre: "Sin conexión", texto: TEXTO_LEJOS },
                ]
          }
        />
      </Show>
      <Show when={c === "renumerar"}>
        <CampoDatos
          etiqueta="Tu orden de los vértices"
          inicial="3, 1, 0, 2"
          accion="Ejecutar"
          error={error}
          alEnviar={enviarOrden}
          ejemplos={[
            { nombre: "Natural", texto: "0, 1, 2, 3" },
            { nombre: "Al revés", texto: "3, 2, 1, 0" },
            { nombre: "Desde el 2", texto: "2, 3, 0, 1" },
          ]}
        />
      </Show>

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
