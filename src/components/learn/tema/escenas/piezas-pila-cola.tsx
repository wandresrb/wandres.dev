/** @jsxImportSource @solidjs/web */
import { gsap } from "gsap";
import { For, Show, createEffect, onCleanup, untrack } from "solid-js";
import { reducido } from "./comun";

export interface Lugar {
  x: number;
  y: number;
  w: number;
  h: number;
  demora?: number;
  tenue?: boolean;
}

const DURACION = 0.55;

const tamano = (texto: string, ancho: number, mayor = 19) =>
  String(
    Math.max(
      11,
      Math.min(mayor, (ancho - 8) / (Math.max(texto.length, 1) * 0.62)),
    ),
  );

export function Ficha(props: {
  lugar: () => Lugar | undefined;
  nace: () => { x: number; y: number };
  texto: () => string;
  detalle?: () => string;
  puntos?: () => number;
  foco: () => boolean;
  peligro?: () => boolean;
  elegible: () => boolean;
  tocar: () => void;
  etiqueta: () => string;
}) {
  let el: SVGGElement | undefined;
  let caja: SVGRectElement | undefined;
  let rotulo: SVGGElement | undefined;
  let viva = false;

  createEffect(
    () => props.lugar(),
    (d) => {
      if (!el || !caja || !rotulo) return;
      if (!d) {
        viva = false;
        if (reducido()) gsap.set(el, { opacity: 0 });
        else gsap.to(el, { opacity: 0, duration: 0.25, overwrite: true });
        return;
      }
      const forma = { width: d.w, height: d.h };
      const opacidad = d.tenue ? 0.42 : 1;
      if (reducido() || !viva) {
        const n = viva ? d : { ...d, ...untrack(() => props.nace()) };
        gsap.killTweensOf([el, caja, rotulo]);
        gsap.set(el, { x: n.x, y: n.y, opacity: reducido() ? opacidad : 0 });
        gsap.set(caja, { attr: forma });
        gsap.set(rotulo, { x: d.w / 2, y: d.h / 2 });
      }
      viva = true;
      if (reducido()) return;
      const t = { duration: DURACION, ease: "power2.inOut", overwrite: true };
      const delay = d.demora ?? 0;
      gsap.to(el, { ...t, x: d.x, y: d.y, opacity: opacidad, delay });
      gsap.to(caja, { ...t, attr: forma, delay });
      gsap.to(rotulo, { ...t, x: d.w / 2, y: d.h / 2, delay });
    },
  );
  onCleanup(() => gsap.killTweensOf([el, caja, rotulo]));

  const elegir = () => {
    if (props.elegible()) props.tocar();
  };
  const ancho = () => props.lugar()?.w ?? 60;
  return (
    <g
      ref={el}
      opacity="0"
      role={props.elegible() ? "button" : undefined}
      tabindex={props.elegible() ? 0 : undefined}
      aria-label={props.elegible() ? props.etiqueta() : undefined}
      onClick={elegir}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          elegir();
        }
      }}
      class={props.elegible() ? "cursor-pointer focus-ring" : undefined}
    >
      <rect
        ref={caja}
        rx="9"
        stroke-width="1.75"
        data-foco={props.foco() ? "" : undefined}
        data-elegible={props.elegible() ? "" : undefined}
        class={[
          "escena-cubeta transition-colors duration-200",
          props.peligro?.() ? "fill-destructive/15 stroke-destructive" : "",
        ]}
      />
      <g ref={rotulo}>
        <Show
          when={props.detalle?.()}
          fallback={
            <text
              y={props.puntos?.() ? -5 : 0}
              text-anchor="middle"
              dominant-baseline="central"
              font-size={tamano(props.texto(), ancho())}
              class="fill-foreground font-mono font-semibold"
            >
              {props.texto()}
            </text>
          }
        >
          <text
            y="-9"
            text-anchor="middle"
            dominant-baseline="central"
            font-size={tamano(props.texto(), ancho(), 16)}
            class="fill-foreground font-mono font-semibold"
          >
            {props.texto()}
          </text>
          <text
            y="10"
            text-anchor="middle"
            dominant-baseline="central"
            font-size={tamano(props.detalle?.() ?? "", ancho(), 13)}
            class="fill-muted-foreground font-mono"
          >
            {props.detalle?.()}
          </text>
        </Show>
        <Show when={props.puntos?.()}>
          <g aria-hidden="true">
            <For each={[0, 1, 2, 3]}>
              {(k) => (
                <circle
                  cx={(k - 1.5) * 9}
                  cy={12}
                  r="3"
                  class={
                    k < (props.puntos?.() ?? 0)
                      ? "fill-foreground"
                      : "fill-none stroke-border"
                  }
                />
              )}
            </For>
          </g>
        </Show>
      </g>
    </g>
  );
}

