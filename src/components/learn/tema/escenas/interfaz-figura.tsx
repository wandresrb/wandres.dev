/** @jsxImportSource @solidjs/web */
import { gsap } from "gsap";
import { For, Show, createEffect, createMemo, onCleanup } from "solid-js";
import {
  LOTES_COLUMNAS,
  LOTES_FILAS,
  nombreLote,
  type FotoPar,
  type Lado,
  type Nota,
  type Pieza,
} from "@lib/study/escenas/interfaz-y-costo";
import type { FilaMarcador } from "@lib/study/escenas/interfaz-guiones";
import { reducido } from "./comun";
import { Ficha, type Lugar } from "./piezas-pila-cola";

const CELDA = 40;
const CELDA_Y = 26;
const CELDA_ALTO = 58;
const CASILLAS_ANCHO = 8 * CELDA + 10;

export function Casillas(props: { foto: FotoPar; lado?: Lado | undefined }) {
  const lugar = (k: number): Lugar => ({
    x: 7 + k * CELDA,
    y: CELDA_Y,
    w: CELDA - 4,
    h: CELDA_ALTO,
  });
  const lugares = createMemo(() => {
    const m = new Map<number, { k: number; p: Pieza }>();
    props.foto.celdas.forEach((c, k) => {
      if (c) m.set(c.id, { k, p: c });
    });
    return m;
  });
  const ids = createMemo<number[]>((antes = []) => [
    ...new Set([...antes, ...lugares().keys()]),
  ]);
  const descripcion = () => {
    const vals = props.foto.celdas.flatMap((c) => (c ? [c.valor] : []));
    return `Casilleros seguidos, de la 0 a la ${props.foto.celdas.length - 1}: ${vals.join(", ")}.`;
  };
  return (
    <svg
      role="img"
      aria-label={descripcion()}
      viewBox={`0 0 ${CASILLAS_ANCHO} 124`}
      class="h-auto w-full text-foreground"
    >
      <For each={props.foto.celdas}>
        {(_, k) => (
          <g>
            <text
              x={lugar(k()).x + lugar(k()).w / 2}
              y="16"
              text-anchor="middle"
              class="fill-muted-foreground font-mono text-[13px]"
            >
              {k()}
            </text>
            <rect
              x={lugar(k()).x}
              y={CELDA_Y}
              width={lugar(k()).w}
              height={CELDA_ALTO}
              rx="8"
              stroke-dasharray="4 4"
              class="fill-none stroke-border"
            />
          </g>
        )}
      </For>
      <For each={ids()}>
        {(id) => (
          <Ficha
            lugar={() => {
              const l = lugares().get(id);
              return l ? lugar(l.k) : undefined;
            }}
            nace={() => ({ x: lugar(0).x, y: CELDA_Y - 18 })}
            texto={() => String(lugares().get(id)?.p.valor ?? "")}
            foco={() => {
              const c = props.lado?.cursor;
              return c !== undefined && lugares().get(id)?.k === c;
            }}
            elegible={() => false}
            tocar={() => undefined}
            etiqueta={() => `Valor ${lugares().get(id)?.p.valor}`}
          />
        )}
      </For>
      <Show when={props.lado?.cursor !== undefined}>
        <path
          d={`M${lugar(props.lado!.cursor!).x + lugar(0).w / 2} ${CELDA_Y + CELDA_ALTO + 8} l-8 12 h16 z`}
          class="fill-gold"
        />
      </Show>
    </svg>
  );
}

const LOTE_ANCHO = 84;
const LOTE_ALTO = 72;
const NOTA_ANCHO = 66;
const NOTA_ALTO = 46;
const MAPA_ANCHO = LOTES_COLUMNAS * LOTE_ANCHO + 4;
const MAPA_ALTO = LOTES_FILAS * LOTE_ALTO + 4;

const origenLote = (lote: number) => ({
  x: 2 + (lote % LOTES_COLUMNAS) * LOTE_ANCHO,
  y: 2 + Math.floor(lote / LOTES_COLUMNAS) * LOTE_ALTO,
});

