/** @jsxImportSource @solidjs/web */
import { For, createEffect, onSettled } from "solid-js";
import { createSignal } from "@lib/reactivo";
import {
  MEDIDAS,
  TAMANOS,
  pasosBuscar,
  pasosRecorrer,
  type FotoCosto,
} from "@lib/study/escenas/cpp-contenedores";
import { reducido } from "./comun";
import { LateralTraza, usarTraza } from "./cpp-traza";
import type { crearGraficaCpp } from "./grafica-cpp";

export type Capitulo = "recorrer" | "buscar";

const miles = (n: number) => n.toLocaleString("es");

export default function EscenaCostoMedido(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  let lienzo: HTMLDivElement | undefined;
  const inicial = () =>
    props.capitulo === "recorrer" ? pasosRecorrer() : pasosBuscar();
  const t = usarTraza<FotoCosto>({ ancla: () => raiz, inicial });
  const [grafica, setGrafica] =
    createSignal<ReturnType<typeof crearGraficaCpp>>();
  const medida = () => MEDIDAS[props.capitulo];

  createEffect(
    () => ({
      g: grafica(),
      series: medida().series,
      visibles: t.paso().foto.visibles,
    }),
    ({ g, series, visibles }) => {
      if (!g) return;
      g.pintar(
        {
          etiquetas: TAMANOS.map(miles),
          series,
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
      aria-label={medida().titulo}
      onKeyDown={t.teclas}
      class="escena vidrio not-prose flex flex-col gap-3 p-3 focus-ring sm:p-5"
    >
      <p class="m-0 type-caption text-muted-foreground">
        {medida().titulo}, con un eje que sube de 10 en 10
      </p>
      <div
        ref={lienzo}
        role="img"
        aria-label={`${medida().titulo}. Los datos están en la tabla de abajo.`}
        class="h-[clamp(14rem,32dvh,22rem)] w-full"
      />
      <details class="type-body-sm">
        <summary class="min-h-11 cursor-pointer content-center focus-ring">
          Ver las medidas
        </summary>
        <div class="overflow-x-auto">
          <table class="w-full text-right font-mono text-xs">
            <thead>
              <tr>
                <th scope="col" class="text-left font-normal">
                  elementos
                </th>
                <For each={medida().series}>
                  {(s) => (
                    <th scope="col" class="px-1 font-normal">
                      {s.nombre}
                    </th>
                  )}
                </For>
              </tr>
            </thead>
            <tbody>
              <For each={TAMANOS}>
                {(n, k) => (
                  <tr>
                    <th scope="row" class="text-left font-normal">
                      {miles(n)}
                    </th>
                    <For each={medida().series}>
                      {(s) => <td class="px-1">{s.valores[k()]}</td>}
                    </For>
                  </tr>
                )}
              </For>
            </tbody>
          </table>
        </div>
      </details>
      <LateralTraza ancla={() => raiz} traza={t} codigo={() => []} />
    </div>
  );
}
