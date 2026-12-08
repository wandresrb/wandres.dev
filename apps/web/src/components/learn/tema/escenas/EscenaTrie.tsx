/** @jsxImportSource @solidjs/web */
import { For, Show, createEffect } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import {
  ERRORES_MARCA,
  cuadroDe,
  datosDe,
  guionArbol,
  guionBorrar,
  guionBuscar,
  guionEjemplo,
  guionInsertar,
  guionListar,
  guionLlevar,
  guionMarca,
  guionNumeros,
  guionRadix,
  guionRuta,
  guionSecuencias,
  lineasDe,
  type ErrorMarca,
  type PasoClase,
} from "@lib/study/escenas/tries-guiones";
import {
  guionCosto,
  guionHijos,
  guionNoBasta,
  guionProblema,
  guionRompe,
  guionUsos,
} from "@lib/study/escenas/tries-guiones-costos";
import type { Foto } from "@lib/study/escenas/tries";
import { Lateral } from "./comun";
import { Barras, Datos, Lienzo, Tabla } from "./crecimiento-piezas";
import { Decir, usarRecorrido } from "./ed-recorrido";
import { Arbol, escalaDe, usarAngosto } from "./trie-arbol";
import { EscenaLibre } from "./trie-libre";
import { CuadroVista, TiraVista, ZoomVista } from "./trie-piezas";

const GUIONES = {
  problema: guionProblema,
  "no-basta": guionNoBasta,
  arbol: guionArbol,
  insertar: guionInsertar,
  buscar: guionBuscar,
  hijos: guionHijos,
  ejemplo: guionEjemplo,
  listar: guionListar,
  borrar: guionBorrar,
  costo: guionCosto,
  radix: guionRadix,
  ruta: guionRuta,
  secuencias: guionSecuencias,
  numeros: guionNumeros,
  rompe: guionRompe,
  usos: guionUsos,
  llevar: guionLlevar,
} satisfies Record<string, () => PasoClase[]>;

export type Capitulo = keyof typeof GUIONES | "marca" | "libre";

function SelectorMarca(props: {
  valor: ErrorMarca;
  cambiar: (e: ErrorMarca) => void;
}) {
  return (
    <fieldset class="m-0 flex flex-col gap-0.5 border-0 p-0">
      <legend class="type-caption text-muted-foreground">
        Error que se activa
      </legend>
      <div class="flex flex-wrap gap-x-5">
        <For each={Object.keys(ERRORES_MARCA) as ErrorMarca[]}>
          {(e) => (
            <label class="flex min-h-11 items-center gap-2 type-body-sm">
              <input
                type="radio"
                name="error-marca"
                checked={props.valor === e}
                onChange={() => props.cambiar(e)}
              />
              {ERRORES_MARCA[e]}
            </label>
          )}
        </For>
      </div>
    </fieldset>
  );
}

const mil = (v: number) => v.toLocaleString("es", { maximumFractionDigits: 2 });

function EscenaGuion(props: { capitulo: Exclude<Capitulo, "libre"> }) {
  let raiz: HTMLDivElement | undefined;
  const c = props.capitulo;
  const [error, setError] = createSignal<ErrorMarca>("ninguno");
  const guion = () => (c === "marca" ? guionMarca(error()) : GUIONES[c]());
  const r = usarRecorrido<PasoClase>({
    raiz: () => raiz,
    inicial: guion,
    tiempo: 1500,
  });
  const angosto = usarAngosto(() => raiz);
  createEffect(
    () => error(),
    () => {
      r.poner(guion());
    },
    { defer: true },
  );

  const separador = c === "secuencias" ? "/" : undefined;
  const fotos = createMemo(() =>
    r.pasos().flatMap((p) => (p.foto ? [p.foto] : [])),
  );
  const foto = createMemo<Foto | undefined>((antes) => r.paso().foto ?? antes);
  const escala = createMemo(() =>
    escalaDe(c === "radix" && foto() ? [foto()!] : fotos()),
  );
  const cuadro = () => cuadroDe(r.paso(), separador);
  const tocar = () =>
    r.espera() && r.paso().tocar ? (id: number) => r.responder(id) : undefined;
  const etiquetaArbol = () =>
    `Árbol de letras con ${(foto()?.nodos.length ?? 1) - 1} nodos.`;
  const etiquetaGrafica = () => {
    const m = r.paso().medida;
    if (!m) return "";
    return `Gráfica medida según ${m.ejeNombre}. ${m.series
      .map(
        (s) =>
          `${s.nombre}: ${s.valores
            .slice(0, m.hasta ?? s.valores.length)
            .map((v) => (v === null ? "—" : mil(v)))
            .join(", ")}`,
      )
      .join(". ")}.`;
  };

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-col gap-3">
        <Show when={c === "marca"}>
          <SelectorMarca valor={error()} cambiar={setError} />
        </Show>
        <Show when={cuadro()} keyed>
          {(k) => <CuadroVista c={k} />}
        </Show>
        <Datos datos={datosDe(r.paso())} />
      </div>
      <div class="flex flex-1 flex-col justify-center gap-4">
        <Show when={r.paso().foto && foto()}>
          <Arbol
            vista={r.paso}
            foto={() => foto()!}
            escala={escala}
            angosto={angosto}
            rotulos={separador === undefined}
            bajo={c === "ejemplo"}
            tocar={tocar()}
            etiqueta={etiquetaArbol()}
          />
        </Show>
        <Show when={r.paso().zoom} keyed>
          {(z) => <ZoomVista z={z} />}
        </Show>
        <Show when={r.paso().tira}>{(t) => <TiraVista t={t()} />}</Show>
        <Show when={r.paso().filas} keyed>
          {(f) => <Barras titulo={r.paso().titulo ?? ""} filas={f} />}
        </Show>
        <Show when={r.paso().tabla} keyed>
          {(t) => <Tabla columnas={t.columnas} filas={t.filas} />}
        </Show>
        <Show when={r.paso().medida}>
          <div class="my-auto flex flex-col gap-2">
            <span class="type-caption text-muted-foreground">
              {r.paso().titulo}
            </span>
            <Lienzo
              medida={() => r.paso().medida!}
              etiqueta={etiquetaGrafica}
            />
          </div>
        </Show>
      </div>
      <Lateral
        ancla={() => raiz}
        codigo={() => lineasDe(r.paso(), Boolean(r.espera()))}
      >
        <Decir recorrido={r} reiniciar={() => r.poner(guion())} />
      </Lateral>
    </div>
  );
}

export default function EscenaTrie(props: { capitulo: Capitulo }) {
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