function lugarNota(lote: number): Lugar {
  const o = origenLote(lote);
  return {
    x: o.x + (LOTE_ANCHO - NOTA_ANCHO) / 2 - 1,
    y: o.y + LOTE_ALTO - NOTA_ALTO - 6,
    w: NOTA_ANCHO,
    h: NOTA_ALTO,
  };
}

function hilo(desde: number, hasta: number) {
  const a = lugarNota(desde);
  const b = lugarNota(hasta);
  const ax = a.x + a.w / 2;
  const ay = a.y + a.h / 2;
  const bx = b.x + b.w / 2;
  const by = b.y + b.h / 2;
  const dx = bx - ax;
  const dy = by - ay;
  const largo = Math.hypot(dx, dy);
  const borde = (w: number, h: number) =>
    Math.min(
      dx ? w / 2 / Math.abs(dx) : Infinity,
      dy ? h / 2 / Math.abs(dy) : Infinity,
    );
  const t0 = borde(a.w, a.h);
  const t1 = 1 - borde(b.w, b.h) - 4 / largo;
  const x1 = ax + dx * t0;
  const y1 = ay + dy * t0;
  const x2 = ax + dx * t1;
  const y2 = ay + dy * t1;
  const u = dx / largo;
  const v = dy / largo;
  const punta = `${x2 + u * 9} ${y2 + v * 9} ${x2 - v * 5} ${y2 + u * 5} ${x2 + v * 5} ${y2 - u * 5}`;
  return { x1, y1, x2, y2, punta };
}

export function Mapa(props: { foto: FotoPar; lado?: Lado | undefined }) {
  const notas = createMemo(() => {
    const m = new Map<number, Nota>();
    for (const n of props.foto.notas) m.set(n.id, n);
    return m;
  });
  const ids = createMemo<number[]>((antes = []) => [
    ...new Set([...antes, ...notas().keys()]),
  ]);
  const lotes = Array.from(
    { length: LOTES_COLUMNAS * LOTES_FILAS },
    (_, k) => k,
  );
  const hilos = () =>
    props.foto.notas.flatMap((n) => {
      const sig = n.sig === null ? undefined : notas().get(n.sig);
      if (!sig) return [];
      return [
        {
          id: `${n.lote}-${sig.lote}`,
          ...hilo(n.lote, sig.lote),
          foco: props.lado?.desde === n.id && props.lado?.cursor === sig.id,
        },
      ];
    });
  const cabeza = () =>
    props.foto.cabeza === null ? undefined : notas().get(props.foto.cabeza);
  const destino = (n: Nota | undefined) => {
    if (!n) return "";
    if (n.sig === null) return "fin";
    const sig = notas().get(n.sig);
    return sig ? `→ ${nombreLote(sig.lote)}` : "";
  };
  const descripcion = () =>
    `Mapa con notas sueltas. La cabeza está en ${
      cabeza() ? nombreLote(cabeza()!.lote) : "ningún sitio"
    }. ${props.foto.notas
      .map((n) => `En ${nombreLote(n.lote)}, ${n.valor}`)
      .join("; ")}.`;

  return (
    <svg
      role="img"
      aria-label={descripcion()}
      viewBox={`0 0 ${MAPA_ANCHO} ${MAPA_ALTO}`}
      class="h-auto w-full text-foreground"
    >
      <For each={lotes}>
        {(l) => (
          <g>
            <rect
              x={origenLote(l).x}
              y={origenLote(l).y}
              width={LOTE_ANCHO - 2}
              height={LOTE_ALTO - 2}
              rx="8"
              stroke-dasharray="2 5"
              class="fill-none stroke-border"
            />
            <text
              x={origenLote(l).x + 7}
              y={origenLote(l).y + 14}
              class="fill-muted-foreground font-mono text-[11px]"
            >
              {nombreLote(l)}
            </text>
          </g>
        )}
      </For>
      <For each={hilos()}>
        {(h) => (
          <g class={h.foco ? "text-gold" : "text-muted-foreground"}>
            <line
              x1={h.x1}
              y1={h.y1}
              x2={h.x2}
              y2={h.y2}
              stroke-width={h.foco ? 2.5 : 1.5}
              stroke-opacity={h.foco ? 1 : 0.55}
              class="stroke-current"
            />
            <polygon points={h.punta} class="fill-current" />
          </g>
        )}
      </For>
      <For each={ids()}>
        {(id) => (
          <Ficha
            lugar={() => {
              const n = notas().get(id);
              return n ? lugarNota(n.lote) : undefined;
            }}
            nace={() => {
              const n = notas().get(id);
              const l = lugarNota(n?.lote ?? 0);
              return { x: l.x, y: l.y - 10 };
            }}
            texto={() => String(notas().get(id)?.valor ?? "")}
            detalle={() => destino(notas().get(id))}
            foco={() => props.lado?.cursor === id}
            elegible={() => false}
            tocar={() => undefined}
            etiqueta={() => `Nota ${notas().get(id)?.valor}`}
          />
        )}
      </For>
      <Show when={cabeza()} keyed>
        {(n) => {
          const o = origenLote(n.lote);
          return (
            <text
              x={o.x + LOTE_ANCHO - 9}
              y={o.y + 14}
              text-anchor="end"
              class="fill-foreground text-[11px] font-semibold"
            >
              cabeza
            </text>
          );
        }}
      </Show>
    </svg>
  );
}

