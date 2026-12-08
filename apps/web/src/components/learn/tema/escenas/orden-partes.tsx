/** @jsxImportSource @solidjs/web */
import { For, Show, createEffect, onCleanup, untrack } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import { gsap } from "gsap";
import type { Arista, Grafo } from "@lib/study/escenas/alg-grafo";
import { reducido } from "./comun";
import { usarAncho } from "./alg-pasos";

export type TonoFicha =
  "normal" | "foco" | "elegible" | "hecho" | "apagado" | "alerta";

export type TonoArco = "normal" | "foco" | "hecha" | "apagada" | "alerta";

export interface EstadoFicha {
  tono?: TonoFicha;
  nota?: string | undefined;
  detalle?: string;
}

export interface EstadoArco {
  tono?: TonoArco;
  resaltada?: boolean;
}

const CELDA_MAX = 92;
const FICHA_MAX = 64;
const ALTO_FICHA = 46;
const ALTO_CON_NOTA = 58;
const ARCO_BASE = 14;
const ARCO_PASO = 22;
const LADO = 7;
const PUNTA = 9;

const CLASE_FICHA: Record<TonoFicha, string> = {
  normal: "escena-cubeta",
  foco: "escena-cubeta",
  elegible: "escena-cubeta",
  hecho: "fill-foreground/15 stroke-foreground/60",
  apagado: "fill-transparent stroke-border",
  alerta: "fill-destructive/15 stroke-destructive",
};

const CLASE_ARCO: Record<TonoArco, string> = {
  normal: "stroke-muted-foreground",
  foco: "stroke-gold",
  hecha: "stroke-foreground/55",
  apagada: "stroke-border",
  alerta: "stroke-destructive",
};

const RELLENO_PUNTA: Record<TonoArco, string> = {
  normal: "fill-muted-foreground",
  foco: "fill-gold",
  hecha: "fill-foreground/55",
  apagada: "fill-border",
  alerta: "fill-destructive",
};

const enTecla = (hacer: () => void) => (e: KeyboardEvent) => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    hacer();
  }
};

