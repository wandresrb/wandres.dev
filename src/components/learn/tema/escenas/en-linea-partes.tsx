/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";
import type { FilaEsqui } from "@lib/study/escenas/en-linea";
import { Vuelo } from "./alg-pasos";

const Y_CELDA = 20;
const ALTO_CELDA = 34;
const Y_PUNTERO = 56;
const Y_MARCA = 80;
const PASO_MARCA = 16;

export const finDeCinta = (lineas: number) =>
  Y_MARCA + PASO_MARCA * (lineas - 1) + 6;

export function Cinta(props: {
  cinta: () => readonly (string | undefined)[];
  pos: () => number;
  x0: () => number;
  celda: () => number;
  lineas: () => readonly {
    corto: string;
    marcas: readonly (boolean | undefined)[];
  }[];
  resaltar?: () => readonly number[] | undefined;
  conNombres?: () => boolean;
}) {
  const centro = (k: number) => props.x0() + (k + 0.5) * props.celda();
  return (
    <g>
      <text x={0} y={12} class="fill-muted-foreground text-[12px]">
        Peticiones, en orden
      </text>
      <For each={props.cinta()} keyed={false}>
        {(v, k) => (
          <g class={k > props.pos() && v() !== undefined ? "opacity-60" : ""}>
            <rect
              x={props.x0() + k * props.celda() + 1}
              y={Y_CELDA}
              width={props.celda() - 2}
              height={ALTO_CELDA}
              rx="6"
              stroke-width="1.5"
              data-foco={k === props.pos() ? "" : undefined}
              data-elegible={props.resaltar?.()?.includes(k) ? "" : undefined}
              class="escena-cubeta transition-colors duration-200"
            />
            <text
              x={centro(k)}
              y={42}
              text-anchor="middle"
              class="fill-current font-mono text-[14px] font-semibold"
            >
              {v() ?? "?"}
            </text>
          </g>
        )}
      </For>
      <Show when={props.pos() >= 0}>
        <Vuelo x={() => centro(props.pos())} y={() => Y_PUNTERO}>
          <path d="M0 0 L6 8 L-6 8 Z" class="fill-gold" />
        </Vuelo>
      </Show>
      <For each={props.lineas()} keyed={false}>
        {(l, j) => (
          <g>
            <Show when={props.conNombres?.()}>
              <text
                x={0}
                y={Y_MARCA + j * PASO_MARCA}
                class="fill-muted-foreground text-[12px]"
              >
                {l().corto}
              </text>
            </Show>
            <For each={l().marcas} keyed={false}>
              {(m, k) => (
                <Show when={m() !== undefined}>
                  <text
                    x={centro(k)}
                    y={Y_MARCA + j * PASO_MARCA}
                    text-anchor="middle"
                    class={[
                      "text-[12px] font-semibold",
                      m() ? "fill-muted-foreground" : "fill-current",
                    ]}
                  >
                    {m() ? "✓" : "✕"}
                  </text>
                </Show>
              )}
            </For>
          </g>
        )}
      </For>
    </g>
  );
}

const CELDA = "px-2 py-1 text-right font-mono";

export function TablaCorridas(props: {
  cabecera: string;
  tuya: string;
  filas: () => readonly FilaEsqui[];
  actual: () => number | undefined;
}) {
  return (
    <table class="w-full border-collapse type-caption">
      <thead class="text-muted-foreground">
        <tr>
          <th scope="col" class="px-2 py-1 text-left font-normal">
            {props.cabecera}
          </th>
          <th scope="col" class={CELDA}>
            {props.tuya}
          </th>
          <th scope="col" class={CELDA}>
            OPT
          </th>
          <th scope="col" class={CELDA}>
            Cociente
          </th>
        </tr>
      </thead>
      <tbody>
        <For each={props.filas()}>
          {(f, k) => (
            <tr
              class={[
                "border-t border-border",
                k() === props.actual() ? "bg-gold/15 font-semibold" : "",
              ]}
            >
              <th scope="row" class="px-2 py-1 text-left font-normal">
                {f.etiqueta}
              </th>
              <td class={CELDA}>{f.pagas}</td>
              <td class={CELDA}>{f.opt}</td>
              <td class={CELDA}>{f.razon}</td>
            </tr>
          )}
        </For>
      </tbody>
    </table>
  );
}
