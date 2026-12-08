/** @jsxImportSource @solidjs/web */
import { For, Show, createEffect, onSettled } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import { pasosMedida, type PasoMedida } from "@lib/study/escenas/pilas-y-colas";
import { BOTON, Lateral, PRINCIPAL } from "./comun";
import type { Medida, crearMedida } from "./ed-grafica";
import { Decir, usarRecorrido } from "./ed-recorrido";
import { Estacion } from "./piezas-pila-cola";

const TAMANOS = [400, 800, 1600, 3200] as const;

const entero = (v: number) =>
  v.toLocaleString("es", { useGrouping: "always" as never });

const CODIGO = [
  "para cada n de los tamaños:",
  "    llenar las dos colas con n valores",
  "    vaciar las dos colas",
  "    contar los valores que se movieron",
];

export default function EscenaVaciado() {
  const [mayor, setMayor] = createSignal<number>(800);
  const datos = createMemo(() => pasosMedida(mayor()));

  let raiz: HTMLDivElement | undefined;
  let lienzo: HTMLDivElement | undefined;
  const [grafica, setGrafica] = createSignal<ReturnType<typeof crearMedida>>();

  const r = usarRecorrido<PasoMedida>({
    raiz: () => raiz,
    inicial: () => datos().pasos,
    tiempo: 1000,
  });
  const visto = createMemo(() => {
    if (r.espera() && r.paso().ocultar) return r.pasos()[r.i() - 1] ?? r.paso();
    return r.paso();
  });

  const medida = createMemo((): Medida => ({
    forma: "linea",
    eje: datos().ns,
    ejeNombre: "valores en la cola",
    series: [
      { nombre: "Cola ingenua", valores: datos().ingenua, foco: true },
      { nombre: "Dos pilas", valores: datos().dosPilas },
    ],
    hasta: visto().hasta,
  }));

  onSettled(() => {
    let vivo = true;
    void import("./ed-grafica").then(({ crearMedida }) => {
      if (vivo && lienzo) setGrafica(crearMedida(lienzo));
    });
    return () => {
      vivo = false;
      grafica()?.destruir();
    };
  });
  createEffect(
    () => ({ g: grafica(), m: medida() }),
    ({ g, m }) => {
      g?.pintar(m);
    },
  );

  const elegir = (n: number) => {
    setMayor(n);
    r.poner(pasosMedida(n, { predecir: false }).pasos);
  };

  const ultimo = () => r.i() === r.pasos().length - 1;
  const veces = () => {
    const v = visto();
    return v.dosPilas ? Math.round(v.ingenua / v.dosPilas) : 0;
  };

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="grid grid-cols-2 gap-1.5 sm:grid-cols-4 sm:gap-2">
        <Estacion nombre="valores" valor={entero(visto().n)} />
        <Estacion
          nombre="movió la ingenua"
          valor={entero(visto().ingenua)}
          activa
        />
        <Estacion nombre="movió dos pilas" valor={entero(visto().dosPilas)} />
        <Estacion nombre="diferencia" valor={`${veces()} veces`} />
      </div>

      <div
        ref={lienzo}
        role="img"
        aria-label={`Valores movidos al vaciar cada cola. Con ${entero(visto().n)} valores, la ingenua movió ${entero(visto().ingenua)} y la de dos pilas ${entero(visto().dosPilas)}. Los datos están en la tabla de abajo.`}
        class="h-[clamp(15rem,42dvh,28rem)] w-full"
      />

      <div class="overflow-x-auto">
        <table class="w-full text-left font-mono text-sm">
          <caption class="sr-only">
            Valores movidos al vaciar cada cola, por tamaño, hasta el punto
            medido ahora.
          </caption>
          <thead class="type-caption text-muted-foreground">
            <tr>
              <th scope="col" class="px-2 py-1 font-normal">
                Valores
              </th>
              <th scope="col" class="px-2 py-1 font-normal">
                Ingenua
              </th>
              <th scope="col" class="px-2 py-1 font-normal">
                Dos pilas
              </th>
            </tr>
          </thead>
          <tbody>
            <For
              each={datos()
                .ns.map((n, k) => ({
                  n,
                  a: datos().ingenua[k]!,
                  b: datos().dosPilas[k]!,
                }))
                .slice(Math.max(0, visto().hasta - 3), visto().hasta)}
            >
              {(f) => (
                <tr class="border-t border-border">
                  <td class="px-2 py-1">{entero(f.n)}</td>
                  <td class="px-2 py-1">{entero(f.a)}</td>
                  <td class="px-2 py-1">{entero(f.b)}</td>
                </tr>
              )}
            </For>
          </tbody>
        </table>
      </div>

      <Show when={ultimo()}>
        <fieldset class="m-0 flex flex-col gap-2 border-t border-border p-0 pt-4">
          <legend class="contents type-caption">
            Mide de nuevo, hasta otro tamaño:
          </legend>
          <div class="flex flex-wrap gap-2">
            <For each={TAMANOS}>
              {(n) => (
                <button
                  type="button"
                  aria-pressed={mayor() === n ? "true" : "false"}
                  class={mayor() === n ? PRINCIPAL : BOTON}
                  onClick={() => elegir(n)}
                >
                  {entero(n)}
                </button>
              )}
            </For>
          </div>
        </fieldset>
      </Show>

      <Lateral
        ancla={() => raiz}
        codigo={() => CODIGO.map((texto, k) => ({ texto, activa: k === 3 }))}
      >
        <Decir recorrido={r} />
      </Lateral>
    </div>
  );
}
