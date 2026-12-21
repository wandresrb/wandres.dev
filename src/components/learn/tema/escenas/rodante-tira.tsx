/** @jsxImportSource @solidjs/web */
import { gsap } from "gsap";
import {
  For,
  Show,
  createEffect,
  createMemo,
  onCleanup,
  untrack,
} from "solid-js";
import type {
  Bloques,
  Cifra,
  Estacion,
  Fila,
  Numero,
  Objetivo,
  Rejilla,
  Tira,
  TonoLetra,
} from "@lib/study/escenas/rodante-tipos";
import { valor } from "@lib/study/escenas/hashing-de-cadenas";
import { reducido } from "./comun";

const ANCHO = 760;
const ANGOSTO = 340;

const COLOR: Record<TonoLetra, string> = {
  sale: "fill-destructive/15 stroke-destructive",
  entra: "fill-gold/30 stroke-gold",
  bien: "fill-gold/20 stroke-gold",
  mal: "fill-destructive/15 stroke-destructive",
  tenue: "fill-transparent stroke-border",
  foco: "fill-foreground/10 stroke-foreground",
};

function mover(el: Element, x: number, duracion = 0.55) {
  if (reducido()) gsap.set(el, { x });
  else gsap.to(el, { x, duration: duracion, ease: "power2.inOut" });
}

function Letra(props: {
  letra: string;
  x: number;
  y: number;
  w: number;
  h: number;
  tono: TonoLetra | undefined;
  valores: boolean;
  tocar?: (() => void) | undefined;
  etiqueta?: string;
}) {
  const conValor = () => props.valores && /[a-z]/.test(props.letra);
  return (
    <g
      role={props.tocar ? "button" : undefined}
      tabindex={props.tocar ? 0 : undefined}
      aria-label={props.tocar ? props.etiqueta : undefined}
      onClick={() => props.tocar?.()}
      onKeyDown={(e) => {
        if (props.tocar && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          props.tocar();
        }
      }}
      class={props.tocar ? "cursor-pointer focus-ring" : undefined}
    >
      <rect
        x={props.x + 2}
        y={props.y}
        width={props.w - 4}
        height={props.h}
        rx="8"
        stroke-width="1.5"
        stroke-dasharray={
          props.tono === "mal" || props.tono === "sale" ? "4 3" : undefined
        }
        data-elegible={props.tocar ? "" : undefined}
        class={[
          "transition-colors duration-200",
          props.tono ? COLOR[props.tono] : "escena-cubeta",
        ]}
      />
      <text
        x={props.x + props.w / 2}
        y={props.y + (conValor() ? props.h * 0.38 : props.h / 2)}
        text-anchor="middle"
        dominant-baseline="central"
        class="fill-current font-mono font-semibold"
        font-size={String(Math.max(20, props.w * 0.5))}
      >
        {props.letra}
      </text>
      <Show when={conValor()}>
        <text
          x={props.x + props.w / 2}
          y={props.y + props.h * 0.78}
          text-anchor="middle"
          dominant-baseline="central"
          class="fill-muted-foreground font-mono"
          font-size={String(Math.max(12, props.w * 0.27))}
        >
          {valor(props.letra)}
        </text>
      </Show>
    </g>
  );
}

