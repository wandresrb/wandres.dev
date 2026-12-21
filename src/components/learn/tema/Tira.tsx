/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";

const CELL = 42;
const TOP = 26;

export default function Tira(props: {
  valores: readonly (number | string)[];
  resaltar?: readonly number[] | undefined;
  atenuar?: readonly number[] | undefined;
  marcas?: Readonly<Record<string, number>> | undefined;
  indices?: boolean | undefined;
  titulo?: string | undefined;
}) {
  const n = () => props.valores.length;
  const has = (list: readonly number[] | undefined, i: number) =>
    list?.includes(i) ?? false;
  const pointers = () => {
    const byCell = new Map<number, string[]>();
    for (const [name, at] of Object.entries(props.marcas ?? {}))
      byCell.set(at, [...(byCell.get(at) ?? []), name]);
    return [...byCell.entries()];
  };
  const width = () => Math.max(n(), 1) * CELL + 2;
  const label = () => {
    const marks = pointers().map(
      ([at, names]) => `${names.join(" y ")} en ${at}`,
    );
    return `${props.titulo ? props.titulo + ". " : ""}Array: ${props.valores.join(", ")}${marks.length ? `; ${marks.join("; ")}` : ""}.`;
  };
  return (
    <figure class="my-4 flex flex-col items-center gap-2">
      <svg
        role="img"
        aria-label={label()}
        viewBox={`0 0 ${width()} ${TOP + CELL + 18}`}
        width={width()}
        class="h-auto max-w-full text-foreground"
      >
        <For each={pointers()}>
          {([at, names]) => (
            <text
              x={at * CELL + CELL / 2 + 1}
              y={TOP - 8}
              text-anchor="middle"
              class="fill-current text-xs font-semibold"
            >
              {names.join(", ")}
            </text>
          )}
        </For>
        <For each={props.valores}>
          {(v, i) => (
            <g opacity={has(props.atenuar, i()) ? 0.35 : 1}>
              <rect
                x={i() * CELL + 1}
                y={TOP}
                width={CELL}
                height={CELL}
                stroke-width="1.5"
                class={
                  has(props.resaltar, i())
                    ? "fill-primary stroke-primary"
                    : "fill-background stroke-current"
                }
              />
              <text
                x={i() * CELL + CELL / 2 + 1}
                y={TOP + CELL / 2}
                text-anchor="middle"
                dominant-baseline="central"
                class={
                  has(props.resaltar, i())
                    ? "fill-primary-foreground text-sm font-semibold"
                    : "fill-current text-sm font-semibold"
                }
              >
                {v}
              </text>
              <Show when={props.indices !== false}>
                <text
                  x={i() * CELL + CELL / 2 + 1}
                  y={TOP + CELL + 12}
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
