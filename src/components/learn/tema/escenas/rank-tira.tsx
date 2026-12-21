/** @jsxImportSource @solidjs/web */
import { gsap } from "gsap";
import { For, Show, createEffect, createMemo } from "solid-js";
import type { FotoTira } from "@lib/study/escenas/sucintas-foto";
import { reducido } from "./comun";

const ANCHO = 760;
const ANGOSTO = 340;
const ALTO_SUPER = 30;
const ALTO_BLOQUE = 26;
const AIRE = 6;
const ALTO_CURSOR = 26;
const ALTO_INDICE = 18;
const ALTO_NOTA = 14;
const ENTRE_FILAS = 10;
const ALTO_VECTOR = 46;
const ROTULO_VECTOR = 24;
const HUECO_VECTOR = 44;

function geometria(f: FotoTira, angosto: boolean) {
  const ancho = angosto ? ANGOSTO : ANCHO;
  const n = f.bits.length;
  const porFila = n <= 8 ? 8 : angosto ? 8 : 16;
  const d = f.directorio;
  const aire = d ? AIRE : 0;
  const porGrupo = d?.bloque ?? porFila;
  const celda = Math.min(
    68,
    (ancho - aire * (porFila / porGrupo - 1)) / porFila,
  );
  const altoCelda = angosto ? 50 : 60;
  const conNotas = f.bits.some((b) => b.nota);
  const cabeza =
    ALTO_CURSOR +
    (d ? ALTO_SUPER + (d.relativos.length ? ALTO_BLOQUE + 4 : 0) : 0);
  const fila =
    cabeza + altoCelda + ALTO_INDICE + (conNotas ? ALTO_NOTA : 0) + ENTRE_FILAS;
  const filas = Math.ceil(n / porFila);
  const lleno = porFila * celda + aire * (porFila / porGrupo - 1);
  const x0 = (ancho - lleno) / 2;
  const xDe = (k: number) => {
    const c = k % porFila;
    return x0 + c * celda + aire * Math.floor(c / porGrupo);
  };
  const yDe = (k: number) => Math.floor(k / porFila) * fila;
  const finVector = filas * fila;
  return {
    ancho,
    alto:
      finVector +
      (f.vector ? HUECO_VECTOR + ROTULO_VECTOR + ALTO_VECTOR + 4 : 0),
    celda,
    altoCelda,
    cabeza,
    porFila,
    xDe,
    yDe,
    finVector,
  };
}

function Cursor(props: {
  x: () => number;
  y: () => number;
  alto: () => number;
  rotulo: () => string;
  ancho: () => number;
}) {
  let grupo: SVGGElement | undefined;
  createEffect(
    () => [props.x(), props.y()] as const,
    ([x, y], antes) => {
      if (!grupo) return;
      if (antes === undefined || reducido()) gsap.set(grupo, { x, y });
      else gsap.to(grupo, { x, y, duration: 0.42, ease: "power3.inOut" });
    },
  );
  const ancla = () =>
    props.x() < 28
      ? "start"
      : props.x() > props.ancho() - 28
        ? "end"
        : "middle";
  return (
    <g ref={grupo} aria-hidden="true" class="pointer-events-none">
      <line
        y1="-2"
        y2={props.alto() + 4}
        stroke-width="3"
        stroke-linecap="round"
        class="stroke-gold"
      />
      <text
        y="-8"
        text-anchor={ancla()}
        class="rank-rotulo font-mono text-[13px] font-semibold"
      >
        {props.rotulo()}
      </text>
    </g>
  );
}

function CuentaDirectorio(props: {
  x: number;
  y: number;
  ancho: number;
  alto: number;
  texto: string;
  foco: boolean;
  mal: boolean;
  grande?: boolean;
}) {
  return (
    <g>
      <rect
        x={props.x + 1}
        y={props.y}
        width={props.ancho - 2}
        height={props.alto}
        rx="8"
        stroke-width="1.5"
        data-foco={props.foco ? "" : undefined}
        data-mal={props.mal ? "" : undefined}
        class="rank-caja"
      />
      <text
        x={props.x + props.ancho / 2}
        y={props.y + props.alto / 2}
        text-anchor="middle"
        dominant-baseline="central"
        class={[
          "pointer-events-none fill-foreground font-mono",
          props.grande ? "text-[15px] font-semibold" : "text-[13px]",
        ]}
      >
        {props.texto}
      </text>
    </g>
  );
}

