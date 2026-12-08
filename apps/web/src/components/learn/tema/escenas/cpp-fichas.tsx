/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";
import { createMemo } from "@lib/reactivo";
import type { JSX } from "@solidjs/web";
import {
  CARACTER,
  altoFichas,
  describirFichas,
  distribuirFichas,
  type Ficha,
  type FotoFichas,
} from "@lib/study/escenas/cpp-fichas";
import { AvisoFallo, Consola, Flecha, Mover } from "./cpp-memoria";
import { LateralTraza, type Traza } from "./cpp-traza";

const ajustar = (texto: string, w: number) =>
  texto.length * CARACTER > w
    ? { textLength: w, lengthAdjust: "spacingAndGlyphs" as const }
    : {};

function TarjetaFicha(props: { ficha: Ficha; w: number; h: number }) {
  const f = () => props.ficha;
  const interior = () => props.w - 20;
  return (
    <g>
      <rect
        width={props.w}
        height={props.h}
        rx="10"
        class="cpp-ficha"
        data-estado={f().estado ?? "base"}
      />
      <text
        x="10"
        y="18"
        class="fill-current font-mono text-[12px] font-semibold"
        {...ajustar(f().titulo, interior())}
      >
        {f().titulo}
      </text>
      <For each={f().lineas ?? []}>
        {(l, k) => (
          <text
            x="10"
            y={35 + k() * 17}
            class="fill-current font-mono text-[12px]"
            {...ajustar(l, interior())}
          >
            {l}
          </text>
        )}
      </For>
      <Show when={f().etiqueta}>
        <text
          x="10"
          y={35 + (f().lineas?.length ?? 0) * 17}
          class="fill-muted-foreground text-[11px]"
        >
          {f().etiqueta}
        </text>
      </Show>
    </g>
  );
}

export function MapaFichas(props: {
  foto: () => FotoFichas;
  angosto: () => boolean;
  altoMin: () => number;
}) {
  const mapa = createMemo(() =>
    distribuirFichas(props.foto(), props.angosto()),
  );
  const fichas = createMemo(
    () =>
      new Map(
        props
          .foto()
          .zonas.flatMap((z) => z.fichas)
          .map((f) => [f.id, f]),
      ),
  );
  const ids = createMemo(() => [...fichas().keys()]);
  const r = (id: string) => mapa().fichas.get(id);
  return (
    <svg
      role="img"
      aria-label={describirFichas(props.foto())}
      viewBox={`0 0 ${mapa().ancho} ${Math.max(mapa().alto, props.altoMin())}`}
      class="h-auto w-full text-foreground"
    >
      <For each={mapa().zonas}>
        {(z) => (
          <g>
            <rect
              x={z.rect.x}
              y={z.rect.y}
              width={z.rect.w}
              height={
                props.angosto() ? z.rect.h : Math.max(z.rect.h, props.altoMin())
              }
              rx="14"
              class="cpp-zona"
            />
            <text
              x={z.rect.x + 10}
              y={z.rect.y + 17}
              class="fill-muted-foreground font-mono text-[12px]"
            >
              {z.titulo}
            </text>
          </g>
        )}
      </For>
      <For each={ids()}>
        {(id) => (
          <Show when={fichas().get(id) && r(id)}>
            <Mover x={r(id)!.x} y={r(id)!.y}>
              <TarjetaFicha
                ficha={fichas().get(id)!}
                w={r(id)!.w}
                h={r(id)!.h}
              />
            </Mover>
          </Show>
        )}
      </For>
      <For
        each={(props.foto().enlaces ?? []).filter(
          (e) => r(e.desde) && r(e.hacia),
        )}
      >
        {(e) => (
          <Flecha
            a={r(e.desde)!}
            b={r(e.hacia)!}
            angosto={props.angosto()}
            colgante={Boolean(e.roto)}
          />
        )}
      </For>
    </svg>
  );
}

export function EscenaFichas<F extends FotoFichas>(props: {
  ref: (el: HTMLDivElement) => void;
  ancla: () => HTMLElement | undefined;
  etiqueta: string;
  traza: Traza<F>;
  codigo: () => readonly string[];
  alReiniciar?: () => void;
  extra?: JSX.Element;
  children?: JSX.Element;
}) {
  const t = props.traza;
  const alto = createMemo(() =>
    altoFichas(
      t.pasos().map((p) => p.foto),
      t.angosto(),
    ),
  );
  return (
    <div
      ref={props.ref}
      tabindex="0"
      role="group"
      aria-label={props.etiqueta}
      onKeyDown={t.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 focus-ring sm:p-5"
    >
      <MapaFichas
        foto={() => t.paso().foto}
        angosto={t.angosto}
        altoMin={alto}
      />
      {props.extra}
      <AvisoFallo fallo={() => t.paso().foto.fallo} />
      <Show when={t.paso().foto.salida}>
        <Consola lineas={() => t.paso().foto.salida ?? []} />
      </Show>
      <Show when={props.children}>
        <div class="flex flex-col gap-3 border-t border-border pt-4">
          {props.children}
        </div>
      </Show>
      <LateralTraza
        ancla={props.ancla}
        traza={t}
        codigo={props.codigo}
        {...(props.alReiniciar && { alReiniciar: props.alReiniciar })}
      />
    </div>
  );
}
