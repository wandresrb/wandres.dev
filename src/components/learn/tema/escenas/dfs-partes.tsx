/** @jsxImportSource @solidjs/web */
import { For, Show, createMemo } from "solid-js";
import type { Grafo, Posiciones } from "@lib/study/escenas/alg-grafo";
import type { Barra, EntradaPila, Estado } from "@lib/study/escenas/dfs";
import { Dato, Vuelo, usarAncho } from "./alg-pasos";

const FILA = 28;
const TECHO = 20;

export function DatoLargo(props: {
  nombre: string;
  valor: string;
  activa?: boolean | undefined;
}) {
  return (
    <div class="flex w-full sm:w-auto sm:flex-1">
      <Dato nombre={props.nombre} valor={props.valor} activa={props.activa} />
    </div>
  );
}

export function Cronograma(props: {
  barras: () => readonly Barra[];
  reloj: () => number;
  total: () => number;
  filas: () => number;
}) {
  let caja: HTMLDivElement | undefined;
  const ancho = usarAncho(() => caja);
  const tic = createMemo(() => ancho() / Math.max(1, props.total()));
  const alto = () => TECHO + Math.max(1, props.filas()) * FILA + 4;
  const abiertas = () =>
    props
      .barras()
      .filter((b) => b.sale === null)
      .map((b) => b.id);
  const fin = (b: Barra) => (b.sale === null ? props.reloj() : b.sale + 1);
  return (
    <div ref={caja} class="w-full">
      <svg
        role="img"
        aria-label={
          abiertas().length
            ? `Llamadas abiertas, de la primera a la última: ${abiertas().join(", ")}.`
            : "Ninguna llamada abierta."
        }
        viewBox={`0 0 ${ancho()} ${alto()}`}
        class="block h-auto w-full text-foreground"
      >
        <text x={0} y={12} class="fill-muted-foreground text-[13px]">
          El tiempo corre hacia la derecha
        </text>
        <For each={props.barras()} keyed={false}>
          {(b) => {
            const y = () => TECHO + b().fila * FILA;
            const x = () => b().entra * tic();
            const w = () => Math.max(4, (fin(b()) - b().entra) * tic() - 2);
            return (
              <g>
                <rect
                  x={x() + 1}
                  y={y()}
                  width={w()}
                  height={FILA - 4}
                  rx="6"
                  stroke-width="1.5"
                  class={[
                    "transition-[width] duration-300 motion-reduce:transition-none",
                    b().sale === null
                      ? "fill-gold/25 stroke-gold"
                      : "fill-foreground/15 stroke-foreground/40",
                  ]}
                />
                <text
                  x={x() + 1 + Math.min(w(), 2 * tic() - 2) / 2}
                  y={y() + (FILA - 4) / 2}
                  text-anchor="middle"
                  dominant-baseline="central"
                  class="fill-foreground font-mono text-[14px] font-semibold"
                >
                  {b().id}
                </text>
              </g>
            );
          }}
        </For>
        <Vuelo
          x={() => Math.min(ancho() - 1, props.reloj() * tic())}
          y={() => 0}
        >
          <line
            y1={TECHO - 4}
            y2={alto()}
            stroke-width="2"
            class="stroke-foreground/50"
          />
        </Vuelo>
      </svg>
    </div>
  );
}

export function CintaOrden(props: {
  nombre: string;
  valores: () => readonly string[];
  total: () => number;
}) {
  const casillas = () =>
    Array.from({ length: props.total() }, (_, k) => props.valores()[k] ?? "");
  return (
    <div class="flex flex-col gap-1">
      <span class="type-caption text-muted-foreground">{props.nombre}</span>
      <ol class="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(2rem,1fr))] gap-1 p-0">
        <For each={casillas()} keyed={false}>
          {(v, k) => (
            <li
              aria-hidden={v() ? undefined : "true"}
              data-activa={
                v() && k === props.valores().length - 1 ? "" : undefined
              }
              class="escena-estacion flex h-9 items-center justify-center rounded-lg font-mono text-sm font-semibold"
            >
              {v()}
            </li>
          )}
        </For>
      </ol>
    </div>
  );
}

