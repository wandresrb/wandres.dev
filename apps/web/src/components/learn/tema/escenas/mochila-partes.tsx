/** @jsxImportSource @solidjs/web */
import { For, Show, onSettled } from "solid-js";
import { createMemo } from "@lib/reactivo";
import type { JSX } from "@solidjs/web";
import { gsap } from "gsap";
import {
  pesoDe,
  valorDe,
  type Entrada,
  type MarcaSeleccion,
  type Objeto,
  type Seleccion,
} from "@lib/study/escenas/mochila";
import { reducido } from "./comun";
import { Vuelo } from "./alg-pasos";

export const CLASE_RAIZ =
  "escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5";

export const NOTA = "m-0 type-caption text-muted-foreground";

export const MARGEN = 12;
const KILO_MAX = 56;
export const ALTO_PIEZA = 56;
const AIRE = 6;
const HOLGURA = 4;
const TITULO = 26;
const REGLA = 24;
const ALTO_MOCHILA = ALTO_PIEZA + 2 * HOLGURA;

export function Aparece(props: { children: JSX.Element }) {
  let el: SVGGElement | undefined;
  onSettled(() => {
    if (el && !reducido()) gsap.from(el, { opacity: 0, duration: 0.35 });
  });
  return <g ref={el}>{props.children}</g>;
}

export function Pieza(props: {
  numero: () => number;
  objeto: () => Objeto;
  kilo: () => number;
  foco?: () => boolean;
  mal?: () => boolean;
}) {
  const ancho = () => Math.max(8, props.objeto().peso * props.kilo() - 3);
  return (
    <g>
      <rect
        width={ancho()}
        height={ALTO_PIEZA}
        rx="8"
        stroke-width="1.5"
        data-foco={props.foco?.() ? "" : undefined}
        class="escena-cubeta transition-colors duration-200"
      />
      <Show when={props.mal?.()}>
        <rect
          width={ancho()}
          height={ALTO_PIEZA}
          rx="8"
          stroke-width="2"
          stroke-dasharray="4 3"
          class="fill-destructive/15 stroke-destructive"
        />
      </Show>
      <Show when={ancho() >= 16}>
        <text
          x={ancho() / 2}
          y={13}
          text-anchor="middle"
          class="fill-muted-foreground text-[11px]"
        >
          {ancho() >= 44 ? `obj ${props.numero()}` : props.numero()}
        </text>
        <text
          x={ancho() / 2}
          y={47}
          text-anchor="middle"
          class="fill-muted-foreground text-[11px]"
        >
          {ancho() >= 20 ? `${props.objeto().peso} kg` : props.objeto().peso}
        </text>
      </Show>
      <text
        x={ancho() / 2}
        y={ALTO_PIEZA / 2 + 2}
        text-anchor="middle"
        dominant-baseline="central"
        class={`fill-current font-mono font-semibold ${ancho() < 22 ? "text-[12px]" : "text-[16px]"}`}
      >
        {props.objeto().valor}
      </text>
    </g>
  );
}

export function colocarEstante(
  e: Entrada,
  orden: Seleccion,
  kilo: number,
  ancho: number,
) {
  const lugares = new Map<number, { x: number; fila: number }>();
  let x = 0;
  let fila = 0;
  for (const k of orden) {
    const w = e.objetos[k]!.peso * kilo;
    if (x > 0 && x + w > ancho) {
      x = 0;
      fila += 1;
    }
    lugares.set(k, { x, fila });
    x += w + AIRE;
  }
  return { lugares, filas: fila + 1 };
}

