/** @jsxImportSource solid-js */
import { gsap } from "gsap";
import { For, Show, createEffect, createMemo, on, onMount } from "solid-js";
import type { FotoZoom, PalabraF } from "@lib/study/escenas/sucintas-foto";
import { reducido } from "./comun";

const ANCHO = 760;
const ANGOSTO = 340;
const POR_SUPER = 8;
const BANDA = { y: 22, alto: 20 };
const ALTO_CAJA = 40;
const ROTULO = 20;
const EMBUDO = 30;

const mil = (v: number) => v.toLocaleString("es", { useGrouping: "always" });

function Abre(props: { x: number; y: number; children: unknown }) {
  let g: SVGGElement | undefined;
  onMount(() => {
    if (!g || reducido()) return;
    gsap.fromTo(
      g,
      { scaleX: 0.14, opacity: 0, svgOrigin: `${props.x} ${props.y}` },
      {
        scaleX: 1,
        opacity: 1,
        duration: 0.5,
        ease: "power3.out",
        clearProps: "transform,opacity",
      },
    );
  });
  return <g ref={g}>{props.children as never}</g>;
}

function Embudo(props: { x1: number; x2: number; y: number; ancho: number }) {
  return (
    <path
      d={`M ${props.x1} ${props.y} L 0 ${props.y + EMBUDO} L ${props.ancho} ${props.y + EMBUDO} L ${props.x2} ${props.y} Z`}
      class="rank-embudo pointer-events-none"
    />
  );
}

function Caja(props: {
  x: number;
  y: number;
  w: number;
  texto: string;
  foco: boolean;
  tenue: boolean;
  chica?: boolean;
}) {
  return (
    <g class={props.tenue ? "opacity-35" : undefined}>
      <rect
        x={props.x + 2}
        y={props.y}
        width={props.w - 4}
        height={ALTO_CAJA}
        rx="9"
        stroke-width="1.5"
        data-foco={props.foco ? "" : undefined}
        class="rank-caja"
      />
      <text
        x={props.x + props.w / 2}
        y={props.y + ALTO_CAJA / 2}
        text-anchor="middle"
        dominant-baseline="central"
        class={`pointer-events-none fill-foreground font-mono font-semibold ${props.chica ? "text-[12px]" : "text-[14px]"}`}
      >
        {props.texto}
      </text>
    </g>
  );
}

function geoPalabra(angosto: boolean, ancho: number, largo: number) {
  const porFila = angosto ? 16 : 32;
  const celda = ancho / porFila;
  const alto = angosto ? 28 : 34;
  return {
    porFila,
    celda,
    alto,
    total: Math.ceil(largo / porFila) * (alto + 4),
  };
}

function Celdas(props: {
  palabra: PalabraF;
  y: number;
  ancho: number;
  angosto: boolean;
}) {
  const g = () =>
    geoPalabra(props.angosto, props.ancho, props.palabra.bits.length);
  const tono = (k: number) => {
    const p = props.palabra;
    if (p.foco !== undefined) return k === p.foco ? "foco" : "normal";
    if (p.resto === undefined) return "normal";
    if (k >= p.resto) return "tenue";
    return p.bits[k] ? "foco" : "normal";
  };
  return (
    <For each={props.palabra.bits.map((_, k) => k)}>
      {(k) => {
        const x = () => (k % g().porFila) * g().celda;
        const y = () => props.y + Math.floor(k / g().porFila) * (g().alto + 4);
        return (
          <g>
            <rect
              x={x() + 1}
              y={y()}
              width={g().celda - 2}
              height={g().alto}
              rx="4"
              stroke-width="1"
              data-uno={props.palabra.bits[k] ? "" : undefined}
              data-tono={tono(k)}
              class="rank-bit"
            />
            <text
              x={x() + g().celda / 2}
              y={y() + g().alto / 2}
              text-anchor="middle"
              dominant-baseline="central"
              data-uno={props.palabra.bits[k] ? "" : undefined}
              data-tono={tono(k)}
              class="rank-digito pointer-events-none font-mono text-[13px] font-semibold"
            >
              {props.palabra.bits[k]}
            </text>
          </g>
        );
      }}
    </For>
  );
}

