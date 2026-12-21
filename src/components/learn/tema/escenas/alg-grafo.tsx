/** @jsxImportSource @solidjs/web */
import {
  For,
  Show,
  createEffect,
  createMemo,
  createSignal,
  onCleanup,
  untrack,
} from "solid-js";
import type { JSX } from "@solidjs/web";
import { gsap } from "gsap";
import {
  aristaEntre,
  colocar,
  type Arista,
  type Caja,
  type Grafo,
  type Posiciones,
} from "@lib/study/escenas/alg-grafo";
import { reducido } from "./comun";
import { usarAncho } from "./alg-pasos";

export type TonoVertice =
  "normal" | "foco" | "espera" | "hecho" | "apagado" | "alerta";

export type TonoArista = "normal" | "foco" | "hecha" | "apagada" | "alerta";

export interface EstadoVertice {
  tono?: TonoVertice;
  nota?: string | undefined;
  resaltado?: boolean;
  detalle?: string;
}

export interface EstadoArista {
  tono?: TonoArista;
  resaltada?: boolean;
  flecha?: "a-b" | "b-a" | undefined;
  rotulo?: string | undefined;
}

export const RADIO = 22;
const PUNTA = 9;
const CURVA = 16;

const CLASE_VERTICE: Record<TonoVertice, string> = {
  normal: "escena-cubeta",
  foco: "escena-cubeta",
  espera: "fill-gold/10 stroke-gold/70",
  hecho: "fill-foreground/15 stroke-foreground/60",
  apagado: "fill-transparent stroke-border",
  alerta: "fill-destructive/15 stroke-destructive",
};

const CLASE_ARISTA: Record<TonoArista, string> = {
  normal: "stroke-border",
  foco: "stroke-gold",
  hecha: "stroke-foreground/55",
  apagada: "stroke-border",
  alerta: "stroke-destructive",
};

const RELLENO_PUNTA: Record<TonoArista, string> = {
  normal: "fill-muted-foreground",
  foco: "fill-gold",
  hecha: "fill-foreground/55",
  apagada: "fill-muted-foreground",
  alerta: "fill-destructive",
};

const enTecla = (hacer: () => void) => (e: KeyboardEvent) => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    hacer();
  }
};

function trazo(
  p: { x: number; y: number },
  q: { x: number; y: number },
  curva: number,
  punta: boolean,
) {
  const d = Math.hypot(q.x - p.x, q.y - p.y) || 1;
  const [ux, uy] = [(q.x - p.x) / d, (q.y - p.y) / d];
  const [nx, ny] = [-uy, ux];
  const cx = (p.x + q.x) / 2 + nx * curva;
  const cy = (p.y + q.y) / 2 + ny * curva;
  const angulo = curva ? Math.atan2(curva, d / 2) : 0;
  const giro = (x: number, y: number, a: number) => [
    x * Math.cos(a) - y * Math.sin(a),
    x * Math.sin(a) + y * Math.cos(a),
  ];
  const [sx, sy] = giro(ux, uy, angulo) as [number, number];
  const [ex, ey] = giro(ux, uy, -angulo) as [number, number];
  const fin = RADIO + (punta ? PUNTA : 1);
  const x1 = p.x + sx * (RADIO + 1);
  const y1 = p.y + sy * (RADIO + 1);
  const x2 = q.x - ex * fin;
  const y2 = q.y - ey * fin;
  return {
    d: curva
      ? `M${x1} ${y1} Q${cx} ${cy} ${x2} ${y2}`
      : `M${x1} ${y1} L${x2} ${y2}`,
    medio: {
      x: curva ? (x1 + 2 * cx + x2) / 4 : (x1 + x2) / 2,
      y: curva ? (y1 + 2 * cy + y2) / 4 : (y1 + y2) / 2,
    },
    punta: `M${x2 + ex * PUNTA} ${y2 + ey * PUNTA} L${x2 - ey * 5} ${y2 + ex * 5} L${x2 + ey * 5} ${y2 - ex * 5} Z`,
  };
}