function Marco(props: {
  x: number;
  y: number;
  W: number;
  kilo: number;
  lienzo: number;
  titulo: string;
  rotulo: string;
}) {
  const marcas = () => Array.from({ length: props.W + 1 }, (_, k) => k);
  const cada = () => (props.kilo >= 18 ? 1 : props.kilo >= 9 ? 2 : 4);
  return (
    <g>
      <text
        x={MARGEN}
        y={props.y - 8}
        class="fill-foreground text-[13px] font-semibold"
      >
        {props.titulo}
      </text>
      <text
        x={props.lienzo - MARGEN}
        y={props.y - 8}
        text-anchor="end"
        class="fill-muted-foreground text-[13px]"
      >
        {props.rotulo}
      </text>
      <rect
        x={props.x - HOLGURA}
        y={props.y}
        width={props.W * props.kilo + 2 * HOLGURA}
        height={ALTO_MOCHILA}
        rx="12"
        stroke-width="2"
        class="fill-none stroke-foreground"
      />
      <For each={marcas()}>
        {(k) => (
          <Show when={k % cada() === 0 || k === props.W}>
            <text
              x={props.x + k * props.kilo}
              y={props.y + ALTO_MOCHILA + 15}
              text-anchor="middle"
              class="fill-muted-foreground font-mono text-[11px]"
            >
              {k}
            </text>
          </Show>
        )}
      </For>
    </g>
  );
}

export function Empaque(props: {
  e: () => Entrada;
  orden: () => Seleccion;
  dentro: () => Seleccion;
  lienzo: () => number;
  escala: () => number;
  filas: () => number;
  focos?: () => readonly number[];
  mal?: (k: number) => boolean;
  referencia?: () => Seleccion | undefined;
  conReferencia?: boolean;
  sobra?: () => boolean;
  etiqueta: () => string;
  alElegir?: (k: number) => void;
}) {
  const W = () => props.e().W;
  const kilo = () =>
    Math.min(KILO_MAX, (props.lienzo() - 2 * MARGEN) / props.escala());
  const x0 = () => (props.lienzo() - kilo() * props.escala()) / 2;
  const ancho = () => props.escala() * kilo();
  const lista = createMemo(() => props.e().objetos.map((_, k) => k));
  const estante = () =>
    colocarEstante(props.e(), props.orden(), kilo(), ancho());
  const yEstante = (fila: number) => 8 + fila * (ALTO_PIEZA + 8);
  const yMochila = () => yEstante(props.filas()) + TITULO;
  const yReferencia = () => yMochila() + ALTO_MOCHILA + REGLA + TITULO;
  const alto = () =>
    (props.conReferencia ? yReferencia() : yMochila()) +
    ALTO_MOCHILA +
    REGLA -
    2;
  const usado = () => pesoDe(props.e(), props.dentro());
  const xDentro = (k: number) => {
    const antes = props.dentro().slice(0, props.dentro().indexOf(k));
    return x0() + pesoDe(props.e(), antes) * kilo() + 1.5;
  };
  const dentro = (k: number) => props.dentro().includes(k);
  const lugar = (k: number) => estante().lugares.get(k);
  const hueco = () => Math.min(W(), Math.max(0, W() - usado())) * kilo();
  return (
    <svg
      role="img"
      aria-label={props.etiqueta()}
      viewBox={`0 0 ${props.lienzo()} ${alto()}`}
      class="h-auto w-full text-foreground"
    >
      <For each={lista()}>
        {(k) => (
          <Show when={lugar(k)}>
            <rect
              x={x0() + (lugar(k)?.x ?? 0) + 0.5}
              y={yEstante(lugar(k)?.fila ?? 0)}
              width={Math.max(8, props.e().objetos[k]!.peso * kilo() - 4)}
              height={ALTO_PIEZA}
              rx="8"
              stroke-dasharray="4 4"
              class="fill-none stroke-border"
            />
          </Show>
        )}
      </For>
      <Marco
        x={x0()}
        y={yMochila()}
        W={W()}
        kilo={kilo()}
        lienzo={props.lienzo()}
        titulo={`Mochila: ${W()} ${W() === 1 ? "kilo" : "kilos"}`}
        rotulo={
          usado() > W() ? `se pasa ${usado() - W()}` : `quedan ${W() - usado()}`
        }
      />
      <Show when={usado() > W()}>
        <rect
          x={x0() + W() * kilo()}
          y={yMochila() + HOLGURA}
          width={(usado() - W()) * kilo()}
          height={ALTO_PIEZA}
          stroke-width="2"
          stroke-dasharray="4 3"
          class="fill-destructive/15 stroke-destructive"
        />
      </Show>
      <Show when={props.sobra?.() && hueco() > 0}>
        <rect
          x={x0() + usado() * kilo()}
          y={yMochila() + HOLGURA}
          width={hueco()}
          height={ALTO_PIEZA}
          rx="8"
          stroke-width="2"
          stroke-dasharray="4 3"
          class="fill-destructive/15 stroke-destructive"
        />
        <Show when={hueco() >= 52}>
          <text
            x={x0() + usado() * kilo() + hueco() / 2}
            y={yMochila() + HOLGURA + ALTO_PIEZA / 2}
            text-anchor="middle"
            dominant-baseline="central"
            class="fill-foreground text-[12px]"
          >
            sin usar
          </text>
        </Show>
      </Show>
      <For each={lista()}>
        {(k) => (
          <Vuelo
            x={() => (dentro(k) ? xDentro(k) : x0() + (lugar(k)?.x ?? 0))}
            y={() =>
              dentro(k) ? yMochila() + HOLGURA : yEstante(lugar(k)?.fila ?? 0)
            }
            {...(props.alElegir ? { class: "cursor-pointer" } : {})}
          >
            <g onClick={() => props.alElegir?.(k)}>
              <Pieza
                numero={() => k + 1}
                objeto={() => props.e().objetos[k]!}
                kilo={kilo}
                foco={() => props.focos?.().includes(k) ?? false}
                mal={() => props.mal?.(k) ?? false}
              />
            </g>
          </Vuelo>
        )}
      </For>
      <Show when={props.conReferencia}>
        <Show when={props.referencia?.()} keyed>
          {(r) => (
            <Aparece>
              <Marco
                x={x0()}
                y={yReferencia()}
                W={W()}
                kilo={kilo()}
                lienzo={props.lienzo()}
                titulo="La mejor selección"
                rotulo={`valor ${valorDe(props.e(), r)}`}
              />
              <For each={r}>
                {(k, turno) => (
                  <g
                    transform={`translate(${
                      x0() +
                      pesoDe(props.e(), r.slice(0, turno())) * kilo() +
                      1.5
                    } ${yReferencia() + HOLGURA})`}
                  >
                    <Pieza
                      numero={() => k + 1}
                      objeto={() => props.e().objetos[k]!}
                      kilo={kilo}
                      foco={() => true}
                    />
                  </g>
                )}
              </For>
            </Aparece>
          )}
        </Show>
      </Show>
    </svg>
  );
}