export function TiraDeLetras(props: {
  tira: () => Tira;
  angosto: () => boolean;
  tocable?: () => boolean;
  tocar?: (k: number) => void;
}) {
  let lamina: SVGGElement | undefined;
  let marco: SVGGElement | undefined;
  let borde: SVGRectElement | undefined;

  const t = props.tira;
  const ancho = () => (props.angosto() ? ANGOSTO : ANCHO);
  const celda = () => {
    const [menor, mayor] = props.angosto() ? [34, 56] : [44, 76];
    return Math.max(menor, Math.min(mayor, ancho() / t().letras.length));
  };
  const alto = () => celda() * (t().valores ? 1.32 : 1.05);
  const total = () => t().letras.length * celda();
  const inicio = () => Math.max(0, (ancho() - total()) / 2);
  const camara = createMemo(() => {
    const x = t().ventana;
    if (x === undefined || total() <= ancho()) return 0;
    const centro = (x + (t().largo ?? 1) / 2) * celda();
    return Math.min(total() - ancho(), Math.max(0, centro - ancho() / 2));
  });
  const xMarco = () => (t().ventana ?? 0) * celda();
  const wMarco = () => (t().largo ?? 0) * celda();
  const conPatron = () => Boolean(t().patron);
  const altoTotal = () => 26 + alto() + (conPatron() ? alto() + 10 : 0) + 8;
  const indices = createMemo(() =>
    Array.from({ length: t().letras.length }, (_, k) => k),
  );

  createEffect(
    () => [camara(), inicio()] as const,
    ([c, x0]) => {
      if (lamina) mover(lamina, x0 - c);
    },
  );
  createEffect(
    () => [xMarco(), wMarco()] as const,
    ([x, w]) => {
      if (marco) mover(marco, x);
      if (!borde) return;
      const attr = { width: w + 4 };
      if (reducido()) gsap.set(borde, { attr });
      else gsap.to(borde, { attr, duration: 0.45, ease: "power2.out" });
    },
  );
  onCleanup(() => {
    if (lamina) gsap.killTweensOf(lamina);
    if (marco) gsap.killTweensOf(marco);
  });

  const posicion = () =>
    t().ventana === undefined
      ? ""
      : `, ventana desde la posición ${t().ventana}`;

  return (
    <svg
      role="group"
      aria-label={`Texto ${t().letras}${posicion()}`}
      viewBox={`0 0 ${ancho()} ${altoTotal()}`}
      class="h-auto w-full text-foreground"
    >
      <g
        ref={lamina}
        transform={`translate(${untrack(inicio) - untrack(camara)} 0)`}
      >
        <For each={indices()}>
          {(k) => (
            <>
              <text
                x={k * celda() + celda() / 2}
                y={14}
                text-anchor="middle"
                class="fill-muted-foreground font-mono text-[12px]"
              >
                {k}
              </text>
              <Letra
                letra={t().letras[k] ?? ""}
                x={k * celda()}
                y={22}
                w={celda()}
                h={alto()}
                tono={t().tonos?.[k]}
                valores={Boolean(t().valores)}
                tocar={props.tocable?.() ? () => props.tocar?.(k) : undefined}
                etiqueta={`Letra ${t().letras[k]} en la posición ${k}`}
              />
            </>
          )}
        </For>
        <Show when={t().ventana !== undefined}>
          <g ref={marco} transform={`translate(${untrack(xMarco)} 0)`}>
            <rect
              ref={borde}
              x={-2}
              y={18}
              width={untrack(wMarco) + 4}
              height={alto() + 8}
              rx="11"
              stroke-width="2.5"
              class="fill-none stroke-foreground"
            />
            <Show when={t().patron}>
              <For each={[...(t().patron ?? "")]}>
                {(l, j) => (
                  <Letra
                    letra={l}
                    x={j() * celda()}
                    y={alto() + 34}
                    w={celda()}
                    h={alto()}
                    tono={
                      t().cursor !== undefined && j() <= t().cursor!
                        ? t().tonos?.[(t().ventana ?? 0) + j()]
                        : undefined
                    }
                    valores={Boolean(t().valores)}
                  />
                )}
              </For>
            </Show>
          </g>
        </Show>
      </g>
    </svg>
  );
}

export function TiraEnFilas(props: { tira: () => Tira }) {
  const t = props.tira;
  const clase = (k: number) => {
    const tono = t().tonos?.[k];
    if (tono === "bien") return "bg-gold/25 ring-1 ring-gold";
    if (tono === "mal") return "bg-destructive/15 ring-1 ring-destructive";
    return "bg-(--glass-strong)";
  };
  return (
    <ol
      aria-label={`Texto ${t().letras}`}
      class="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(1.85rem,1fr))] gap-1 p-0"
    >
      <For each={[...t().letras]}>
        {(l, k) => (
          <li
            class={[
              "grid h-9 place-items-center rounded-lg font-mono font-semibold transition-colors duration-200",
              clase(k()),
            ]}
          >
            {l}
          </li>
        )}
      </For>
    </ol>
  );
}

