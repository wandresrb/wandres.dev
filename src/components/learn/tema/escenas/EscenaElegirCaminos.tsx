/** @jsxImportSource solid-js */
import {
  For,
  Index,
  Match,
  Show,
  Switch,
  batch,
  createMemo,
  createSignal,
} from "solid-js";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import {
  leerAristas,
  type Caja,
  type Grafo,
} from "@lib/study/escenas/alg-grafo";
import { miles } from "@lib/study/escenas/bfs";
import {
  colocarSeguro,
  num,
  trazarCuentas,
  trazarElegir,
  vector,
  type FilaAlgoritmo,
  type PasoCuentas,
  type PasoElegir,
  type Rasgos,
} from "@lib/study/escenas/caminos-con-negativos";
import { Lateral } from "./comun";
import { CampoDatos, Dato, Relato, usarAncho, usarPasos } from "./alg-pasos";
import { DibujoGrafo } from "./alg-grafo";

export type Capitulo = "decide" | "cuentas";

const LEER = {
  dirigido: true,
  maxVertices: 6,
  maxAristas: 9,
  pesoMin: -30,
  pesoMax: 30,
} as const;

const TEXTO_INICIAL = "0->1 5, 1->2 2, 2->3 -1, 3->1 1";

const EJEMPLOS = [
  { nombre: "Sin pesos", texto: "a->b, a->c, b->d, c->d, d->a" },
  { nombre: "Negativos, sin ciclos", texto: "0->1 3, 0->2 5, 2->1 -4, 1->3 2" },
  {
    nombre: "Pesos ≥ 0, con ciclo",
    texto: "0->1 4, 1->2 1, 2->0 2, 1->3 5, 0->3 7",
  },
  { nombre: "Negativos y ciclo", texto: TEXTO_INICIAL },
  { nombre: "Ciclo negativo", texto: "0->1 5, 1->2 2, 2->3 -4, 3->1 1" },
];

const leer = (texto: string): Grafo => {
  const l = leerAristas(texto, LEER);
  if (!l.ok) throw new Error(l.error);
  return l.grafo;
};

const PESOS: Record<Rasgos["pesos"], string> = {
  sin: "Sin pesos",
  iguales: "Iguales",
  "no-negativos": "≥ 0",
  negativos: "Negativos",
};

const CODIGO = [
  "función elegir(g):",
  "    si no tiene pesos o son iguales:",
  "        devolver BFS",
  "    si no tiene ciclos dirigidos:",
  "        devolver orden topológico",
  "    si todos los pesos son ≥ 0:",
  "        devolver Dijkstra",
  "    devolver Bellman-Ford",
];

const lineasDeEleccion = (p: PasoElegir, retenida: boolean) => {
  const activas = new Set<number>(
    p.fase === "peldano"
      ? p.visibles === 4
        ? [7]
        : [2 * p.visibles - 1, 2 * p.visibles]
      : p.fase === "pesos"
        ? [1, 5]
        : p.fase === "ciclos"
          ? [3]
          : [],
  );
  return CODIGO.map((texto, k) => ({
    texto,
    activa: !retenida && activas.has(k),
  }));
};

const veredicto = (f: FilaAlgoritmo) => {
  if (f.ciclo) return "Avisa del ciclo";
  if (!f.d) return "No hay orden";
  if (f.acierta) return f.puede ? "Acierta" : "Acierta por suerte";
  return "Se equivoca, sin avisar";
};

function Peldano(props: {
  fila: () => FilaAlgoritmo;
  grafo: () => Grafo;
  vista: () => boolean;
  activo: () => boolean;
}) {
  return (
    <li
      data-activa={props.activo() ? "" : undefined}
      class="escena-estacion flex flex-col gap-0.5 rounded-2xl px-4 py-2"
    >
      <div class="flex flex-wrap items-baseline justify-between gap-x-3">
        <span class="font-semibold">{props.fila().nombre}</span>
        <span class="font-mono text-[13px] text-muted-foreground">
          {props.fila().costo}
        </span>
      </div>
      <span class="type-caption text-muted-foreground">
        {props.fila().condicion}
      </span>
      <Show when={props.vista()}>
        <div class="flex flex-wrap items-baseline justify-between gap-x-3 font-mono text-[13px]">
          <span>
            {props.fila().d ? vector(props.grafo(), props.fila().d!) : "—"}
          </span>
          <span class="type-caption font-semibold">
            {veredicto(props.fila())}
          </span>
        </div>
        <span class="type-caption text-muted-foreground">
          {props.fila().miradas} aristas miradas
        </span>
      </Show>
    </li>
  );
}

