/** @jsxImportSource @solidjs/web */
import { gsap } from "gsap";
import { For, Show, createEffect } from "solid-js";
import { createMemo } from "@lib/reactivo";
import type { FotoArbol, NodoF } from "@lib/study/escenas/sucintas-foto";
import { reducido } from "./comun";

const ANCHO = 760;
const ANGOSTO = 340;
const RADIO = 20;
const MARGEN = 44;
const CAJA = { ancho: 138, alto: 52 };
const ALTO_ARCOS = 64;
const ALTO_BIT = 44;

function geometria(f: FotoArbol, angosto: boolean) {
  const ancho = angosto ? ANGOSTO : ANCHO;
  const nivel = f.punteros ? 104 : angosto ? 62 : 72;
  const margen = f.punteros ? (angosto ? 72 : 130) : MARGEN;
  const altoArbol =
    (f.niveles - 1) * nivel + (f.punteros ? CAJA.alto : RADIO * 2) + 4;
  const n = f.tira.length;
  const celda = Math.min(56, ancho / n);
  const x0 = (ancho - n * celda) / 2;
  const arcos = f.conArcos ? ALTO_ARCOS : 14;
  const inicioTira = altoArbol + 8 + arcos;
  return {
    ancho,
    nivel,
    margen,
    celda,
    x0,
    inicioTira,
    alto: f.sinTira ? altoArbol + 4 : inicioTira + ALTO_BIT + 22,
    punto: (nodo: NodoF) => ({
      x: margen + nodo.x * (ancho - 2 * margen),
      y: (f.punteros ? CAJA.alto / 2 : RADIO) + 2 + nodo.nivel * nivel,
    }),
  };
}

export function describirArbol(f: FotoArbol) {
  const bits = f.tira
    .filter((b) => b.escrito)
    .map((b) => b.valor)
    .join(" ");
  return `Árbol de ${f.nodos.length} nodos: ${f.nodos.map((n) => n.nombre).join(", ")}. Bits escritos: ${bits || "ninguno"}.`;
}

function Ficha(props: { x: number; y: number }) {
  let c: SVGCircleElement | undefined;
  createEffect(
    () => [props.x, props.y] as const,
    ([x, y], antes) => {
      if (!c) return;
      if (antes === undefined || reducido()) gsap.set(c, { x, y });
      else gsap.to(c, { x, y, duration: 0.42, ease: "power3.inOut" });
    },
  );
  return (
    <circle
      ref={c}
      r={RADIO + 6}
      fill="none"
      stroke-width="3"
      aria-hidden="true"
      class="pointer-events-none stroke-gold"
    />
  );
}

function Punteros(props: { nodo: NodoF; hijos: number; x: number; y: number }) {
  const w = CAJA.ancho / 3;
  const x = () => props.x - CAJA.ancho / 2;
  const y = () => props.y - CAJA.alto / 2;
  return (
    <g>
      <rect
        x={x()}
        y={y()}
        width={CAJA.ancho}
        height={CAJA.alto}
        rx="8"
        stroke-width="1.5"
        data-tono={props.nodo.tono}
        class="rank-nodo"
      />
      <text
        x={x() + w / 2}
        y={props.y}
        text-anchor="middle"
        dominant-baseline="central"
        class="fill-foreground font-mono text-[16px] font-semibold"
      >
        {props.nodo.nombre}
      </text>
      <For each={[1, 2]}>
        {(k) => (
          <g>
            <rect
              x={x() + w * k}
              y={y() + 3}
              width={w - 3}
              height={CAJA.alto - 6}
              rx="5"
              class={k <= props.hijos ? "fill-gold/40" : "fill-foreground/10"}
            />
            <text
              x={x() + w * k + (w - 3) / 2}
              y={props.y}
              text-anchor="middle"
              dominant-baseline="central"
              class="fill-foreground font-mono text-[13px]"
            >
              {k <= props.hijos ? "8 B" : "—"}
            </text>
          </g>
        )}
      </For>
    </g>
  );
}

