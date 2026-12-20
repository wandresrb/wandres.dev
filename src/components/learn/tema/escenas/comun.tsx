/** @jsxImportSource @solidjs/web */
import { pillVariants } from "@ui/variants/pill";
import { For, Show, createEffect, createSignal, onSettled } from "solid-js";
import { Portal, type JSX } from "@solidjs/web";
import {
  avisar,
  registrar,
  type ControlEscena,
} from "@lib/study/clase-control";

const APAGADO = "disabled:cursor-not-allowed disabled:opacity-40";
export const BOTON = `${pillVariants({ tone: "glass-secondary", size: "sm" })} ${APAGADO}`;
export const PRINCIPAL = `${pillVariants({ tone: "glass", size: "sm" })} ${APAGADO}`;
export const DISCRETO = `min-h-11 rounded-full px-4 type-label text-muted-foreground transition-colors hover:text-foreground focus-ring`;

export const reducido = () =>
  typeof matchMedia === "function" &&
  matchMedia("(prefers-reduced-motion: reduce)").matches;

const TOKEN =
  /(#.*$)|(←|≠|≤|≥|×|\/|>|=|\+)|(?<![\p{L}_.])(función|si|para cada|en|devolver)(?![\p{L}_])|(nada)|(\p{L}[\p{L}_]*(?=\())|(\b\d+\b)/gu;

export function Pseudo(props: { texto: string }) {
  const trozos = () => {
    const out: { t: string; c?: string }[] = [];
    let i = 0;
    for (const m of props.texto.matchAll(TOKEN)) {
      if (m.index > i) out.push({ t: props.texto.slice(i, m.index) });
      const c = m[1]
        ? "text-(--syntax-token-comment)"
        : m[2] || m[3]
          ? "text-(--syntax-token-keyword)"
          : m[4] || m[6]
            ? "text-(--syntax-token-constant)"
            : "text-(--syntax-token-function)";
      out.push({ t: m[0], c });
      i = m.index + m[0].length;
    }
    if (i < props.texto.length) out.push({ t: props.texto.slice(i) });
    return out;
  };
  return <For each={trozos()}>{(p) => <span class={p.c}>{p.t}</span>}</For>;
}

const CLAVE_CODIGO = "clase:codigo";
const [conCodigo, setConCodigo] = createSignal(true);

function alternarCodigo() {
  const nuevo = !conCodigo();
  setConCodigo(nuevo);
  try {
    if (nuevo) localStorage.removeItem(CLAVE_CODIGO);
    else localStorage.setItem(CLAVE_CODIGO, "oculto");
  } catch {}
}

export interface LineaCodigo {
  texto: string;
  activa?: boolean | undefined;
}

export function Lateral(props: {
  ancla: () => HTMLElement | undefined;
  codigo: () => readonly LineaCodigo[];
  children: JSX.Element;
}) {
  const [destino, setDestino] = createSignal<HTMLElement>();
  onSettled(() => {
    try {
      if (localStorage.getItem(CLAVE_CODIGO) === "oculto") setConCodigo(false);
    } catch {}
    setDestino(
      props
        .ancla()
        ?.closest("[data-paso]")
        ?.querySelector<HTMLElement>("[data-lateral]") ?? undefined,
    );
  });
  return (
    <Show when={destino()} keyed>
      {(mount) => (
        <Portal mount={mount}>
          <div class="clase-lateral-cuerpo">
            {props.children}
            <div class="flex items-center justify-between gap-2">
              <span class="type-caption text-muted-foreground">
                Pseudocódigo
              </span>
              <button
                type="button"
                aria-expanded={conCodigo() ? "true" : "false"}
                class="min-h-11 px-2 type-caption text-muted-foreground underline hover:text-foreground focus-ring"
                onClick={alternarCodigo}
              >
                {conCodigo() ? "Ocultar" : "Agregar"}
              </button>
            </div>
            <Show when={conCodigo()}>
              <ol
                aria-label="Pseudocódigo"
                class="escena-codigo m-0 flex list-none flex-col overflow-x-auto rounded-2xl p-3 font-mono text-(--syntax-foreground)"
              >
                <For each={props.codigo()}>
                  {(linea) => (
                    <li
                      aria-current={linea.activa ? "step" : undefined}
                      class="escena-linea min-h-[1.8em] rounded px-2 whitespace-pre transition-colors duration-200"
                    >
                      <Pseudo texto={linea.texto} />
                    </li>
                  )}
                </For>
              </ol>
            </Show>
          </div>
        </Portal>
      )}
    </Show>
  );
}

export function usarControl(
  ancla: () => HTMLElement | undefined,
  control: ControlEscena,
) {
  const [mounted, setMounted] = createSignal(false);
  onSettled(() => {
    setMounted(true);
    const paso = ancla()?.closest<HTMLElement>("[data-paso]")?.dataset.paso;
    if (paso) return registrar(paso, control);
  });
  createEffect(
    () => mounted() && control.estado(),
    (state) => {
      if (state) avisar();
    },
  );
}
