/** @jsxImportSource @solidjs/web */
import { gsap } from "gsap";
import { Show, createEffect, createMemo, onCleanup } from "solid-js";
import { signo, type NodoAvl } from "@lib/study/escenas/avl";
import { reducido } from "./comun";

export interface Punto {
  x: number;
  y: number;
}

export const CHIP_ALTO = 30;
const ANCHO_TRIANGULO = 0.42;

export const altoTriangulo = (alt: number) => 30 + alt * 18;

const triangulo = (alt: number, paso: number) => {
  const a = Math.min(paso * ANCHO_TRIANGULO, 52);
  return `M0 0 L${a} ${altoTriangulo(alt)} L${-a} ${altoTriangulo(alt)} Z`;
};

export function NodoVista(props: {
  nodo: () => NodoAvl | undefined;
  grupo: (el: SVGGElement) => void;
  R: () => number;
  paso: () => number;
  marcas: () => "no" | "altura" | "dentro" | undefined;
  foco: () => boolean;
  apagado: () => boolean;
  malo: () => boolean;
  delata: () => boolean;
  rotulo: () => string | undefined;
  elegible: () => boolean;
  etiqueta: () => string;
  tocar: () => void;
}) {
  let el: SVGGElement | undefined;
  let forma: SVGPathElement | undefined;
  const n = createMemo<NodoAvl | undefined>((prev) => props.nodo() ?? prev);
  const hay = () => Boolean(props.nodo());
  createEffect(
    () => hay(),
    (ahora, antes) => {
      if (!el) return;
      gsap.killTweensOf(el);
      if (antes === undefined || reducido())
        return void gsap.set(el, { opacity: ahora ? 1 : 0, scale: 1 });
      if (ahora)
        gsap.fromTo(
          el,
          { opacity: 0, scale: 0.5, transformOrigin: "50% 50%" },
          { opacity: 1, scale: 1, duration: 0.4, ease: "back.out(1.6)" },
        );
      else gsap.to(el, { opacity: 0, duration: 0.3 });
    },
  );
  const dibujo = () => triangulo(n()?.alt ?? 0, props.paso());
  createEffect(
    () => dibujo(),
    (d, antes) => {
      if (!forma) return;
      if (antes === undefined || reducido())
        return void forma.setAttribute("d", d);
      gsap.to(forma, { attr: { d }, duration: 0.5, ease: "power2.out" });
    },
  );
  onCleanup(() => {
    if (el) gsap.killTweensOf(el);
    if (forma) gsap.killTweensOf(forma);
  });
  const roto = () => props.malo();
  const conNumeros = () =>
    props.paso() >= 30 &&
    props.marcas() !== "no" &&
    props.marcas() !== "dentro";
  const conBalance = () => conNumeros() && props.marcas() !== "altura";
  const miente = () => props.delata() && n()?.alt !== n()?.real;
  const cargado = () => Math.abs(n()?.bal ?? 0) >= 2;
  const adentro = () =>
    props.marcas() === "dentro"
      ? String(n()?.alt ?? "")
      : String(n()?.clave ?? "");
  const sinTexto = () => props.marcas() === "dentro" && props.R() < 10;
  const teclas = (e: KeyboardEvent) => {
    if (props.elegible() && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      props.tocar();
    }
  };
  return (
    <g ref={props.grupo}>
      <g
        ref={el}
        opacity="0"
        role={props.elegible() ? "button" : undefined}
        tabindex={props.elegible() ? 0 : undefined}
        aria-label={props.elegible() ? props.etiqueta() : undefined}
        onClick={() => props.elegible() && props.tocar()}
        onKeyDown={teclas}
        class={props.elegible() ? "cursor-pointer focus-ring" : undefined}
      >
        <g
          class={[
            "transition-opacity duration-300",
            props.apagado() ? "opacity-35" : "",
          ]}
        >
          <Show
            when={n()?.sub}
            fallback={
              <>
                <rect
                  x="-22"
                  y="-22"
                  width="44"
                  height="44"
                  fill="transparent"
                />
                <circle r={props.R()} class="fill-background" />
                <circle
                  r={props.R()}
                  stroke-width={roto() || props.foco() ? 2 : 1.5}
                  data-foco={props.foco() && !roto() ? "" : undefined}
                  data-elegible={props.elegible() ? "" : undefined}
                  class={[
                    "escena-cubeta transition-colors duration-200",
                    roto() ? "fill-destructive/15 stroke-destructive" : "",
                  ]}
                />
                <Show when={!sinTexto()}>
                  <text
                    text-anchor="middle"
                    dominant-baseline="central"
                    class={[
                      "fill-foreground font-mono font-semibold",
                      props.R() < 16 ? "text-[12px]" : "text-[15px]",
                    ]}
                  >
                    {adentro()}
                  </text>
                </Show>
              </>
            }
          >
            <path d={dibujo()} class="fill-background" />
            <path
              ref={forma}
              d={dibujo()}
              stroke-width={props.foco() ? 2 : 1.5}
              stroke-linejoin="round"
              data-foco={props.foco() ? "" : undefined}
              data-elegible={props.elegible() ? "" : undefined}
              class="escena-cubeta transition-colors duration-200"
            />
            <text
              y={altoTriangulo(n()?.alt ?? 0) * 0.68}
              text-anchor="middle"
              dominant-baseline="central"
              class="fill-foreground text-[15px] font-semibold"
            >
              {n()?.sub}
            </text>
            <rect
              x="-30"
              y="0"
              width="60"
              height={altoTriangulo(n()?.alt ?? 0)}
              fill="transparent"
            />
          </Show>

          <Show when={conNumeros()}>
            <text
              x={n()?.sub ? -16 : 0}
              y={n()?.sub ? 4 : props.R() + 10}
              text-anchor={n()?.sub ? "end" : "middle"}
              dominant-baseline="central"
              class={[
                "font-mono text-[12px]",
                miente()
                  ? "fill-destructive font-semibold"
                  : "fill-muted-foreground",
              ]}
            >
              h={n()?.alt}
            </text>
          </Show>
          <Show when={conBalance() && !n()?.sub}>
            <g transform={`translate(${props.R() + 15} 0)`}>
              <rect
                x="-12"
                y="-10"
                width="24"
                height="20"
                rx="10"
                stroke-width="1.5"
                class={
                  cargado()
                    ? "fill-destructive/15 stroke-destructive"
                    : "fill-background stroke-border"
                }
              />
              <text
                text-anchor="middle"
                dominant-baseline="central"
                class={[
                  "font-mono text-[12px]",
                  cargado()
                    ? "fill-destructive font-semibold"
                    : "fill-foreground",
                ]}
              >
                {signo(n()?.bal ?? 0)}
              </text>
            </g>
          </Show>
          <Show when={props.rotulo()}>
            <text
              x={-props.R() - 4}
              y={-props.R() - 2}
              text-anchor="middle"
              class="fill-gold-text font-mono text-[14px] font-semibold italic"
            >
              {props.rotulo()}
            </text>
          </Show>
        </g>
      </g>
    </g>
  );
}