export function LineaArcos(props: {
  grafo: () => Grafo;
  lista: () => readonly string[];
  casillas: () => number;
  conAbajo: () => boolean;
  conValores?: boolean;
  descripcion: () => string;
  ficha?: (id: string) => EstadoFicha;
  arco?: (a: Arista) => EstadoArco;
  alElegir?: (id: string) => void;
}) {
  let caja: HTMLDivElement | undefined;
  const ancho = usarAncho(() => caja, 720);
  const n = () => Math.max(1, props.casillas(), props.lista().length);
  const celda = createMemo(() => Math.min(CELDA_MAX, ancho() / n()));
  const x0 = () => (ancho() - celda() * n()) / 2;
  const centro = (lugar: number) => x0() + celda() * (lugar + 0.5);
  const anchoFicha = () => Math.min(celda() - 6, FICHA_MAX);
  const altoFicha = props.conValores ? ALTO_CON_NOTA : ALTO_FICHA;
  const hueco = () =>
    ARCO_BASE + (n() - 1) * ARCO_PASO + (props.conValores ? 16 : 6);
  const techo = () => hueco();
  const piso = () => techo() + altoFicha;
  const alto = () => piso() + (props.conAbajo() ? hueco() : 10);

  const indices = () =>
    Object.fromEntries(props.lista().map((v, k) => [v, k])) as Record<
      string,
      number
    >;
  const [lugares, setLugares] = createSignal(untrack(indices));
  const clave = createMemo(() => props.lista().join("|"));
  let vuelo: gsap.core.Tween | undefined;
  createEffect(
    () => clave(),
    () => {
      vuelo?.kill();
      const meta = indices();
      if (reducido()) {
        setLugares(meta);
        return;
      }
      const desde = lugares();
      const avance = { t: 0 };
      vuelo = gsap.to(avance, {
        t: 1,
        duration: 0.6,
        ease: "power2.inOut",
        onUpdate: () => {
          const t = avance.t;
          setLugares(
            Object.fromEntries(
              Object.entries(meta).map(([v, q]) => {
                const p = desde[v] ?? q;
                return [v, p + (q - p) * t];
              }),
            ),
          );
        },
      });
    },
    { defer: true },
  );
  onCleanup(() => vuelo?.kill());

  const lugar = (v: string) => lugares()[v] ?? indices()[v] ?? 0;
  const presentes = createMemo(() => {
    const hay = new Set(props.lista());
    return props.grafo().aristas.filter((a) => hay.has(a.a) && hay.has(a.b));
  });

  return (
    <div ref={caja} class="w-full">
      <svg
        role={props.alElegir ? "group" : "img"}
        aria-label={props.descripcion()}
        viewBox={`0 0 ${ancho()} ${alto()}`}
        class="block h-auto w-full text-foreground"
      >
        <For each={presentes()}>
          {(a) => {
            const geo = createMemo(() => {
              const [xa, xb] = [centro(lugar(a.a)), centro(lugar(a.b))];
              const dx = xb - xa;
              const signo = dx >= 0 ? 1 : -1;
              const h = ARCO_BASE + (ARCO_PASO * Math.abs(dx)) / celda();
              const y = signo > 0 ? techo() : piso();
              const sube = signo > 0 ? -1 : 1;
              const x1 = xa + signo * LADO;
              const x2 = xb - signo * LADO;
              const k = (h * 4) / 3;
              return {
                atras: signo < 0,
                d: `M${x1} ${y} C${x1} ${y + sube * k} ${x2} ${y + sube * k} ${x2} ${y + sube * PUNTA}`,
                punta: `M${x2} ${y} L${x2 - 5} ${y + sube * (PUNTA + 1)} L${x2 + 5} ${y + sube * (PUNTA + 1)} Z`,
                medio: { x: (x1 + x2) / 2, y: y + sube * (h + 1) },
              };
            });
            const estado = () => props.arco?.(a) ?? {};
            const tono = (): TonoArco =>
              estado().tono ?? (geo().atras ? "alerta" : "normal");
            const punteado = () => tono() === "alerta" || tono() === "apagada";
            return (
              <g>
                <path
                  d={geo().d}
                  fill="none"
                  stroke-width={
                    estado().resaltada ? 4 : tono() === "normal" ? 1.75 : 2.5
                  }
                  stroke-linecap="round"
                  stroke-dasharray={punteado() ? "5 6" : undefined}
                  class={`transition-[stroke] duration-200 ${CLASE_ARCO[tono()]}`}
                />
                <path d={geo().punta} class={RELLENO_PUNTA[tono()]} />
                <Show when={a.peso !== undefined}>
                  <g transform={`translate(${geo().medio.x} ${geo().medio.y})`}>
                    <rect
                      x={-(String(a.peso).length * 4.5 + 6)}
                      y={-11}
                      width={String(a.peso).length * 9 + 12}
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
                      {String(a.peso).replace("-", "−")}
                    </text>
                  </g>
                </Show>
              </g>
            );
          }}
        </For>
        <For each={props.lista()}>
          {(id) => {
            const estado = () => props.ficha?.(id) ?? {};
            const tono = () => estado().tono ?? "normal";
            const elegir = () => props.alElegir?.(id);
            const nombre = () => {
              const d = estado().detalle;
              const k = props.lista().indexOf(id) + 1;
              return `${id}, lugar ${k} de ${props.lista().length}${d ? `, ${d}` : ""}`;
            };
            return (
              <g
                transform={`translate(${centro(lugar(id))} ${techo()})`}
                role={props.alElegir ? "button" : undefined}
                tabindex={props.alElegir ? 0 : undefined}
                aria-label={props.alElegir ? nombre() : undefined}
                onClick={elegir}
                onKeyDown={enTecla(elegir)}
                class={props.alElegir ? "cursor-pointer focus-ring" : undefined}
              >
                <Show when={props.alElegir}>
                  <rect
                    x={-celda() / 2}
                    y={-2}
                    width={celda()}
                    height={altoFicha + 4}
                    class="fill-transparent"
                  />
                </Show>
                <rect
                  x={-anchoFicha() / 2}
                  width={anchoFicha()}
                  height={altoFicha}
                  rx="10"
                  stroke-width={tono() === "foco" ? 3 : 1.5}
                  stroke-dasharray={tono() === "apagado" ? "4 4" : undefined}
                  data-foco={tono() === "foco" ? "" : undefined}
                  data-elegible={tono() === "elegible" ? "" : undefined}
                  class={`transition-colors duration-200 ${CLASE_FICHA[tono()]}`}
                />
                <Show
                  when={props.conValores}
                  fallback={
                    <text
                      y={altoFicha / 2}
                      text-anchor="middle"
                      dominant-baseline="central"
                      class="fill-foreground font-mono text-[15px] font-semibold"
                    >
                      {id}
                    </text>
                  }
                >
                  <text
                    y={16}
                    text-anchor="middle"
                    dominant-baseline="central"
                    class="fill-muted-foreground font-mono text-[13px]"
                  >
                    {id}
                  </text>
                  <text
                    y={39}
                    text-anchor="middle"
                    dominant-baseline="central"
                    class="fill-foreground font-mono text-[15px] font-semibold"
                  >
                    {estado().nota ?? ""}
                  </text>
                </Show>
              </g>
            );
          }}
        </For>
      </svg>
    </div>
  );
}

