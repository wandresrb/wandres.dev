/** @jsxImportSource @solidjs/web */
import { Show, createEffect } from "solid-js";
import { createSignal } from "@lib/reactivo";
import type { PasoP } from "@lib/study/escenas/persistente-foto";
import {
  guionCamino,
  guionEjemplo,
  guionEscala,
  guionObvios,
  guionProblema,
  guionSitio,
} from "@lib/study/escenas/persistente-guiones";
import {
  guionDeshacer,
  guionLiberar,
  guionRompe,
  guionSeguro,
  guionUsos,
} from "@lib/study/escenas/persistente-guiones-vida";
import { Lateral } from "./comun";
import { Datos, Lienzo, Tabla } from "./crecimiento-piezas";
import { Decir, usarRecorrido, type Recorrido } from "./ed-recorrido";
import { Arbol } from "./persistente-arbol";
import { EscenaLibre } from "./persistente-libre";
import { Tarjetas } from "./segmento-piezas";
import { usarAngosto } from "./segmento-tablero";

const GUIONES = {
  problema: guionProblema,
  obvios: guionObvios,
  camino: guionCamino,
  escala: guionEscala,
  ejemplo: guionEjemplo,
  liberar: guionLiberar,
  seguro: guionSeguro,
  deshacer: guionDeshacer,
  rompe: guionRompe,
  usos: guionUsos,
} satisfies Record<string, () => PasoP[]>;

export type Capitulo = keyof typeof GUIONES | "sitio" | "libre";

const mil = (v: number) => v.toLocaleString("es", { maximumFractionDigits: 2 });

function EscenaGuion(props: { capitulo: Exclude<Capitulo, "libre"> }) {
  let raiz: HTMLDivElement | undefined;
  const c = props.capitulo;
  const [error, setError] = createSignal(true);
  const guion = (): PasoP[] =>
    c === "sitio" ? guionSitio(error()) : GUIONES[c]();
  const r: Recorrido<PasoP> = usarRecorrido<PasoP>({
    raiz: () => raiz,
    inicial: guion,
    tiempo: 1700,
    etiqueta: (): string | undefined => r.paso().etiqueta,
  });
  const angosto = usarAngosto(() => raiz);
  createEffect(
    () => error(),
    () => {
      r.poner(guion());
    },
    { defer: true },
  );
  const etiquetaMedida = () => {
    const m = r.paso().medida;
    if (!m) return "";
    const series = m.series
      .map(
        (s) =>
          `${s.nombre}: ${s.valores.map((v) => (v === null ? "—" : mil(v))).join(", ")}`,
      )
      .join(". ");
    return `Gráfica medida según ${m.ejeNombre}. ${series}.`;
  };
  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <Datos datos={r.paso().datos ?? []} />
      <Show when={c === "sitio"}>
        <label class="flex min-h-11 items-center gap-2 type-body-sm">
          <input
            type="checkbox"
            checked={error()}
            onChange={(e) => setError(e.currentTarget.checked)}
          />
          Error: copia ← a no copia nada
        </label>
      </Show>
      <Show when={r.paso().foto}>
        {(f) => <Arbol foto={f} angosto={angosto} verVersiones />}
      </Show>
      <Show when={r.paso().tarjetas} keyed>
        {(t) => <Tarjetas tarjetas={t} />}
      </Show>
      <Show when={r.paso().medida}>
        <div class="my-auto flex flex-col gap-2">
          <span class="type-caption text-muted-foreground">
            {r.paso().titulo}
          </span>
          <Lienzo medida={() => r.paso().medida!} etiqueta={etiquetaMedida} />
        </div>
      </Show>
      <Show when={r.paso().tabla} keyed>
        {(t) => (
          <div class="my-auto overflow-x-auto">
            <Tabla columnas={t.columnas} filas={t.filas} />
          </div>
        )}
      </Show>
      <Lateral ancla={() => raiz} codigo={() => r.paso().codigo ?? []}>
        <Decir recorrido={r} reiniciar={() => r.poner(guion())} />
      </Lateral>
    </div>
  );
}

export default function EscenaPersistente(props: { capitulo: Capitulo }) {
  return (
    <Show
      when={props.capitulo !== "libre" && props.capitulo}
      fallback={<EscenaLibre />}
      keyed
    >
      {(c) => <EscenaGuion capitulo={c} />}
    </Show>
  );
}
