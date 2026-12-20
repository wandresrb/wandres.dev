/** @jsxImportSource @solidjs/web */
import {
  For,
  Show,
  createEffect,
  createMemo,
  createSignal,
  onSettled,
} from "solid-js";
import type { JSX } from "@solidjs/web";
import {
  altoCeldas,
  describirCeldas,
  distribuirCeldas,
  nivelesDe,
  type Barra,
  type Celda,
  type Cuenta,
  type FotoCeldas,
} from "@lib/study/escenas/cpp-celdas";
import { reducido } from "./comun";
import { AvisoFallo, Consola, Mover } from "./cpp-memoria";
import { LateralTraza, type Traza } from "./cpp-traza";
import type { crearGraficaBarras } from "./grafica-cpp";

const NOTA: Partial<Record<Celda["estado"], string>> = {
  cola: "sin sentido",
  fuera: "fuera",
  queda: "útil",
  hueco: "sin objeto",
};

function CeldaValor(props: { celda: Celda; w: number; h: number }) {
  const nota = () => NOTA[props.celda.estado];
  return (
    <g>
      <rect
        width={props.w}
        height={props.h}
        rx="8"
        class="cpp-valor"
        data-estado={props.celda.estado}
      />
      <text
        x={props.w / 2}
        y={nota() && props.w >= 50 ? props.h / 2 - 3 : props.h / 2 + 5}
        text-anchor="middle"
        class="fill-current font-mono text-[14px] font-semibold"
        {...(props.celda.valor.length * 8.4 > props.w - 6
          ? { textLength: props.w - 8, lengthAdjust: "spacingAndGlyphs" }
          : {})}
      >
        {props.celda.valor}
      </text>
      <Show when={nota() && props.w >= 50}>
        <text
          x={props.w / 2}
          y={props.h - 7}
          text-anchor="middle"
          class="fill-muted-foreground text-[10px]"
        >
          {nota()}
        </text>
      </Show>
    </g>
  );
}

export function MapaCeldas(props: {
  foto: () => FotoCeldas;
  angosto: () => boolean;
  niveles: () => ReadonlyMap<string, number>;
  altoMin: () => number;
}) {
  const mapa = createMemo(() =>
    distribuirCeldas(props.foto(), props.angosto(), props.niveles()),
  );
  const celdas = createMemo(
    () =>
      new Map(
        props
          .foto()
          .tiras.flatMap((t) => t.celdas)
          .map((c) => [c.id, c]),
      ),
  );
  return (
    <svg
      role="img"
      aria-label={describirCeldas(props.foto())}
      viewBox={`0 0 ${mapa().ancho} ${Math.max(mapa().alto, props.altoMin())}`}
      class="h-auto w-full text-foreground"
    >
      <For each={mapa().tiras.map((t) => t.id)}>
        {(id) => {
          const t = () => mapa().tiras.find((x) => x.id === id);
          return (
            <Show when={t()}>
              <text
                x="10"
                y={t()!.rect.y + 16}
                class="fill-muted-foreground font-mono text-[12px]"
                {...(t()!.titulo.length * 7.3 > mapa().ancho - 20
                  ? {
                      textLength: mapa().ancho - 20,
                      lengthAdjust: "spacingAndGlyphs",
                    }
                  : {})}
              >
                {t()!.titulo}
              </text>
              <Show when={t()!.fin}>
                <rect
                  x={t()!.fin!.x}
                  y={t()!.fin!.y}
                  width={t()!.fin!.w}
                  height={t()!.fin!.h}
                  rx="8"
                  class="cpp-fin"
                />
              </Show>
              <For each={[...t()!.celdas.keys()]}>
                {(c) => (
                  <Show when={t()!.celdas.get(c) && celdas().get(c)}>
                    <Mover x={t()!.celdas.get(c)!.x} y={t()!.celdas.get(c)!.y}>
                      <CeldaValor
                        celda={celdas().get(c)!}
                        w={t()!.celdas.get(c)!.w}
                        h={t()!.celdas.get(c)!.h}
                      />
                    </Mover>
                  </Show>
                )}
              </For>
              <For each={t()!.marcas.map((m) => m.id)}>
                {(m) => {
                  const e = () => t()?.marcas.find((x) => x.id === m);
                  return (
                    <Show when={e()}>
                      <Mover x={e()!.rect.x} y={e()!.rect.y}>
                        <rect
                          width={e()!.rect.w}
                          height={e()!.rect.h}
                          rx="6"
                          class="cpp-marca"
                          data-mala={e()!.mala ? "" : undefined}
                        />
                        <text
                          x={e()!.rect.w / 2}
                          y="13"
                          text-anchor="middle"
                          class="fill-current font-mono text-[12px]"
                        >
                          {e()!.nombre}
                        </text>
                        <line
                          x1={e()!.punta.x - e()!.rect.x}
                          y1={e()!.rect.h}
                          x2={e()!.punta.x - e()!.rect.x}
                          y2={e()!.punta.y - e()!.rect.y}
                          class="cpp-marca-linea"
                        />
                      </Mover>
                    </Show>
                  );
                }}
              </For>
            </Show>
          );
        }}
      </For>
    </svg>
  );
}