export function Ficha(props: {
  texto: string;
  x: () => number | undefined;
  y: () => number;
  ancho: () => number;
  foco: () => boolean;
}) {
  let el: SVGGElement | undefined;
  createEffect(
    () => [props.x(), props.y()] as const,
    ([x, y], antes) => {
      if (!el) return;
      gsap.killTweensOf(el);
      if (x === undefined) return void gsap.set(el, { opacity: 0 });
      if (reducido() || antes?.[0] === undefined)
        return void gsap.set(el, { x, y, opacity: 1 });
      gsap.to(el, { x, y, opacity: 1, duration: 0.6, ease: "power2.inOut" });
    },
  );
  onCleanup(() => el && gsap.killTweensOf(el));
  const izq = () => -props.ancho() / 2;
  return (
    <g ref={el} opacity="0">
      <rect
        x={izq()}
        y={-CHIP_ALTO / 2}
        width={props.ancho()}
        height={CHIP_ALTO}
        rx="8"
        class="fill-background"
      />
      <rect
        x={izq()}
        y={-CHIP_ALTO / 2}
        width={props.ancho()}
        height={CHIP_ALTO}
        rx="8"
        stroke-width="1.5"
        data-foco={props.foco() ? "" : undefined}
        class="escena-cubeta transition-colors duration-200"
      />
      <text
        text-anchor="middle"
        dominant-baseline="central"
        class={[
          "fill-foreground font-mono font-semibold",
          props.ancho() < 26 ? "text-[12px]" : "text-[14px]",
        ]}
      >
        {props.texto}
      </text>
    </g>
  );
}

export function Viajero(props: {
  clave: () => number | undefined;
  destino: () => Punto | undefined;
}) {
  let el: SVGGElement | undefined;
  const ultimo = createMemo<number | undefined>(
    (prev) => props.clave() ?? prev,
  );
  createEffect(
    () => props.destino(),
    (d, antes) => {
      if (!el) return;
      gsap.killTweensOf(el);
      if (!d) return void gsap.set(el, { opacity: 0 });
      if (!antes || reducido()) gsap.set(el, { x: d.x, y: d.y, opacity: 1 });
      else
        gsap.to(el, {
          x: d.x,
          y: d.y,
          opacity: 1,
          duration: 0.45,
          ease: "power2.inOut",
        });
    },
  );
  onCleanup(() => el && gsap.killTweensOf(el));
  return (
    <g ref={el} opacity="0">
      <rect
        x="-17"
        y="-12"
        width="34"
        height="24"
        rx="12"
        class="fill-foreground"
      />
      <text
        text-anchor="middle"
        dominant-baseline="central"
        class="fill-background font-mono text-[13px] font-semibold"
      >
        {ultimo()}
      </text>
    </g>
  );
}

export function Estacion(props: {
  nombre: string;
  valor: string;
  activa?: boolean;
}) {
  return (
    <div
      data-activa={props.activa ? "" : undefined}
      class="escena-estacion flex min-w-18 flex-auto flex-col gap-0.5 rounded-2xl px-2.5 py-1.5 sm:px-3.5"
    >
      <span class="type-caption text-muted-foreground">{props.nombre}</span>
      <span class="font-mono text-sm font-semibold sm:text-base">
        {props.valor}
      </span>
    </div>
  );
}