const SIGNO: Record<MarcaSeleccion, string> = {
  "sin-probar": "·",
  "no-cabe": "×",
  cabe: "✓",
  mejor: "★",
};

const TONO: Record<MarcaSeleccion, string> = {
  "sin-probar": "border-border text-muted-foreground",
  "no-cabe": "border-destructive text-destructive",
  cabe: "border-border text-foreground",
  mejor: "border-gold bg-gold text-gold-foreground",
};

export function Selecciones(props: {
  marcas: () => readonly MarcaSeleccion[];
}) {
  const probadas = () =>
    props.marcas().filter((m) => m !== "sin-probar").length;
  return (
    <div class="flex flex-col gap-1">
      <span class="type-caption text-muted-foreground">
        Selecciones probadas: {probadas()} de {props.marcas().length}. × no
        cabe, ✓ cabe, ★ la mejor.
      </span>
      <ul aria-hidden="true" class="m-0 flex list-none flex-wrap gap-1 p-0">
        <For each={[...props.marcas()]}>
          {(m) => (
            <li
              class={`flex size-5 items-center justify-center rounded border text-xs ${TONO[m]}`}
            >
              {SIGNO[m]}
            </li>
          )}
        </For>
      </ul>
    </div>
  );
}

export const kilosDe = (e: Entrada, todos = false) =>
  todos
    ? Math.max(
        e.W,
        e.objetos.reduce((s, o) => s + o.peso, 0),
      )
    : Math.max(e.W, ...e.objetos.map((o) => o.peso));
