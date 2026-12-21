/** @jsxImportSource @solidjs/web */
import { styled } from "@ui/solid/style";
import { For, Show } from "solid-js";
import type {
  Area,
  EstadoArchivo,
  Estante,
  Tirada,
} from "@lib/study/escenas/filtros-de-bloom-foto";

const ROTULO: Record<EstadoArchivo, string> = {
  espera: "·",
  descartado: "no",
  abierto: "abierto",
  vano: "leído",
  encontrada: "está",
};

export function Discos(props: { estante: () => Estante }) {
  const e = () => props.estante();
  return (
    <div class="my-auto flex flex-col gap-3">
      <ol
        aria-label="Archivos en disco"
        class="m-0 grid list-none grid-cols-5 gap-1.5 p-0 sm:grid-cols-10"
      >
        <For each={e().archivos}>
          {(_, a) => (
            <li
              data-estado={e().archivos[a()]}
              class="bloom-archivo flex min-h-16 flex-col sm:min-h-24 items-center justify-center rounded-xl"
            >
              <span class="font-mono text-xs text-muted-foreground">
                {a() + 1}
              </span>
              <span class="font-mono text-[13px] font-semibold">
                {ROTULO[e().archivos[a()]!]}
              </span>
            </li>
          )}
        </For>
      </ol>
      <div class="flex items-center gap-3 type-caption text-muted-foreground">
        <span class="shrink-0">Tiempo de disco</span>
        <div
          role="img"
          aria-label={`${e().micros} de ${e().tope} microsegundos`}
          class="progreso-pista relative h-2 flex-1 overflow-hidden rounded-full"
        >
          <div
            class="progreso-hecho h-full rounded-full transition-[width] duration-500"
            ref={styled(() => ({
              width: `${Math.min(100, (e().micros / e().tope) * 100)}%`,
            }))}
          />
        </div>
      </div>
    </div>
  );
}

function Baldosas(props: { nombre: string; mb: () => number; foco?: boolean }) {
  const enteras = () => Math.floor(props.mb());
  const resto = () => props.mb() - enteras();
  return (
    <section aria-label={props.nombre} class="flex min-w-0 flex-col gap-2">
      <span class="type-caption text-muted-foreground">{props.nombre}</span>
      <div class="flex flex-wrap gap-0.5">
        <For each={Array.from({ length: enteras() }, (_, i) => i)}>
          {() => (
            <span
              data-foco={props.foco ? "" : undefined}
              class="bloom-baldosa size-3.5 rounded-[3px] sm:size-6"
            />
          )}
        </For>
        <Show when={resto() > 0.01}>
          <span class="bloom-hueco size-3.5 overflow-hidden rounded-[3px] sm:size-6">
            <span
              data-foco={props.foco ? "" : undefined}
              class="bloom-baldosa block h-full"
              ref={styled(() => ({ width: `${resto() * 100}%` }))}
            />
          </span>
        </Show>
      </div>
    </section>
  );
}

export function Superficie(props: { area: () => Area }) {
  return (
    <div
      role="img"
      aria-label={`Filtro: ${props.area().filtro} megabytes. Claves enteras: ${props.area().claves} megabytes.`}
      class="my-auto grid gap-5 sm:grid-cols-[minmax(0,1fr)_minmax(0,3fr)]"
    >
      <Baldosas nombre="El filtro" mb={() => props.area().filtro} foco />
      <Baldosas nombre="Las claves enteras" mb={() => props.area().claves} />
    </div>
  );
}

const COLUMNAS = 50;
const LADO = 10;

export function Muestra(props: { bits: () => readonly number[] }) {
  const encendidos = () => props.bits().reduce((s, b) => s + b, 0);
  const filas = () => Math.ceil(props.bits().length / COLUMNAS);
  return (
    <svg
      role="img"
      aria-label={`Muestra real de ${props.bits().length} bits, ${encendidos()} a 1.`}
      viewBox={`0 0 ${COLUMNAS * LADO} ${filas() * LADO}`}
      class="h-auto w-full"
    >
      <For each={props.bits().map((_, i) => i)}>
        {(i) => (
          <rect
            x={(i % COLUMNAS) * LADO + 1}
            y={Math.floor(i / COLUMNAS) * LADO + 1}
            width={LADO - 2}
            height={LADO - 2}
            rx="1.5"
            data-uno={props.bits()[i] ? "" : undefined}
            class="bloom-punto"
          />
        )}
      </For>
    </svg>
  );
}

export function Tiradas(props: { tiradas: () => readonly Tirada[] }) {
  return (
    <ol class="m-0 grid list-none auto-cols-fr grid-flow-col gap-1 p-0 sm:gap-2">
      <For each={props.tiradas()}>
        {(t) => (
          <li
            data-activa={t.valor === 0 ? "" : undefined}
            class="escena-estacion flex min-w-0 flex-col items-center rounded-xl py-1.5"
          >
            <span class="type-caption text-muted-foreground">{t.nombre}</span>
            <span class="font-mono text-lg font-semibold">{t.valor}</span>
            <span class="max-w-full truncate font-mono text-[11px] text-muted-foreground">
              {t.posicion.toLocaleString("es")}
            </span>
          </li>
        )}
      </For>
    </ol>
  );
}
