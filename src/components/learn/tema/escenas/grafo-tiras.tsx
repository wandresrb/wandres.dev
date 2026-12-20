/** @jsxImportSource solid-js */
import { gsap } from "gsap";
import { For, Show, createEffect, createMemo, on } from "solid-js";
import type {
  Bandas,
  CeldaBanda,
  Rejilla,
} from "@lib/study/escenas/grafos-guiones";
import { reducido } from "./comun";

const ANCHO = 400;
const ALTO_CELDA = 44;
const TITULO = 20;
const INDICE = 15;
const SEPARA = 14;
const RANGO = 26;

interface Hueco {
  x: number;
  y: number;
  w: number;
}

interface Colocada {
  celda: CeldaBanda;
  hueco: Hueco;
}

function medir(b: Bandas) {
  const mayor = Math.max(...b.filas.map((f) => f.celdas.length), 4);
  const paso = Math.min(56, ANCHO / mayor);
  const tamano = paso - 6;
  let y = 0;
  const filas = b.filas.map((f, i) => {
    const titulo = y + 12;
    const indice = y + TITULO + 7;
    const arriba = y + TITULO + (f.indices ? INDICE : 0);
    y = arriba + ALTO_CELDA + SEPARA;
    if (b.rango?.banda === i) y += RANGO;
    return { titulo, indice, arriba };
  });
  return { paso, tamano, filas, alto: y };
}

function Pieza(props: { colocada: () => Colocada | undefined }) {
  let el: SVGGElement | undefined;
  createEffect(
    on(
      () => props.colocada()?.hueco,
      (d, antes) => {
        if (!el || !d) return;
        if (!antes) {
          gsap.set(el, { x: d.x, y: d.y });
          if (!reducido())
            gsap.fromTo(
              el,
              { y: d.y - 18, opacity: 0 },
              { y: d.y, opacity: 1, duration: 0.4, ease: "power3.out" },
            );
          return;
        }
        if (reducido())
          return void gsap.set(el, { x: d.x, y: d.y, opacity: 1 });
        gsap.killTweensOf(el);
        gsap
          .timeline()
          .to(
            el,
            { x: d.x, opacity: 1, duration: 0.55, ease: "power2.inOut" },
            0,
          )
          .to(
            el,
            {
              y: Math.min(antes.y, d.y) - 18,
              duration: 0.24,
              ease: "power2.out",
            },
            0,
          )
          .to(el, { y: d.y, duration: 0.31, ease: "power2.in" }, 0.24);
      },
    ),
  );
  const estilo = () =>
    ({
      foco: "fill-gold/25 stroke-gold",
      rastro: "fill-foreground/10 stroke-muted-foreground",
      mal: "fill-destructive/15 stroke-destructive",
      tenue: "fill-card stroke-border",
    })[props.colocada()?.celda.tono ?? "tenue"];
  const w = () => props.colocada()?.hueco.w ?? 44;
  return (
    <g ref={el} class="pointer-events-none">
      <rect
        width={w()}
        height={ALTO_CELDA}
        rx="8"
        stroke-width={props.colocada()?.celda.tono === "foco" ? 2.5 : 1.5}
        class={`transition-colors duration-200 ${estilo()}`}
      />
      <text
        x={w() / 2}
        y={ALTO_CELDA / 2}
        text-anchor="middle"
        dominant-baseline="central"
        class="fill-current font-mono text-[17px] font-semibold"
      >
        {props.colocada()?.celda.valor}
      </text>
    </g>
  );
}

