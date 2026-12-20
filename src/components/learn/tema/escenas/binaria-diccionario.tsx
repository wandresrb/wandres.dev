/** @jsxImportSource @solidjs/web */
import { styled } from "@ui/solid/style";
import { For, Show, createMemo } from "solid-js";
import {
  guionInsertar,
  guionRango,
  type FilaBitacora,
  type PasoDic,
} from "@lib/study/escenas/diccionario-ordenado";
import { Cinta, Dato, ESCENARIO, lineasDe, usarAngosto } from "./binaria-cinta";
import { Lateral } from "./comun";
import { Decir, usarRecorrido } from "./ed-recorrido";

function Medidor(props: {
  nombre: string;
  valor: number;
  mayor: number;
  dorado?: boolean;
}) {
  return (
    <div class="flex flex-col gap-1">
      <div class="flex justify-between gap-2 type-caption">
        <span class="text-muted-foreground">{props.nombre}</span>
        <span class="font-mono font-semibold">{props.valor}</span>
      </div>
      <div class="progreso-pista h-2.5 overflow-hidden rounded-full">
        <div
          class={[
            "h-full rounded-full transition-[width] duration-500",
            props.dorado ? "progreso-hecho" : "bg-foreground/60",
          ]}
          ref={styled(() => ({
            width: `${(props.valor / Math.max(1, props.mayor)) * 100}%`,
          }))}
        />
      </div>
    </div>
  );
}

export function Bitacora(props: { filas: readonly FilaBitacora[] }) {
  return (
    <table class="w-full text-left font-mono text-sm">
      <caption class="sr-only">
        Las operaciones hechas, lo que comparó y lo que movió cada una.
      </caption>
      <thead class="type-caption text-muted-foreground">
        <tr>
          <th scope="col" class="px-2 py-1 font-normal">
            operación
          </th>
          <th scope="col" class="px-2 py-1 text-right font-normal">
            comparó
          </th>
          <th scope="col" class="px-2 py-1 text-right font-normal">
            movió
          </th>
        </tr>
      </thead>
      <tbody>
        <For each={props.filas.slice(-5)}>
          {(f) => (
            <tr class="border-t border-border">
              <td class="px-2 py-1">{f.op}</td>
              <td class="px-2 py-1 text-right">{f.comparaciones}</td>
              <td class="px-2 py-1 text-right">{f.movidos}</td>
            </tr>
          )}
        </For>
      </tbody>
    </table>
  );
}

const GUIONES = { insertar: guionInsertar, rango: guionRango };

export function EscenaDiccionario(props: { capitulo: "insertar" | "rango" }) {
  let raiz: HTMLDivElement | undefined;
  const r = usarRecorrido<PasoDic>({
    raiz: () => raiz,
    inicial: GUIONES[props.capitulo],
    tiempo: 1600,
  });
  const angosto = usarAngosto(() => raiz);
  const visto = createMemo(() =>
    r.espera() ? (r.pasos()[r.i() - 1] ?? r.paso()) : r.paso(),
  );
  const mayor = () =>
    Math.max(5, visto().comparaciones ?? 0, visto().movidos ?? 0);
  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <Show
        when={props.capitulo === "insertar"}
        fallback={
          <div class="grid grid-cols-2 gap-1.5 sm:gap-2">
            <Dato nombre="rango" valor="de 10 a 20" />
            <Dato
              nombre="comparaciones"
              valor={String(visto().comparaciones ?? 0)}
              activa
            />
          </div>
        }
      >
        <div class="grid gap-3 sm:grid-cols-2">
          <Medidor
            nombre="Encontrar el sitio: comparaciones"
            valor={visto().comparaciones ?? 0}
            mayor={mayor()}
          />
          <Medidor
            nombre="Hacerlo: valores movidos"
            valor={visto().movidos ?? 0}
            mayor={mayor()}
            dorado
          />
        </div>
      </Show>
      <div class={ESCENARIO}>
        <Cinta paso={visto} angosto={angosto} />
      </div>
      <Show when={props.capitulo === "insertar" && visto().bitacora.length}>
        <Bitacora filas={visto().bitacora} />
      </Show>
      <Lateral
        ancla={() => raiz}
        codigo={() => lineasDe(visto(), Boolean(r.espera()))}
      >
        <Decir recorrido={r} />
      </Lateral>
    </div>
  );
}
