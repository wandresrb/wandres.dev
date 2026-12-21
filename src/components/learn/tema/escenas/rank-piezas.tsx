/** @jsxImportSource @solidjs/web */
import { styled } from "@ui/solid/style";
import { For, Show } from "solid-js";
import type {
  CasillaF,
  FilaReparto,
  FormaF,
  RachaF,
} from "@lib/study/escenas/sucintas-foto";

const LADO = 64;
const PUNTO = 5;
const ROTULO_TONO = {
  normal: undefined,
  foco: "",
  tenue: undefined,
  mal: undefined,
};

export function Formas(props: { lista: readonly FormaF[] }) {
  return (
    <ol class="my-auto grid list-none grid-cols-[repeat(auto-fit,minmax(3.75rem,5.25rem))] justify-center gap-1.5 p-0 sm:gap-2">
      <For each={props.lista}>
        {(f) => {
          const x = (v: number) => 10 + v * (LADO - 20);
          const y = (v: number) => 8 + v * (LADO - 16);
          return (
            <li class="escena-estacion flex flex-col items-center rounded-xl p-1">
              <svg
                role="img"
                aria-label={`Forma ${f.codigo} de ${f.puntos.length} nodos.`}
                viewBox={`0 0 ${LADO} ${LADO}`}
                class="w-full"
              >
                <For each={f.aristas}>
                  {([a, b]) => (
                    <line
                      x1={x(f.puntos[a]!.x)}
                      y1={y(f.puntos[a]!.y)}
                      x2={x(f.puntos[b]!.x)}
                      y2={y(f.puntos[b]!.y)}
                      stroke-width="1.5"
                      class="stroke-foreground/50"
                    />
                  )}
                </For>
                <For each={f.puntos}>
                  {(p) => (
                    <circle
                      cx={x(p.x)}
                      cy={y(p.y)}
                      r={PUNTO}
                      class="fill-foreground"
                    />
                  )}
                </For>
              </svg>
              <span class="font-mono text-xs text-muted-foreground">
                {f.codigo}
              </span>
            </li>
          );
        }}
      </For>
    </ol>
  );
}

export function Casillas(props: { lista: readonly CasillaF[] }) {
  return (
    <ol class="my-auto grid list-none grid-cols-4 gap-2 p-0">
      <For each={props.lista}>
        {(c) => (
          <li
            data-activa={ROTULO_TONO[c.tono]}
            class={[
              "escena-estacion flex min-h-16 flex-col items-center justify-center rounded-xl p-1.5 text-center transition-opacity duration-300 sm:min-h-20",
              c.tono === "tenue" ? "opacity-30" : "",
            ]}
          >
            <span class="font-mono text-sm font-semibold sm:text-lg">
              {c.rotulo}
            </span>
            <Show when={c.detalle}>
              <span class="font-mono text-xs text-muted-foreground sm:text-sm">
                {c.detalle}
              </span>
            </Show>
          </li>
        )}
      </For>
    </ol>
  );
}

export function Rachas(props: { lista: readonly RachaF[] }) {
  return (
    <ol
      aria-label="Rachas comprimidas"
      class="m-0 flex list-none flex-wrap justify-center gap-2 p-0"
    >
      <For each={props.lista}>
        {(r) => (
          <li
            data-activa={ROTULO_TONO[r.tono]}
            class={[
              "escena-estacion rounded-xl px-3 py-2 font-mono text-sm font-semibold transition-opacity duration-300",
              r.tono === "tenue" ? "opacity-35" : "",
            ]}
          >
            {r.largo} × {r.valor}
          </li>
        )}
      </For>
    </ol>
  );
}

export function Reparto(props: { lista: readonly FilaReparto[] }) {
  return (
    <div class="my-auto flex flex-col gap-3">
      <ul class="m-0 flex list-none flex-col gap-3 p-0">
        <For each={props.lista}>
          {(f) => {
            const total = f.datos + f.extra;
            return (
              <li class="flex flex-col gap-1">
                <div class="flex items-baseline justify-between gap-3">
                  <span class="type-body-sm">{f.nombre}</span>
                  <span class="shrink-0 font-mono text-sm font-semibold">
                    {f.rotulo}
                  </span>
                </div>
                <div
                  role="img"
                  aria-label={`${f.nombre}: ${f.rotulo}.`}
                  class="flex h-6 overflow-hidden rounded-full bg-(--glass-strong)"
                >
                  <div
                    class="h-full bg-foreground/45"
                    ref={styled(() => ({
                      width: `${(f.datos / total) * 100}%`,
                    }))}
                  />
                  <div
                    class={["h-full", f.mal ? "bg-destructive" : "bg-gold"]}
                    ref={styled(() => ({
                      width: `${(f.extra / total) * 100}%`,
                    }))}
                  />
                </div>
              </li>
            );
          }}
        </For>
      </ul>
      <p class="m-0 flex flex-wrap gap-4 type-caption text-muted-foreground">
        <span class="inline-flex items-center gap-1.5">
          <span class="size-3 rounded-sm bg-foreground/45" />
          Datos
        </span>
        <span class="inline-flex items-center gap-1.5">
          <span class="size-3 rounded-sm bg-gold" />
          Lo que se gasta de más
        </span>
      </p>
    </div>
  );
}
