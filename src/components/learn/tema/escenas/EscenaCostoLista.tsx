/** @jsxImportSource @solidjs/web */
import { For, Show, createEffect, createSignal, onSettled } from "solid-js";
import {
  TABLAS,
  guionCosto,
  type CapituloCosto,
  type PasoCosto,
} from "@lib/study/escenas/costo-lista";
import { Lateral } from "./comun";
import type { Medida, crearMedida } from "./ed-grafica";
import { Decir, usarRecorrido } from "./ed-recorrido";

export type Capitulo = CapituloCosto;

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
    ({ g, m }) => g?.pintar(m),
  );
  return (
    <div
      ref={el}
      role="img"
      aria-label={props.etiqueta()}
      class="h-[clamp(14rem,36dvh,24rem)] w-full"
    />
  );
}

export default function EscenaCostoLista(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const tabla = TABLAS[props.capitulo];
  const r = usarRecorrido<PasoCosto>({
    raiz: () => raiz,
    inicial: () => guionCosto(props.capitulo),
    tiempo: 2200,
  });

  const medidas = () => {
    const hasta = r.espera() ? r.i() - 1 : r.i();
    return new Set(
      r
        .pasos()
        .slice(0, hasta + 1)
        .map((p) => p.fila),
    );
  };
  const medida = (): Medida =>
    r.espera() ? { ...r.paso().medida, hasta: 0 } : r.paso().medida;
  const etiqueta = () => {
    if (r.espera()) return "Gráfica vacía: responde para ver la medida.";
    const m = r.paso().medida;
    const series = m.series
      .map((s) => `${s.nombre}: ${s.valores.join(", ")}`)
      .join(". ");
    return `Operaciones medidas según ${m.ejeNombre} (${m.eje.join(", ")}). ${series}.`;
  };
  const lineas = () =>
    r.paso().codigo.map((texto) => ({ texto, activa: true }));

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <Lienzo medida={medida} etiqueta={etiqueta} />

      <table class="w-full text-left text-sm">
        <caption class="sr-only">
          El costo de cada operación, a medida que se mide.
        </caption>
        <thead class="type-caption text-muted-foreground">
          <tr>
            <For each={tabla.columnas}>
              {(c) => (
                <th scope="col" class="px-2 py-1 font-normal">
                  {c}
                </th>
              )}
            </For>
          </tr>
        </thead>
        <tbody>
          <For each={tabla.filas}>
            {(fila, k) => {
              const ahora = () => !r.espera() && r.paso().fila === k();
              return (
                <tr
                  aria-current={ahora() ? "true" : undefined}
                  class={[
                    "border-t border-border transition-colors duration-200",
                    { "bg-gold/15": ahora() },
                  ]}
                >
                  <th scope="row" class="px-2 py-1.5 font-normal">
                    {fila[0]}
                  </th>
                  <For each={fila.slice(1)}>
                    {(celda) => (
                      <td class="px-2 py-1.5 font-mono">
                        <Show
                          when={medidas().has(k())}
                          fallback={
                            <span class="text-muted-foreground">
                              <span aria-hidden="true">·</span>
                              <span class="sr-only">Sin medir</span>
                            </span>
                          }
                        >
                          {celda}
                        </Show>
                      </td>
                    )}
                  </For>
                </tr>
              );
            }}
          </For>
        </tbody>
      </table>

      <Lateral ancla={() => raiz} codigo={lineas}>
        <Decir recorrido={r} />
      </Lateral>
    </div>
  );
}
