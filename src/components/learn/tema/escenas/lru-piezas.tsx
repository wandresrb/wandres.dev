/** @jsxImportSource @solidjs/web */
import { styled } from "@ui/solid/style";
import { For, Show, createEffect, createSignal } from "solid-js";
import type { Chequeo } from "@lib/study/escenas/cache-lru";
import {
  DISCO,
  MEMORIA,
  cuentaMedia,
  tiempoMedio,
} from "@lib/study/escenas/cache-lru-costos";
import type {
  Barrido as DatosBarrido,
  Carrera as DatosCarrera,
  Carril,
  Regla as DatosRegla,
} from "@lib/study/escenas/cache-lru-guiones";

const milMs = (v: number) =>
  `${v.toLocaleString("es", { maximumFractionDigits: 1 })} ms`;

function Franja(props: {
  titulo: string;
  total: number;
  aciertos: number;
  fallos: number;
  escala: number;
}) {
  const parte = (v: number) => ({ width: `${(v / props.escala) * 100}%` });
  return (
    <div class="flex flex-col gap-1.5">
      <div class="flex items-baseline justify-between gap-3">
        <span class="type-body-sm">{props.titulo}</span>
        <span class="font-mono text-base font-semibold sm:text-lg">
          {milMs(props.total)}
        </span>
      </div>
      <div class="progreso-pista flex h-6 overflow-hidden rounded-full">
        <div
          class="h-full bg-gold transition-[width] duration-300"
          ref={styled(() => parte(props.aciertos))}
        />
        <div
          class="h-full bg-foreground/60 transition-[width] duration-300"
          ref={styled(() => parte(props.fallos))}
        />
      </div>
    </div>
  );
}

export function Tiempos(props: {
  tasa: () => number;
  deslizar: boolean;
  cambiar: (t: number) => void;
}) {
  const N = 100;
  const aciertos = () => props.tasa();
  const fallos = () => N - props.tasa();
  const tiempoAciertos = () => aciertos() * MEMORIA;
  const tiempoFallos = () => fallos() * DISCO;
  const total = () => N * tiempoMedio(props.tasa() / 100);
  return (
    <div class="flex flex-1 flex-col justify-center gap-5">
      <span class="type-caption text-muted-foreground">
        Tiempo de {N} lecturas
      </span>
      <Franja
        titulo="Sin caché"
        total={N * DISCO}
        aciertos={0}
        fallos={N * DISCO}
        escala={N * DISCO}
      />
      <Franja
        titulo={`Con caché: ${aciertos()} aciertos y ${fallos()} fallos`}
        total={total()}
        aciertos={tiempoAciertos()}
        fallos={tiempoFallos()}
        escala={N * DISCO}
      />
      <p class="m-0 flex flex-wrap gap-x-4 gap-y-1 type-caption text-muted-foreground">
        <span>
          <span
            aria-hidden="true"
            class="mr-1 inline-block size-3 rounded-sm bg-gold"
          />
          tiempo en aciertos: {milMs(tiempoAciertos())}
        </span>
        <span>
          <span
            aria-hidden="true"
            class="mr-1 inline-block size-3 rounded-sm bg-foreground/60"
          />
          tiempo en fallos: {milMs(tiempoFallos())}
        </span>
      </p>
      <Show when={props.deslizar}>
        <label class="flex flex-col gap-1 type-body-sm">
          Tasa de aciertos: {props.tasa()} %
          <input
            type="range"
            min="0"
            max="100"
            step="1"
            value={props.tasa()}
            class="min-h-11 w-full accent-(--gold)"
            onInput={(e) => props.cambiar(Number(e.currentTarget.value))}
          />
        </label>
        <p class="m-0 font-mono text-sm">{cuentaMedia(props.tasa())}</p>
      </Show>
    </div>
  );
}

function CarrilVista(props: { c: Carril; lecturas: number }) {
  return (
    <section
      aria-label={props.c.nombre}
      class="escena-estacion flex flex-col gap-2 rounded-2xl p-3 sm:p-4"
    >
      <div class="flex items-baseline justify-between gap-3">
        <span class="font-semibold">{props.c.nombre}</span>
        <span class="shrink-0 font-mono text-sm">
          {props.c.aciertos} {props.c.aciertos === 1 ? "acierto" : "aciertos"}
        </span>
      </div>
      <div class="flex items-center gap-2">
        <For each={props.c.dentro}>
          {(k) => (
            <span
              class={[
                "flex size-12 items-center justify-center rounded-xl border font-mono text-lg font-semibold",
                k === props.c.entra
                  ? "border-gold bg-gold/25"
                  : "border-border bg-card",
              ]}
            >
              {k}
            </span>
          )}
        </For>
        <Show when={props.c.sale}>
          <span class="ml-auto font-mono text-sm text-destructive">
            sale {props.c.sale}
          </span>
        </Show>
      </div>
      <ol
        aria-label="Aciertos y fallos por lectura"
        class="m-0 grid list-none grid-cols-6 gap-1 p-0 text-center font-mono text-sm"
      >
        <For each={Array.from({ length: props.lecturas }, (_, i) => i)}>
          {(i) => (
            <li
              class={
                props.c.marcas[i] ? "font-semibold" : "text-muted-foreground"
              }
            >
              {props.c.marcas[i] === undefined
                ? "·"
                : props.c.marcas[i]
                  ? "✓"
                  : "✗"}
              <span class="sr-only">
                {props.c.marcas[i] === undefined
                  ? " pendiente"
                  : props.c.marcas[i]
                    ? " acierto"
                    : " fallo"}
              </span>
            </li>
          )}
        </For>
      </ol>
    </section>
  );
}