const describirPalabra = (p: PalabraF) =>
  `Palabra de ${p.bits.length} bits: ${p.bits.join("")}.${p.resto === undefined ? "" : ` Cuentan los primeros ${p.resto}.`}`;

export function PalabraSola(props: {
  palabra: () => PalabraF;
  angosto: () => boolean;
}) {
  const ancho = () => (props.angosto() ? ANGOSTO : ANCHO);
  const g = () =>
    geoPalabra(props.angosto(), ancho(), props.palabra().bits.length);
  return (
    <svg
      role="img"
      aria-label={describirPalabra(props.palabra())}
      viewBox={`0 0 ${ancho()} ${g().total}`}
      class="my-auto h-auto w-full"
    >
      <Celdas
        palabra={props.palabra()}
        y={0}
        ancho={ancho()}
        angosto={props.angosto()}
      />
    </svg>
  );
}

export function describirZoom(z: FotoZoom) {
  return [
    `Tira de ${z.n} bits.`,
    `Cuentas de superbloque: ${z.absolutos.join(", ")}.`,
    z.focoSuper === undefined ? "" : `Superbloque elegido: ${z.focoSuper}.`,
    z.relativos ? `Sus palabras: ${z.relativos.join(", ")}.` : "",
    z.palabra ? describirPalabra({ bits: z.palabra, resto: z.resto }) : "",
  ]
    .filter(Boolean)
    .join(" ");
}