export function Caja(props: {
  peticion: string | undefined;
  respuesta: string | undefined;
  secuencia: readonly number[];
  conPosiciones: boolean;
}) {
  let entra: HTMLSpanElement | undefined;
  let sale: HTMLSpanElement | undefined;
  createEffect(
    () => props.peticion,
    (p) => {
      if (!p || !entra || !sale || reducido()) return;
      gsap.fromTo(
        entra,
        { x: -36, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.4, ease: "power2.out" },
      );
      gsap.fromTo(
        sale,
        { x: -36, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.4, delay: 0.45, ease: "power2.out" },
      );
    },
  );
  onCleanup(() => gsap.killTweensOf([entra, sale]));
  const foco = (v: number) =>
    props.respuesta !== undefined && props.respuesta === String(v);
  return (
    <div class="flex flex-1 flex-col items-center justify-center gap-6 py-4">
      <div class="flex w-full items-center justify-center gap-2 sm:gap-5">
        <div class="flex min-w-0 flex-1 flex-col items-end gap-1">
          <span class="type-caption text-muted-foreground">Pides</span>
          <span
            ref={entra}
            class="escena-estacion rounded-xl px-2 py-2 font-mono text-sm font-semibold break-all sm:px-4 sm:py-3 sm:text-lg"
          >
            {props.peticion ?? "·"}
          </span>
        </div>
        <span aria-hidden="true" class="text-muted-foreground">
          →
        </span>
        <svg
          role="img"
          aria-label="Una caja cerrada: no se ve cómo guarda los valores."
          viewBox="0 0 120 112"
          class="h-auto w-24 shrink-0 text-foreground sm:w-56"
        >
          <rect
            x="6"
            y="30"
            width="108"
            height="76"
            rx="10"
            stroke-width="2"
            class="escena-cubeta"
          />
          <path
            d="M2 18 h116 a4 4 0 0 1 4 4 v6 a2 2 0 0 1 -2 2 h-120 a2 2 0 0 1 -2 -2 v-6 a4 4 0 0 1 4 -4 z"
            stroke-width="2"
            class="escena-cubeta"
          />
          <text
            x="60"
            y="72"
            text-anchor="middle"
            dominant-baseline="central"
            class="fill-muted-foreground font-mono text-[34px] font-semibold"
          >
            ?
          </text>
        </svg>
        <span aria-hidden="true" class="text-muted-foreground">
          →
        </span>
        <div class="flex min-w-0 flex-1 flex-col items-start gap-1">
          <span class="type-caption text-muted-foreground">Recibes</span>
          <span
            ref={sale}
            data-activa={props.respuesta ? "" : undefined}
            class="escena-estacion rounded-xl px-2 py-2 font-mono text-sm font-semibold sm:px-4 sm:py-3 sm:text-2xl"
          >
            {props.respuesta ?? "·"}
          </span>
        </div>
      </div>
      <div class="flex flex-col items-center gap-2">
        <span class="type-caption text-muted-foreground">
          Los puntajes, en orden
        </span>
        <ol class="m-0 flex list-none gap-1.5 p-0 sm:gap-2.5">
          <For each={props.secuencia}>
            {(v, k) => (
              <li class="flex flex-col items-center gap-1">
                <span
                  data-activa={foco(v) ? "" : undefined}
                  class="escena-estacion flex size-11 items-center justify-center rounded-xl font-mono font-semibold sm:size-16 sm:text-2xl"
                >
                  {v}
                </span>
                <span
                  class={[
                    "font-mono text-xs text-muted-foreground transition-opacity duration-200 sm:text-base",
                    props.conPosiciones ? "" : "opacity-0",
                  ]}
                >
                  {k()}
                </span>
              </li>
            )}
          </For>
        </ol>
      </div>
    </div>
  );
}