export function Carrera(props: { c: DatosCarrera }) {
  return (
    <div class="flex flex-1 flex-col justify-center gap-3">
      <ol
        aria-label="Secuencia de lecturas"
        class="m-0 grid list-none grid-cols-6 gap-1 p-0 sm:px-4"
      >
        <For each={props.c.lecturas}>
          {(k, i) => (
            <li
              aria-current={i() === props.c.i ? "step" : undefined}
              class={[
                "rounded-lg border py-2 text-center font-mono text-base font-semibold",
                i() === props.c.i
                  ? "border-gold bg-gold/25"
                  : i() < props.c.i
                    ? "border-border text-muted-foreground"
                    : "border-border",
              ]}
            >
              {k}
            </li>
          )}
        </For>
      </ol>
      <For each={props.c.carriles}>
        {(c) => <CarrilVista c={c} lecturas={props.c.lecturas.length} />}
      </For>
    </div>
  );
}

export function Barrido(props: { b: DatosBarrido }) {
  return (
    <div class="flex flex-1 flex-col justify-center gap-3">
      <span class="type-caption text-muted-foreground">{props.b.titulo}</span>
      <ol
        aria-label={`${props.b.miradas} de ${props.b.celdas.length} celdas miradas`}
        class="m-0 grid list-none grid-cols-3 gap-2 p-0 sm:grid-cols-6"
      >
        <For each={props.b.celdas}>
          {(c, i) => (
            <li
              class={[
                "flex min-h-28 flex-col items-center justify-center gap-1 rounded-xl border transition-colors duration-200",
                i() === props.b.foco
                  ? "border-gold bg-gold/25"
                  : i() < props.b.miradas
                    ? "border-foreground/40 bg-foreground/10"
                    : "border-border bg-card",
              ]}
            >
              <span class="font-mono text-xl font-semibold">{c.rotulo}</span>
              <Show when={c.detalle}>
                <span class="font-mono text-xs text-muted-foreground">
                  {c.detalle}
                </span>
              </Show>
            </li>
          )}
        </For>
      </ol>
    </div>
  );
}

export function Regla(props: { r: DatosRegla }) {
  const usado = () => props.r.bloques.reduce((s, b) => s + b.mb, 0);
  return (
    <div class="flex flex-1 flex-col justify-center gap-3">
      <div class="flex items-baseline justify-between type-caption text-muted-foreground">
        <span>más reciente</span>
        <span class="font-mono">
          {usado()} de {props.r.limite} MB
        </span>
        <span>más vieja</span>
      </div>
      <ol
        aria-label={`Claves por tamaño: ${props.r.bloques
          .map((b) => `${b.clave}, ${b.mb} megabytes${b.sale ? ", sale" : ""}`)
          .join("; ")}`}
        class="progreso-pista m-0 flex h-20 list-none gap-0.5 overflow-hidden rounded-2xl p-1"
      >
        <For each={props.r.bloques}>
          {(b) => (
            <li
              ref={styled(() => ({
                width: `${(b.mb / props.r.limite) * 100}%`,
              }))}
              class={[
                "flex min-w-0 flex-col items-center justify-center rounded-xl border font-mono transition-colors duration-200",
                b.sale
                  ? "border-dashed border-destructive bg-destructive/15"
                  : b.entra
                    ? "border-gold bg-gold/25"
                    : "border-border bg-card",
              ]}
            >
              <span class="truncate text-sm font-semibold">{b.clave}</span>
              <span class="text-xs text-muted-foreground">{b.mb}</span>
            </li>
          )}
        </For>
      </ol>
    </div>
  );
}

export function Chequeos(props: { q: Chequeo }) {
  const items = () => [
    {
      nombre: "Nodos en la lista",
      valor: String(props.q.nodos),
      ok: props.q.coinciden,
    },
    {
      nombre: "Entradas en tabla",
      valor: String(props.q.entradas),
      ok: props.q.coinciden,
    },
    {
      nombre: `Cabe en ${props.q.capacidad}`,
      valor: props.q.cabe ? "sí" : "no",
      ok: props.q.cabe,
    },
    {
      nombre: "Orden de uso",
      valor: props.q.orden ? "bien" : "roto",
      ok: props.q.orden,
    },
  ];
  return (
    <ul
      aria-label="Comprobación del invariante"
      class="m-0 grid list-none grid-cols-2 gap-1.5 p-0 sm:grid-cols-4 sm:gap-2"
    >
      <For each={items()}>
        {(c) => (
          <li
            class={[
              "flex items-center justify-between gap-2 rounded-2xl px-3 py-2",
              c.ok
                ? "escena-estacion"
                : "border border-destructive bg-destructive/10",
            ]}
          >
            <span class="flex min-w-0 flex-col">
              <span class="truncate type-caption text-muted-foreground">
                {c.nombre}
              </span>
              <span
                class={[
                  "font-mono text-base font-semibold",
                  c.ok ? "" : "text-destructive",
                ]}
              >
                {c.valor}
              </span>
            </span>
            <span aria-hidden="true" class="font-mono text-lg">
              {c.ok ? "✓" : "✗"}
            </span>
            <span class="sr-only">{c.ok ? "correcto" : "roto"}</span>
          </li>
        )}
      </For>
    </ul>
  );
}

export function usarTasa(paso: () => number | undefined) {
  const [tasa, setTasa] = createSignal(paso() ?? 0);
  createEffect(
    () => paso(),
    (t) => {
      if (t !== undefined) setTasa(t);
    },
  );
  return [tasa, setTasa] as const;
}
