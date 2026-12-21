/** @jsxImportSource @solidjs/web */
import { gsap } from "gsap";
import { For, Show, onSettled } from "solid-js";
import {
  lugar,
  type Comparativa as Datos,
  type Foto,
} from "@lib/study/escenas/skiplist-foto";
import { reducido } from "./comun";

export function describir(f: Foto) {
  const niveles = Array.from({ length: f.niveles }, (_, k) => f.niveles - 1 - k)
    .map((nivel) => {
      const claves = f.torres
        .filter((t) => t.altura >= nivel)
        .map((t) => t.clave);
      return claves.length ? `Nivel ${nivel}: ${claves.join(", ")}.` : "";
    })
    .filter(Boolean);
  return [
    `Skiplist de ${f.torres.length} claves.`,
    ...niveles,
    f.tren ? `Tren en ${lugar(f.tren.en)}, nivel ${f.tren.nivel}.` : "",
  ]
    .filter(Boolean)
    .join(" ");
}

function Moneda(props: { cara: boolean }) {
  let el: HTMLSpanElement | undefined;
  onSettled(() => {
    if (!el || reducido()) return;
    gsap.fromTo(
      el,
      { rotationX: 540, scale: 1.25 },
      { rotationX: 0, scale: 1, duration: 0.65, ease: "power2.out" },
    );
  });
  return (
    <span
      ref={el}
      class={[
        "flex size-12 items-center justify-center rounded-full border-2 text-xs font-semibold",
        props.cara
          ? "border-gold bg-gold/20 text-foreground"
          : "border-border bg-card text-muted-foreground",
      ]}
    >
      {props.cara ? "cara" : "cruz"}
    </span>
  );
}

export function Monedas(props: { tiros: readonly boolean[] }) {
  return (
    <div class="flex min-h-12 items-center gap-3">
      <span class="type-caption text-muted-foreground">Monedas</span>
      <Show
        when={props.tiros.length}
        fallback={
          <span
            aria-hidden="true"
            class="flex size-12 items-center justify-center rounded-full border-2 border-dashed border-border text-muted-foreground"
          >
            ?
          </span>
        }
      >
        <ol
          aria-label="Monedas de esta inserción"
          class="m-0 flex list-none flex-wrap gap-2 p-0"
        >
          <For each={props.tiros}>
            {(t) => (
              <li>
                <Moneda cara={t} />
              </li>
            )}
          </For>
        </ol>
      </Show>
    </div>
  );
}

export function Comparativa(props: { c: Datos; espera: boolean }) {
  const ganadora = () => (props.espera ? undefined : props.c.columna);
  return (
    <table class="my-auto w-full table-fixed border-separate border-spacing-1 text-left">
      <thead>
        <tr>
          <For each={props.c.columnas}>
            {(t, k) => (
              <th
                scope="col"
                class={[
                  "px-1 py-2 text-xs font-semibold sm:px-3 sm:text-base",
                  ganadora() === k() ? "text-gold-text" : "",
                ]}
              >
                {t}
              </th>
            )}
          </For>
        </tr>
      </thead>
      <tbody>
        <For each={props.c.filas}>
          {(f, i) => (
            <tr class={props.c.fila === i() ? "" : "text-muted-foreground"}>
              <th
                scope="row"
                class="px-1 py-2 text-xs font-medium sm:px-3 sm:text-sm"
              >
                {f[0]}
              </th>
              <For each={f.slice(1)}>
                {(v, k) => (
                  <td
                    data-activa={
                      ganadora() === k() + 1 || props.c.fila === i()
                        ? ""
                        : undefined
                    }
                    class="escena-estacion rounded-xl px-1 py-2 text-xs wrap-anywhere text-foreground sm:px-3 sm:text-sm"
                  >
                    {v}
                  </td>
                )}
              </For>
            </tr>
          )}
        </For>
      </tbody>
    </table>
  );
}
