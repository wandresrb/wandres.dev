/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";
import { createSignal } from "@lib/reactivo";
import { CORTAS } from "@lib/study/escenas/indices-aprendidos-guiones-rompe";
import {
  MAX_CLAVES,
  RETOS,
  correrBusqueda,
  interpretar,
  logrosDe,
  pasoDe,
  type Eleccion,
} from "@lib/study/escenas/indices-aprendidos-libre";
import { FORMAS } from "@lib/study/escenas/indices-aprendidos-medidas";
import { CLAVES } from "@lib/study/escenas/indices-aprendidos-guiones";
import type { PasoR } from "@lib/study/escenas/indices-aprendidos-foto";
import { BOTON, Lateral } from "./comun";
import { Datos } from "./crecimiento-piezas";
import { Decir, Retos, usarRecorrido } from "./ed-recorrido";
import { Plano } from "./recta-plano";
import { usarAngosto } from "./segmento-tablero";

const INICIO: Eleccion = { claves: CLAVES, eps: null, sinVentana: false };
const CAMPO =
  "min-h-11 w-full rounded-xl border border-(--glass-border) bg-(--glass) px-3 font-mono text-foreground focus-ring";

export function EscenaLibre() {
  let raiz: HTMLDivElement | undefined;
  const [e, setE] = createSignal<Eleccion>(INICIO);
  const [texto, setTexto] = createSignal(CLAVES.join(", "));
  const [aviso, setAviso] = createSignal("");
  const [buscar, setBuscar] = createSignal("262");
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const r = usarRecorrido<PasoR>({
    raiz: () => raiz,
    inicial: () => [pasoDe(INICIO)],
    libre: true,
  });
  const angosto = usarAngosto(() => raiz);
  const lograr = (ids: readonly string[]) =>
    setLogrados(new Set([...logrados(), ...ids]));
  const cambiar = (parte: Partial<Eleccion>) => {
    const nueva = { ...e(), ...parte };
    setE(nueva);
    r.poner([pasoDe(nueva)]);
    lograr(logrosDe(nueva));
  };
  const leer = (valor: string) => {
    setTexto(valor);
    const claves = interpretar(valor);
    setAviso(
      claves
        ? ""
        : `Escribe entre 2 y ${MAX_CLAVES} enteros de 0 a 9999, separados por comas.`,
    );
    if (claves) cambiar({ claves });
  };
  const consultar = () => {
    const x = Number(buscar());
    if (!Number.isSafeInteger(x) || x < 0) return;
    const c = correrBusqueda(e(), x);
    r.poner([pasoDe(e()), ...c.pasos]);
    lograr(logrosDe(e(), c));
  };
  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <Datos datos={r.paso().datos ?? []} />
      <Show when={r.paso().foto}>
        {(f) => <Plano foto={f} angosto={angosto} />}
      </Show>
      <div class="flex flex-col gap-3 border-t border-border pt-4">
        <label class="flex flex-col gap-1 type-caption">
          <span>Tus claves</span>
          <input
            class={CAMPO}
            value={texto()}
            autocomplete="off"
            spellcheck="false"
            onInput={(v) => leer(v.currentTarget.value)}
          />
        </label>
        <Show when={aviso()}>
          <p class="m-0 type-caption text-destructive">{aviso()}</p>
        </Show>
        <div class="flex flex-wrap gap-2">
          <For each={FORMAS}>
            {(o) => (
              <button
                type="button"
                class={BOTON}
                onClick={() => leer(CORTAS[o.valor].join(", "))}
              >
                {o.etiqueta}
              </button>
            )}
          </For>
        </div>
        <div class="grid gap-3 sm:grid-cols-2">
          <fieldset class="m-0 flex flex-col gap-1 border-0 p-0">
            <legend class="type-caption text-muted-foreground">Modelo</legend>
            <div class="flex flex-wrap gap-x-5">
              <label class="flex min-h-11 items-center gap-2 type-body-sm">
                <input
                  type="radio"
                  name="recta-modelo"
                  checked={e().eps === null}
                  onChange={() => cambiar({ eps: null })}
                />
                Una recta
              </label>
              <label class="flex min-h-11 items-center gap-2 type-body-sm">
                <input
                  type="radio"
                  name="recta-modelo"
                  checked={e().eps !== null}
                  onChange={() => cambiar({ eps: 1, sinVentana: false })}
                />
                Por tramos
              </label>
            </div>
          </fieldset>
          <Show
            when={e().eps !== null}
            fallback={
              <label class="flex min-h-11 items-center gap-2 type-body-sm">
                <input
                  type="checkbox"
                  checked={e().sinVentana}
                  onChange={(v) =>
                    cambiar({ sinVentana: v.currentTarget.checked })
                  }
                />
                Error: confiar en la predicción, sin ventana
              </label>
            }
          >
            <label class="flex min-w-0 flex-col gap-1 type-caption">
              <span>Error por tramo: {e().eps}</span>
              <input
                type="range"
                class="min-h-11 w-full"
                min="0"
                max="8"
                step="1"
                value={e().eps ?? 1}
                onInput={(v) => cambiar({ eps: Number(v.currentTarget.value) })}
              />
            </label>
          </Show>
        </div>
        <form
          class="flex flex-wrap items-end gap-2"
          onSubmit={(v) => {
            v.preventDefault();
            consultar();
          }}
        >
          <label class="flex w-32 flex-col gap-1 type-caption">
            <span>Buscar la clave</span>
            <input
              class={CAMPO}
              value={buscar()}
              inputmode="numeric"
              autocomplete="off"
              onInput={(v) => setBuscar(v.currentTarget.value)}
            />
          </label>
          <button type="submit" class={BOTON}>
            Buscar
          </button>
        </form>
        <Retos retos={RETOS} logrados={logrados()} />
      </div>
      <Lateral ancla={() => raiz} codigo={() => r.paso().codigo ?? []}>
        <Decir recorrido={r} />
      </Lateral>
    </div>
  );
}
