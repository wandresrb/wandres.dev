/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";

const R = 17;
const ROW = 64;
const SLOT = 44;

export default function ArbolHeap(props: {
  valores: readonly number[];
  resaltar?: readonly number[] | undefined;
  titulo?: string | undefined;
  indices?: boolean | undefined;
}) {
  const n = () => props.valores.length;
  const depth = () => (n() ? Math.floor(Math.log2(n())) + 1 : 1);
  const width = () => Math.max(1, 2 ** (depth() - 1)) * SLOT;
  const pos = (i: number) => {
    const level = Math.floor(Math.log2(i + 1));
    const first = 2 ** level - 1;
    const span = width() / 2 ** level;
    return { x: span * (i - first) + span / 2, y: level * ROW + R + 4 };
  };
  const marked = (i: number) => props.resaltar?.includes(i) ?? false;
  const label = () => {
    const v = props.valores;
    const parts = v.flatMap((value, i) => {
      const kids = [2 * i + 1, 2 * i + 2].filter((c) => c < v.length);
      return kids.length
        ? [`hijos de ${value}: ${kids.map((c) => v[c]).join(" y ")}`]
        : [];
    });
    return `${props.titulo ? props.titulo + ". " : ""}Árbol con raíz ${v[0] ?? "vacía"}${parts.length ? "; " + parts.join("; ") : ""}.`;
  };
  return (
    <figure class="my-4 flex flex-col items-center gap-2">
      <svg
        role="img"
        aria-label={label()}
        viewBox={`0 0 ${width()} ${depth() * ROW + 8}`}
        width={Math.max(width(), 120)}
        class="h-auto max-w-full text-foreground"
      >
        <For each={props.valores}>
          {(_, i) => (
            <Show when={i() > 0}>
              <line
                x1={pos(Math.floor((i() - 1) / 2)).x}
                y1={pos(Math.floor((i() - 1) / 2)).y}
                x2={pos(i()).x}
                y2={pos(i()).y}
                stroke="currentColor"
                stroke-opacity="0.4"
              />
            </Show>
          )}
        </For>
        <For each={props.valores}>
          {(v, i) => (
            <g>
              <circle
                cx={pos(i()).x}
                cy={pos(i()).y}
                r={R}
                class={
                  marked(i())
                    ? "fill-primary stroke-primary"
                    : "fill-background stroke-current"
                }
                stroke-width="1.5"
              />
              <text
                x={pos(i()).x}
                y={pos(i()).y}
                text-anchor="middle"
                dominant-baseline="central"
                class={
                  marked(i())
                    ? "fill-primary-foreground text-sm font-semibold"
                    : "fill-current text-sm font-semibold"
                }
              >
                {v}
              </text>
              <Show when={props.indices !== false}>
                <text
                  x={pos(i()).x}
                  y={pos(i()).y + R + 10}
                  text-anchor="middle"
                  class="fill-muted-foreground text-[10px]"
                >
                  {i()}
                </text>
              </Show>
            </g>
          )}
        </For>
      </svg>
      <Show when={props.titulo}>
        <figcaption class="type-caption">{props.titulo}</figcaption>
      </Show>
    </figure>
  );
}
