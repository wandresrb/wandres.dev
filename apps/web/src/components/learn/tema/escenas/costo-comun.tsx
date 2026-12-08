/** @jsxImportSource @solidjs/web */
import { For, createEffect, onSettled } from "solid-js";
import { createSignal } from "@lib/reactivo";
import { BOTON, PRINCIPAL, reducido } from "./comun";
import type { Medida, crearGraficaMedida } from "./alg-grafica";

export function LienzoMedida(props: {
  medida: () => Medida;
  clave: () => string;
  etiqueta: () => string;
}) {
  let lienzo: HTMLDivElement | undefined;
  const [grafica, setGrafica] =
    createSignal<ReturnType<typeof crearGraficaMedida>>();
  let pintada = "";

  createEffect(
    () => ({ g: grafica(), m: props.medida(), clave: props.clave() }),
    ({ g, m, clave }) => {
      if (!g) return;
      g.pintar(m, clave !== pintada, !reducido());
      pintada = clave;
    },
  );

  onSettled(() => {
    if (!lienzo) return;
    const observador = new ResizeObserver(() => grafica()?.medir());
    observador.observe(lienzo);
    const tema = new MutationObserver(() => grafica()?.retintar());
    tema.observe(document.documentElement, { attributeFilter: ["class"] });
    let vivo = true;
    void import("./alg-grafica").then(({ crearGraficaMedida }) => {
      if (vivo) setGrafica(crearGraficaMedida(lienzo!));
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
      aria-label={props.etiqueta()}
      class="h-[clamp(16rem,42dvh,26rem)] w-full"
    />
  );
}

export function Elegir<T extends string>(props: {
  etiqueta: string;
  opciones: readonly { id: T; nombre: string }[];
  actual: () => T;
  alElegir: (id: T) => void;
}) {
  return (
    <div role="group" aria-label={props.etiqueta} class="flex flex-wrap gap-2">
      <For each={props.opciones}>
        {(o) => (
          <button
            type="button"
            aria-pressed={props.actual() === o.id ? "true" : "false"}
            class={props.actual() === o.id ? PRINCIPAL : BOTON}
            onClick={() => props.alElegir(o.id)}
          >
            {o.nombre}
          </button>
        )}
      </For>
    </div>
  );
}