export function Arbol(props: {
  foto: () => FotoArbol;
  angosto: () => boolean;
  tocable: () => boolean;
  tocar: (k: number) => void;
}) {
  const f = () => props.foto();
  const geo = createMemo(() => geometria(f(), props.angosto()));
  const de = (nombre: string) => f().nodos.find((n) => n.nombre === nombre)!;
  const hijos = (nombre: string) =>
    f().aristas.filter(([a]) => a === nombre).length;
  const xBit = (p: number) => geo().x0 + p * geo().celda + geo().celda / 2;
  const arco = (p: number, q: number) => {
    const y = geo().inicioTira - 2;
    const alto = Math.min(ALTO_ARCOS - 8, 8 + (q - p) * 7);
    return `M ${xBit(p)} ${y} C ${xBit(p)} ${y - alto}, ${xBit(q)} ${y - alto}, ${xBit(q)} ${y}`;
  };
  const conPar = () =>
    f()
      .tira.map((b, p) => ({ p, q: b.par, abre: b.valor === 1 }))
      .filter((b) => b.abre);
  const ficha = () => {
    const n = f().ficha;
    return n ? geo().punto(de(n)) : undefined;
  };
  return (
    <svg
      role="group"
      aria-label={describirArbol(f())}
      viewBox={`0 0 ${geo().ancho} ${geo().alto}`}
      class="mx-auto h-auto w-full"
    >
      <For each={f().aristas}>
        {([a, b]) => {
          const p = () => geo().punto(de(a));
          const q = () => geo().punto(de(b));
          return (
            <line
              x1={p().x}
              y1={p().y}
              x2={q().x}
              y2={q().y}
              stroke-width="2"
              aria-hidden="true"
              class="stroke-foreground/40"
            />
          );
        }}
      </For>
      <For each={f().nodos.map((n) => n.nombre)}>
        {(nombre, k) => {
          const n = () => de(nombre);
          const p = () => geo().punto(n());
          return (
            <Show
              when={!f().punteros}
              fallback={
                <Punteros
                  nodo={n()}
                  hijos={hijos(nombre)}
                  x={p().x}
                  y={p().y}
                />
              }
            >
              <g
                role={props.tocable() ? "button" : undefined}
                tabindex={props.tocable() ? 0 : undefined}
                aria-label={props.tocable() ? `Nodo ${nombre}` : undefined}
                onClick={() => props.tocable() && props.tocar(k())}
                onKeyDown={(e) => {
                  if (props.tocable() && (e.key === "Enter" || e.key === " ")) {
                    e.preventDefault();
                    props.tocar(k());
                  }
                }}
                class={
                  props.tocable() ? "cursor-pointer focus-ring" : undefined
                }
              >
                <circle
                  cx={p().x}
                  cy={p().y}
                  r={RADIO + 3}
                  class="fill-transparent"
                />
                <circle
                  cx={p().x}
                  cy={p().y}
                  r={RADIO}
                  stroke-width="1.5"
                  data-tono={n().tono}
                  class="rank-nodo"
                />
                <text
                  x={p().x}
                  y={p().y}
                  text-anchor="middle"
                  dominant-baseline="central"
                  class="pointer-events-none fill-foreground font-mono text-[16px] font-semibold"
                >
                  {nombre}
                </text>
              </g>
            </Show>
          );
        }}
      </For>
      <Show when={ficha()}>{(p) => <Ficha x={p().x} y={p().y} />}</Show>
      <Show when={!f().sinTira}>
        <g aria-hidden="true">
          <Show when={f().conArcos}>
            <For each={conPar()}>
              {(a) => (
                <path
                  d={arco(a.p, a.q)}
                  fill="none"
                  stroke-width={f().arcosFoco?.includes(a.p) ? 2.5 : 1.25}
                  class={
                    f().arcosFoco?.includes(a.p)
                      ? "stroke-gold"
                      : "stroke-foreground/35"
                  }
                />
              )}
            </For>
          </Show>
          <For each={f().tira.map((_, p) => p)}>
            {(p) => {
              const b = () => f().tira[p]!;
              const x = () => geo().x0 + p * geo().celda;
              const y = () => geo().inicioTira;
              return (
                <g class={b().escrito ? undefined : "opacity-30"}>
                  <rect
                    x={x() + 1}
                    y={y()}
                    width={geo().celda - 2}
                    height={ALTO_BIT}
                    rx="6"
                    stroke-width="1.5"
                    data-uno={b().escrito && b().valor ? "" : undefined}
                    data-tono={b().tono}
                    class="rank-bit"
                  />
                  <Show when={b().escrito}>
                    <text
                      x={x() + geo().celda / 2}
                      y={y() + ALTO_BIT / 2}
                      text-anchor="middle"
                      dominant-baseline="central"
                      data-uno={b().valor ? "" : undefined}
                      data-tono={b().tono}
                      class="rank-digito font-mono text-[17px] font-semibold"
                    >
                      {b().valor}
                    </text>
                  </Show>
                  <text
                    x={x() + geo().celda / 2}
                    y={y() + ALTO_BIT + 13}
                    text-anchor="middle"
                    class="fill-muted-foreground font-mono text-[11px]"
                  >
                    {p}
                  </text>
                </g>
              );
            }}
          </For>
        </g>
      </Show>
    </svg>
  );
}
