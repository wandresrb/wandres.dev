/** @jsxImportSource @solidjs/web */
import { gsap } from "gsap";
import {
  For,
  Show,
  createEffect,
  createMemo,
  createSignal,
  onSettled,
} from "solid-js";
import type { Pagina, Tira, Torres } from "@lib/study/escenas/b-tree-foto";
import { mil } from "@lib/study/escenas/b-tree-foto";
import { reducido } from "./comun";

export function usarAngosto(raiz: () => HTMLElement | undefined) {
  const [angosto, setAngosto] = createSignal(false);
  onSettled(() => {
    const el = raiz();
    if (!el) return;
    const medir = () =>
      setAngosto(
        el.clientWidth
          ? el.clientWidth < 620
          : document.documentElement.clientWidth < 620,
      );
    medir();
    const observador = new ResizeObserver(medir);
    observador.observe(el);
    return () => observador.disconnect();
  });
  return angosto;
}

export function ContadorDisco(props: {
  valor: number;
  rotulo?: string;
  nota?: string | undefined;
}) {
  let numero: HTMLSpanElement | undefined;
  createEffect(
    () => props.valor,
    (v, antes) => {
      if (!numero || reducido() || antes === undefined || v <= antes) return;
      gsap.fromTo(
        numero,
        { scale: 1.28 },
        { scale: 1, duration: 0.4, ease: "back.out(2)" },
      );
    },
  );
  return (
    <div
      data-activa={props.valor > 0 ? "" : undefined}
      class="escena-estacion flex items-center justify-between gap-3 rounded-2xl px-4 py-2 sm:py-3"
    >
      <div class="flex min-w-0 flex-col">
        <span class="type-label">{props.rotulo ?? "Lecturas de disco"}</span>
        <Show when={props.nota}>
          <span class="type-caption text-muted-foreground">{props.nota}</span>
        </Show>
      </div>
      <span
        ref={numero}
        class="inline-block shrink-0 font-mono text-4xl leading-none font-bold sm:text-6xl"
      >
        {mil(props.valor)}
      </span>
    </div>
  );
}

export function TiraVista(props: { t: Tira; angosto: boolean }) {
  const columnas = () => (props.angosto ? 8 : 16);
  const lado = () => (props.angosto ? 40 : 44);
  const anchoSvg = () => columnas() * lado();
  const filas = () => Math.ceil(props.t.total / columnas());
  const cuantos = () => Array.from({ length: props.t.total }, (_, i) => i);
  const orden = createMemo(() => {
    const m = new Map<number, number>();
    props.t.leidos.forEach((b, i) => m.set(b, i + 1));
    return m;
  });
  const leidos = () => new Set(props.t.leidos);
  let cabezal: SVGRectElement | undefined;
  const lugar = (i: number) => ({
    x: (i % columnas()) * lado() + 1,
    y: Math.floor(i / columnas()) * lado() + 1,
  });
  createEffect(
    () => {
      const i = props.t.actual;
      return i === undefined ? undefined : lugar(i);
    },
    (destino) => {
      if (!cabezal || destino === undefined) return;
      if (reducido()) gsap.set(cabezal, destino);
      else
        gsap.to(cabezal, {
          ...destino,
          duration: 0.45,
          ease: "power2.inOut",
        });
    },
  );
  return (
    <figure class="m-0 my-auto flex flex-col gap-2">
      <svg
        role="img"
        aria-label={`Disco de ${props.t.total} bloques, ${leidos().size} leídos.`}
        viewBox={`0 0 ${anchoSvg()} ${filas() * lado()}`}
        class="mx-auto h-auto w-full"
      >
        <For each={cuantos()}>
          {(i) => {
            const x = () => (i % columnas()) * lado();
            const y = () => Math.floor(i / columnas()) * lado();
            return (
              <g>
                <rect
                  x={x() + 3}
                  y={y() + 3}
                  width={lado() - 6}
                  height={lado() - 6}
                  rx={6}
                  stroke-width={1.25}
                  data-foco={props.t.actual === i ? "" : undefined}
                  class={[
                    "escena-cubeta transition-colors duration-200",
                    {
                      "fill-foreground/45! stroke-foreground/60!":
                        leidos().has(i) && props.t.actual !== i,
                    },
                  ]}
                />
                <Show when={orden().has(i)}>
                  <text
                    x={x() + lado() / 2}
                    y={y() + lado() / 2}
                    text-anchor="middle"
                    dominant-baseline="central"
                    class={[
                      "pointer-events-none font-mono text-[13px] font-semibold",
                      props.t.actual === i
                        ? "fill-foreground"
                        : "fill-background",
                    ]}
                  >
                    {orden().get(i)}
                  </text>
                </Show>
              </g>
            );
          }}
        </For>
        <Show when={props.t.actual !== undefined}>
          <rect
            ref={cabezal}
            width={lado() - 2}
            height={lado() - 2}
            rx={8}
            fill="none"
            stroke-width={3}
            class="stroke-gold"
          />
        </Show>
      </svg>
      <figcaption class="type-caption text-muted-foreground">
        {props.t.pie ??
          "Cada casilla es un bloque. El número dice en qué orden se leyó."}
      </figcaption>
    </figure>
  );
}