export function TiraGrados(props: {
  vertices: () => readonly string[];
  grado: (v: string) => number | undefined;
  activo: () => string | undefined;
}) {
  return (
    <div class="flex flex-col gap-1">
      <span class="type-caption text-muted-foreground">
        grado: las flechas que le faltan por borrar
      </span>
      <ol class="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(3.1rem,1fr))] gap-1 p-0">
        <For each={props.vertices()}>
          {(v) => (
            <li
              aria-label={`${v}: grado ${props.grado(v) ?? "por ver"}`}
              data-activa={props.activo() === v ? "" : undefined}
              class="escena-estacion flex min-h-16 flex-col items-center justify-center gap-0.5 rounded-lg px-1 py-1"
            >
              <span class="font-mono text-xs text-muted-foreground">{v}</span>
              <span class="font-mono text-lg leading-none font-semibold">
                {props.grado(v) ?? "?"}
              </span>
              <span aria-hidden="true" class="flex h-1.5 gap-0.5">
                <For
                  keyed={false}
                  each={Array.from({ length: props.grado(v) ?? 0 })}
                >
                  {() => (
                    <span class="size-1.5 rounded-full bg-muted-foreground" />
                  )}
                </For>
              </span>
            </li>
          )}
        </For>
      </ol>
    </div>
  );
}

export function Calendario(props: {
  rondas: () => readonly (readonly string[])[];
  total: () => number;
  actual: () => number;
}) {
  const cajas = () =>
    Array.from({ length: props.total() }, (_, k) => props.rondas()[k] ?? []);
  return (
    <ol class="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(5.5rem,1fr))] gap-1.5 p-0">
      <For keyed={false} each={cajas()}>
        {(ronda, k) => (
          <li
            data-activa={k === props.actual() ? "" : undefined}
            class="escena-estacion flex min-h-20 flex-col gap-1 rounded-xl p-2"
          >
            <span class="type-caption text-muted-foreground">
              Ronda {k + 1}
            </span>
            <span class="flex flex-wrap gap-1">
              <For each={ronda()}>
                {(v) => (
                  <span class="rounded-md bg-foreground/10 px-1.5 py-0.5 font-mono text-sm font-semibold">
                    {v}
                  </span>
                )}
              </For>
            </span>
          </li>
        )}
      </For>
    </ol>
  );
}