const GANA = { casilleros: "Casilleros", notas: "Notas", empate: "Empate" };

export function Marcador(props: { filas: readonly FilaMarcador[] }) {
  return (
    <Show when={props.filas.length}>
      <table class="block w-full overflow-x-auto text-left text-sm">
        <caption class="sr-only">
          Lo que costó cada petición en las dos representaciones.
        </caption>
        <thead class="type-caption text-muted-foreground">
          <tr>
            <th scope="col" class="px-2 py-1 font-normal">
              Petición
            </th>
            <th scope="col" class="px-1 py-1 text-right font-normal">
              Casilleros
            </th>
            <th scope="col" class="px-1 py-1 text-right font-normal">
              Notas
            </th>
            <th scope="col" class="px-2 py-1 text-right font-normal">
              Gana
            </th>
          </tr>
        </thead>
        <tbody>
          <For each={props.filas}>
            {(f, k) => (
              <tr
                class={[
                  "border-t border-border",
                  k() === props.filas.length - 1 ? "bg-gold/15" : "",
                ]}
              >
                <th scope="row" class="px-2 py-1 font-mono text-xs font-normal">
                  {f.pedido}
                  <Show when={f.n >= 100}>
                    <span class="font-sans text-muted-foreground">
                      {" "}
                      con {f.n}
                    </span>
                  </Show>
                </th>
                <td class="px-1 py-1 text-right font-mono">{f.a}</td>
                <td class="px-1 py-1 text-right font-mono">{f.b}</td>
                <td class="px-2 py-1 text-right text-xs">{GANA[f.gana]}</td>
              </tr>
            )}
          </For>
        </tbody>
      </table>
    </Show>
  );
}

export function Rotulo(props: {
  nombre: string;
  detalle: string;
  pasos: number | undefined;
  activa: boolean;
  listo: boolean;
}) {
  return (
    <div
      data-activa={props.activa ? "" : undefined}
      class="escena-estacion flex items-center justify-between gap-3 rounded-2xl px-4 py-2"
    >
      <div class="flex min-w-0 flex-col">
        <span class="font-semibold">{props.nombre}</span>
        <span class="type-caption text-muted-foreground">{props.detalle}</span>
      </div>
      <div class="flex shrink-0 flex-col items-end">
        <span class="font-mono text-lg font-semibold">
          {props.pasos ?? "·"}
        </span>
        <span class="type-caption text-muted-foreground">
          {props.listo ? "pasos, listo" : "pasos"}
        </span>
      </div>
    </div>
  );
}
