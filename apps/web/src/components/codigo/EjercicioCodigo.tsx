/** @jsxImportSource @solidjs/web */
import { For, onCleanup, onSettled, Show } from "solid-js";
import { createSignal } from "@lib/reactivo";
import type { EditorView } from "@codemirror/view";
import { pillVariants } from "@ui/variants/pill";
import { revisar, type Regla } from "@lib/codigo/analisis";
import type { Lenguaje } from "./editor";

const nombres: Record<Lenguaje, string> = { rust: "Rust", cpp: "C++" };

export function ConCodigo(props: { texto: string }) {
  return (
    <For each={props.texto.split("`")}>
      {(parte, i) =>
        i() % 2 === 1 ? (
          <code class="rounded-md bg-muted px-1.5 py-0.5 font-mono text-[0.9em]">
            {parte}
          </code>
        ) : (
          parte
        )
      }
    </For>
  );
}

function Bloque(props: {
  lenguaje: Lenguaje;
  titulo: string;
  codigo: string;
  pista?: string;
  accion?: { texto: string; hacer: () => void };
  montar: (padre: HTMLElement) => void;
}) {
  let padre: HTMLDivElement | undefined;
  onSettled(() => {
    if (padre) props.montar(padre);
  });
  return (
    <div class="wandres-code-block my-0">
      <div class="wandres-code-caption">
        <span class="wandres-code-name">{props.titulo}</span>
        <span class="wandres-code-language">{nombres[props.lenguaje]}</span>
        <Show when={props.pista}>
          <span class="wandres-code-language ml-auto hidden sm:inline">
            {props.pista}
          </span>
        </Show>
        <Show when={props.accion}>
          {(accion) => (
            <button
              type="button"
              class={`wandres-code-action ${props.pista ? "" : "ml-auto"}`}
              onClick={() => accion().hacer()}
            >
              {accion().texto}
            </button>
          )}
        </Show>
      </div>
      <div ref={padre} class="min-w-0">
        <div
          aria-hidden="true"
          class="min-h-[calc(1.7em*4+1.75rem)] py-3.5 pr-4 pl-[calc(2ch+1.75rem)] font-mono text-[clamp(0.875rem,0.8rem+0.25vw,0.95rem)] leading-[1.7] whitespace-pre-wrap text-(--syntax-foreground)"
        >
          {props.codigo}
        </div>
      </div>
    </div>
  );
}

export default function EjercicioCodigo(props: {
  enunciado: string;
  lenguaje: Lenguaje;
  inicio: string;
  solucion: string;
  reglas: Regla[];
  bien: string;
}) {
  const [codigo, setCodigo] = createSignal(props.inicio);
  const [resultado, setResultado] = createSignal<
    { bien: true } | { bien: false; mensaje: string; linea?: number }
  >();
  const [verSolucion, setVerSolucion] = createSignal(false);
  let editor: EditorView | undefined;
  let solucion: EditorView | undefined;
  let modulo: typeof import("./editor") | undefined;
  const cargar = () => import("./editor");

  onCleanup(() => {
    editor?.destroy();
    solucion?.destroy();
  });

  function comprobar() {
    const r = revisar(codigo(), props.reglas);
    if (r.bien) {
      setResultado({ bien: true });
      return;
    }
    const sintaxis =
      editor && modulo ? modulo.erroresDeSintaxis(editor.state)[0] : undefined;
    setResultado({
      ...r,
      ...(sintaxis && editor
        ? { linea: editor.state.doc.lineAt(sintaxis.from).number }
        : {}),
    });
  }

  function reiniciar() {
    editor?.dispatch({
      changes: { from: 0, to: editor.state.doc.length, insert: props.inicio },
    });
    setResultado(undefined);
    editor?.focus();
  }

  return (
    <section
      class="not-prose my-8 flex flex-col gap-4"
      aria-label="Ejercicio de código"
    >
      <p class="m-0 type-body">
        <ConCodigo texto={props.enunciado} />
      </p>
      <Bloque
        lenguaje={props.lenguaje}
        titulo="Tu código"
        codigo={props.inicio}
        pista="⌘ o Ctrl + Enter revisa"
        accion={{ texto: "Reiniciar", hacer: reiniciar }}
        montar={(padre) => {
          void cargar().then((m) => {
            modulo = m;
            padre.replaceChildren();
            editor = m.crearEditor({
              padre,
              lenguaje: props.lenguaje,
              codigo: codigo(),
              etiqueta: "Editor de código del ejercicio",
              alCambiar: (c) => {
                setCodigo(c);
                setResultado(undefined);
              },
              alEnviar: comprobar,
            });
          });
        }}
      />
      <div class="flex flex-wrap items-center gap-3">
        <button
          type="button"
          class={pillVariants({ tone: "glass", size: "sm" })}
          onClick={comprobar}
        >
          Revisar
        </button>
        <button
          type="button"
          class={pillVariants({ tone: "glass-secondary", size: "sm" })}
          aria-expanded={verSolucion() ? "true" : "false"}
          onClick={() => setVerSolucion((v) => !v)}
        >
          {verSolucion() ? "Ocultar la solución" : "Ver una solución"}
        </button>
      </div>
      <div role="status" aria-live="polite">
        <Show when={resultado()} keyed>
          {(r) => (
            <div
              class={[
                "flex gap-3 rounded-xl border p-4 type-body-sm",
                {
                  "border-success/40 bg-success/10": r.bien,
                  "border-warning/40 bg-warning/10": !r.bien,
                },
              ]}
            >
              <span
                aria-hidden="true"

                class={[
                  "mt-0.5 font-heading font-bold",
                  {
                    "text-success": r.bien,
                    "text-warning": !r.bien,
                  },
                ]}
              >
                {r.bien ? "✓" : "→"}
              </span>
              <div class="flex flex-col gap-1.5">
                <p class="m-0">
                  <ConCodigo texto={r.bien ? props.bien : r.mensaje} />
                </p>
                <Show when={!r.bien && "linea" in r && r.linea}>
                  <p class="m-0 text-muted-foreground">
                    El editor también marca algo raro en la línea{" "}
                    {"linea" in r ? r.linea : ""}: pasa el cursor sobre lo
                    subrayado.
                  </p>
                </Show>
              </div>
            </div>
          )}
        </Show>
      </div>
      <Show when={verSolucion()}>
        <Bloque
          lenguaje={props.lenguaje}
          titulo="Una solución"
          codigo={props.solucion}
          montar={(padre) => {
            void cargar().then((m) => {
              padre.replaceChildren();
              solucion?.destroy();
              solucion = m.crearEditor({
                padre,
                lenguaje: props.lenguaje,
                codigo: props.solucion,
                etiqueta: "Una solución del ejercicio",
                soloLectura: true,
              });
            });
          }}
        />
      </Show>
    </section>
  );
}