export function PaginaVista(props: { p: Pagina; angosto: boolean }) {
  const columnas = () => {
    const base =
      props.p.celdas > 300
        ? props.angosto
          ? 34
          : 64
        : props.angosto
          ? 16
          : 32;
    return base;
  };
  const lado = () => 340 / 34;
  const filas = () => Math.ceil(props.p.celdas / columnas());
  const cuantas = () => Array.from({ length: props.p.celdas }, (_, i) => i);
  const foco = () => new Set(props.p.foco ?? []);
  const fuera = (i: number) =>
    props.p.tramo ? i < props.p.tramo[0] || i >= props.p.tramo[1] : false;
  return (
    <figure class="m-0 my-auto flex flex-col gap-2">
      <svg
        role="img"
        aria-label={`Página de ${mil(props.p.celdas * 16)} bytes: ${props.p.pie}.`}
        viewBox={`0 0 ${columnas() * lado()} ${filas() * lado()}`}
        class="mx-auto h-auto max-h-[46dvh] w-full"
      >
        <For each={cuantas()}>
          {(i) => (
            <rect
              x={(i % columnas()) * lado() + 1}
              y={Math.floor(i / columnas()) * lado() + 1}
              width={lado() - 2}
              height={lado() - 2}
              rx={1.5}
              stroke-width={0.75}
              class={[
                "transition-colors duration-200",
                foco().has(i)
                  ? "fill-gold stroke-gold"
                  : i < props.p.llenas
                    ? fuera(i)
                      ? "fill-foreground/15 stroke-transparent"
                      : "fill-foreground/55 stroke-transparent"
                    : "fill-none stroke-muted-foreground/35",
              ]}
            />
          )}
        </For>
      </svg>
      <figcaption class="font-mono text-sm">{props.p.pie}</figcaption>
    </figure>
  );
}

export function TorresVista(props: { t: Torres; angosto: boolean }) {
  const piso = 13;
  const alto = () => props.t.binario * piso + 26;
  const ancho = () => (props.angosto ? 340 : 760);
  const xB = () => (props.angosto ? 60 : 170);
  const xA = () => (props.angosto ? 150 : 340);
  const anchoA = () => (props.angosto ? 180 : 380);
  const pisos = (n: number) => Array.from({ length: n }, (_, i) => i);
  const base = () => alto() - 22;
  const cache = () => props.t.enCache ?? 0;
  return (
    <svg
      role="img"
      aria-label={`Árbol binario de ${props.t.binario} niveles contra árbol de ${mil(props.t.hijos)} hijos con ${props.t.ancho} niveles.`}
      viewBox={`0 0 ${ancho()} ${alto()}`}
      class="mx-auto my-auto block h-auto max-h-[38dvh] w-full"
    >
      <For each={pisos(props.t.binario)}>
        {(i) => (
          <rect
            x={xB() - 20}
            y={base() - (i + 1) * piso + 1.5}
            width={40}
            height={piso - 3}
            rx={2.5}
            class="fill-foreground/40"
          />
        )}
      </For>
      <For each={pisos(props.t.ancho)}>
        {(i) => (
          <rect
            x={xA()}
            y={base() - (props.t.ancho - i) * piso + 1.5}
            width={anchoA()}
            height={piso - 3}
            rx={2.5}
            class={i < cache() ? "fill-foreground/25" : "fill-gold"}
          />
        )}
      </For>
      <text
        x={xB()}
        y={alto() - 6}
        text-anchor="middle"
        class="fill-foreground font-mono text-[13px] font-semibold"
      >
        binario: {props.t.binario}
      </text>
      <text
        x={xA() + anchoA() / 2}
        y={alto() - 6}
        text-anchor="middle"
        class="fill-foreground font-mono text-[13px] font-semibold"
      >
        {mil(props.t.hijos)} hijos: {props.t.ancho}
      </text>
      <Show when={cache()}>
        <text
          x={xA() + anchoA() / 2}
          y={base() - props.t.ancho * piso - 8}
          text-anchor="middle"
          class="fill-muted-foreground font-mono text-[12px]"
        >
          arriba, en memoria
        </text>
      </Show>
    </svg>
  );
}
