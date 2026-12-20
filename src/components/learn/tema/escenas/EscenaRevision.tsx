/** @jsxImportSource @solidjs/web */
import { For, Show, createEffect, createMemo, createSignal } from "solid-js";
import {
  DATOS_PEDIDO,
  guionEjemplo,
  guionInicio,
  guionLento,
  guionLista,
  guionLlevar,
  guionMetodo,
  guionMismo,
  guionOperacion,
  guionOrdenar,
  guionPedir,
  guionRompe,
  type LineaDiff,
  type PasoR,
} from "@lib/study/escenas/elegir-la-estructura-guiones-revision";
import {
  entregaDelAgente,
  type DatoPedido,
} from "@lib/study/escenas/elegir-la-estructura-revision";
import { Lateral, Pseudo } from "./comun";
import { Lienzo, Tabla } from "./crecimiento-piezas";
import { Decir, usarRecorrido } from "./ed-recorrido";
import { Fichas } from "./perfil-piezas";

const GUIONES = {
  metodo: guionMetodo,
  lista: guionLista,
  inicio: guionInicio,
  operacion: guionOperacion,
  mismo: guionMismo,
  ordenar: guionOrdenar,
  lento: guionLento,
  ejemplo: guionEjemplo,
  rompe: guionRompe,
  llevar: guionLlevar,
} satisfies Record<string, () => PasoR[]>;

export type Capitulo = keyof typeof GUIONES | "pedir";

const SIGNO: Record<string, string> = { quita: "−", pone: "+" };

function Diff(props: {
  lineas: readonly LineaDiff[];
  marcada?: number | undefined;
  tocar?: ((i: number) => void) | undefined;
}) {
  const clase = () =>
    `escena-diff-linea flex min-h-11 w-full items-center gap-2 rounded-lg px-2 text-left font-mono text-xs sm:text-sm ${
      props.tocar ? "cursor-pointer focus-ring" : ""
    }`;
  return (
    <ol
      aria-label="Cambio propuesto"
      class="escena-codigo m-0 flex list-none flex-col rounded-2xl p-2 text-(--syntax-foreground)"
    >
      <For each={props.lineas}>
        {(l, i) => {
          const contenido = (
            <>
              <span
                aria-hidden="true"
                class={[
                  "w-3 shrink-0",
                  l.tipo === "quita" ? "text-destructive" : "text-gold-text",
                ]}
              >
                {l.tipo ? SIGNO[l.tipo] : ""}
              </span>
              <span class="sr-only">
                {l.tipo === "quita"
                  ? "Se quita: "
                  : l.tipo === "pone"
                    ? "Se pone: "
                    : ""}
              </span>
              <span
                class={[
                  "min-w-0 break-words whitespace-pre-wrap",
                  l.tipo === "quita" ? "line-through opacity-60" : "",
                ]}
              >
                <Pseudo texto={l.texto} />
              </span>
            </>
          );
          return (
            <li>
              <Show
                when={props.tocar}
                fallback={
                  <div
                    data-tipo={l.tipo}
                    data-foco={props.marcada === i() ? "" : undefined}
                    class={clase()}
                  >
                    {contenido}
                  </div>
                }
              >
                <button
                  type="button"
                  aria-label={`Línea ${i() + 1}: ${l.texto.trim()}`}
                  class={clase()}
                  onClick={() => props.tocar?.(i())}
                >
                  {contenido}
                </button>
              </Show>
            </li>
          );
        }}
      </For>
    </ol>
  );
}

function Escenario(props: {
  paso: () => PasoR;
  tocar?: ((i: number) => void) | undefined;
}) {
  const p = props.paso;
  return (
    <div class="my-auto flex flex-col gap-4">
      <Show when={p().calculo}>
        <p class="escena-estacion m-0 rounded-2xl px-3 py-3 text-center font-mono text-sm sm:text-base">
          {p().calculo}
        </p>
      </Show>
      <Show when={p().diff} keyed>
        {(d) => <Diff lineas={d} marcada={p().marcada} tocar={props.tocar} />}
      </Show>
      <Show when={p().fichas} keyed>
        {(f) => <Fichas fichas={f} />}
      </Show>
      <Show when={p().medida}>
        <div class="flex flex-col gap-2">
          <span class="type-caption text-muted-foreground">{p().titulo}</span>
          <Lienzo
            bajo
            medida={() => p().medida!}
            etiqueta={() =>
              `${p().titulo}. ${p()
                .medida!.series.map(
                  (s) => `${s.nombre}: ${s.valores.join(", ")}`,
                )
                .join(". ")}.`
            }
          />
        </div>
      </Show>
      <Show when={p().tabla} keyed>
        {(t) => <Tabla columnas={t.columnas} filas={t.filas} />}
      </Show>
      <Show when={p().pie}>
        <p class="m-0 type-caption text-muted-foreground">{p().pie}</p>
      </Show>
    </div>
  );
}