function PiezaCifra(props: {
  cifra: () => Cifra | undefined;
  x: () => number | undefined;
  w: () => number;
  y: () => number;
  tono: () => Numero["tono"];
}) {
  let el: SVGGElement | undefined;
  let txt: SVGTextElement | undefined;
  const nacer = untrack(props.x) ?? 0;
  createEffect(
    () => props.x(),
    (x, antes) => {
      if (!el || x === undefined) return;
      if (antes === undefined) {
        if (!reducido())
          gsap.fromTo(
            el,
            { y: -20, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.35, ease: "power3.out" },
          );
        return;
      }
      mover(el, x, 0.45);
    },
  );
  createEffect(
    () => props.cifra()?.sale,
    (sale) => {
      if (!el) return;
      const fin = { y: sale ? 12 : 0, opacity: sale ? 0.4 : 1 };
      if (reducido()) gsap.set(el, fin);
      else gsap.to(el, { ...fin, duration: 0.3, ease: "power2.out" });
    },
    { defer: true },
  );
  createEffect(
    () => props.cifra()?.c,
    () => {
      if (!txt || reducido()) return;
      gsap.fromTo(
        txt,
        { scale: 1.18 },
        {
          scale: 1,
          duration: 0.3,
          ease: "back.out(2)",
          transformOrigin: "50% 50%",
        },
      );
    },
    { defer: true },
  );
  const color = () =>
    props.cifra()?.sale || props.tono() === "mal"
      ? "fill-destructive"
      : props.tono() === "bien"
        ? "fill-gold-text"
        : "fill-foreground";
  return (
    <g ref={el} transform={`translate(${nacer} 0)`}>
      <text
        x={props.w() / 2}
        y={props.y()}
        text-anchor="middle"
        dominant-baseline="central"
        class={[
          "font-mono font-semibold transition-colors duration-200",
          color(),
        ]}
        ref={txt}
        font-size={String(props.w() * 1.3)}
      >
        {props.cifra()?.c ?? ""}
      </text>
      <Show when={props.cifra()?.sale}>
        <line
          x1={props.w() * 0.1}
          x2={props.w() * 0.9}
          y1={props.y() + 18}
          y2={props.y() - 18}
          stroke-width="3"
          class="stroke-destructive"
        />
      </Show>
    </g>
  );
}

export function Heroe(props: {
  numero: () => Numero;
  objetivo: () => Objetivo | undefined;
  angosto: () => boolean;
  activa: () => boolean;
}) {
  const n = props.numero;
  const ancho = () => (props.angosto() ? ANGOSTO : ANCHO);
  const alto = () => (props.angosto() ? 96 : 140);
  const y = () => alto() * 0.6;
  const w = createMemo(() => {
    const libre = props.objetivo() ? ancho() * 0.52 : ancho() * 0.9;
    return Math.min(props.angosto() ? 34 : 62, libre / Math.max(1, n().ancho));
  });
  const fin = () =>
    props.objetivo() ? ancho() * 0.56 : ancho() / 2 + (n().ancho * w()) / 2;
  const mapa = createMemo(
    () => new Map(n().cifras.map((c, k) => [c.id, { c, k }])),
  );
  const ids = createMemo(() => n().cifras.map((c) => c.id));
  const xDe = (id: string) => {
    const hallada = mapa().get(id);
    if (!hallada) return undefined;
    return fin() - (n().cifras.length - hallada.k) * w();
  };
  const texto = () =>
    n()
      .cifras.filter((c) => !c.sale)
      .map((c) => c.c)
      .join("");
  const o = props.objetivo;
  return (
    <div
      data-activa={props.activa() ? "" : undefined}
      class="escena-estacion overflow-hidden rounded-2xl"
    >
      <svg
        role="img"
        aria-label={`${n().nombre}: ${texto() || "todavía nada"}${o() ? `. ${o()!.nombre}: ${o()!.valor}` : ""}`}
        viewBox={`0 0 ${ancho()} ${alto()}`}
        class="h-auto w-full text-foreground"
      >
        <text x="16" y="24" class="fill-muted-foreground text-[14px]">
          {n().nombre}
        </text>
        <For each={ids()}>
          {(id) => (
            <PiezaCifra
              cifra={() => mapa().get(id)?.c}
              x={() => xDe(id)}
              w={w}
              y={y}
              tono={() => n().tono}
            />
          )}
        </For>
        <Show when={o()} keyed>
          {(meta) => (
            <>
              <Show when={meta.igual !== undefined}>
                <text
                  x={ancho() * 0.635}
                  y={y()}
                  text-anchor="middle"
                  dominant-baseline="central"
                  class={[
                    "font-mono text-[34px] font-semibold",
                    meta.igual ? "fill-gold-text" : "fill-muted-foreground",
                  ]}
                >
                  {meta.igual ? "=" : "≠"}
                </text>
              </Show>
              <text
                x={ancho() - 16}
                y="24"
                text-anchor="end"
                class="fill-muted-foreground text-[14px]"
              >
                {meta.nombre}
              </text>
              <text
                x={ancho() - 16}
                y={y()}
                text-anchor="end"
                dominant-baseline="central"
                class="fill-foreground font-mono text-[28px] font-semibold"
              >
                {meta.valor}
              </text>
            </>
          )}
        </Show>
      </svg>
    </div>
  );
}

