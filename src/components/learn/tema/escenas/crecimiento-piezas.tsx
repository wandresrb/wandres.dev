/** @jsxImportSource @solidjs/web */
import { styled } from "@ui/solid/style";
import { For, Show, createEffect, createSignal, onSettled } from "solid-js";
import type {
  FilaBarra,
  Tarjeta,
} from "@lib/study/escenas/crecimiento-guiones";
import type { Dato } from "@lib/study/escenas/crecimiento-tipos";
import type { Medida, crearMedida } from "./ed-grafica";
import { Estacion } from "./piezas-pila-cola";

const PUNTO = 12;
const PUNTO_MAXIMO = 36;

function Puntos(props: { t: Tarjeta }) {
  const filas = () => Math.ceil(props.t.puntos / props.t.columnas);
  const lista = () => Array.from({ length: props.t.puntos }, (_, k) => k);
  return (
    <svg
      role="img"
      aria-label={`${props.t.llenos} de ${props.t.puntos} puntos.`}
      viewBox={`0 0 ${props.t.columnas * PUNTO} ${filas() * PUNTO}`}
      class="mx-auto h-auto w-full"
      ref={styled(() => ({
        maxWidth: `${props.t.columnas * PUNTO_MAXIMO}px`,
      }))}
    >
      <For each={lista()}>
        {(k) => (
          <circle
            cx={(k % props.t.columnas) * PUNTO + PUNTO / 2}
            cy={Math.floor(k / props.t.columnas) * PUNTO + PUNTO / 2}
            r="4.2"
            stroke-width="0.75"
            class={[
              "transition-colors duration-200",
              k >= props.t.llenos
                ? "fill-none stroke-border"
                : props.t.activa
                  ? "fill-gold stroke-gold"
                  : "fill-foreground/60 stroke-transparent",
            ]}
          />
        )}
      </For>
    </svg>
  );
}

export function TarjetaPuntos(props: { t: Tarjeta; unidad: string }) {
  return (
    <section
      aria-label={props.t.titulo}
      data-activa={props.t.activa ? "" : undefined}
      class="escena-estacion flex flex-col gap-3 rounded-2xl p-3 sm:p-4"
    >
      <div class="flex items-start justify-between gap-3">
        <div class="flex min-w-0 flex-col">
          <span class="font-semibold">{props.t.titulo}</span>
          <span class="type-caption text-muted-foreground">
            {props.t.detalle}
          </span>
        </div>
        <div class="flex shrink-0 flex-col items-end">
          <span class="font-mono text-xl font-semibold">
            {props.t.pasos?.toLocaleString("es") ?? "·"}
          </span>
          <span class="type-caption text-muted-foreground">{props.unidad}</span>
        </div>
      </div>
      <Puntos t={props.t} />
      <Show when={props.t.escala}>
        <span class="type-caption text-muted-foreground">{props.t.escala}</span>
      </Show>
    </section>
  );
}

export function Datos(props: { datos: readonly Dato[] }) {
  return (
    <Show when={props.datos.length}>
      <div class="grid auto-cols-fr grid-flow-col gap-1.5 sm:gap-2">
        <For each={props.datos}>
          {(d) => (
            <Estacion
              nombre={d.nombre}
              valor={d.valor}
              activa={Boolean(d.activa)}
            />
          )}
        </For>
      </div>
    </Show>
  );
}

export function Barras(props: { titulo: string; filas: readonly FilaBarra[] }) {
  const mayor = () => Math.max(1, ...props.filas.map((f) => f.valor));
  return (
    <div class="flex flex-1 flex-col justify-center gap-3">
      <span class="type-caption text-muted-foreground">{props.titulo}</span>
      <ul class="m-0 flex list-none flex-col gap-3 p-0">
        <For each={props.filas}>
          {(f) => (
            <li class="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] items-center gap-2 sm:grid-cols-[minmax(0,14rem)_minmax(0,1fr)]">
              <span class="min-w-0 truncate font-mono text-xs sm:text-sm">
                {f.nombre}
              </span>
              <div class="flex min-w-0 items-center gap-2">
                <div class="min-w-0 flex-1">
                  <div
                    class={[
                      "h-5 rounded-full transition-[width] duration-500",
                      f.foco ? "bg-gold" : "bg-foreground/40",
                    ]}
                    ref={styled(() => ({
                      width: `${f.valor ? Math.max(1.5, (f.valor / mayor()) * 100) : 0}%`,
                    }))}
                  />
                </div>
                <span class="shrink-0 text-right font-mono text-sm font-semibold">
                  {f.rotulo ?? f.valor.toLocaleString("es")}
                </span>
              </div>
            </li>
          )}
        </For>
      </ul>
    </div>
  );
}

export function Lienzo(props: {
  medida: () => Medida;
  etiqueta: () => string;
  bajo?: boolean;
}) {
  let el: HTMLDivElement | undefined;
  const [grafica, setGrafica] = createSignal<ReturnType<typeof crearMedida>>();
  onSettled(() => {
    let vivo = true;
    void import("./ed-grafica").then(({ crearMedida }) => {
      if (vivo && el) setGrafica(crearMedida(el));
    });
    return () => {
      vivo = false;
      grafica()?.destruir();
    };
  });
  createEffect(
    () => [grafica(), props.medida()] as const,
    ([g, m]) => {
      g?.pintar(m);
    },
  );
  return (
    <div
      ref={el}
      role="img"
      aria-label={props.etiqueta()}
      class={[
        "w-full",
        props.bajo
          ? "h-[clamp(11rem,28dvh,16rem)]"
          : "h-[clamp(14rem,38dvh,24rem)]",
      ]}
    />
  );
}

export function Tabla(props: {
  columnas: readonly string[];
  filas: readonly (readonly string[])[];
}) {
  return (
    <table class="w-full text-left text-sm">
      <thead class="type-caption text-muted-foreground">
        <tr>
          <For each={props.columnas}>
            {(c) => (
              <th scope="col" class="px-2 py-1 font-normal">
                {c}
              </th>
            )}
          </For>
        </tr>
      </thead>
      <tbody>
        <For each={props.filas}>
          {(f) => (
            <tr class="border-t border-border">
              <th scope="row" class="px-2 py-1.5 font-mono text-xs font-normal">
                {f[0]}
              </th>
              <For each={f.slice(1)}>
                {(c) => <td class="px-2 py-1.5 text-sm">{c}</td>}
              </For>
            </tr>
          )}
        </For>
      </tbody>
    </table>
  );
}
