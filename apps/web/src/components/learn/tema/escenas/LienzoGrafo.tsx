/** @jsxImportSource @solidjs/web */
import { gsap } from "gsap";
import { For, createEffect } from "solid-js";
import { createMemo } from "@lib/reactivo";
import type { Archivo } from "@lib/study/escenas/meson-grafo";
import type { Estado, Flecha } from "@lib/study/escenas/meson-ninja";
import { reducido } from "./comun";

const ANCHO = 760;
const ANGOSTO = 340;

interface Medidas {
  ancho: number;
  w: number;
  h: number;
  fila: number;
  letra: string;
}
const NORMAL: Medidas = {
  ancho: ANCHO,
  w: 176,
  h: 66,
  fila: 112,
  letra: "text-[19px]",
};
const CHICO: Medidas = {
  ancho: ANGOSTO,
  w: 96,
  h: 44,
  fila: 58,
  letra: "text-[12px]",
};
const DE_PIE: Medidas = { ...NORMAL, w: 170, fila: 124 };
const DE_PIE_CHICO: Medidas = { ...CHICO, w: 80, fila: 84 };
const A_MANO: Medidas = { ...NORMAL, fila: 130 };
const A_MANO_CHICO: Medidas = { ...CHICO, fila: 84 };

export type EstadoLienzo = Estado | "roto" | "igual";
export type FlechaLienzo = Flecha & { clase?: "implicita" | "orden" };
export type Celdas = Readonly<Record<string, readonly [number, number]>>;

function columnas(archivos: readonly Archivo[], flechas: readonly Flecha[]) {
  const col = new Map<string, number>();
  const de = (id: string, visto: ReadonlySet<string>): number => {
    const hecho = col.get(id);
    if (hecho !== undefined) return hecho;
    if (visto.has(id)) return 0;
    const dentro = flechas.filter((f) => f.a === id && !f.descubierta);
    const v = dentro.length
      ? 1 + Math.max(...dentro.map((f) => de(f.de, new Set([...visto, id]))))
      : 0;
    col.set(id, v);
    return v;
  };
  for (const a of archivos) de(a.id, new Set());
  return col;
}

function posiciones(
  archivos: readonly Archivo[],
  flechas: readonly Flecha[],
  m: Medidas,
) {
  const col = columnas(archivos, flechas);
  const total = Math.max(...col.values()) + 1;
  const grupos = Array.from({ length: total }, (_, c) =>
    archivos.filter((a) => col.get(a.id) === c),
  );
  const mayor = Math.max(...grupos.map((g) => g.length));
  const alto = mayor * m.fila + 8;
  const hueco = total > 1 ? (m.ancho - m.w - 4) / (total - 1) : 0;
  const lugar = new Map<string, { x: number; y: number }>();
  grupos.forEach((g, c) => {
    const y0 = (alto - g.length * m.fila) / 2;
    g.forEach((a, k) =>
      lugar.set(a.id, {
        x: total > 1 ? 2 + c * hueco : (m.ancho - m.w) / 2,
        y: y0 + k * m.fila + (m.fila - m.h) / 2,
      }),
    );
  });
  return { lugar, alto };
}

function posicionesDePie(
  archivos: readonly Archivo[],
  flechas: readonly Flecha[],
  m: Medidas,
) {
  const col = columnas(archivos, flechas);
  const total = Math.max(...col.values()) + 1;
  const lugar = new Map<string, { x: number; y: number }>();
  for (let c = 0; c < total; c += 1) {
    const g = archivos.filter((a) => col.get(a.id) === c);
    const ancho = m.ancho / g.length;
    g.forEach((a, k) =>
      lugar.set(a.id, {
        x: ancho * (k + 0.5) - m.w / 2,
        y: 4 + c * m.fila,
      }),
    );
  }
  return { lugar, alto: (total - 1) * m.fila + m.h + 8 };
}

function posicionesAMano(celdas: Celdas, m: Medidas) {
  const lugar = new Map<string, { x: number; y: number }>();
  const hueco = (m.ancho - m.w - 4) / 2;
  for (const [id, [c, f]] of Object.entries(celdas))
    lugar.set(id, { x: 2 + c * hueco, y: 4 + f * m.fila });
  const fondo = Math.max(...[...lugar.values()].map((p) => p.y));
  return { lugar, alto: fondo + m.h + 8 };
}