export function describirTira(f: FotoTira) {
  const cifras = f.bits.map((b) => b.valor).join(" ");
  return [
    `Tira de ${f.bits.length} casillas: ${cifras}.`,
    f.cursor === undefined ? "" : `Línea en la posición ${f.cursor}.`,
    f.directorio
      ? `Cuentas de superbloque: ${f.directorio.absolutos.join(", ")}. Cuentas de bloque: ${f.directorio.relativos.join(", ")}.`
      : "",
    f.vector ? `${f.vector.rotulo}: ${f.vector.valores.join(", ")}.` : "",
  ]
    .filter(Boolean)
    .join(" ");
}

export function Tira(props: {
  foto: () => FotoTira;
  angosto: () => boolean;
  tocable: () => boolean;
  tocar: (i: number) => void;
}) {
  const f = () => props.foto();
  const geo = createMemo(() => geometria(f(), props.angosto()));
  const lista = createMemo(() => f().bits.map((_, i) => i));
  const puntoCursor = (c: number) => {
    const g = geo();
    if (c >= f().bits.length) {
      const u = f().bits.length - 1;
      return { x: g.xDe(u) + g.celda, y: g.yDe(u) };
    }
    return { x: g.xDe(c), y: g.yDe(c) };
  };
  const altoCursor = () => geo().altoCelda;
  const d = () => f().directorio;
  const v = () => f().vector;
  const slot = (k: number) => {
    const g = geo();
    const n = v()!.valores.length;
    const w = Math.min(64, (g.ancho - 8) / n);
    return {
      x: (g.ancho - n * w) / 2 + k * w,
      y: g.finVector + HUECO_VECTOR + ROTULO_VECTOR,
      w,
    };
  };
  const hilo = (origen: number, destino: number) => {
    const g = geo();
    const x1 = g.xDe(origen) + g.celda / 2;
    const y1 = g.yDe(origen) + g.cabeza + g.altoCelda;
    const s = slot(destino);
    const x2 = s.x + s.w / 2;
    const y2 = s.y;
    const m = (y1 + y2) / 2;
    return `M ${x1} ${y1} C ${x1} ${m}, ${x2} ${m}, ${x2} ${y2}`;
  };
  const unos = () => {
    const out: number[] = [];
    f().bits.forEach((b, i) => {
      if (b.valor) out.push(i);
    });
    return out;
  };
  return (
    <svg
      role="group"
      aria-label={describirTira(f())}
      viewBox={`0 0 ${geo().ancho} ${geo().alto}`}
      class="mx-auto h-auto w-full"
    >
      <Show when={d()}>
        {(dir) => (
          <>
            <For each={dir().absolutos.map((_, s) => s)}>
              {(s) => {
                const k = () => s * dir().superbloque;
                const w = () =>
                  geo().xDe(k() + dir().superbloque - 1) +
                  geo().celda -
                  geo().xDe(k());
                return (
                  <CuentaDirectorio
                    x={geo().xDe(k())}
                    y={geo().yDe(k())}
                    ancho={w()}
                    alto={ALTO_SUPER}
                    texto={`${dir().absolutos[s]} unos antes`}
                    foco={dir().focoSuper === s}
                    mal={dir().malSupers?.includes(s) ?? false}
                    grande
                  />
                );
              }}
            </For>
            <For each={dir().relativos.map((_, b) => b)}>
              {(b) => {
                const k = () => b * dir().bloque;
                const w = () =>
                  geo().xDe(k() + dir().bloque - 1) +
                  geo().celda -
                  geo().xDe(k());
                return (
                  <CuentaDirectorio
                    x={geo().xDe(k())}
                    y={geo().yDe(k()) + ALTO_SUPER + 4}
                    ancho={w()}
                    alto={ALTO_BLOQUE}
                    texto={`+${dir().relativos[b]}`}
                    foco={dir().focoBloque === b}
                    mal={dir().malBloques?.includes(b) ?? false}
                  />
                );
              }}
            </For>
          </>
        )}
      </Show>
      <For each={lista()}>
        {(i) => {
          const b = () => f().bits[i]!;
          const x = () => geo().xDe(i);
          const y = () => geo().yDe(i) + geo().cabeza;
          const w = () => geo().celda - 4;
          const h = () => geo().altoCelda;
          return (
            <g
              role={props.tocable() ? "button" : undefined}
              tabindex={props.tocable() ? 0 : undefined}
              aria-label={props.tocable() ? `Posición ${i}` : undefined}
              onClick={() => props.tocable() && props.tocar(i)}
              onKeyDown={(e) => {
                if (props.tocable() && (e.key === "Enter" || e.key === " ")) {
                  e.preventDefault();
                  props.tocar(i);
                }
              }}
              class={props.tocable() ? "cursor-pointer focus-ring" : undefined}
            >
              <rect
                x={x() + 2}
                y={y()}
                width={w()}
                height={h()}
                rx="9"
                stroke-width="1.5"
                data-uno={b().valor ? "" : undefined}
                data-tono={b().tono}
                data-elegible={props.tocable() ? "" : undefined}
                class="rank-bit"
              />
              <text
                x={x() + 2 + w() / 2}
                y={y() + h() / 2}
                text-anchor="middle"
                dominant-baseline="central"
                data-uno={b().valor ? "" : undefined}
                data-tono={b().tono}
                class={[
                  "rank-digito pointer-events-none font-mono font-semibold",
                  b().valor > 1 ? "text-[17px]" : "text-[22px]",
                ]}
              >
                {b().valor}
              </text>
              <text
                x={x() + 2 + w() / 2}
                y={y() + h() + ALTO_INDICE / 2 + 1}
                text-anchor="middle"
                dominant-baseline="central"
                class="pointer-events-none fill-muted-foreground font-mono text-[12px]"
              >
                {i}
              </text>
              <Show when={b().nota}>
                <text
                  x={x() + 2 + w() / 2}
                  y={y() + h() + ALTO_INDICE + ALTO_NOTA / 2}
                  text-anchor="middle"
                  dominant-baseline="central"
                  class="pointer-events-none fill-foreground font-mono text-[11px]"
                >
                  {b().nota}
                </text>
              </Show>
            </g>
          );
        }}
      </For>
      <Show when={v()}>
        {(vector) => (
          <>
            <Show
              when={vector().desde !== undefined}
              fallback={
                <For each={unos()}>
                  {(p, k) => (
                    <path
                      d={hilo(p, k())}
                      fill="none"
                      stroke-width="1.25"
                      class="pointer-events-none stroke-foreground/30"
                    />
                  )}
                </For>
              }
            >
              <path
                d={hilo(vector().desde!, vector().foco!)}
                fill="none"
                stroke-width="2.5"
                stroke-linecap="round"
                class="rank-hilo pointer-events-none stroke-gold"
              />
            </Show>
            <text
              x={geo().ancho / 2}
              y={geo().finVector + HUECO_VECTOR + 12}
              text-anchor="middle"
              class="rank-rotulo text-[13px]"
            >
              {vector().rotulo}
            </text>
            <For each={vector().valores.map((_, k) => k)}>
              {(k) => (
                <g>
                  <rect
                    x={slot(k).x + 2}
                    y={slot(k).y}
                    width={slot(k).w - 4}
                    height={ALTO_VECTOR - 16}
                    rx="8"
                    stroke-width="1.5"
                    data-foco={vector().foco === k ? "" : undefined}
                    class="rank-caja"
                  />
                  <text
                    x={slot(k).x + slot(k).w / 2}
                    y={slot(k).y + (ALTO_VECTOR - 16) / 2}
                    text-anchor="middle"
                    dominant-baseline="central"
                    class="pointer-events-none fill-foreground font-mono text-[16px] font-semibold"
                  >
                    {vector().valores[k]}
                  </text>
                  <text
                    x={slot(k).x + slot(k).w / 2}
                    y={slot(k).y + ALTO_VECTOR - 4}
                    text-anchor="middle"
                    class="pointer-events-none fill-muted-foreground font-mono text-[12px]"
                  >
                    {k}
                  </text>
                </g>
              )}
            </For>
          </>
        )}
      </Show>
      <Show when={f().cursor !== undefined}>
        <Cursor
          x={() => puntoCursor(f().cursor!).x}
          y={() => puntoCursor(f().cursor!).y + geo().cabeza}
          alto={altoCursor}
          ancho={() => geo().ancho}
          rotulo={() =>
            f().cursor2 === undefined
              ? `i = ${f().cursor}`
              : `a = ${f().cursor}`
          }
        />
      </Show>
      <Show when={f().cursor2 !== undefined}>
        <Cursor
          x={() => puntoCursor(f().cursor2!).x}
          y={() => puntoCursor(f().cursor2!).y + geo().cabeza}
          alto={altoCursor}
          ancho={() => geo().ancho}
          rotulo={() => `b = ${f().cursor2}`}
        />
      </Show>
    </svg>
  );
}
