/** @jsxImportSource @solidjs/web */
import { For, createEffect, onSettled } from "solid-js";
import { createSignal } from "@lib/reactivo";
import {
  DISTANCIAS,
  NS_POR_SUMA,
  pasosLinea,
  type FotoLinea,
} from "@lib/study/escenas/cpp-spsc";
import { reducido } from "./comun";
import { LateralTraza, usarTraza } from "./cpp-traza";
import type { crearGraficaCpp } from "./grafica-cpp";

const SERIE = [{ id: "ns", nombre: "ns por suma", valores: NS_POR_SUMA }];

export default function EscenaLinea() {
  let raiz: HTMLDivElement | undefined;
  let lienzo: HTMLDivElement | undefined;
  const t = usarTraza<FotoLinea>({ ancla: () => raiz, inicial: pasosLinea });
  const [grafica, setGrafica] =
    createSignal<ReturnType<typeof crearGraficaCpp>>();

  createEffect(
    () => ({ g: grafica(), visibles: t.paso().foto.visibles }),
    ({ g, visibles }) => {
      g?.pintar(
        {
          etiquetas: DISTANCIAS.map(String),
          series: SERIE,
          visibles,
        },
        !reducido(),
      );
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
    void import("./grafica-cpp").then(({ crearGraficaCpp }) => {
      if (vivo) setGrafica(crearGraficaCpp(lienzo!));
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
      ref={raiz}
      tabindex="0"
      role="group"
      aria-label="Tiempo por suma según la distancia entre dos contadores"
      onKeyDown={t.teclas}
      class="escena vidrio not-prose flex flex-col gap-3 p-3 focus-ring sm:p-5"
    >
      <p class="m-0 type-caption text-muted-foreground">
        Nanosegundos por suma, según los bytes que separan los contadores
      </p>
      <div
        ref={lienzo}
        role="img"
        aria-label="Los datos están en la tabla de abajo."
        class="h-[clamp(14rem,32dvh,22rem)] w-full"
      />
      <details class="type-body-sm">
        <summary class="min-h-11 cursor-pointer content-center focus-ring">
          Ver las medidas
        </summary>
        <table class="w-full text-right font-mono text-xs">
          <thead>
            <tr>
              <th scope="col" class="text-left font-normal">
                bytes
              </th>
              <th scope="col" class="font-normal">
                ns por suma
              </th>
            </tr>
          </thead>
          <tbody>
            <For each={DISTANCIAS}>
              {(d, k) => (
                <tr>
                  <th scope="row" class="text-left font-normal">
                    {d}
                  </th>
                  <td>{NS_POR_SUMA[k()]}</td>
                </tr>
              )}
            </For>
          </tbody>
        </table>
      </details>
      <LateralTraza ancla={() => raiz} traza={t} codigo={() => []} />
    </div>
  );
}