function Decide() {
  let raiz: HTMLDivElement | undefined;
  const [g, setG] = createSignal(leer(TEXTO_INICIAL));
  const [error, setError] = createSignal("");
  const r = usarPasos<PasoElegir>(
    () => raiz,
    () => trazarElegir(g(), g().vertices[0]!),
  );
  const paso = r.paso;
  const enviar = (texto: string) => {
    const l = leerAristas(texto, LEER);
    if (!l.ok) return setError(l.error);
    setError("");
    batch(() => {
      setG(l.grafo);
      r.cargar(trazarElegir(l.grafo, l.grafo.vertices[0]!));
    });
  };
  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre="¿Cómo son los pesos?"
          valor={PESOS[paso().rasgos.pesos]}
          activa={paso().fase === "pesos"}
        />
        <Dato
          nombre="¿Tiene ciclos dirigidos?"
          valor={
            paso().fase === "pesos" ? "—" : paso().rasgos.dag ? "No" : "Sí"
          }
          activa={paso().fase === "ciclos"}
        />
      </div>
      <DibujoGrafo
        grafo={g}
        alto={(w) => (w < 480 ? 240 : 260)}
        colocacion={(m: Caja) => colocarSeguro(g(), undefined, m)}
        descripcion={() =>
          `Grafo de ${g().vertices.length} vértices y ${g().aristas.length} aristas.`
        }
        arista={(a) => ({
          rotulo: a.peso === undefined ? undefined : num(a.peso),
        })}
      />
      <ol
        aria-label="Los cuatro algoritmos, del más barato al más general"
        class="m-0 flex list-none flex-col gap-2 p-0"
      >
        <Index each={paso().filas}>
          {(f, k) => (
            <Peldano
              fila={f}
              grafo={g}
              vista={() => paso().visibles > k}
              activo={() =>
                paso().elegido
                  ? paso().elegido === f().id
                  : paso().visibles === k + 1
              }
            />
          )}
        </Index>
      </ol>
      <p class="m-0 type-caption text-muted-foreground">
        Cada algoritmo corre de verdad sobre este grafo, desde {g().vertices[0]}
        ; Dijkstra, con marca de fijado. Aristas miradas es lo que contó su
        ejecución.
      </p>
      <CampoDatos
        etiqueta="Tu grafo: a->b, o a->b 4 con pesos"
        inicial={TEXTO_INICIAL}
        accion="Decidir"
        error={error}
        alEnviar={enviar}
        ejemplos={EJEMPLOS}
      />
      <Lateral
        ancla={() => raiz}
        codigo={() => lineasDeEleccion(paso(), Boolean(r.espera()))}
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

const FILA = 62;
const MARGEN = 4;

function Barras(props: { paso: () => PasoCuentas }) {
  let caja: HTMLDivElement | undefined;
  const ancho = usarAncho(() => caja, 640);
  const mayor = createMemo(() =>
    Math.max(...props.paso().filas.map((f) => f.cuenta)),
  );
  const largo = (cuenta: number) =>
    Math.max(3, (cuenta / mayor()) * (ancho() - 2 * MARGEN));
  return (
    <div ref={caja} class="w-full">
      <svg
        role="img"
        aria-label={props
          .paso()
          .filas.slice(0, props.paso().visibles)
          .map((f) => `${f.nombre}: ${miles(f.cuenta)} pasos`)
          .join("; ")}
        viewBox={`0 0 ${ancho()} ${FILA * 4}`}
        class="block h-auto w-full text-foreground"
      >
        <For each={[0, 1, 2, 3]}>
          {(k) => {
            const fila = () => props.paso().filas[k]!;
            const vista = () => props.paso().visibles > k;
            const ultima = () => props.paso().visibles === k + 1;
            return (
              <g transform={`translate(0 ${k * FILA})`}>
                <text
                  x={MARGEN}
                  y={15}
                  class="fill-foreground text-[14px] font-semibold"
                >
                  {fila().nombre}
                </text>
                <text
                  x={ancho() - MARGEN}
                  y={15}
                  text-anchor="end"
                  class="fill-foreground font-mono text-[14px] font-semibold"
                >
                  {vista() ? miles(fila().cuenta) : "?"}
                </text>
                <text
                  x={MARGEN}
                  y={32}
                  class="fill-muted-foreground text-[12px]"
                >
                  {fila().situacion}
                </text>
                <rect
                  x={MARGEN}
                  y={40}
                  width={ancho() - 2 * MARGEN}
                  height={10}
                  rx="5"
                  class="escena-cubeta"
                />
                <rect
                  x={MARGEN}
                  y={40}
                  width={vista() ? largo(fila().cuenta) : 0}
                  height={10}
                  rx="5"
                  class={`transition-[width] duration-500 motion-reduce:transition-none ${
                    ultima() ? "fill-gold" : "fill-foreground/55"
                  }`}
                />
              </g>
            );
          }}
        </For>
      </svg>
    </div>
  );
}

const CODIGO_CUENTAS = [
  "función pasos(V, E):",
  "    sin pesos: V + E",
  "    pesos ≥ 0: (V + E) × ⌈log₂ V⌉",
  "    negativos y ciclos: V × E",
  "    negativos sin ciclos: V + E",
];

function Cuentas() {
  let raiz: HTMLDivElement | undefined;
  const [par, setPar] = createSignal<readonly [number, number]>([1000, 10000]);
  const [error, setError] = createSignal("");
  const r = usarPasos<PasoCuentas>(
    () => raiz,
    () => trazarCuentas(1000, 10000),
  );
  const paso = r.paso;
  const enviar = (texto: string) => {
    const l = leerNumeros(texto, {
      min: 2,
      max: 1000000,
      largoMin: 2,
      largoMax: 2,
    });
    if (!l.ok) return setError(l.error);
    const [V, E] = l.valores as [number, number];
    setError("");
    batch(() => {
      setPar([V, E]);
      r.cargar(trazarCuentas(V, E));
    });
  };
  const veces = () => {
    const [V, E] = par();
    return Math.round((V * E) / (V + E));
  };
  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="V" valor={miles(par()[0])} />
        <Dato nombre="E" valor={miles(par()[1])} />
        <Dato nombre="⌈log₂ V⌉" valor={String(paso().log)} />
        <Dato nombre="Bellman-Ford entre BFS" valor={`× ${miles(veces())}`} />
      </div>
      <Barras paso={paso} />
      <p class="m-0 type-caption text-muted-foreground">
        Son las cuentas de la fórmula de cada algoritmo, no una medición. Todas
        las barras usan la misma escala.
      </p>
      <CampoDatos
        etiqueta="Tu red: V y E"
        inicial="1000, 10000"
        accion="Contar"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "La de la lección", texto: "1000, 10000" },
          { nombre: "Red pequeña", texto: "8, 12" },
          { nombre: "Red densa", texto: "1000, 100000" },
        ]}
      />
      <Lateral
        ancla={() => raiz}
        codigo={() =>
          CODIGO_CUENTAS.map((texto, k) => ({
            texto,
            activa: !r.espera() && k === paso().visibles,
          }))
        }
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

export default function EscenaElegirCaminos(props: { capitulo: Capitulo }) {
  return (
    <Switch>
      <Match when={props.capitulo === "decide"}>
        <Decide />
      </Match>
      <Match when={props.capitulo === "cuentas"}>
        <Cuentas />
      </Match>
    </Switch>
  );
}