const BANDEJAS: readonly { id: Estado; nombre: string }[] = [
  { id: "sin-visitar", nombre: "Sin visitar" },
  { id: "abierto", nombre: "Abierto" },
  { id: "cerrado", nombre: "Cerrado" },
];

export function Bandejas(props: {
  estado: () => Readonly<Record<string, Estado>>;
  vertices: () => readonly string[];
  activo: () => Estado | undefined;
}) {
  return (
    <div class="grid grid-cols-3 gap-2">
      <For each={BANDEJAS}>
        {(b) => (
          <div
            data-activa={props.activo() === b.id ? "" : undefined}
            class="escena-estacion flex min-h-20 flex-col gap-1 rounded-2xl p-2"
          >
            <span class="type-caption text-muted-foreground">{b.nombre}</span>
            <ul class="m-0 flex list-none flex-wrap gap-1 p-0">
              <For
                each={props
                  .vertices()
                  .filter((v) => props.estado()[v] === b.id)}
              >
                {(v) => (
                  <li class="flex size-7 items-center justify-center rounded-lg bg-foreground/10 font-mono text-sm font-semibold">
                    {v}
                  </li>
                )}
              </For>
            </ul>
          </div>
        )}
      </For>
    </div>
  );
}

export function ListasVecinos(props: {
  lista: () => ReadonlyMap<string, readonly string[]>;
  leidos: () => Readonly<Record<string, number>>;
  abiertos: () => readonly string[];
}) {
  const filas = () => [...props.lista()];
  return (
    <ul class="m-0 grid list-none gap-1 p-0 sm:grid-cols-2">
      <For each={filas()}>
        {([u, vecinos]) => {
          const leidos = () => props.leidos()[u] ?? 0;
          return (
            <li
              aria-label={`Lista de ${u}: leídos ${leidos()} de ${vecinos.length}.`}
              class="flex min-h-9 items-center gap-1"
            >
              <span
                class={[
                  "w-7 shrink-0 text-center font-mono text-sm font-semibold",
                  props.abiertos().includes(u)
                    ? "text-foreground underline"
                    : "text-muted-foreground",
                ]}
              >
                {u}
              </span>
              <For each={vecinos} keyed={false}>
                {(v, k) => (
                  <span
                    data-activa={k < leidos() ? "" : undefined}
                    class={[
                      "escena-estacion flex size-8 items-center justify-center rounded-lg font-mono text-sm",
                      k < leidos() ? "font-semibold" : "text-muted-foreground",
                    ]}
                  >
                    {v()}
                  </span>
                )}
              </For>
              <Show when={!vecinos.length}>
                <span class="type-caption text-muted-foreground">
                  sin salidas
                </span>
              </Show>
            </li>
          );
        }}
      </For>
    </ul>
  );
}

const ALTO_PILA = 86;
const FICHA = 54;

export function PilaTendida(props: {
  entradas: () => readonly EntradaPila[];
  capacidad: () => number;
}) {
  let caja: HTMLDivElement | undefined;
  const ancho = usarAncho(() => caja);
  const celda = createMemo(() =>
    Math.min(FICHA, ancho() / Math.max(4, props.capacidad())),
  );
  const descripcion = () => {
    const todos = props.entradas().map((e) => e.id);
    return todos.length
      ? `Pila, del fondo al tope: ${todos.join(", ")}.`
      : "Pila vacía.";
  };
  return (
    <div ref={caja} class="w-full">
      <svg
        role="img"
        aria-label={descripcion()}
        viewBox={`0 0 ${ancho()} ${ALTO_PILA}`}
        class="block h-auto w-full text-foreground"
      >
        <text x={0} y={13} class="fill-muted-foreground text-[13px]">
          Pila: el fondo a la izquierda
        </text>
        <text
          x={ancho()}
          y={13}
          text-anchor="end"
          class="fill-muted-foreground text-[13px]"
        >
          el tope es el último
        </text>
        <rect
          x={0}
          y={24}
          width={ancho()}
          height={58}
          rx="12"
          stroke-width="1"
          class="fill-transparent stroke-border"
        />
        <Show when={!props.entradas().length}>
          <text
            x={ancho() / 2}
            y={53}
            text-anchor="middle"
            dominant-baseline="central"
            class="fill-muted-foreground text-[14px]"
          >
            vacía
          </text>
        </Show>
        <For each={props.entradas()}>
          {(e, k) => (
            <Vuelo x={() => k() * celda()} y={() => 28}>
              <rect
                x={3}
                width={celda() - 6}
                height={50}
                rx="9"
                stroke-width="1.5"
                data-foco={k() === props.entradas().length - 1 ? "" : undefined}
                class="escena-cubeta transition-colors duration-200"
              />
              <text
                x={celda() / 2}
                y={e.repetida ? 20 : 25}
                text-anchor="middle"
                dominant-baseline="central"
                class="fill-foreground font-mono text-[15px] font-semibold"
              >
                {e.id}
              </text>
              <Show when={e.repetida}>
                <text
                  x={celda() / 2}
                  y={38}
                  text-anchor="middle"
                  dominant-baseline="central"
                  class="fill-muted-foreground font-mono text-[12px]"
                >
                  otra
                </text>
              </Show>
            </Vuelo>
          )}
        </For>
      </svg>
    </div>
  );
}

