/** @jsxImportSource @solidjs/web */
import { For, Show, onSettled } from "solid-js";
import { createMemo } from "@lib/reactivo";
import type { JSX } from "@solidjs/web";
import { gsap } from "gsap";
import {
  plantar,
  type NodoBusqueda,
  type NodoCrudo,
} from "@lib/study/escenas/vuelta-atras";
import { reducido } from "./comun";

const MARGEN = 16;
const SALTO = 50;
const TALLO = 0.58;
const ARRIBA = 20;
const PIE = 38;
const RADIO_ROTULO = 8;
const RADIO_MAX = 13;
const RADIO_MIN = 2.5;
const CRUZ = 3;

function Aparece(props: { children: JSX.Element }) {
  let el: SVGGElement | undefined;
  onSettled(() => {
    if (el && !reducido()) gsap.from(el, { opacity: 0, duration: 0.3 });
  });
  return <g ref={el}>{props.children}</g>;
}

export function ArbolBusqueda(props: {
  nodos: () => readonly NodoCrudo[];
  vistos: () => number;
  actual: () => number;
  ancho: () => number;
  descripcion: () => string;
  rotulo?: (n: NodoCrudo) => string | undefined;
  niveles?: () => number;
}) {
  const util = () => Math.max(120, props.ancho() - 2 * MARGEN);
  const plantado = createMemo(() => plantar(props.nodos(), util()));
  const unidad = () => util() / plantado().hojas;
  const radio = createMemo(() =>
    Math.max(
      RADIO_MIN,
      Math.min(RADIO_MAX, (plantado().separacion * unidad()) / 2 - 1),
    ),
  );
  const xDe = (n: NodoBusqueda) => MARGEN + (n.x + 0.5) * unidad();
  const yDe = (nivel: number) => ARRIBA + nivel * SALTO;
  const porId = createMemo(
    () => new Map(plantado().nodos.map((n) => [n.id, n])),
  );
  const visibles = createMemo(() =>
    plantado().nodos.filter((n) => n.id < props.vistos()),
  );
  const camino = createMemo(() => {
    const ids = new Set<number>();
    let n = porId().get(props.actual());
    while (n) {
      ids.add(n.id);
      n = porId().get(n.padre);
    }
    return ids;
  });
  const alto = () =>
    yDe(Math.max(plantado().niveles, props.niveles?.() ?? 0)) + PIE;

  return (
    <svg
      role="img"
      aria-label={props.descripcion()}
      viewBox={`0 0 ${props.ancho()} ${alto()}`}
      class="block h-auto w-full text-foreground"
    >
      <For keyed={false} each={visibles()}>
        {(n) => {
          const padre = () => porId().get(n().padre);
          const corte = () => n().tipo === "cortado" || n().tipo === "perdido";
          const enCamino = () => camino().has(n().id) && n().padre >= 0;
          return (
            <Show when={padre()}>
              {(p) => (
                <Aparece>
                  <Show
                    when={corte()}
                    fallback={
                      <line
                        x1={xDe(p())}
                        y1={yDe(p().nivel)}
                        x2={xDe(n())}
                        y2={yDe(n().nivel)}
                        stroke-width={enCamino() ? 2.5 : 1.25}
                        class={
                          enCamino() ? "stroke-gold" : "stroke-muted-foreground"
                        }
                      />
                    }
                  >
                    <Cruz
                      x1={xDe(p())}
                      y1={yDe(p().nivel)}
                      x={xDe(n())}
                      y={yDe(p().nivel) + SALTO * TALLO}
                      perdido={n().tipo === "perdido"}
                    />
                  </Show>
                </Aparece>
              )}
            </Show>
          );
        }}
      </For>
      <For keyed={false} each={visibles()}>
        {(n) => (
          <Show when={n().tipo !== "cortado" && n().tipo !== "perdido"}>
            <Aparece>
              <Show when={n().tipo === "exito"}>
                <circle
                  cx={xDe(n())}
                  cy={yDe(n().nivel)}
                  r={radio() + 3}
                  stroke-width="1.5"
                  class="fill-none stroke-foreground"
                />
              </Show>
              <circle
                cx={xDe(n())}
                cy={yDe(n().nivel)}
                r={radio()}
                stroke-width="1.5"
                stroke-dasharray={n().tipo === "vano" ? "3 3" : undefined}
                data-foco={n().id === props.actual() ? "" : undefined}
                class="escena-cubeta transition-colors duration-200"
              />
              <Show when={radio() >= RADIO_ROTULO}>
                <text
                  x={xDe(n())}
                  y={yDe(n().nivel)}
                  text-anchor="middle"
                  dominant-baseline="central"
                  class="fill-current font-mono text-[12px] font-semibold"
                >
                  {n().etiqueta}
                </text>
              </Show>
            </Aparece>
          </Show>
        )}
      </For>
      <Show when={porId().get(props.actual())} keyed>
        {(n) => {
          const texto = () => props.rotulo?.(n);
          const medio = () => ((texto()?.length ?? 0) * 7.3) / 2 + 2;
          return (
            <Show when={texto()}>
              <text
                x={Math.min(props.ancho() - medio(), Math.max(medio(), xDe(n)))}
                y={yDe(n.nivel) + radio() + 20}
                text-anchor="middle"
                class="fill-foreground font-mono text-[12px] font-semibold"
              >
                {texto()}
              </text>
            </Show>
          );
        }}
      </Show>
    </svg>
  );
}

function Cruz(props: {
  x1: number;
  y1: number;
  x: number;
  y: number;
  perdido: boolean;
}) {
  return (
    <g>
      <line
        x1={props.x1}
        y1={props.y1}
        x2={props.x}
        y2={props.y}
        stroke-width="1"
        stroke-dasharray="3 3"
        class="stroke-destructive"
      />
      <path
        d={`M${props.x - CRUZ} ${props.y - CRUZ} L${props.x + CRUZ} ${props.y + CRUZ} M${props.x + CRUZ} ${props.y - CRUZ} L${props.x - CRUZ} ${props.y + CRUZ}`}
        stroke-width="1.75"
        class="stroke-destructive"
      />
      <Show when={props.perdido}>
        <circle
          cx={props.x}
          cy={props.y}
          r={CRUZ + 4}
          stroke-width="2"
          class="fill-none stroke-gold"
        />
      </Show>
    </g>
  );
}

export function BotonOpcion(props: {
  activa: boolean;
  alElegir: () => void;
  children: JSX.Element;
}) {
  return (
    <button
      type="button"
      aria-pressed={props.activa ? "true" : "false"}
      data-activa={props.activa ? "" : undefined}
      class="escena-estacion flex min-h-11 min-w-0 flex-1 basis-40 flex-col gap-0.5 rounded-2xl px-3 py-2 text-left focus-ring"
      onClick={props.alElegir}
    >
      {props.children}
    </button>
  );
}