function Nodo(props: {
  archivo: Archivo;
  x: () => number;
  y: () => number;
  m: () => Medidas;
  estado: () => EstadoLienzo;
  elegible: () => boolean;
  elegido: () => boolean;
  oculto: () => boolean;
  alElegir: () => void;
}) {
  let el: SVGGElement | undefined;
  createEffect(
    () => props.estado(),
    (e, antes) => {
      if (!el || antes === undefined || reducido()) return;
      if (e === "corriendo" || e === "hecho" || e === "editado")
        gsap.fromTo(
          el.firstElementChild,
          { scale: 1.08 },
          {
            scale: 1,
            duration: 0.35,
            ease: "back.out(2)",
            transformOrigin: "50% 50%",
            clearProps: "transform",
          },
        );
    },
  );
  const elegir = () => {
    if (props.elegible()) props.alElegir();
  };
  return (
    <g
      ref={el}
      class={`grafo-grupo transition-opacity duration-300 ${props.elegible() ? "focus-ring" : ""}`}
      data-estado={props.estado()}
      data-elegible={props.elegible() ? "" : undefined}
      data-elegido={props.elegido() ? "" : undefined}
      role={props.elegible() ? "button" : undefined}
      tabindex={props.elegible() ? 0 : undefined}
      aria-label={
        props.elegible()
          ? props.archivo.id
          : `${props.archivo.id}: ${props.estado()}`
      }
      aria-pressed={
        props.elegible() ? (props.elegido() ? "true" : "false") : undefined
      }
      opacity={props.oculto() ? 0 : undefined}
      onClick={elegir}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          elegir();
        }
      }}
    >
      <rect
        class="grafo-nodo"
        x={props.x()}
        y={props.y()}
        width={props.m().w}
        height={props.m().h}
        rx="12"
      />
      <text
        x={props.x() + props.m().w / 2}
        y={props.y() + props.m().h / 2}
        text-anchor="middle"
        dominant-baseline="central"
        class={`fill-current font-mono font-semibold ${props.m().letra}`}
      >
        {props.archivo.id}
      </text>
    </g>
  );
}

export default function LienzoGrafo(props: {
  archivos: readonly Archivo[];
  todas: readonly Flecha[];
  flechas: () => readonly FlechaLienzo[];
  estados: () => Readonly<Record<string, EstadoLienzo>>;
  ocultos: () => readonly string[];
  angosto: () => boolean;
  dePie?: boolean;
  celdas?: Celdas;
  etiqueta: () => string;
  elegibles?: () => readonly string[];
  elegidos?: (() => ReadonlySet<string>) | undefined;
  alElegir?: (id: string) => void;
}) {
  const m = () =>
    props.celdas
      ? props.angosto()
        ? A_MANO_CHICO
        : A_MANO
      : props.dePie
        ? props.angosto()
          ? DE_PIE_CHICO
          : DE_PIE
        : props.angosto()
          ? CHICO
          : NORMAL;
  const geo = createMemo(() =>
    props.celdas
      ? posicionesAMano(props.celdas, m())
      : props.dePie
        ? posicionesDePie(props.archivos, props.todas, m())
        : posiciones(props.archivos, props.todas, m()),
  );
  const camino = (f: Flecha) => {
    const a = geo().lugar.get(f.de);
    const b = geo().lugar.get(f.a);
    if (!a || !b) return "";
    if (props.dePie || (props.celdas && b.x < a.x + m().w)) {
      const x1 = a.x + m().w / 2;
      const y1 = a.y + m().h;
      const x2 = b.x + m().w / 2;
      const y2 = b.y - 7;
      const c = (y2 - y1) / 2;
      return `M${x1} ${y1} C${x1} ${y1 + c} ${x2} ${y2 - c} ${x2} ${y2}`;
    }
    const x1 = a.x + m().w;
    const y1 = a.y + m().h / 2;
    const x2 = b.x - 7;
    const y2 = b.y + m().h / 2;
    const c = (x2 - x1) / 2;
    return `M${x1} ${y1} C${x1 + c} ${y1} ${x2 - c} ${y2} ${x2} ${y2}`;
  };
  const contagio = (f: Flecha) => props.estados()[f.a] === "sucio";
  return (
    <svg
      role="group"
      aria-label={props.etiqueta()}
      viewBox={`0 0 ${m().ancho} ${geo().alto}`}
      class="h-auto w-full text-foreground"
    >
      <defs>
        <marker
          id="grafo-punta"
          viewBox="0 0 8 8"
          refX="1"
          refY="4"
          markerWidth="7"
          markerHeight="7"
          orient="auto"
        >
          <path d="M0 0 L8 4 L0 8 Z" class="grafo-punta" />
        </marker>
      </defs>
      <For each={props.flechas()}>
        {(f) => (
          <path
            d={camino(f)}
            class="grafo-flecha"
            marker-end="url(#grafo-punta)"
            data-descubierta={f.descubierta ? "" : undefined}
            data-clase={f.clase}
            data-contagio={contagio(f) ? "" : undefined}
          />
        )}
      </For>
      <For each={props.archivos}>
        {(a) => (
          <Nodo
            archivo={a}
            x={() => geo().lugar.get(a.id)!.x}
            y={() => geo().lugar.get(a.id)!.y}
            m={m}
            estado={() => props.estados()[a.id] ?? "listo"}
            oculto={() => props.ocultos().includes(a.id)}
            elegible={() => props.elegibles?.().includes(a.id) ?? false}
            elegido={() => props.elegidos?.().has(a.id) ?? false}
            alElegir={() => props.alElegir?.(a.id)}
          />
        )}
      </For>
    </svg>
  );
}
