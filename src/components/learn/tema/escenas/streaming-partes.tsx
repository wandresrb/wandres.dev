/** @jsxImportSource @solidjs/web */
import { gsap } from "gsap";
import { For, createEffect, onCleanup, untrack } from "solid-js";
import { reducido } from "./comun";
import { Vuelo } from "./alg-pasos";

const FICHA = 38;
const SALTO = 46;

export const ALTO_CINTA = 72;
export const PUERTA_Y = 43;

export function Cinta(props: {
  flujo: () => readonly number[];
  k: () => number;
  lienzo: () => number;
}) {
  const cx = () => props.lienzo() / 2;
  return (
    <>
      <text x={0} y={14} class="fill-muted-foreground text-[13px]">
        ya pasó
      </text>
      <text
        x={cx()}
        y={14}
        text-anchor="middle"
        class="fill-foreground text-[13px] font-semibold"
      >
        ahora
      </text>
      <text
        x={props.lienzo()}
        y={14}
        text-anchor="end"
        class="fill-muted-foreground text-[13px]"
      >
        por llegar
      </text>
      <g data-cinta>
        <Vuelo x={() => cx() - props.k() * SALTO - FICHA / 2} y={() => 24}>
          <For each={props.flujo()} keyed={false}>
            {(v, i) => (
              <g
                transform={`translate(${i * SALTO} 0)`}
                class={[
                  "transition-opacity duration-300",
                  i < props.k() ? "opacity-35" : "",
                ]}
              >
                <rect
                  width={FICHA}
                  height={FICHA}
                  rx="9"
                  stroke-width="1.5"
                  stroke-dasharray={i > props.k() ? "4 3" : undefined}
                  class={
                    i === props.k()
                      ? "fill-gold/20 stroke-gold"
                      : "fill-card stroke-border"
                  }
                />
                <text
                  x={FICHA / 2}
                  y={FICHA / 2}
                  text-anchor="middle"
                  dominant-baseline="central"
                  class="fill-current font-mono text-[15px] font-semibold"
                >
                  {v()}
                </text>
              </g>
            )}
          </For>
        </Vuelo>
      </g>
      <rect
        x={cx() - FICHA / 2 - 4}
        y={20}
        width={FICHA + 8}
        height={FICHA + 8}
        rx="12"
        fill="none"
        stroke-width="2"
        class="stroke-gold"
      />
    </>
  );
}

export interface Ruta {
  de: { x: number; y: number };
  a: { x: number; y: number };
}

export function Puntos(props: {
  rutas: () => readonly Ruta[];
  i: () => number;
}) {
  const nodos: SVGCircleElement[] = [];
  createEffect(
    () => props.i(),
    (ahora, antes) => {
      if (antes === undefined || ahora <= antes || reducido()) return;
      untrack(() => props.rutas()).forEach((r, k) => {
        const el = nodos[k];
        if (!el) return;
        gsap.killTweensOf(el);
        gsap.fromTo(
          el,
          { x: r.de.x, y: r.de.y, opacity: 1 },
          {
            x: r.a.x,
            y: r.a.y,
            duration: 0.5,
            ease: "power2.inOut",
            onComplete: () => gsap.set(el, { opacity: 0 }),
          },
        );
      });
    },
  );
  onCleanup(() => nodos.forEach((n) => gsap.killTweensOf(n)));
  return (
    <For each={[0, 1, 2]}>
      {(k) => (
        <circle
          ref={(n) => (nodos[k] = n)}
          r="7"
          opacity="0"
          class="pointer-events-none fill-gold"
        />
      )}
    </For>
  );
}