export interface Carril {
  nombre: string;
  valor: string;
  parte: number;
  alerta?: boolean;
}

const ALTO_CARRIL = 58;

export function Carriles(props: {
  carriles: () => readonly Carril[];
  descripcion: () => string;
}) {
  let caja: HTMLDivElement | undefined;
  const ancho = usarAncho(() => caja);
  return (
    <div ref={caja} class="w-full">
      <svg
        role="img"
        aria-label={props.descripcion()}
        viewBox={`0 0 ${ancho()} ${props.carriles().length * ALTO_CARRIL}`}
        class="block h-auto w-full text-foreground"
      >
        <For each={props.carriles()} keyed={false}>
          {(c, k) => {
            const y = () => k * ALTO_CARRIL;
            const w = () =>
              c().parte > 0 ? Math.max(3, c().parte * ancho()) : 0;
            return (
              <g>
                <text x={0} y={y() + 13} class="fill-foreground text-[14px]">
                  {c().nombre}
                </text>
                <text
                  x={ancho()}
                  y={y() + 13}
                  text-anchor="end"
                  class="fill-foreground font-mono text-[14px] font-semibold"
                >
                  {c().valor}
                </text>
                <rect
                  x={0}
                  y={y() + 22}
                  width={ancho()}
                  height={26}
                  rx="8"
                  stroke-width="1"
                  class="fill-transparent stroke-border"
                />
                <rect
                  x={0}
                  y={y() + 22}
                  width={w()}
                  height={26}
                  rx="8"
                  class={[
                    "transition-[width] duration-500 motion-reduce:transition-none",
                    c().alerta ? "fill-destructive" : "fill-gold/60",
                  ]}
                />
              </g>
            );
          }}
        </For>
      </svg>
    </div>
  );
}

const ORILLA = 34;

export function Islas(props: {
  grafo: () => Grafo;
  grupos: () => readonly (readonly string[])[];
  lugares: Posiciones;
}) {
  const lados = (grupo: readonly string[]) =>
    props
      .grafo()
      .aristas.filter((x) => grupo.includes(x.a) && grupo.includes(x.b));
  return (
    <For each={props.grupos()}>
      {(grupo) => (
        <g class="opacity-10">
          <For each={grupo}>
            {(v) => (
              <circle
                cx={props.lugares[v]?.x}
                cy={props.lugares[v]?.y}
                r={ORILLA}
                class="fill-foreground"
              />
            )}
          </For>
          <For each={lados(grupo)}>
            {(x) => (
              <line
                x1={props.lugares[x.a]?.x}
                y1={props.lugares[x.a]?.y}
                x2={props.lugares[x.b]?.x}
                y2={props.lugares[x.b]?.y}
                stroke-width={2 * ORILLA}
                stroke-linecap="round"
                class="stroke-foreground"
              />
            )}
          </For>
        </g>
      )}
    </For>
  );
}
