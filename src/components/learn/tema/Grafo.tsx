/** @jsxImportSource @solidjs/web */
import { createMemo, For, Show } from "solid-js";

const STEP_X = 96;
const STEP_Y = 72;
const PAD = 12;
const HEIGHT = 30;
const CHAR = 8.2;

type Nodo = readonly [id: string, x: number, y: number];
type Arista = readonly [from: string, to: string, peso?: number | string];

const key = (from: string, to: string) => `${from}→${to}`;

export default function Grafo(props: {
  nodos: readonly Nodo[];
  aristas: readonly Arista[];
  dirigido?: boolean | undefined;
  resaltarNodos?: readonly string[] | undefined;
  resaltarAristas?: readonly (readonly [string, string])[] | undefined;
  notas?: Readonly<Record<string, string | number>> | undefined;
  titulo?: string | undefined;
}) {
  const half = (id: string) => Math.max(HEIGHT / 2, (id.length * CHAR) / 2 + 9);
  const pos = (id: string) => {
    const n = props.nodos.find((m) => m[0] === id);
    if (!n) throw new Error(`Grafo: nodo desconocido ${id}`);
    return {
      x: n[1] * STEP_X + PAD + 40,
      y: n[2] * STEP_Y + PAD + HEIGHT / 2 + 8,
    };
  };
  const width = () =>
    Math.max(...props.nodos.map((n) => n[1])) * STEP_X + 2 * PAD + 80;
  const height = () =>
    Math.max(...props.nodos.map((n) => n[2])) * STEP_Y + 2 * PAD + HEIGHT + 24;
  const marked = createMemo(
    () =>
      new Set(
        (props.resaltarAristas ?? []).map(([from, to]) => key(from, to)),
      ),
  );
  const isMarked = (from: string, to: string) =>
    marked().has(key(from, to)) ||
    (!props.dirigido && marked().has(key(to, from)));
  const markerId = createMemo(
    () =>
      `flecha-${Math.abs(
        [...JSON.stringify([props.nodos, props.aristas])].reduce(
          (h, c) => (h * 31 + c.charCodeAt(0)) | 0,
          7,
        ),
      )}`,
  );
  const clip = (from: string, to: string) => {
    const a = pos(from);
    const b = pos(to);
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const end = half(to);
    const scale = Math.min(
      dx === 0 ? Infinity : Math.abs(end / dx),
      dy === 0 ? Infinity : Math.abs(HEIGHT / 2 / dy),
      1,
    );
    return { x: b.x - dx * scale, y: b.y - dy * scale };
  };
  const label = () => {
    const edges = props.aristas.map(
      ([from, to, peso]) =>
        `${from} ${props.dirigido ? "hacia" : "con"} ${to}${peso === undefined ? "" : ` (${peso})`}`,
    );
    return `${props.titulo ? props.titulo + ". " : ""}Nodos: ${props.nodos.map((n) => n[0]).join(", ")}. Aristas: ${edges.join("; ")}.`;
  };
  return (
    <figure class="my-4 flex flex-col items-center gap-2">
      <svg
        role="img"
        aria-label={label()}
        viewBox={`0 0 ${width()} ${height()}`}
        width={width()}
        class="h-auto max-w-full text-foreground"
      >
        <Show when={props.dirigido}>
          <defs>
            <marker
              id={markerId()}
              viewBox="0 0 8 8"
              refX="7"
              refY="4"
              markerWidth="7"
              markerHeight="7"
              orient="auto-start-reverse"
            >
              <path d="M0 0 L8 4 L0 8 z" class="fill-current" />
            </marker>
          </defs>
        </Show>
        <For each={props.aristas}>
          {([from, to, peso]) => {
            const geometry = createMemo(() => {
              const inicio = clip(to, from);
              const fin = clip(from, to);
              const opuesta = props.aristas.some(
                (e) => e[0] === to && e[1] === from,
              );
              const largo =
                Math.hypot(fin.x - inicio.x, fin.y - inicio.y) || 1;
              const ox = opuesta ? (-(fin.y - inicio.y) / largo) * 7 : 0;
              const oy = opuesta ? ((fin.x - inicio.x) / largo) * 7 : 0;
              const a = { x: inicio.x + ox, y: inicio.y + oy };
              const b = { x: fin.x + ox, y: fin.y + oy };
              const mx = a.x + (b.x - a.x) * (opuesta ? 0.65 : 0.5);
              const my = a.y + (b.y - a.y) * (opuesta ? 0.65 : 0.5);
              return { a, b, mx, my };
            });
            const ancho = Math.max(24, String(peso ?? "").length * 7 + 10);
            return (
              <g>
                <line
                  x1={geometry().a.x}
                  y1={geometry().a.y}
                  x2={geometry().b.x}
                  y2={geometry().b.y}
                  stroke="currentColor"
                  stroke-width={isMarked(from, to) ? 3 : 1.5}
                  stroke-opacity={isMarked(from, to) ? 1 : 0.5}
                  marker-end={props.dirigido ? `url(#${markerId()})` : undefined}
                />
                <Show when={peso !== undefined}>
                  <rect
                    x={geometry().mx - ancho / 2}
                    y={geometry().my - 9}
                    width={ancho}
                    height="18"
                    rx="4"
                    class="fill-background"
                  />
                  <text
                    x={geometry().mx}
                    y={geometry().my}
                    text-anchor="middle"
                    dominant-baseline="central"
                    class="fill-current text-xs"
                  >
                    {peso}
                  </text>
                </Show>
              </g>
            );
          }}
        </For>
        <For each={props.nodos}>
          {(n) => {
            const p = () => pos(n[0]);
            const on = () => props.resaltarNodos?.includes(n[0]) ?? false;
            return (
              <g>
                <rect
                  x={p().x - half(n[0])}
                  y={p().y - HEIGHT / 2}
                  width={half(n[0]) * 2}
                  height={HEIGHT}
                  rx={HEIGHT / 2}
                  stroke-width="1.5"
                  class={
                    on()
                      ? "fill-primary stroke-primary"
                      : "fill-background stroke-current"
                  }
                />
                <text
                  x={p().x}
                  y={p().y}
                  text-anchor="middle"
                  dominant-baseline="central"
                  class={
                    on()
                      ? "fill-primary-foreground text-sm font-semibold"
                      : "fill-current text-sm font-semibold"
                  }
                >
                  {n[0]}
                </text>
                <Show when={props.notas?.[n[0]] !== undefined}>
                  <text
                    x={p().x}
                    y={p().y + HEIGHT / 2 + 12}
                    text-anchor="middle"
                    class="fill-muted-foreground text-[11px]"
                  >
                    {props.notas?.[n[0]]}
                  </text>
                </Show>
              </g>
            );
          }}
        </For>
      </svg>
      <Show when={props.titulo}>
        <figcaption class="type-caption">{props.titulo}</figcaption>
      </Show>
    </figure>
  );
}