export function Estaciones(props: { lista: readonly Estacion[] }) {
  const columnas = () =>
    props.lista.length >= 4
      ? "sm:grid-cols-2 lg:grid-cols-4"
      : props.lista.length === 3
        ? "sm:grid-cols-3"
        : props.lista.length === 2
          ? "grid-cols-2"
          : "";
  return (
    <ol class={["m-0 grid list-none gap-1.5 p-0 sm:gap-2", columnas()]}>
      <For each={props.lista}>
        {(e) => (
          <li
            data-activa={e.activa ? "" : undefined}
            class="escena-estacion flex min-w-0 items-baseline justify-between gap-x-3 rounded-2xl px-3 py-2 sm:flex-col sm:items-start sm:justify-start sm:gap-0.5"
          >
            <span class="type-caption text-muted-foreground">{e.nombre}</span>
            <span
              class={[
                "font-mono text-sm font-semibold",
                props.lista.length < 4 ? "sm:text-base" : "",
              ]}
            >
              {e.cuenta}
            </span>
          </li>
        )}
      </For>
    </ol>
  );
}

export function Filas(props: { filas: readonly Fila[] }) {
  return (
    <ul class="m-0 flex list-none flex-col gap-1 p-0">
      <For each={props.filas}>
        {(f) => (
          <li
            data-activa={f.tono === "oro" || f.tono === "bien" ? "" : undefined}
            class={[
              "flex min-w-0 flex-wrap items-baseline justify-between gap-x-3 rounded-xl px-3 py-1.5 font-mono text-sm",
              f.tono === "mal"
                ? "bg-destructive/10 text-destructive"
                : "escena-estacion",
            ]}
          >
            <span class="min-w-0 font-semibold break-all">{f.clave}</span>
            <span class="min-w-0 break-all">
              <span aria-hidden="true">
                {f.tono === "mal" ? "✕ " : f.tono === "bien" ? "✓ " : ""}
              </span>
              <span class="sr-only">
                {f.tono === "mal" ? "Problema: " : ""}
              </span>
              {f.valor}
            </span>
          </li>
        )}
      </For>
    </ul>
  );
}

export function TablaRejilla(props: { rejilla: Rejilla }) {
  return (
    <table class="w-full table-fixed border-separate border-spacing-1 text-center font-mono text-sm sm:text-lg">
      <tbody>
        <For each={props.rejilla.filas}>
          {(f) => (
            <tr>
              <th
                scope="row"
                class="w-16 px-1 text-left font-normal whitespace-nowrap text-muted-foreground sm:w-20"
              >
                {f.nombre}
              </th>
              <For each={f.celdas}>
                {(c) => (
                  <td
                    class={[
                      "rounded-lg px-0.5 py-1.5 break-all transition-colors duration-200",
                      c.tono === "oro"
                        ? "bg-gold/25 font-semibold ring-1 ring-gold"
                        : c.tono === "tenue"
                          ? "text-muted-foreground"
                          : "bg-(--glass-strong)",
                    ]}
                  >
                    {c.t}
                  </td>
                )}
              </For>
            </tr>
          )}
        </For>
      </tbody>
    </table>
  );
}

export function TirasDeTrozos(props: { bloques: readonly Bloques[] }) {
  return (
    <div class="flex flex-col gap-5">
      <For each={props.bloques}>
        {(b) => (
          <section aria-label={b.titulo} class="flex flex-col gap-1.5">
            <span class="type-caption text-muted-foreground">{b.titulo}</span>
            <ul class="m-0 flex list-none flex-wrap gap-1.5 p-0 font-mono text-base sm:text-lg">
              <For each={b.trozos}>
                {(t) => (
                  <li
                    class={[
                      "rounded-lg px-2 py-1",
                      t.nuevo
                        ? "border border-dashed border-destructive bg-destructive/10 text-destructive"
                        : "border border-transparent bg-(--glass-strong)",
                    ]}
                  >
                    {t.t}
                    <span class="sr-only">
                      {t.nuevo ? " (por enviar)" : ""}
                    </span>
                  </li>
                )}
              </For>
            </ul>
          </section>
        )}
      </For>
    </div>
  );
}
