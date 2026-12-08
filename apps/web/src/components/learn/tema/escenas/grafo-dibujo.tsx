/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";
import { createMemo } from "@lib/reactivo";
import {
  claveArista,
  type Arista,
  type Foto,
  type Luz,
} from "@lib/study/escenas/grafos";

const ANCHO = 360;
const ALTO = 290;

interface Punto {
  x: number;
  y: number;
}

function posicion(i: number, V: number): Punto {
  const radio = V > 6 ? 112 : 104;
  const angulo = -Math.PI / 2 - Math.PI / V + (2 * Math.PI * i) / V;
  return {
    x: ANCHO / 2 + radio * 1.2 * Math.cos(angulo),
    y: ALTO / 2 + radio * Math.sin(angulo),
  };
}

const unidad = (a: Punto, b: Punto) => {
  const l = Math.hypot(b.x - a.x, b.y - a.y) || 1;
  return { x: (b.x - a.x) / l, y: (b.y - a.y) / l };
};

function trazo(a: Punto, b: Punto, r: number, curva: boolean, flecha: boolean) {
  const n = unidad(a, b);
  const c = curva
    ? { x: (a.x + b.x) / 2 - n.y * 26, y: (a.y + b.y) / 2 + n.x * 26 }
    : { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  const de = unidad(a, c);
  const al = unidad(c, b);
  const hueco = flecha ? r + 7 : r;
  const p0 = { x: a.x + de.x * r, y: a.y + de.y * r };
  const p1 = { x: b.x - al.x * hueco, y: b.y - al.y * hueco };
  const punta = { x: b.x - al.x * r, y: b.y - al.y * r };
  const ala = (s: number) =>
    `${p1.x - al.y * 5.5 * s},${p1.y + al.x * 5.5 * s}`;
  return {
    d: `M${p0.x},${p0.y} Q${c.x},${c.y} ${p1.x},${p1.y}`,
    punta: `${punta.x},${punta.y} ${ala(1)} ${ala(-1)}`,
    medio: {
      x: (p0.x + 2 * c.x + p1.x) / 4,
      y: (p0.y + 2 * c.y + p1.y) / 4,
    },
  };
}

function Linea(props: {
  arista: Arista;
  foto: Foto;
  r: number;
  luz: boolean;
  rastro: boolean;
  tocar?: (() => void) | undefined;
}) {
  const e = props.arista;
  const camino = createMemo(() => {
    const opuesta =
      props.foto.dirigido &&
      props.foto.aristas.some((o) => o.u === e.v && o.v === e.u);
    return trazo(
      posicion(e.u, props.foto.V),
      posicion(e.v, props.foto.V),
      props.r,
      opuesta,
      props.foto.dirigido,
    );
  });
  const tono = () =>
    props.luz
      ? "stroke-gold"
      : props.rastro
        ? "stroke-foreground"
        : "stroke-muted-foreground";
  const relleno = () =>
    props.luz
      ? "fill-gold"
      : props.rastro
        ? "fill-foreground"
        : "fill-muted-foreground";
  const nombre = () =>
    `Arista ${e.u} ${props.foto.dirigido ? "a" : "con"} ${e.v}`;
  const accion = (ev: KeyboardEvent) => {
    if (ev.key === "Enter" || ev.key === " ") {
      ev.preventDefault();
      props.tocar?.();
    }
  };
  return (
    <g>
      <path
        d={camino().d}
        fill="none"
        stroke-linecap="round"
        stroke-width={props.luz ? 3.5 : 2}
        class={`transition-colors duration-200 ${tono()}`}
      />
      <Show when={props.foto.dirigido}>
        <polygon
          points={camino().punta}
          class={`transition-colors duration-200 ${relleno()}`}
        />
      </Show>
      <Show when={e.peso !== undefined}>
        <g>
          <rect
            x={camino().medio.x - 18}
            y={camino().medio.y - 11}
            width="36"
            height="22"
            rx="6"
            class="fill-card stroke-border"
          />
          <text
            x={camino().medio.x}
            y={camino().medio.y}
            text-anchor="middle"
            dominant-baseline="central"
            class="fill-current font-mono text-[13px] font-semibold"
          >
            {e.peso}
          </text>
        </g>
      </Show>
      <Show when={props.tocar}>
        <path
          d={camino().d}
          fill="none"
          stroke-width="22"
          role="button"
          tabindex="0"
          aria-label={nombre()}
          class="cursor-pointer stroke-transparent focus-ring"
          onClick={() => props.tocar?.()}
          onKeyDown={accion}
        />
      </Show>
    </g>
  );
}

export function Dibujo(props: {
  foto: Foto;
  rotulos?: readonly string[] | undefined;
  luz?: Luz | undefined;
  rastro?: Luz | undefined;
  tocarVertice?: ((u: number) => void) | undefined;
  tocarArista?: ((u: number, v: number) => void) | undefined;
  elegibles?: boolean | undefined;
}) {
  const r = () => (props.foto.V > 6 ? 19 : 24);
  const vertices = createMemo(() =>
    Array.from({ length: props.foto.V }, (_, u) => u),
  );
  const prendida = (l: Luz | undefined, e: Arista) =>
    Boolean(
      l?.aristas?.includes(claveArista(e.u, e.v)) ||
      (!props.foto.dirigido && l?.aristas?.includes(claveArista(e.v, e.u))),
    );
  const claves = createMemo(() =>
    props.foto.aristas.map((e) => claveArista(e.u, e.v)),
  );
  const arista = (k: string) =>
    props.foto.aristas.find((e) => claveArista(e.u, e.v) === k);
  return (
    <svg
      role="group"
      aria-label={`Grafo ${props.foto.dirigido ? "dirigido" : "no dirigido"} de ${props.foto.V} vértices y ${props.foto.aristas.length} aristas: ${props.foto.aristas.map((e) => `${e.u}${props.foto.dirigido ? " a " : " con "}${e.v}`).join(", ")}.`}
      viewBox={`0 0 ${ANCHO} ${ALTO}`}
      class="h-auto w-full text-foreground"
    >
      <For each={claves()}>
        {(k) => (
          <Show when={arista(k)} keyed>
            {(e) => (
              <Linea
                arista={e}
                foto={props.foto}
                r={r()}
                luz={prendida(props.luz, e)}
                rastro={prendida(props.rastro, e)}
                tocar={
                  props.tocarArista
                    ? () => props.tocarArista?.(e.u, e.v)
                    : undefined
                }
              />
            )}
          </Show>
        )}
      </For>
      <For each={vertices()}>
        {(u) => {
          const p = () => posicion(u, props.foto.V);
          const clicable = () => Boolean(props.tocarVertice);
          const arriba = () => p().y < ALTO / 2;
          const tocar = () => props.tocarVertice?.(u);
          const foco = () => props.luz?.vertices?.includes(u);
          return (
            <g
              role={clicable() ? "button" : undefined}
              tabindex={clicable() ? 0 : undefined}
              aria-label={
                clicable()
                  ? `Vértice ${u}${props.rotulos?.[u] ? `, ${props.rotulos[u]}` : ""}`
                  : undefined
              }
              onClick={tocar}
              onKeyDown={(ev) => {
                if (ev.key === "Enter" || ev.key === " ") {
                  ev.preventDefault();
                  tocar();
                }
              }}
              class={clicable() ? "cursor-pointer focus-ring" : undefined}
            >
              <circle
                cx={p().x}
                cy={p().y}
                r={r()}
                stroke-width={foco() ? 2.5 : 1.5}
                data-foco={foco() ? "" : undefined}
                data-elegible={props.elegibles ? "" : undefined}
                class="escena-cubeta fill-card transition-colors duration-200"
              />
              <text
                x={p().x}
                y={p().y}
                text-anchor="middle"
                dominant-baseline="central"
                class="fill-current font-mono text-[17px] font-semibold"
              >
                {u}
              </text>
              <Show when={props.rotulos?.[u]}>
                <text
                  x={p().x}
                  y={arriba() ? p().y - r() - 10 : p().y + r() + 13}
                  text-anchor="middle"
                  dominant-baseline="central"
                  class="fill-muted-foreground text-[14px]"
                >
                  {props.rotulos?.[u]}
                </text>
              </Show>
            </g>
          );
        }}
      </For>
    </svg>
  );
}