export function Pozo(props: {
  x: number;
  y: number;
  w: number;
  h: number;
  nombre: string;
  alerta?: boolean;
}) {
  return (
    <g class={props.alerta ? "text-destructive" : "text-muted-foreground"}>
      <path
        d={`M${props.x} ${props.y} v${props.h} h${props.w} v${-props.h}`}
        fill="none"
        stroke="currentColor"
        stroke-width="2.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <text
        x={props.x + props.w / 2}
        y={props.y + props.h + 21}
        text-anchor="middle"
        class="fill-current text-[14px]"
      >
        {props.nombre}
      </text>
    </g>
  );
}

export function Rotulo(props: { x: number; y: number; texto: string }) {
  return (
    <text x={props.x} y={props.y} class="fill-muted-foreground text-[14px]">
      {props.texto}
    </text>
  );
}

export function bandeja(
  zona: { x: number; y: number; ficha: number; alto: number; porFila: number },
  k: number,
): Lugar {
  return {
    x: zona.x + (k % zona.porFila) * (zona.ficha + 6),
    y: zona.y + Math.floor(k / zona.porFila) * (zona.alto + 6),
    w: zona.ficha,
    h: zona.alto,
  };
}

export function Marca(props: {
  nombre: string;
  ancho: number;
  destino: () => { x: number; y: number } | undefined;
  abajo?: boolean;
}) {
  let el: SVGGElement | undefined;
  createEffect(
    () => props.destino(),
    (d, antes) => {
      if (!el) return;
      if (!d) return void gsap.set(el, { opacity: 0 });
      if (!antes || reducido()) gsap.set(el, { x: d.x, y: d.y, opacity: 1 });
      else
        gsap.to(el, {
          x: d.x,
          y: d.y,
          opacity: 1,
          duration: DURACION,
          ease: "power2.inOut",
        });
    },
  );
  return (
    <g ref={el} opacity="0">
      <rect width={props.ancho} height="20" rx="6" class="fill-foreground" />
      <path
        d={
          props.abajo
            ? `M${props.ancho / 2 - 5} 0 L${props.ancho / 2} -6 L${props.ancho / 2 + 5} 0 Z`
            : `M${props.ancho / 2 - 5} 20 L${props.ancho / 2} 26 L${props.ancho / 2 + 5} 20 Z`
        }
        class="fill-foreground"
      />
      <text
        x={props.ancho / 2}
        y="10"
        text-anchor="middle"
        dominant-baseline="central"
        class="fill-background font-mono text-[13px] font-semibold"
      >
        {props.nombre}
      </text>
    </g>
  );
}

export function Estacion(props: {
  nombre: string;
  valor: string;
  activa?: boolean;
  alerta?: boolean;
}) {
  return (
    <div
      data-activa={props.activa ? "" : undefined}
      class="escena-estacion flex min-w-0 flex-col gap-0.5 rounded-2xl px-2.5 py-2 sm:px-4"
    >
      <span class="truncate type-caption text-muted-foreground">
        {props.nombre}
      </span>
      <span
        class={[
          "truncate font-mono text-base font-semibold sm:text-lg",
          props.alerta ? "text-destructive" : "",
        ]}
      >
        {props.valor}
      </span>
    </div>
  );
}

export function Cinta(props: {
  titulo: string;
  fichas: readonly string[];
  cursor: number | undefined;
  mal: number | undefined;
  elegir?: ((i: number) => void) | undefined;
}) {
  return (
    <Show when={props.fichas.length}>
      <ol
        aria-label={props.titulo}
        class="m-0 flex list-none flex-wrap gap-1.5 p-0"
      >
        <For each={props.fichas}>
          {(f, i) => {
            const visible = () => (f === " " ? "·" : f);
            const dentro = () => (
              <>
                {visible()}
                <Show when={props.mal === i()}>
                  <span aria-hidden="true"> ✕</span>
                  <span class="sr-only"> aquí está el error</span>
                </Show>
              </>
            );
            const clase = () =>
              `escena-estacion flex items-center rounded-xl px-2.5 font-mono text-sm sm:text-base ${
                props.elegir ? "min-h-11 min-w-11 justify-center" : "min-h-9"
              } ${
                props.mal === i()
                  ? "font-semibold text-destructive underline decoration-wavy"
                  : ""
              }`;
            return (
              <li aria-current={props.cursor === i() ? "step" : undefined}>
                <Show
                  when={props.elegir}
                  fallback={
                    <span
                      data-activa={
                        props.cursor === i() && props.mal !== i()
                          ? ""
                          : undefined
                      }
                      class={clase()}
                    >
                      {dentro()}
                    </span>
                  }
                >
                  <button
                    type="button"
                    class={[clase(), "cursor-pointer focus-ring"]}
                    onClick={() => props.elegir?.(i())}
                  >
                    {dentro()}
                  </button>
                </Show>
              </li>
            );
          }}
        </For>
      </ol>
    </Show>
  );
}

export const CAMPO =
  "min-h-11 w-full rounded-xl border border-(--glass-border) bg-(--glass) px-3 font-mono text-foreground focus-ring";
