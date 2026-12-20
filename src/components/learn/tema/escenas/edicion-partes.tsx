/** @jsxImportSource @solidjs/web */
import { For, Show, createMemo } from "solid-js";
import {
  fmt,
  type Celda,
  type Columna,
  type Op,
  type Tabla,
} from "@lib/study/escenas/distancia-de-edicion";
import { Vuelo } from "./alg-pasos";

const MARGEN = 44;
const ARRIBA = 40;
const LADO_MAX = 56;

export const usarGeometria = (
  ancho: () => number,
  filas: () => number,
  columnas: () => number,
) => {
  const lienzo = () => ancho() - 40;
  const lado = () => Math.min(LADO_MAX, (lienzo() - MARGEN) / columnas());
  const x0 = () => MARGEN + (lienzo() - MARGEN - lado() * columnas()) / 2;
  return {
    lienzo,
    lado,
    x0,
    alto: () => ARRIBA + lado() * filas() + 4,
    cx: (j: number) => x0() + (j + 0.5) * lado(),
    cy: (i: number) => ARRIBA + (i + 0.5) * lado(),
  };
};

export type Geo = ReturnType<typeof usarGeometria>;

export interface Flecha {
  de: Celda;
  hasta: Celda;
  oro?: boolean;
}

function Saeta(props: { g: Geo; f: Flecha }) {
  const puntos = () => {
    const { g, f } = props;
    const x1 = g.cx(f.de[1]);
    const y1 = g.cy(f.de[0]);
    const x2 = g.cx(f.hasta[1]);
    const y2 = g.cy(f.hasta[0]);
    const largo = Math.hypot(x2 - x1, y2 - y1);
    const ux = (x2 - x1) / largo;
    const uy = (y2 - y1) / largo;
    const hueco = g.lado() * 0.3;
    const px = x2 - ux * hueco;
    const py = y2 - uy * hueco;
    return {
      x1: x1 + ux * hueco,
      y1: y1 + uy * hueco,
      x2: px - ux * 5,
      y2: py - uy * 5,
      punta: `${px},${py} ${px - ux * 7 - uy * 4},${py - uy * 7 + ux * 4} ${px - ux * 7 + uy * 4},${py - uy * 7 - ux * 4}`,
    };
  };
  return (
    <g>
      <line
        x1={puntos().x1}
        y1={puntos().y1}
        x2={puntos().x2}
        y2={puntos().y2}
        stroke-width="2"
        class={props.f.oro ? "stroke-gold" : "stroke-muted-foreground"}
      />
      <polygon
        points={puntos().punta}
        class={props.f.oro ? "fill-gold" : "fill-muted-foreground"}
      />
    </g>
  );
}

export function Rejilla(props: {
  a: () => string;
  b: () => string;
  t: () => Tabla;
  geo: Geo;
  etiqueta: () => string;
  celda?: () => Celda | undefined;
  camino?: () => readonly Celda[];
  flechas?: () => readonly Flecha[];
  prefijo?: () => Celda | undefined;
  mala?: (i: number, j: number) => boolean;
}) {
  const g = props.geo;
  const filas = createMemo(() =>
    Array.from({ length: props.a().length + 1 }, (_, k) => k),
  );
  const columnas = createMemo(() =>
    Array.from({ length: props.b().length + 1 }, (_, k) => k),
  );
  const pares = createMemo(() =>
    filas().flatMap((i) => columnas().map((j) => [i, j] as const)),
  );
  const puntos = () =>
    (props.camino?.() ?? []).map(([i, j]) => `${g.cx(j)},${g.cy(i)}`).join(" ");
  const fuente = () => (g.lado() >= 40 ? "text-[18px]" : "text-[14px]");
  const enCamino = (i: number, j: number) =>
    props.camino?.().some((c) => c[0] === i && c[1] === j) ?? false;
  return (
    <svg
      role="img"
      aria-label={props.etiqueta()}
      viewBox={`0 0 ${g.lienzo()} ${g.alto()}`}
      class="h-auto w-full text-foreground"
    >
      <For each={columnas()}>
        {(j) => (
          <g>
            <text
              x={g.cx(j)}
              y={14}
              text-anchor="middle"
              class="fill-foreground font-mono text-[15px] font-semibold"
            >
              {j === 0 ? "∅" : props.b()[j - 1]}
            </text>
            <text
              x={g.cx(j)}
              y={30}
              text-anchor="middle"
              class="fill-muted-foreground font-mono text-[12px]"
            >
              {j}
            </text>
          </g>
        )}
      </For>
      <For each={filas()}>
        {(i) => (
          <g>
            <text
              x={g.x0() - 12}
              y={g.cy(i)}
              text-anchor="end"
              dominant-baseline="central"
              class="fill-foreground font-mono text-[15px] font-semibold"
            >
              {i === 0 ? "∅" : props.a()[i - 1]}
            </text>
            <text
              x={g.x0() - 28}
              y={g.cy(i)}
              text-anchor="end"
              dominant-baseline="central"
              class="fill-muted-foreground font-mono text-[12px]"
            >
              {i}
            </text>
          </g>
        )}
      </For>
      <Show when={props.prefijo?.()} keyed>
        {([i, j]) => (
          <g class="fill-gold">
            <Show when={j > 0}>
              <rect
                x={g.cx(1) - g.lado() / 2 + 2}
                y={ARRIBA - 5}
                width={g.lado() * j - 4}
                height={4}
                rx="2"
              />
            </Show>
            <Show when={i > 0}>
              <rect
                x={g.x0() - 5}
                y={g.cy(1) - g.lado() / 2 + 2}
                width={4}
                height={g.lado() * i - 4}
                rx="2"
              />
            </Show>
          </g>
        )}
      </Show>
      <For each={pares()}>
        {([i, j]) => (
          <g>
            <rect
              x={g.cx(j) - g.lado() / 2 + 2}
              y={g.cy(i) - g.lado() / 2 + 2}
              width={g.lado() - 4}
              height={g.lado() - 4}
              rx="8"
              stroke-width="1.5"
              data-elegible={enCamino(i, j) ? "" : undefined}
              class="escena-cubeta transition-colors duration-200"
            />
            <Show when={props.mala?.(i, j)}>
              <rect
                x={g.cx(j) - g.lado() / 2 + 2}
                y={g.cy(i) - g.lado() / 2 + 2}
                width={g.lado() - 4}
                height={g.lado() - 4}
                rx="8"
                stroke-width="2"
                stroke-dasharray="4 3"
                class="fill-destructive/15 stroke-destructive"
              />
            </Show>
          </g>
        )}
      </For>
      <For each={props.flechas?.() ?? []}>{(f) => <Saeta g={g} f={f} />}</For>
      <Show when={(props.camino?.().length ?? 0) > 1}>
        <polyline
          points={puntos()}
          stroke-width="3"
          stroke-linecap="round"
          stroke-linejoin="round"
          class="fill-none stroke-gold"
        />
      </Show>
      <For each={pares()}>
        {([i, j]) => {
          const v = () => props.t()[i]?.[j];
          return (
            <text
              x={g.cx(j)}
              y={g.cy(i)}
              text-anchor="middle"
              dominant-baseline="central"
              class={["fill-current font-mono font-semibold", fuente()]}
            >
              {v() === undefined
                ? ""
                : `${fmt(v()!)}${props.mala?.(i, j) ? "!" : ""}`}
            </text>
          );
        }}
      </For>
      <Show when={props.celda?.()}>
        <Vuelo
          x={() => g.cx(props.celda?.()?.[1] ?? 0) - g.lado() / 2 + 2}
          y={() => g.cy(props.celda?.()?.[0] ?? 0) - g.lado() / 2 + 2}
        >
          <rect
            width={g.lado() - 4}
            height={g.lado() - 4}
            rx="8"
            stroke-width="2.5"
            class="fill-none stroke-gold"
          />
        </Vuelo>
      </Show>
    </svg>
  );
}