export function Zoom(props: { foto: () => FotoZoom; angosto: () => boolean }) {
  const z = () => props.foto();
  const ancho = () => (props.angosto() ? ANGOSTO : ANCHO);
  const yS = BANDA.y + BANDA.alto + 18 + ROTULO;
  const wS = () => ancho() / z().absolutos.length;
  const yB = yS + ALTO_CAJA + EMBUDO + ROTULO;
  const wB = () => ancho() / POR_SUPER;
  const yP = yB + ALTO_CAJA + EMBUDO + ROTULO;
  const alto = createMemo(() => {
    const zz = z();
    if (zz.palabra)
      return (
        yP + geoPalabra(props.angosto(), ancho(), zz.palabra.length).total + 4
      );
    return zz.relativos ? yB + ALTO_CAJA + 4 : yS + ALTO_CAJA + 4;
  });
  const xPos = (i: number) => (i / z().n) * ancho();
  const wPal = () => ancho() / z().densidad.length;
  const relB = () =>
    z().focoBloque === undefined
      ? undefined
      : z().focoBloque! - (z().primerBloque ?? 0);
  let marca: SVGGElement | undefined;
  let hecho: SVGRectElement | undefined;
  createEffect(
    on(
      () => z().marca,
      (m, antes) => {
        if (!marca || m === undefined) return;
        const x = xPos(m);
        if (antes === undefined || reducido()) gsap.set(marca, { x });
        else gsap.to(marca, { x, duration: 0.5, ease: "power3.inOut" });
      },
    ),
  );
  createEffect(
    on(
      () => z().recorrido,
      (r) => {
        if (!hecho) return;
        const width = r === undefined ? 0 : xPos(r);
        if (reducido()) gsap.set(hecho, { attr: { width } });
        else gsap.to(hecho, { attr: { width }, duration: 0.7, ease: "none" });
      },
    ),
  );
  return (
    <svg
      role="img"
      aria-label={describirZoom(z())}
      viewBox={`0 0 ${ancho()} ${alto()}`}
      class="mx-auto h-auto w-full transition-[aspect-ratio]"
    >
      <text x="0" y="13" class="rank-rotulo text-[13px]">
        La tira entera: {mil(z().n)} bits
      </text>
      <g aria-hidden="true">
        <For each={z().densidad.map((_, b) => b)}>
          {(b) => (
            <rect
              x={b * wPal()}
              y={BANDA.y}
              width={wPal() + 0.5}
              height={BANDA.alto}
              class="fill-foreground"
              fill-opacity={0.08 + z().densidad[b]! * 0.72}
            />
          )}
        </For>
        <rect
          ref={hecho}
          x="0"
          y={BANDA.y}
          width="0"
          height={BANDA.alto}
          class="fill-gold/60"
        />
        <For each={z().absolutos.map((_, s) => s)}>
          {(s) => (
            <line
              x1={s * wS()}
              x2={s * wS()}
              y1={BANDA.y - 3}
              y2={BANDA.y + BANDA.alto + 3}
              stroke-width="1.5"
              class="stroke-background"
            />
          )}
        </For>
      </g>
      <g
        ref={marca}
        aria-hidden="true"
        class={z().marca === undefined ? "hidden" : undefined}
      >
        <path
          d={`M -6 ${BANDA.y + BANDA.alto + 11} L 0 ${BANDA.y + BANDA.alto + 1} L 6 ${BANDA.y + BANDA.alto + 11} Z`}
          class="fill-gold"
        />
      </g>
      <text x="0" y={yS - 7} class="rank-rotulo text-[13px]">
        Superbloques: unos antes de cada uno
      </text>
      <For each={z().absolutos.map((_, s) => s)}>
        {(s) => (
          <Caja
            x={s * wS()}
            y={yS}
            w={wS()}
            texto={
              props.angosto()
                ? String(z().absolutos[s])
                : mil(z().absolutos[s]!)
            }
            chica={props.angosto()}
            foco={z().focoSuper === s}
            tenue={
              z().rangoSuper !== undefined &&
              (s < z().rangoSuper![0] || s >= z().rangoSuper![1])
            }
          />
        )}
      </For>
      <Show when={z().relativos} keyed>
        {(rel) => (
          <Abre x={(z().focoSuper! + 0.5) * wS()} y={yS + ALTO_CAJA}>
            <Embudo
              x1={z().focoSuper! * wS() + 2}
              x2={(z().focoSuper! + 1) * wS() - 2}
              y={yS + ALTO_CAJA + 2}
              ancho={ancho()}
            />
            <text x="0" y={yB - 7} class="rank-rotulo text-[13px]">
              Sus {POR_SUPER} palabras: unos desde que empezó
            </text>
            <For each={rel}>
              {(v, k) => (
                <Caja
                  x={k() * wB()}
                  y={yB}
                  w={wB()}
                  texto={`+${v}`}
                  chica={props.angosto()}
                  foco={relB() === k()}
                  tenue={
                    z().rangoBloque !== undefined &&
                    (k() < z().rangoBloque![0] || k() >= z().rangoBloque![1])
                  }
                />
              )}
            </For>
          </Abre>
        )}
      </Show>
      <Show when={z().palabra} keyed>
        {(bits) => (
          <Abre x={(relB()! + 0.5) * wB()} y={yB + ALTO_CAJA}>
            <Embudo
              x1={relB()! * wB() + 2}
              x2={(relB()! + 1) * wB() - 2}
              y={yB + ALTO_CAJA + 2}
              ancho={ancho()}
            />
            <text x="0" y={yP - 7} class="rank-rotulo text-[13px]">
              Sus 64 bits reales
              {z().resto === undefined
                ? ""
                : `: cuentan los ${z().resto} primeros`}
            </text>
            <Celdas
              palabra={{ bits, resto: z().resto, foco: z().foco }}
              y={yP}
              ancho={ancho()}
              angosto={props.angosto()}
            />
          </Abre>
        )}
      </Show>
    </svg>
  );
}
