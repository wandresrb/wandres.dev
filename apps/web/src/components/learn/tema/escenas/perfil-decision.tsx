/** @jsxImportSource @solidjs/web */
import { For, Show, createEffect } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import {
  guionDecision,
  hojaDe,
  preguntaDe,
  recorrerArbol,
  type PasoDecision,
} from "@lib/study/escenas/elegir-la-estructura-guiones-decidir";
import { BOTON, DISCRETO, Lateral } from "./comun";
import { Decir, usarRecorrido } from "./ed-recorrido";

export function EscenaDecision() {
  let raiz: HTMLDivElement | undefined;
  const r = usarRecorrido<PasoDecision>({
    raiz: () => raiz,
    inicial: guionDecision,
  });
  const [elegidas, setElegidas] = createSignal<readonly string[]>([]);
  const camino = createMemo(() => recorrerArbol(elegidas()));
  const ultimo = () => camino().at(-1)!;
  const hoja = () => hojaDe(ultimo());
  const preguntas = () => camino().filter((id) => preguntaDe(id));

  createEffect(
    () => r.i(),
    () => {
      setElegidas([]);
    },
    { defer: true },
  );

  const elegir = (desde: number, va: string) => {
    const nuevo = [...camino().slice(1, desde + 1), va];
    setElegidas(nuevo);
    if (hojaDe(va)) r.responder(va);
  };

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-3 p-3 sm:p-5"
    >
      <ol class="m-0 flex list-none flex-col gap-2 p-0">
        <For each={preguntas()}>
          {(id, i) => {
            const p = preguntaDe(id)!;
            const tomada = () => camino()[i() + 1];
            const texto = () =>
              p.respuestas.find((o) => o.va === tomada())?.texto;
            return (
              <li>
                <Show
                  when={tomada()}
                  fallback={
                    <div
                      data-activa=""
                      class="escena-estacion flex flex-col gap-2 rounded-2xl p-3"
                    >
                      <span class="font-semibold">{p.texto}</span>
                      <div
                        role="group"
                        aria-label={p.texto}
                        class="flex flex-wrap gap-1.5"
                      >
                        <For each={p.respuestas}>
                          {(o) => (
                            <button
                              type="button"
                              class={BOTON}
                              onClick={() => elegir(i(), o.va)}
                            >
                              {o.texto}
                            </button>
                          )}
                        </For>
                      </div>
                    </div>
                  }
                >
                  <button
                    type="button"
                    aria-label={`${p.texto} Respondiste: ${texto()}. Cambiar.`}
                    class="escena-estacion focus-ring flex min-h-11 w-full items-center justify-between gap-3 rounded-2xl px-3 py-1 text-left"
                    onClick={() => setElegidas(camino().slice(1, i()))}
                  >
                    <span class="type-body-sm text-muted-foreground">
                      {p.texto}
                    </span>
                    <span class="shrink-0 font-mono text-sm font-semibold">
                      {texto()}
                    </span>
                  </button>
                </Show>
              </li>
            );
          }}
        </For>
      </ol>
      <Show when={hoja()} keyed>
        {(h) => (
          <div
            data-activa=""
            class="escena-estacion flex items-center justify-between gap-3 rounded-2xl p-3"
          >
            <span>
              <span class="block type-caption text-muted-foreground">Hoja</span>
              <span class="font-mono font-semibold">{h.estructura}</span>
            </span>
            <button
              type="button"
              class={DISCRETO}
              onClick={() => setElegidas([])}
            >
              Volver a empezar
            </button>
          </div>
        )}
      </Show>
      <Lateral ancla={() => raiz} codigo={() => r.paso().codigo}>
        <Decir recorrido={r} />
      </Lateral>
    </div>
  );
}