function DibujoArista(props: {
  arista: Arista;
  desde: () => { x: number; y: number };
  hasta: () => { x: number; y: number };
  estado: () => EstadoArista;
  dirigido: boolean;
  gemela: () => boolean;
  curva: number;
  alElegir: ((a: Arista) => void) | undefined;
}) {
  const tono = () => props.estado().tono ?? "normal";
  const haciaB = () => props.estado().flecha !== "b-a";
  const flecha = () => props.dirigido || Boolean(props.estado().flecha);
  const geo = createMemo(() =>
    haciaB()
      ? trazo(
          props.desde(),
          props.hasta(),
          props.gemela() ? props.curva : 0,
          flecha(),
        )
      : trazo(
          props.hasta(),
          props.desde(),
          props.gemela() ? props.curva : 0,
          flecha(),
        ),
  );
  const rotulo = () =>
    props.estado().rotulo ??
    (props.arista.peso === undefined ? undefined : String(props.arista.peso));
  const grosor = () =>
    props.estado().resaltada ? 4.5 : tono() === "normal" ? 2 : 3;
  const nombre = `Arista de ${props.arista.a} a ${props.arista.b}${
    props.arista.peso === undefined ? "" : `, peso ${props.arista.peso}`
  }`;
  const elegir = () => props.alElegir?.(props.arista);
  return (
    <g
      role={props.alElegir ? "button" : undefined}
      tabindex={props.alElegir ? 0 : undefined}
      aria-label={props.alElegir ? nombre : undefined}
      onClick={elegir}
      onKeyDown={enTecla(elegir)}
      class={props.alElegir ? "cursor-pointer focus-ring" : undefined}
    >
      <Show when={props.alElegir}>
        <path
          d={geo().d}
          fill="none"
          stroke-width="24"
          class="stroke-transparent"
        />
      </Show>
      <path
        d={geo().d}
        fill="none"
        stroke-width={grosor()}
        stroke-linecap="round"
        stroke-dasharray={
          tono() === "apagada" || tono() === "alerta" ? "5 6" : undefined
        }
        class={`transition-[stroke,stroke-width] duration-200 ${CLASE_ARISTA[tono()]}`}
      />
      <Show when={flecha()}>
        <path d={geo().punta} class={RELLENO_PUNTA[tono()]} />
      </Show>
      <Show when={rotulo()}>
        {(texto) => (
          <g transform={`translate(${geo().medio.x} ${geo().medio.y})`}>
            <rect
              x={-(texto().length * 4.5 + 6)}
              y={-11}
              width={texto().length * 9 + 12}
              height={22}
              rx="7"
              stroke-width="1"
              class="fill-background stroke-border"
            />
            <text
              text-anchor="middle"
              dominant-baseline="central"
              class="fill-foreground font-mono text-[14px] font-semibold"
            >
              {texto()}
            </text>
          </g>
        )}
      </Show>
    </g>
  );
}

function DibujoVertice(props: {
  id: string;
  lugar: () => { x: number; y: number };
  estado: () => EstadoVertice;
  alElegir: (() => void) | undefined;
}) {
  let onda: SVGCircleElement | undefined;
  const tono = () => props.estado().tono ?? "normal";
  createEffect(
    () => Boolean(props.estado().resaltado),
    (ahora, antes) => {
      if (!ahora || antes || !onda || reducido()) return;
      gsap.fromTo(
        onda,
        { attr: { r: RADIO }, opacity: 0.7 },
        {
          attr: { r: RADIO * 2.2 },
          opacity: 0,
          duration: 0.8,
          ease: "power2.out",
        },
      );
    },
    { defer: true },
  );
  onCleanup(() => onda && gsap.killTweensOf(onda));
  const elegir = () => props.alElegir?.();
  const nombre = () => {
    const d = props.estado().detalle;
    return `Vértice ${props.id}${d ? `, ${d}` : ""}`;
  };
  return (
    <g
      transform={`translate(${props.lugar().x} ${props.lugar().y})`}
      role={props.alElegir ? "button" : undefined}
      tabindex={props.alElegir ? 0 : undefined}
      aria-label={props.alElegir ? nombre() : undefined}
      onClick={elegir}
      onKeyDown={enTecla(elegir)}
      class={props.alElegir ? "cursor-pointer focus-ring" : undefined}
    >
      <circle
        ref={onda}
        r={RADIO}
        fill="none"
        stroke-width="2"
        opacity="0"
        class="stroke-gold"
      />
      <circle
        r={RADIO}
        stroke-width={tono() === "foco" ? 3.5 : 2}
        stroke-dasharray={
          tono() === "alerta" || tono() === "apagado" ? "4 4" : undefined
        }
        data-foco={tono() === "foco" ? "" : undefined}
        class={`transition-colors duration-200 ${CLASE_VERTICE[tono()]}`}
      />
      <text
        text-anchor="middle"
        dominant-baseline="central"
        class={[
          "font-mono text-[16px] font-semibold",
          tono() === "apagado" ? "fill-muted-foreground" : "fill-foreground",
        ]}
      >
        {props.id}
      </text>
      <Show when={props.estado().nota}>
        {(nota) => (
          <g transform={`translate(${RADIO * 0.8} ${-RADIO * 0.8})`}>
            <rect
              x={-(nota().length * 4 + 5)}
              y={-10}
              width={nota().length * 8 + 10}
              height={20}
              rx="10"
              stroke-width="1"
              class="fill-background stroke-border"
            />
            <text
              text-anchor="middle"
              dominant-baseline="central"
              class="fill-foreground font-mono text-[13px] font-semibold"
            >
              {nota()}
            </text>
          </g>
        )}
      </Show>
    </g>
  );
}

