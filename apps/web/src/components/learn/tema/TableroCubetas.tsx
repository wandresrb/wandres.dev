/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";
import { createSignal } from "@lib/reactivo";

export default function TableroCubetas(props: {
  m: number;
  claves: readonly number[];
  crece?: boolean | undefined;
}) {
  const [m, setM] = createSignal(props.m);
  const [pendientes, setPendientes] = createSignal([...props.claves]);
  const [cubetas, setCubetas] = createSignal<number[][]>(
    Array.from({ length: props.m }, () => []),
  );
  const siguiente = () => pendientes()[0];
  const colocar = (b: number) => {
    const clave = siguiente();
    if (clave === undefined) return;
    setCubetas(cubetas().map((c, i) => (i === b ? [...c, clave] : c)));
    setPendientes(pendientes().slice(1));
  };
  const duplicar = () => {
    const nuevo = m() * 2;
    setPendientes([...cubetas().flat(), ...pendientes()]);
    setM(nuevo);
    setCubetas(Array.from({ length: nuevo }, () => []));
  };
  const reiniciar = () => {
    setM(props.m);
    setPendientes([...props.claves]);
    setCubetas(Array.from({ length: props.m }, () => []));
  };

  return (
    <div class="escena-estacion flex flex-col gap-3 rounded-2xl p-3">
      <p class="m-0 type-body-sm" aria-live="polite">
        <Show
          when={siguiente() !== undefined}
          fallback="Todas las claves están colocadas. Lee tu respuesta aquí."
        >
          Coloca la clave{" "}
          <span class="font-mono font-semibold">{siguiente()}</span>: toca su
          cubeta.
        </Show>
      </p>
      <div class="grid grid-cols-[repeat(auto-fit,minmax(3.25rem,1fr))] gap-1.5">
        <For each={cubetas()}>
          {(cadena, b) => (
            <div class="flex flex-col gap-1">
              <button
                type="button"
                class="min-h-11 rounded-lg border border-input bg-card font-mono text-sm font-semibold text-muted-foreground transition-colors hover:bg-primary/15 focus-ring disabled:cursor-default disabled:hover:bg-card"
                disabled={siguiente() === undefined}
                aria-label={`Cubeta ${b()}`}
                onClick={() => colocar(b())}
              >
                {b()}
              </button>
              <For each={cadena}>
                {(clave) => (
                  <span class="rounded-md border border-border bg-card py-1 text-center font-mono text-xs font-semibold">
                    {clave}
                  </span>
                )}
              </For>
            </div>
          )}
        </For>
      </div>
      <div class="flex flex-wrap gap-3">
        <Show when={props.crece}>
          <button
            type="button"
            class="min-h-11 underline focus-ring"
            onClick={duplicar}
          >
            Duplicar las cubetas
          </button>
        </Show>
        <button
          type="button"
          class="min-h-11 underline focus-ring"
          onClick={reiniciar}
        >
          Empezar de nuevo
        </button>
      </div>
    </div>
  );
}