export function Tiras(props: {
  bandas: Bandas;
  tocar?: ((posicion: number) => void) | undefined;
}) {
  const g = createMemo(() => medir(props.bandas));
  const piezas = createMemo(() => {
    const mapa = new Map<string, Colocada>();
    props.bandas.filas.forEach((f, i) =>
      f.celdas.forEach((c, k) => {
        if (c)
          mapa.set(c.id, {
            celda: c,
            hueco: {
              x: k * g().paso + 3,
              y: g().filas[i]!.arriba,
              w: g().tamano,
            },
          });
      }),
    );
    return mapa;
  });
  const ids = createMemo(() => [...piezas().keys()]);
  const descripcion = () =>
    props.bandas.filas
      .map(
        (f) =>
          `${f.nombre}: ${f.celdas.map((c) => c?.valor ?? "vacío").join(", ") || "vacío"}`,
      )
      .join(". ");
  return (
    <svg
      role="group"
      aria-label={descripcion()}
      viewBox={`0 0 ${ANCHO} ${g().alto}`}
      class="h-auto w-full text-foreground"
    >
      <For each={[...props.bandas.filas.keys()]}>
        {(i) => {
          const f = () => props.bandas.filas[i];
          const y = () => g().filas[i];
          return (
            <Show when={f() && y()}>
              <g>
                <text
                  x="3"
                  y={y()!.titulo}
                  class="fill-muted-foreground text-[14px] font-semibold"
                >
                  {f()!.nombre}
                </text>
                <For each={[...f()!.celdas.keys()]}>
                  {(k) => {
                    const clicable = () =>
                      Boolean(props.tocar) && f()?.nombre === "destinos";
                    const tocar = () => clicable() && props.tocar?.(k);
                    return (
                      <g
                        role={clicable() ? "button" : undefined}
                        tabindex={clicable() ? 0 : undefined}
                        aria-label={clicable() ? `Posición ${k}` : undefined}
                        class={
                          clicable() ? "cursor-pointer focus-ring" : undefined
                        }
                        onClick={tocar}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            tocar();
                          }
                        }}
                      >
                        <Show when={f()!.indices}>
                          <text
                            x={k * g().paso + 3 + g().tamano / 2}
                            y={y()!.indice}
                            text-anchor="middle"
                            class="fill-muted-foreground font-mono text-[12px]"
                          >
                            {k}
                          </text>
                        </Show>
                        <rect
                          x={k * g().paso + 3}
                          y={y()!.arriba}
                          width={g().tamano}
                          height={ALTO_CELDA}
                          rx="8"
                          stroke-width="1.5"
                          stroke-dasharray="4 4"
                          data-elegible={clicable() ? "" : undefined}
                          class="escena-cubeta"
                        />
                      </g>
                    );
                  }}
                </For>
              </g>
            </Show>
          );
        }}
      </For>
      <For each={ids()}>
        {(id) => <Pieza colocada={() => piezas().get(id)} />}
      </For>
      <Show when={props.bandas.rango} keyed>
        {(r) => {
          const y = g().filas[r.banda]!.arriba + ALTO_CELDA + 8;
          const x0 = r.desde * g().paso + 3;
          const x1 = Math.max(r.hasta, r.desde + 1) * g().paso - 3;
          return (
            <g class="text-gold-text">
              <path
                d={
                  r.hasta > r.desde
                    ? `M${x0},${y - 4} V${y} H${x1} V${y - 4}`
                    : `M${x0 - 3},${y + 2} V${y - 6}`
                }
                fill="none"
                stroke-width="2.5"
                class="stroke-gold"
              />
              <text
                x={Math.min(x0, ANCHO - 150)}
                y={y + 16}
                class="fill-current text-[13px] font-semibold"
              >
                {r.texto}
              </text>
            </g>
          );
        }}
      </Show>
    </svg>
  );
}

export function Rejillas(props: { rejillas: readonly Rejilla[] }) {
  return (
    <div class="flex flex-wrap items-end justify-center gap-6">
      <For each={props.rejillas}>
        {(r) => {
          const V = r.m.length;
          const puntos = r.m.flatMap((f, u) =>
            f.flatMap((c, v) => (c ? [`M${v},${u}h1v1h-1z`] : [])),
          );
          const lado = V * 8;
          return (
            <figure class="m-0 flex flex-col gap-1">
              <svg
                role="img"
                aria-label={`${r.titulo}: ${r.detalle}`}
                viewBox={`0 0 ${V} ${V}`}
                width={lado}
                height={lado}
                class="h-auto max-w-full rounded-sm border border-border"
              >
                <path d={puntos.join("")} class="fill-gold" />
              </svg>
              <figcaption class="flex flex-col">
                <span class="font-mono text-sm font-semibold">{r.titulo}</span>
                <span class="type-caption text-muted-foreground">
                  {r.detalle}
                </span>
              </figcaption>
            </figure>
          );
        }}
      </For>
    </div>
  );
}
