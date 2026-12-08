/** @jsxImportSource @solidjs/web */
import { Show, createEffect } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import type { PasoS } from "@lib/study/escenas/sucintas-foto";
import {
  guionComprimir,
  guionMinimo,
  guionProblema,
} from "@lib/study/escenas/sucintas-guiones";
import {
  guionArbol,
  guionNavegar,
} from "@lib/study/escenas/sucintas-guiones-arbol";
import {
  guionCostos,
  guionLlevar,
  guionPrecio,
  guionRompe,
  guionUsos,
} from "@lib/study/escenas/sucintas-guiones-cierre";
import {
  guionConstante,
  guionExtra,
  guionPalabra,
  guionSelect,
} from "@lib/study/escenas/sucintas-guiones-directorio";
import {
  guionConsultas,
  guionDisperso,
  guionPreguntas,
} from "@lib/study/escenas/sucintas-guiones-rank";
import { Lateral } from "./comun";
import { Barras, Datos, Lienzo, Tabla } from "./crecimiento-piezas";
import { Decir, usarRecorrido, type Recorrido } from "./ed-recorrido";
import { Arbol } from "./rank-arbol";
import { EscenaLibre } from "./rank-libre";
import { Casillas, Formas, Rachas, Reparto } from "./rank-piezas";
import { Tira } from "./rank-tira";
import { PalabraSola, Zoom } from "./rank-zoom";
import { Tarjetas } from "./segmento-piezas";
import { usarAngosto } from "./segmento-tablero";

const GUIONES = {
  problema: guionProblema,
  minimo: guionMinimo,
  comprimir: guionComprimir,
  preguntas: guionPreguntas,
  disperso: guionDisperso,
  constante: guionConstante,
  palabra: guionPalabra,
  extra: guionExtra,
  select: guionSelect,
  arbol: guionArbol,
  navegar: guionNavegar,
  precio: guionPrecio,
  costos: guionCostos,
  rompe: guionRompe,
  usos: guionUsos,
  consultas: guionConsultas,
  llevar: guionLlevar,
} satisfies Record<string, () => PasoS[]>;

export type Capitulo = keyof typeof GUIONES | "libre";

const mil = (v: number) => v.toLocaleString("es", { maximumFractionDigits: 2 });

function EscenaGuion(props: { capitulo: Exclude<Capitulo, "libre"> }) {
  let raiz: HTMLDivElement | undefined;
  const guion = GUIONES[props.capitulo];
  const r: Recorrido<PasoS> = usarRecorrido<PasoS>({
    raiz: () => raiz,
    inicial: guion,
    tiempo: 1900,
    etiqueta: (): string | undefined => r.paso().etiqueta,
  });
  const angosto = usarAngosto(() => raiz);

  const [valor, setValor] = createSignal<number>();
  const [tocado, setTocado] = createSignal<number>();
  createEffect(
    () => r.paso(),
    () => {
      setValor(undefined);
      setTocado(undefined);
    },
  );
  const vista = createMemo<PasoS>(() => {
    const p = r.paso();
    if (p.mando)
      return { ...p, ...p.mando.aplicar(valor() ?? p.mando.inicial) };
    if (p.toque)
      return { ...p, ...p.toque.aplicar(tocado() ?? p.toque.inicial) };
    return p;
  });
  const tocable = () => {
    const e = r.espera();
    return e ? !e.opciones : Boolean(r.paso().toque);
  };
  const tocar = (v: number) => (r.espera() ? r.responder(v) : setTocado(v));
  const etiquetaMedida = () => {
    const m = vista().medida;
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
      <Datos datos={vista().datos ?? []} />
      <div class="my-auto flex flex-col gap-4">
        <Show when={vista().tira}>
          {(f) => (
            <Tira foto={f} angosto={angosto} tocable={tocable} tocar={tocar} />
          )}
        </Show>
        <Show when={vista().rachas} keyed>
          {(l) => <Rachas lista={l} />}
        </Show>
        <Show when={vista().zoom}>
          {(z) => <Zoom foto={z} angosto={angosto} />}
        </Show>
        <Show when={vista().palabra}>
          {(p) => <PalabraSola palabra={p} angosto={angosto} />}
        </Show>
        <Show when={vista().arbol}>
          {(a) => (
            <Arbol foto={a} angosto={angosto} tocable={tocable} tocar={tocar} />
          )}
        </Show>
        <Show when={vista().formas} keyed>
          {(l) => <Formas lista={l} />}
        </Show>
        <Show when={vista().casillas} keyed>
          {(l) => <Casillas lista={l} />}
        </Show>
        <Show when={vista().reparto} keyed>
          {(l) => <Reparto lista={l} />}
        </Show>
        <Show when={vista().tarjetas} keyed>
          {(t) => <Tarjetas tarjetas={t} />}
        </Show>
        <Show when={vista().filas} keyed>
          {(f) => <Barras titulo={vista().titulo ?? ""} filas={f} />}
        </Show>
        <Show when={vista().medida}>
          <div class="flex flex-col gap-2">
            <span class="type-caption text-muted-foreground">
              {vista().titulo}
            </span>
            <Lienzo medida={() => vista().medida!} etiqueta={etiquetaMedida} />
          </div>
        </Show>
        <Show when={vista().tabla} keyed>
          {(t) => (
            <div class="overflow-x-auto">
              <Tabla columnas={t.columnas} filas={t.filas} />
            </div>
          )}
        </Show>
      </div>
      <Show when={vista().mando}>
        {(d) => (
          <label class="flex flex-col gap-1 type-caption">
            <span>
              {d().nombre}:{" "}
              <span class="font-mono text-foreground">
                {d().rotulo(valor() ?? d().inicial)}
              </span>
            </span>
            <input
              type="range"
              class="min-h-11 w-full accent-(--gold)"
              min={d().min}
              max={d().max}
              step={d().salto}
              value={valor() ?? d().inicial}
              onInput={(e) => setValor(Number(e.currentTarget.value))}
            />
          </label>
        )}
      </Show>
      <Show when={vista().pie}>
        <p class="m-0 type-caption text-muted-foreground">{vista().pie}</p>
      </Show>
      <Lateral ancla={() => raiz} codigo={() => vista().codigo ?? []}>
        <Decir recorrido={r} reiniciar={() => r.poner(guion())} />
      </Lateral>
    </div>
  );
}

export default function EscenaRank(props: { capitulo: Capitulo }) {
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
