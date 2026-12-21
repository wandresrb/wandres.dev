/** @jsxImportSource @solidjs/web */
import { For, Show, createMemo, createSignal } from "solid-js";
import {
  ESTRUCTURAS,
  NOMBRE_LARGO,
  medirCostos,
} from "@lib/study/escenas/elegir-la-estructura";
import {
  COLUMNAS,
  PROMESAS,
  guionTabla,
  type Columna,
  type PasoTabla,
} from "@lib/study/escenas/elegir-la-estructura-guiones-decidir";
import { BOTON, Lateral, PRINCIPAL } from "./comun";
import { Decir, usarRecorrido } from "./ed-recorrido";
import { usarAngosto } from "./segmento-tablero";

const TAMANOS = [100, 500, 1000, 2000, 5000];

const numero = (v: number) => v.toLocaleString("es");

export function EscenaTablaViva() {
  let raiz: HTMLDivElement | undefined;
  const r = usarRecorrido<PasoTabla>({
    raiz: () => raiz,
    inicial: guionTabla,
    tiempo: 2600,
  });
  const angosto = usarAngosto(() => raiz);
  const [k, setK] = createSignal(2);
  const [unaColumna, setUnaColumna] = createSignal<Columna>("buscar");
  const n = () => TAMANOS[k()]!;
  const filas = createMemo(() => medirCostos(n()));
  const columnaFoco = () => r.paso().columna;
  const filaFoco = () => r.paso().fila;
  const visibles = () =>
    angosto()
      ? COLUMNAS.filter((c) => c.id === (columnaFoco() ?? unaColumna()))
      : COLUMNAS;
  const fila = (e: (typeof ESTRUCTURAS)[number]) =>
    filas().find((f) => f.estructura === e)!;
  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <label class="flex min-h-11 items-center gap-3 type-caption text-muted-foreground">
        <span class="shrink-0">Claves</span>
        <input
          type="range"
          min="0"
          max={TAMANOS.length - 1}
          step="1"
          value={k()}
          aria-valuetext={numero(n())}
          class="min-w-0 flex-1 accent-(--gold)"
          onInput={(e) => setK(e.currentTarget.valueAsNumber)}
        />
        <span class="w-12 shrink-0 text-right font-mono text-foreground">
          {numero(n())}
        </span>
      </label>
      <Show when={angosto() && !columnaFoco()}>
        <div role="group" aria-label="Columna" class="flex flex-wrap gap-1.5">
          <For each={COLUMNAS}>
            {(c) => (
              <button
                type="button"
                aria-pressed={unaColumna() === c.id ? "true" : "false"}
                class={unaColumna() === c.id ? PRINCIPAL : BOTON}
                onClick={() => setUnaColumna(c.id)}
              >
                {c.nombre}
              </button>
            )}
          </For>
        </div>
      </Show>
      <table class="w-full border-separate border-spacing-y-1 text-left">
        <caption class="sr-only">
          Costo de cada operación: la promesa y los pasos contados con {n()}{" "}
          claves.
        </caption>
        <thead>
          <tr class="type-caption text-muted-foreground">
            <th scope="col" class="px-2 font-normal">
              Estructura
            </th>
            <For each={visibles()}>
              {(c) => (
                <th scope="col" class="px-2 font-normal">
                  {c.nombre}
                </th>
              )}
            </For>
            <th scope="col" class="px-2 font-normal">
              Condición
            </th>
          </tr>
        </thead>
        <tbody>
          <For each={ESTRUCTURAS}>
            {(e) => (
              <tr>
                <th
                  scope="row"
                  class={[
                    "rounded-l-xl px-2 py-1.5 text-xs font-normal sm:text-sm",
                    filaFoco() === e ? "font-semibold" : "",
                  ]}
                >
                  {NOMBRE_LARGO[e]}
                </th>
                <For each={visibles()}>
                  {(c) => {
                    const foco = () =>
                      filaFoco() === e && columnaFoco() === c.id;
                    return (
                      <td
                        data-activa={foco() ? "" : undefined}
                        class={[
                          "escena-estacion rounded-lg px-2 py-1.5",
                          columnaFoco() === c.id || filaFoco() === e
                            ? ""
                            : "opacity-80",
                        ]}
                      >
                        <span class="block whitespace-nowrap type-caption text-muted-foreground">
                          {PROMESAS[e][c.id]}
                        </span>
                        <span class="block font-mono text-sm font-semibold">
                          {numero(fila(e)[c.id])}
                        </span>
                      </td>
                    );
                  }}
                </For>
                <td class="px-2 py-1.5 type-caption text-muted-foreground">
                  {PROMESAS[e].condicion}
                </td>
              </tr>
            )}
          </For>
        </tbody>
      </table>
      <p class="m-0 type-caption text-muted-foreground">
        Arriba, la promesa. Abajo, los pasos contados de media. k = 10 en el
        rango.
      </p>
      <Lateral ancla={() => raiz} codigo={() => r.paso().codigo}>
        <Decir recorrido={r} />
      </Lateral>
    </div>
  );
}