function EscenaGuion(props: { capitulo: keyof typeof GUIONES }) {
  let raiz: HTMLDivElement | undefined;
  const guion = GUIONES[props.capitulo];
  const r = usarRecorrido<PasoR>({
    raiz: () => raiz,
    inicial: guion,
    tiempo: 2600,
  });
  const visto = createMemo(() => {
    const p = r.paso();
    if (!r.espera()) return p;
    if (p.tocar) {
      const { marcada: _, ...sinMarca } = p;
      return sinMarca;
    }
    return r.pasos()[r.i() - 1] ?? p;
  });
  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <Escenario
        paso={visto}
        tocar={r.espera() && r.paso().tocar ? (i) => r.responder(i) : undefined}
      />
      <Lateral ancla={() => raiz} codigo={() => visto().codigo}>
        <Decir recorrido={r} reiniciar={() => r.poner(guion())} />
      </Lateral>
    </div>
  );
}

function EscenaPedido() {
  let raiz: HTMLDivElement | undefined;
  const r = usarRecorrido<PasoR>({ raiz: () => raiz, inicial: guionPedir });
  const [datos, setDatos] = createSignal<ReadonlySet<DatoPedido>>(new Set());
  const entrega = createMemo(() => entregaDelAgente(datos()));
  const alternar = (id: DatoPedido) => {
    const s = new Set(datos());
    if (!s.delete(id)) s.add(id);
    setDatos(s);
  };
  createEffect(
    () => Boolean(r.espera()) && entrega().cumple,
    (ready) => {
      if (ready) r.responder("cumple");
    },
  );
  const pedido = () => {
    const partes = DATOS_PEDIDO.filter((d) => datos().has(d.id)).map(
      (d) => d.texto,
    );
    return `Haz una función que quite duplicados${partes.length ? `: ${partes.join("; ")}` : ""}.`;
  };
  const codigo = (): LineaDiff[] => [
    {
      texto:
        entrega().estructura === "conjunto"
          ? "vistos ← conjunto vacío"
          : "vistos ← lista vacía",
    },
    ...(entrega().conservaElPrimero
      ? []
      : [{ texto: "ordenar(eventos, por fecha)" }]),
    { texto: "para cada e en eventos:" },
    { texto: "    si no contiene(vistos, e.id): agregar(salida, e)" },
    ...(entrega().conTest
      ? [{ texto: "test(1 millón de eventos, tope de tiempo)" }]
      : []),
  ];
  const n = (v: number) => v.toLocaleString("es");
  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <fieldset class="m-0 flex flex-col gap-1 border-0 p-0">
        <legend class="type-caption text-muted-foreground">
          Qué le das al agente
        </legend>
        <For each={DATOS_PEDIDO}>
          {(d) => (
            <label class="flex min-h-11 items-center gap-2 type-body-sm">
              <input
                type="checkbox"
                checked={datos().has(d.id)}
                onChange={() => alternar(d.id)}
              />
              {d.texto}
            </label>
          )}
        </For>
      </fieldset>
      <p class="escena-estacion m-0 rounded-2xl px-3 py-3 font-mono text-sm">
        {pedido()}
      </p>
      <Diff lineas={codigo()} />
      <Fichas
        fichas={[
          {
            titulo: "Con un millón",
            valor: `${n(entrega().pasos)} pasos`,
            mal: entrega().estructura === "lista",
          },
          {
            titulo: "El primero",
            valor: entrega().conservaElPrimero ? "se conserva" : "se pierde",
            mal: !entrega().conservaElPrimero,
          },
          {
            titulo: "Test",
            valor: entrega().conTest ? "adjunto" : "sin test",
            mal: !entrega().conTest,
          },
        ]}
      />
      <Lateral ancla={() => raiz} codigo={() => r.paso().codigo}>
        <Decir recorrido={r} />
      </Lateral>
    </div>
  );
}

export default function EscenaRevision(props: { capitulo: Capitulo }) {
  const c = props.capitulo;
  return <>{c === "pedir" ? <EscenaPedido /> : <EscenaGuion capitulo={c} />}</>;
}