export function DibujoGrafo(props: {
  grafo: () => Grafo;
  descripcion: () => string;
  alto?: ((ancho: number) => number) | undefined;
  colocacion?: ((caja: Caja) => Posiciones) | undefined;
  vertice?: ((id: string) => EstadoVertice) | undefined;
  arista?: ((a: Arista) => EstadoArista) | undefined;
  alElegirVertice?: ((id: string) => void) | undefined;
  elegible?: ((id: string) => boolean) | undefined;
  alElegirArista?: ((a: Arista) => void) | undefined;
  fondo?: (caja: Caja) => JSX.Element;
  curva?: number;
}) {
  let caja: HTMLDivElement | undefined;
  const ancho = usarAncho(() => caja, 720);
  const medida = createMemo<Caja>(() => ({
    ancho: ancho(),
    alto: props.alto?.(ancho()) ?? (ancho() < 480 ? 320 : 360),
    radio: RADIO,
  }));
  const meta = createMemo(() =>
    props.colocacion
      ? props.colocacion(medida())
      : colocar(props.grafo(), medida()),
  );

  const [lugares, setLugares] = createSignal<Posiciones>(meta());
  let vuelo: gsap.core.Tween | undefined;
  let anchoAntes: number | undefined;
  createEffect(
    () => [meta(), ancho()] as const,
    ([nueva, width], antes) => {
      vuelo?.kill();
      const resize = anchoAntes !== width;
      anchoAntes = width;
      if (!antes || resize || reducido()) {
        setLugares(nueva);
        return;
      }
      const desde = untrack(lugares);
      const avance = { t: 0 };
      vuelo = gsap.to(avance, {
        t: 1,
        duration: 0.6,
        ease: "power2.inOut",
        onUpdate: () => {
          const t = avance.t;
          setLugares(
            Object.fromEntries(
              Object.entries(nueva).map(([v, q]) => {
                const p = desde[v] ?? q;
                return [
                  v,
                  { x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t },
                ];
              }),
            ),
          );
        },
      });
    },
  );
  onCleanup(() => vuelo?.kill());

  const lugar = (v: string) => lugares()[v] ?? meta()[v] ?? { x: 0, y: 0 };
  const elegible = (v: string) => props.elegible?.(v) ?? true;
  const conClics = () => Boolean(props.alElegirVertice || props.alElegirArista);

  return (
    <div ref={caja} class="w-full">
      <svg
        role={conClics() ? "group" : "img"}
        aria-label={props.descripcion()}
        viewBox={`0 0 ${medida().ancho} ${medida().alto}`}
        class="block h-auto w-full text-foreground"
      >
        {props.fondo?.(medida())}
        <For each={props.grafo().aristas}>
          {(a) => (
            <DibujoArista
              arista={a}
              desde={() => lugar(a.a)}
              hasta={() => lugar(a.b)}
              estado={() => props.arista?.(a) ?? {}}
              dirigido={props.grafo().dirigido}
              gemela={() =>
                props.grafo().dirigido &&
                Boolean(aristaEntre(props.grafo(), a.b, a.a))
              }
              curva={props.curva ?? CURVA}
              alElegir={props.alElegirArista}
            />
          )}
        </For>
        <For each={props.grafo().vertices}>
          {(v) => (
            <DibujoVertice
              id={v}
              lugar={() => lugar(v)}
              estado={() => props.vertice?.(v) ?? {}}
              alElegir={
                props.alElegirVertice && elegible(v)
                  ? () => props.alElegirVertice?.(v)
                  : undefined
              }
            />
          )}
        </For>
      </svg>
    </div>
  );
}
