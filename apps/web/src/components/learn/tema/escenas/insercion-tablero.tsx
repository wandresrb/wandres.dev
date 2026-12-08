/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";
import { createMemo } from "@lib/reactivo";
import type { PasoInsercion } from "@lib/study/escenas/insercion";
import { Vuelo } from "./alg-pasos";

const CELDA_MAX = 72;

export function Tablero(props: {
  paso: () => PasoInsercion;
  ancho: () => number;
  rotulo?: (id: number) => string;
}) {
  const paso = props.paso;
  const n = () => paso().a.length;
  const lienzo = () => props.ancho() - 40;
  const celda = createMemo(() => Math.min(CELDA_MAX, lienzo() / (n() + 1)));
  const lado = () => celda() - 4;
  const alto = () => (props.rotulo ? lado() + 22 : Math.min(64, lado()));
  const x0 = () => (lienzo() - n() * celda()) / 2 + celda() / 2;
  const xDe = (k: number) => x0() + k * celda();
  const yArriba = 26;
  const yFila = () => yArriba + alto() + 24;
  const yBaja = () => yFila() + alto();
  const total = () => yBaja() + 78;
  const ids = createMemo(() => paso().a.map((_, k) => k));
  const marcas = () => paso().fase !== "inicio" && paso().fase !== "fin";

  const descripcion = () => {
    const p = paso();
    const flota =
      p.idClave !== undefined
        ? ` clave vale ${p.clave}, sobre la casilla ${p.hueco}.`
        : "";
    return `Array: ${p.celdas.join(", ")}. Parte ordenada: ${p.ordenados} de ${p.a.length}.${flota}`;
  };

  return (
    <svg
      role="img"
      aria-label={descripcion()}
      viewBox={`0 0 ${lienzo()} ${total()}`}
      class="h-auto w-full text-foreground"
    >
      <For each={ids()}>
        {(k) => {
          const libre = () => paso().hueco === k;
          return (
            <g>
              <rect
                x={xDe(k) + 2}
                y={yFila()}
                width={lado()}
                height={alto()}
                rx="10"
                stroke-width="1.5"
                stroke-dasharray={libre() ? "5 4" : undefined}
                class="fill-transparent stroke-border"
              />
              <Show when={libre()}>
                <text
                  x={xDe(k) + celda() / 2}
                  y={yFila() + alto() / 2}
                  text-anchor="middle"
                  dominant-baseline="central"
                  class="fill-muted-foreground font-mono text-[15px]"
                >
                  {paso().celdas[k]}
                </text>
              </Show>
              <text
                x={xDe(k) + celda() / 2}
                y={yBaja() + 30}
                text-anchor="middle"
                class="fill-muted-foreground font-mono text-[13px]"
              >
                {k}
              </text>
            </g>
          );
        }}
      </For>

      <rect
        x={xDe(0) + 2}
        y={yBaja() + 8}
        width={Math.max(0, celda() * paso().ordenados - 4)}
        height={7}
        rx="3.5"
        class="fill-gold transition-[width] duration-300"
      />

      <For each={ids()}>
        {(id) => {
          const enAire = () => paso().idClave === id;
          const mira = () =>
            paso().fase === "compara" &&
            !enAire() &&
            paso().posicion[id] === paso().j;
          return (
            <Vuelo
              x={() => xDe(paso().posicion[id] ?? id) + 2}
              y={() => (enAire() ? yArriba : yFila())}
            >
              <rect
                width={lado()}
                height={alto()}
                rx="10"
                stroke-width="1.5"
                data-foco={enAire() || mira() ? "" : undefined}
                class="escena-cubeta transition-colors duration-200"
              />
              <text
                x={lado() / 2}
                y={props.rotulo ? alto() / 2 - 11 : alto() / 2}
                text-anchor="middle"
                dominant-baseline="central"
                class="fill-current font-mono text-[18px] font-semibold"
              >
                {paso().a[id]}
              </text>
              <Show when={props.rotulo}>
                <text
                  x={lado() / 2}
                  y={alto() - 16}
                  text-anchor="middle"
                  dominant-baseline="central"
                  class="fill-muted-foreground text-[12px]"
                >
                  {props.rotulo!(id)}
                </text>
              </Show>
            </Vuelo>
          );
        }}
      </For>

      <Show when={paso().hueco !== undefined}>
        <Vuelo x={() => xDe(paso().hueco ?? 0) + celda() / 2} y={() => 15}>
          <text
            text-anchor="middle"
            class="fill-foreground font-mono text-[13px] font-semibold"
          >
            clave
          </text>
        </Vuelo>
      </Show>

      <Show when={marcas()}>
        <Vuelo
          x={() => xDe(Math.min(paso().i, n() - 1)) + celda() / 2}
          y={() => yBaja() + 44}
        >
          <path d="M0 -7 L6 4 L-6 4 Z" class="fill-gold" />
          <text
            y={22}
            text-anchor="middle"
            class="fill-foreground font-mono text-[15px] font-semibold"
          >
            i
          </text>
        </Vuelo>
      </Show>
      <Show when={paso().j !== undefined && paso().hueco !== undefined}>
        <Vuelo
          x={() => xDe(paso().j ?? 0) + celda() / 2}
          y={() => yBaja() + 44}
        >
          <path d="M0 -7 L6 4 L-6 4 Z" class="fill-foreground" />
          <text
            y={22}
            text-anchor="middle"
            class="fill-foreground font-mono text-[15px] font-semibold"
          >
            j
          </text>
        </Vuelo>
      </Show>
    </svg>
  );
}

export function codigoInsercion(condicion: string = ">") {
  return [
    { texto: "función insercion(a):" },
    {
      texto: "    para i desde 1 hasta longitud(a) − 1:",
      fases: ["vuelta", "fin"],
    },
    { texto: "        clave ← a[i]", fases: ["clave"] },
    { texto: "        j ← i − 1", fases: ["clave"] },
    {
      texto: `        mientras j ≥ 0 y a[j] ${condicion} clave:`,
      fases: ["compara", "par"],
    },
    { texto: "            a[j + 1] ← a[j]", fases: ["desplaza"] },
    { texto: "            j ← j − 1", fases: ["desplaza"] },
    { texto: "        a[j + 1] ← clave", fases: ["entra"] },
  ] as { texto: string; fases?: readonly string[] }[];
}
