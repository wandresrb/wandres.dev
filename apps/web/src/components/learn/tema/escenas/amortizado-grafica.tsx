/** @jsxImportSource @solidjs/web */
import { For, Show, createEffect, onSettled } from "solid-js";
import { createSignal } from "@lib/reactivo";
import type { JSX } from "@solidjs/web";
import { Lateral } from "./comun";
import type { Medida, crearMedida } from "./ed-grafica";
import { Decir, usarRecorrido, type PasoBase } from "./ed-recorrido";

export const entero = (v: number) =>
  v.toLocaleString("es", { useGrouping: "always" as never });
export const uno = (v: number) =>
  v.toLocaleString("es", { maximumFractionDigits: 1 });
export const rango = (n: number) => Array.from({ length: n }, (_, i) => i + 1);

export interface Dato {
  nombre: string;
  valor: string;
  activa?: boolean;
}

export interface Tabla {
  titulo: string;
  columnas: readonly string[];
  filas: readonly (readonly string[])[];
}

export interface PasoGrafica extends PasoBase {
  medida: Medida;
  datos: readonly Dato[];
  tabla?: Tabla;
  lineas?: readonly number[];
  codigo?: readonly string[];
  abierto?: boolean;
}

function Lienzo(props: { medida: () => Medida; etiqueta: () => string }) {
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
    () => ({ g: grafica(), m: props.medida() }),
    ({ g, m }) => {
      g?.pintar(m);
    },
  );
  return (
    <div
      ref={el}
      role="img"
      aria-label={props.etiqueta()}
      class="h-[clamp(15rem,42dvh,28rem)] w-full"
    />
  );
}

export function Datos(props: { datos: readonly Dato[] }) {
  return (
    <div class="grid grid-cols-2 gap-1.5 sm:auto-cols-fr sm:grid-flow-col sm:gap-2">
      <For each={props.datos}>
        {(d) => (
          <div
            data-activa={d.activa ? "" : undefined}
            class="escena-estacion flex min-w-0 flex-col gap-0.5 rounded-2xl px-3 py-2 sm:px-4"
          >
            <span class="truncate type-caption text-muted-foreground">
              {d.nombre}
            </span>
            <span class="truncate font-mono text-base font-semibold sm:text-lg">
              {d.valor}
            </span>
          </div>
        )}
      </For>
    </div>
  );
}

function TablaDatos(props: { tabla: Tabla }) {
  return (
    <table class="block w-full overflow-x-auto text-left font-mono text-sm">
      <caption class="sr-only">{props.tabla.titulo}</caption>
      <thead class="type-caption text-muted-foreground">
        <tr>
          <For each={props.tabla.columnas}>
            {(c) => (
              <th scope="col" class="px-2 py-1 font-normal">
                {c}
              </th>
            )}
          </For>
        </tr>
      </thead>
      <tbody>
        <For each={props.tabla.filas}>
          {(f) => (
            <tr class="border-t border-border">
              <For each={f}>{(v) => <td class="px-2 py-1">{v}</td>}</For>
            </tr>
          )}
        </For>
      </tbody>
    </table>
  );
}

export function CapituloGrafica(props: {
  pasos: () => readonly PasoGrafica[];
  codigo: readonly string[];
  propia?: () => Pick<PasoGrafica, "medida" | "datos"> | undefined;
  comentario?: () => string | undefined;
  controles?: (abierto: () => boolean) => JSX.Element;
}) {
  let raiz: HTMLDivElement | undefined;
  const r = usarRecorrido<PasoGrafica>({
    raiz: () => raiz,
    inicial: props.pasos,
  });
  const abierto = () => Boolean(r.paso().abierto);
  const base = () => (r.espera() ? r.pasos()[r.i() - 1]! : r.paso());
  const vista = () => (abierto() ? (props.propia?.() ?? base()) : base());
  const tabla = () => base().tabla;
  const lineas = () =>
    (abierto() ? props.codigo : (base().codigo ?? props.codigo)).map(
      (texto, i) => ({
        texto,
        activa: !r.espera() && (base().lineas?.includes(i) ?? false),
      }),
    );
  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <Datos datos={vista().datos} />
      <Lienzo
        medida={() => vista().medida}
        etiqueta={() =>
          `Gráfica medida: ${vista()
            .datos.map((d) => `${d.nombre}, ${d.valor}`)
            .join("; ")}.`
        }
      />
      <Show when={tabla()} keyed>
        {(t) => <TablaDatos tabla={t} />}
      </Show>
      {props.controles?.(abierto)}
      <Lateral ancla={() => raiz} codigo={lineas}>
        <Decir recorrido={r} />
        <Show when={abierto() && props.comentario?.()}>
          <p class="m-0 type-body-sm text-muted-foreground">
            {props.comentario?.()}
          </p>
        </Show>
      </Lateral>
    </div>
  );
}