function Cuentas(props: { lista: () => readonly Cuenta[] }) {
  return (
    <Show when={props.lista().length}>
      <dl class="m-0 flex flex-wrap gap-2">
        <For each={props.lista()}>
          {(c) => (
            <div class="cpp-celda flex min-w-24 flex-col items-center rounded-xl px-3 py-1">
              <dt class="type-caption text-muted-foreground">{c.nombre}</dt>
              <dd class="m-0 font-mono text-lg font-semibold">{c.valor}</dd>
            </div>
          )}
        </For>
      </dl>
    </Show>
  );
}

function Barras(props: {
  lista: () => readonly Barra[];
  todas: () => readonly Barra[];
}) {
  let lienzo: HTMLDivElement | undefined;
  const [grafica, setGrafica] =
    createSignal<ReturnType<typeof crearGraficaBarras>>();
  createEffect(
    () => {
      const g = grafica();
      return g ? { g, lista: props.lista(), todas: props.todas() } : undefined;
    },
    (v) => {
      if (v) v.g.pintar({ lista: v.lista, todas: v.todas }, !reducido());
    },
  );
  onSettled(() => {
    let vivo = true;
    const observador = new ResizeObserver(() => grafica()?.medir());
    observador.observe(lienzo!);
    const tema = new MutationObserver(() => grafica()?.retintar());
    tema.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "data-theme"],
    });
    void import("./grafica-cpp").then(({ crearGraficaBarras }) => {
      if (vivo) setGrafica(crearGraficaBarras(lienzo!));
    });
    return () => {
      vivo = false;
      observador.disconnect();
      tema.disconnect();
      grafica()?.cerrar();
    };
  });
  return (
    <div
      ref={lienzo}
      role="img"
      data-medidas=""
      aria-label={
        props
          .lista()
          .map((b) => `${b.nombre}: ${b.texto}`)
          .join(". ") || "Todavía no hay medidas."
      }
      class="h-[clamp(11rem,26dvh,16rem)] w-full"
    />
  );
}

export function EscenaCeldas(props: {
  ref: (el: HTMLDivElement) => void;
  ancla: () => HTMLElement | undefined;
  etiqueta: string;
  traza: Traza<FotoCeldas>;
  alReiniciar?: () => void;
  children?: JSX.Element;
}) {
  const t = props.traza;
  const fotos = () => t.pasos().map((p) => p.foto);
  const niveles = createMemo(() => nivelesDe(fotos(), t.angosto()));
  const alto = createMemo(() => altoCeldas(fotos(), t.angosto()));
  const medidas = createMemo(() => [
    ...new Map(
      fotos()
        .flatMap((f) => f.barras)
        .map((b) => [b.nombre, b]),
    ).values(),
  ]);
  return (
    <div
      ref={props.ref}
      tabindex="0"
      role="group"
      aria-label={props.etiqueta}
      onKeyDown={t.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 focus-ring sm:p-5"
    >
      <Show when={alto() > 0}>
        <MapaCeldas
          foto={() => t.paso().foto}
          angosto={t.angosto}
          niveles={niveles}
          altoMin={alto}
        />
      </Show>
      <Cuentas lista={() => t.paso().foto.cuentas} />
      <Show when={medidas().length}>
        <Barras lista={() => t.paso().foto.barras} todas={medidas} />
      </Show>
      <AvisoFallo fallo={() => t.paso().foto.fallo} />
      <Show when={t.pasos().some((p) => p.foto.salida.length)}>
        <Consola lineas={() => t.paso().foto.salida} />
      </Show>
      <Show when={props.children}>
        <div class="flex flex-col gap-3 border-t border-border pt-4">
          {props.children}
        </div>
      </Show>
      <LateralTraza
        ancla={props.ancla}
        traza={t}
        codigo={() => []}
        {...(props.alReiniciar && { alReiniciar: props.alReiniciar })}
      />
    </div>
  );
}
