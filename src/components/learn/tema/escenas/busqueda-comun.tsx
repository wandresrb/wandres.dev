/** @jsxImportSource @solidjs/web */
import { CheckIcon, XIcon } from "@ui/solid/icons";
import { For, Show, createEffect, createSignal, onSettled } from "solid-js";
import type { PasoPrimero } from "@lib/study/escenas/busqueda";
import { cifra } from "@lib/study/escenas/busqueda";
import { Vuelo, usarAncho } from "./alg-pasos";
import type { Medida, crearGraficaMedida } from "./alg-grafica";
import { reducido } from "./comun";

const FILA_MID = 16;
const FILA_NUMERO = 34;
const CELDA_Y = 42;
const CELDA_ALTO = 46;
const BANDERAS = 106;
const ALTO = 136;
const CELDA_MAX = 60;
const CELDA_MIN = 25;
const CABEZA_MID = 8;
const LETRA = 9;

const entre = (v: number, min: number, max: number) =>
  Math.min(max, Math.max(min, v));

function Bandera(props: {
  x: () => number;
  y: number;
  ancho: () => number;
  nombre: string;
  lado: "izquierda" | "derecha" | "centro";
  arriba?: boolean;
}) {
  const ancla = {
    izquierda: "end",
    derecha: "start",
    centro: "middle",
  } as const;
  const largo = props.nombre.length * LETRA;
  const sitio = () => {
    const x = props.x();
    const ancho = props.ancho();
    if (props.lado === "izquierda")
      return entre(x - 7, largo, ancho - largo - 2);
    if (props.lado === "derecha") return entre(x + 7, largo + 2, ancho - largo);
    return entre(x, largo / 2, ancho - largo / 2);
  };
  return (
    <Vuelo x={props.x} y={() => props.y}>
      <path
        d={props.arriba ? "M0 7 L7 -5 L-7 -5 Z" : "M0 -7 L7 5 L-7 5 Z"}
        class="fill-gold"
      />
      <text
        x={sitio() - props.x()}
        y={props.lado === "centro" ? -10 : 19}
        text-anchor={ancla[props.lado]}
        class="fill-foreground font-mono text-[14px] font-semibold"
      >
        {props.nombre}
      </text>
    </Vuelo>
  );
}

