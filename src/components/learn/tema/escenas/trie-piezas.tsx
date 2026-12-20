/** @jsxImportSource @solidjs/web */
import { styled } from "@ui/solid/style";
import { For, Show } from "solid-js";
import type { Cuadro, Tira, Zoom } from "@lib/study/escenas/tries-guiones";

export function CuadroVista(props: { c: Cuadro }) {
  const prefijo = () => props.c.hecho.length;
  return (
    <div class="trie-cuadro flex flex-col gap-1.5 rounded-2xl px-3 py-2.5 sm:px-4">
      <span class="type-caption text-muted-foreground">
        {props.c.rotulo ?? "Autocompletar"}
      </span>
      <p class="m-0 flex min-h-7 items-center font-mono text-lg sm:text-xl">
        <span class="font-semibold">{props.c.hecho}</span>
        <span class="trie-cursor" aria-hidden="true" />
        <span class="text-muted-foreground">{props.c.resto}</span>
      </p>
      <Show when={props.c.lista}>
        <ul
          aria-label="Sugerencias"
          class="m-0 flex min-h-8 list-none flex-wrap gap-1.5 p-0"
        >
          <For each={props.c.lista}>
            {(s) => (
              <li class="escena-estacion rounded-lg px-2 py-0.5 font-mono text-sm">
                <span class="font-semibold">{s.slice(0, prefijo())}</span>
                <span class="text-muted-foreground">{s.slice(prefijo())}</span>
              </li>
            )}
          </For>
        </ul>
      </Show>
    </div>
  );
}

const por = (v: number, n: number) => `${(v / n) * 100}%`;

const lado = (x: number) =>
  x < 0.14
    ? "translate-x-0"
    : x > 0.86
      ? "-translate-x-full"
      : "-translate-x-1/2";

export function TiraVista(props: { t: Tira }) {
  const conRotulo = () => props.t.marcas.filter((m) => m.rotulo);
  return (
    <div class="flex flex-col gap-1">
      <div class="relative h-7">
        <For each={conRotulo()}>
          {(m) => (
            <span
              class={[
                "absolute bottom-0 font-mono text-sm font-semibold whitespace-nowrap",
                lado(m.pos / props.t.n),
              ]}
              ref={styled(() => ({ left: por(m.pos, props.t.n) }))}
            >
              {m.rotulo}
            </span>
          )}
        </For>
      </div>
      <div
        role="img"
        aria-label={`Diccionario de ${props.t.n.toLocaleString("es")} palabras, con ${props.t.marcas.length} marcadas.`}
        class="trie-tira relative h-20 overflow-hidden rounded-xl sm:h-28"
      >
        <Show when={props.t.banda}>
          {(b) => (
            <div
              data-tono={b().tono}
              class="trie-banda absolute inset-y-0"
              ref={styled(() => ({
                left: por(b().desde, props.t.n),
                width: `max(3px, ${por(b().hasta - b().desde, props.t.n)})`,
              }))}
            />
          )}
        </Show>
        <For each={props.t.marcas}>
          {(m) => (
            <div
              data-foco={m.foco ? "" : undefined}
              class="trie-marca absolute inset-y-0 w-0.5"
              ref={styled(() => ({ left: por(m.pos, props.t.n) }))}
            />
          )}
        </For>
      </div>
      <div class="flex justify-between font-mono text-xs text-muted-foreground">
        <span>posición 0</span>
        <span>{props.t.n.toLocaleString("es")}</span>
      </div>
    </div>
  );
}

const ABC = [..."abcdefghijklmnopqrstuvwxyz"];

function Hueco(props: { letra: string; lleno: boolean; foco: boolean }) {
  return (
    <div
      data-lleno={props.lleno ? "" : undefined}
      data-foco={props.foco ? "" : undefined}
      class="trie-celda"
    >
      <span>{props.letra}</span>
      <span aria-hidden="true" class="text-xs">
        {props.lleno ? "→" : "·"}
      </span>
    </div>
  );
}

export function ZoomVista(props: { z: Zoom }) {
  const lleno = (l: string) => props.z.hijos.includes(l);
  const cubetas = () =>
    Array.from({ length: props.z.capacidad ?? 0 }, (_, i) =>
      props.z.hijos.filter(
        (h) => h.charCodeAt(0) % (props.z.capacidad ?? 1) === i,
      ),
    );
  return (
    <section aria-label="El nodo s, de cerca" class="flex flex-col gap-2">
      <span class="type-caption text-muted-foreground">
        El nodo «s» por dentro
      </span>
      <Show when={props.z.modo === "array"}>
        <div class="grid grid-cols-9 gap-1 sm:grid-cols-13">
          <For each={ABC}>
            {(l) => (
              <Hueco letra={l} lleno={lleno(l)} foco={props.z.foco === l} />
            )}
          </For>
        </div>
      </Show>
      <Show when={props.z.modo === "lista"}>
        <div class="flex flex-wrap gap-2">
          <For each={props.z.hijos}>
            {(l) => (
              <div class="w-24">
                <Hueco letra={l} lleno foco={props.z.foco === l} />
              </div>
            )}
          </For>
        </div>
      </Show>
      <Show when={props.z.modo === "mapa"}>
        <div class="grid grid-cols-4 gap-2">
          <For each={cubetas()}>
            {(c, i) => (
              <div class="flex flex-col items-center gap-1">
                <span class="type-caption text-muted-foreground">
                  cubeta {i()}
                </span>
                <div class="w-full">
                  <Hueco
                    letra={c[0] ?? " "}
                    lleno={c.length > 0}
                    foco={c.includes(props.z.foco ?? "")}
                  />
                </div>
              </div>
            )}
          </For>
        </div>
      </Show>
    </section>
  );
}