const SIGNO: Record<Op, string> = {
  copiar: "·",
  sustituir: "~",
  borrar: "−",
  insertar: "+",
};

export const LEYENDA = "· copiar   ~ sustituir   − borrar   + insertar";

const ALTO_FICHA = 40;
const ALTO_ALINEACION = 122;

export function Alineacion(props: {
  a: () => string;
  b: () => string;
  columnas: () => readonly Columna[];
  largo: () => number;
  lienzo: () => number;
  derecha?: boolean;
  resto?: () => number | undefined;
  foco?: () => number | undefined;
}) {
  const ancho = () => Math.min(46, props.lienzo() / Math.max(1, props.largo()));
  const x0 = () => (props.lienzo() - ancho() * props.largo()) / 2;
  const salto = () =>
    props.derecha ? props.largo() - props.columnas().length : 0;
  const xDe = (k: number) => x0() + (k + salto()) * ancho();
  const fuente = () => (ancho() >= 30 ? "text-[17px]" : "text-[14px]");
  const fuera = (k: number) => {
    const r = props.resto?.();
    return r !== undefined && k >= r;
  };
  const Ficha = (p: {
    x: () => number;
    y: number;
    letra: () => string | undefined;
    foco: () => boolean;
  }) => (
    <g>
      <rect
        x={p.x() + 2}
        y={p.y}
        width={ancho() - 4}
        height={ALTO_FICHA}
        rx="8"
        stroke-width="1.5"
        stroke-dasharray={p.letra() === undefined ? "4 3" : undefined}
        data-foco={p.foco() ? "" : undefined}
        class={
          p.letra() === undefined
            ? "fill-none stroke-border"
            : "escena-cubeta transition-colors duration-200"
        }
      />
      <text
        x={p.x() + ancho() / 2}
        y={p.y + ALTO_FICHA / 2}
        text-anchor="middle"
        dominant-baseline="central"
        class={["fill-current font-mono font-semibold", fuente()]}
      >
        {p.letra() ?? ""}
      </text>
    </g>
  );
  return (
    <svg
      role="img"
      aria-label={`Las dos palabras en columnas: ${props.columnas().length} de ${props.largo()}. Arriba ${props.a()}, abajo ${props.b()}.`}
      viewBox={`0 0 ${props.lienzo()} ${ALTO_ALINEACION}`}
      class="h-auto w-full text-foreground"
    >
      <For each={props.columnas()}>
        {(c, k) => (
          <g
            class={[
              "transition-opacity duration-300",
              fuera(k()) ? "opacity-25" : "",
            ]}
          >
            <Ficha
              x={() => xDe(k())}
              y={2}
              letra={() =>
                c.arriba === undefined ? undefined : props.a()[c.arriba]
              }
              foco={() => props.foco?.() === k()}
            />
            <Ficha
              x={() => xDe(k())}
              y={48}
              letra={() =>
                c.abajo === undefined ? undefined : props.b()[c.abajo]
              }
              foco={() => props.foco?.() === k()}
            />
            <text
              x={xDe(k()) + ancho() / 2}
              y={108}
              text-anchor="middle"
              dominant-baseline="central"
              class="fill-muted-foreground font-mono text-[17px] font-semibold"
            >
              {SIGNO[c.op]}
            </text>
          </g>
        )}
      </For>
    </svg>
  );
}