export function Tira(props: {
  paso: () => PasoPrimero;
  revelada?: () => readonly boolean[];
  conBanderas?: boolean;
}) {
  let caja: HTMLDivElement | undefined;
  const ancho = usarAncho(() => caja, 640);
  const lo0 = () => props.paso().base[0];
  const hi0 = () => props.paso().base[1];
  const total = () => hi0() - lo0() + 1;
  const celda = () => Math.min(CELDA_MAX, ancho() / total());
  const banda = () => celda() < CELDA_MIN;
  const candidatos = () =>
    banda() ? [] : Array.from({ length: total() }, (_, i) => lo0() + i);
  const x0 = () => (banda() ? 0 : (ancho() - celda() * total()) / 2);
  const xDe = (k: number) => {
    const c = Math.min(hi0(), Math.max(lo0(), k));
    return banda()
      ? (ancho() * (c - lo0() + 0.5)) / total()
      : x0() + (c - lo0() + 0.5) * celda();
  };
  const respuesta = (k: number) => {
    const dada = props.paso().consultas.find(([c]) => c === k);
    if (dada) return dada[1];
    return props.revelada?.()[k - lo0()];
  };
  const fuera = (k: number) => k < props.paso().lo || k > props.paso().hi;
  const cabeza = props.conBanderas === false ? 0 : CABEZA_MID;
  const descripcion = () => {
    const p = props.paso();
    const dadas = p.consultas
      .map(([k, si]) => `${cifra(k)}: ${si ? "sí" : "no"}`)
      .join(", ");
    return `Candidatos de ${cifra(lo0())} a ${cifra(hi0())}. Quedan de ${cifra(p.lo)} a ${cifra(p.hi)}. ${dadas ? `Respuestas: ${dadas}.` : "Aún no hay respuestas."}`;
  };
  return (
    <div ref={caja} class="w-full">
      <svg
        role="img"
        aria-label={descripcion()}
        viewBox={`0 ${-cabeza} ${ancho()} ${ALTO + cabeza}`}
        class="h-auto w-full text-foreground"
      >
        <Show
          when={banda()}
          fallback={
            <For each={candidatos()}>
              {(k) => {
                const dicho = () => respuesta(k);
                const x = () => x0() + (k - lo0()) * celda();
                return (
                  <g
                    class={[
                      "transition-opacity duration-300",
                      { "opacity-35": fuera(k) },
                    ]}
                  >
                    <text
                      x={x() + celda() / 2}
                      y={FILA_NUMERO}
                      text-anchor="middle"
                      class="fill-muted-foreground font-mono text-[12px]"
                    >
                      {k}
                    </text>
                    <rect
                      x={x() + 1.5}
                      y={CELDA_Y}
                      width={celda() - 3}
                      height={CELDA_ALTO}
                      rx="8"
                      stroke-width="1.5"
                      data-foco={props.paso().mid === k ? "" : undefined}
                      class="escena-cubeta transition-colors duration-200"
                    />
                    <text
                      x={x() + celda() / 2}
                      y={CELDA_Y + CELDA_ALTO / 2}
                      text-anchor="middle"
                      dominant-baseline="central"
                      class={[
                        "font-mono text-[14px]",
                        dicho() === undefined
                          ? "fill-muted-foreground"
                          : "fill-current font-semibold",
                      ]}
                    >
                      {dicho() === undefined ? "?" : dicho() ? "sí" : "no"}
                    </text>
                  </g>
                );
              }}
            </For>
          }
        >
          <rect
            x={0.75}
            y={CELDA_Y}
            width={ancho() - 1.5}
            height={CELDA_ALTO}
            rx="8"
            stroke-width="1.5"
            class="escena-cubeta"
          />
          <rect
            x={1}
            y={CELDA_Y}
            height={CELDA_ALTO}
            width={Math.max(0, xDe(props.paso().lo) - 1)}
            class="fill-muted-foreground/25 transition-[width] duration-300"
          />
          <rect
            x={Math.min(ancho(), xDe(props.paso().hi))}
            y={CELDA_Y}
            height={CELDA_ALTO}
            width={Math.max(0, ancho() - 1 - xDe(props.paso().hi))}
            class="fill-muted-foreground/25 transition-all duration-300"
          />
          <For each={props.paso().consultas}>
            {([k, si]) => (
              <g>
                <line
                  x1={xDe(k)}
                  x2={xDe(k)}
                  y1={CELDA_Y + 5}
                  y2={CELDA_Y + CELDA_ALTO - 5}
                  stroke-width="2"
                  class={si ? "stroke-gold" : "stroke-foreground"}
                />
              </g>
            )}
          </For>
          <text
            x={0}
            y={FILA_NUMERO}
            class="fill-muted-foreground font-mono text-[12px]"
          >
            {cifra(lo0())}
          </text>
          <text
            x={ancho()}
            y={FILA_NUMERO}
            text-anchor="end"
            class="fill-muted-foreground font-mono text-[12px]"
          >
            {cifra(hi0())}
          </text>
        </Show>
        <Show when={props.conBanderas !== false}>
          <g
            class={[
              "transition-opacity duration-200",
              { "opacity-0": props.paso().mid === undefined },
            ]}
          >
            <Bandera
              x={() => xDe(props.paso().mid ?? props.paso().lo)}
              y={FILA_MID}
              ancho={ancho}
              nombre="mid"
              lado="centro"
              arriba
            />
          </g>
          <Bandera
            x={() => xDe(props.paso().lo)}
            y={BANDERAS}
            ancho={ancho}
            nombre="lo"
            lado="izquierda"
          />
          <Bandera
            x={() => xDe(props.paso().hi)}
            y={BANDERAS}
            ancho={ancho}
            nombre="hi"
            lado="derecha"
          />
        </Show>
      </svg>
    </div>
  );
}

export function Invariante(props: { paso: () => PasoPrimero }) {
  const parte = (nombre: string, vale: () => boolean) => (
    <span class="inline-flex items-center gap-1.5">
      <span class={vale() ? "text-gold" : "text-destructive"}>
        <Show when={vale()} fallback={<XIcon class="size-4" />}>
          <CheckIcon class="size-4" />
        </Show>
      </span>
      {nombre}
      <span class="sr-only">{vale() ? ": cierto" : ": falso"}</span>
    </span>
  );
  return (
    <p class="m-0 flex flex-wrap gap-x-5 gap-y-1 type-caption text-muted-foreground">
      {parte("hi dice sí", () => props.paso().cumple.hi)}
      {parte(
        "Todo lo que está bajo lo dice no",
        () => props.paso().cumple.bajoLo,
      )}
    </p>
  );
}

export function usarMedida(
  lienzo: () => HTMLElement | undefined,
  medida: () => Medida,
  clave: () => string,
) {
  const [grafica, setGrafica] =
    createSignal<ReturnType<typeof crearGraficaMedida>>();
  let pintada = "";
  createEffect(
    () => {
      const g = grafica();
      if (!g) return undefined;
      return { g, m: medida(), c: clave() };
    },
    (v) => {
      if (!v) return;
      v.g.pintar(v.m, v.c !== pintada, !reducido());
      pintada = v.c;
    },
  );
  onSettled(() => {
    const el = lienzo();
    if (!el) return;
    const observador = new ResizeObserver(() => grafica()?.medir());
    observador.observe(el);
    const tema = new MutationObserver(() => grafica()?.retintar());
    tema.observe(document.documentElement, { attributeFilter: ["class"] });
    let vivo = true;
    void import("./alg-grafica").then(({ crearGraficaMedida }) => {
      if (vivo) setGrafica(crearGraficaMedida(el));
    });
    return () => {
      vivo = false;
      observador.disconnect();
      tema.disconnect();
      grafica()?.cerrar();
    };
  });
}
