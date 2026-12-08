/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";
import { createMemo } from "@lib/reactivo";
import type { Arista, Caja, Posiciones } from "@lib/study/escenas/alg-grafo";

export const CAMPO_GRAFO = "Tu grafo: aristas con peso, como a-b 4";

export const EJEMPLOS_GRAFO = [
  {
    nombre: "Las seis ciudades",
    texto: "0-1 4, 0-2 1, 1-2 2, 1-3 5, 2-3 8, 2-4 10, 3-4 2, 3-5 6, 4-5 3",
  },
  {
    nombre: "Con empates",
    texto: "0-1 5, 0-2 5, 1-2 1, 2-3 2, 3-4 3, 1-4 6, 0-3 7",
  },
  { nombre: "Un anillo", texto: "a-b 3, b-c 1, c-d 4, d-e 1, e-a 5" },
  { nombre: "Sin conexión", texto: "a-b 1, c-d 2" },
];

export function Manchas(props: {
  lugares: Posiciones;
  trozos: () => readonly (readonly string[])[];
  aristas: () => readonly Arista[];
  solos?: boolean;
  oro?: boolean;
}) {
  const lugares = createMemo(() => props.lugares);
  const visibles = () =>
    props.trozos().filter((t) => props.solos || t.length > 1);
  const tinta = props.oro
    ? "fill-gold stroke-gold"
    : "fill-foreground stroke-foreground";
  return (
    <For each={visibles()}>
      {(t) => (
        <g class={props.oro ? "opacity-25" : "opacity-[0.12]"}>
          <For
            each={props
              .aristas()
              .filter((x) => t.includes(x.a) && t.includes(x.b))}
          >
            {(x) => (
              <line
                x1={lugares()[x.a]?.x}
                y1={lugares()[x.a]?.y}
                x2={lugares()[x.b]?.x}
                y2={lugares()[x.b]?.y}
                stroke-width="56"
                stroke-linecap="round"
                class={tinta}
              />
            )}
          </For>
          <For each={t}>
            {(v) => (
              <circle
                cx={lugares()[v]?.x}
                cy={lugares()[v]?.y}
                r="28"
                stroke="none"
                class={tinta}
              />
            )}
          </For>
        </g>
      )}
    </For>
  );
}

export function LineaCorte(props: { caja: Caja }) {
  const mitad = () => props.caja.ancho / 2;
  return (
    <g>
      <rect
        x={0}
        y={0}
        width={mitad()}
        height={props.caja.alto}
        rx="14"
        class="fill-foreground/5"
      />
      <line
        x1={mitad()}
        x2={mitad()}
        y1={4}
        y2={props.caja.alto - 4}
        stroke-width="2"
        stroke-dasharray="7 6"
        class="stroke-foreground/60"
      />
      <text
        x={mitad() / 2}
        y={19}
        text-anchor="middle"
        class="fill-muted-foreground text-[13px]"
      >
        Un grupo
      </text>
      <text
        x={(3 * mitad()) / 2}
        y={19}
        text-anchor="middle"
        class="fill-muted-foreground text-[13px]"
      >
        El otro grupo
      </text>
    </g>
  );
}

export type EstadoFicha = "normal" | "foco" | "hecha" | "fuera";

export interface ItemFicha {
  clave: string | number;
  texto: string;
  estado: EstadoFicha;
}

const CLASE_FICHA: Record<EstadoFicha, string> = {
  normal: "border-border",
  foco: "border-gold bg-gold/15 font-semibold",
  hecha: "border-foreground/60 bg-foreground/10",
  fuera: "border-dashed border-border text-muted-foreground line-through",
};

const MARCA: Record<EstadoFicha, string> = {
  normal: "",
  foco: "",
  hecha: "✓ ",
  fuera: "✕ ",
};

export function Fichas(props: {
  titulo: string;
  items: () => readonly ItemFicha[];
  vacia?: string;
}) {
  return (
    <div class="flex flex-col gap-1">
      <span class="type-caption text-muted-foreground">{props.titulo}</span>
      <Show
        when={props.items().length}
        fallback={<p class="m-0 type-caption">{props.vacia}</p>}
      >
        <ol
          aria-label={props.titulo}
          class="m-0 flex list-none flex-wrap gap-1.5 p-0"
        >
          <For each={props.items()}>
            {(f) => (
              <li
                class={`rounded-lg border px-2 py-1 font-mono text-[13px] whitespace-nowrap transition-colors duration-200 ${CLASE_FICHA[f.estado]}`}
              >
                {MARCA[f.estado]}
                {f.texto}
              </li>
            )}
          </For>
        </ol>
      </Show>
    </div>
  );
}

export function Casillas(props: {
  titulo: string;
  indices: () => readonly string[];
  valores: () => readonly string[];
  foco: () => readonly number[];
}) {
  return (
    <div class="flex flex-col gap-1">
      <span class="type-caption text-muted-foreground">{props.titulo}</span>
      <ol class="m-0 flex list-none gap-1 p-0">
        <For each={props.indices()}>
          {(indice, k) => (
            <li class="flex min-w-0 flex-1 flex-col items-center gap-0.5">
              <span class="font-mono text-[12px] text-muted-foreground">
                {indice}
              </span>
              <span
                class={`flex h-10 w-full items-center justify-center rounded-lg border font-mono text-[15px] font-semibold transition-colors duration-200 ${
                  props.foco().includes(k())
                    ? "border-gold bg-gold/15"
                    : "border-border"
                }`}
              >
                {props.valores()[k()]}
              </span>
            </li>
          )}
        </For>
      </ol>
    </div>
  );
}
