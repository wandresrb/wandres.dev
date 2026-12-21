/** @jsxImportSource @solidjs/web */
import { For } from "solid-js";
import {
  OPERACIONES,
  type NombreOperacion,
} from "@lib/study/escenas/segment-trees";
import {
  tramo,
  type Foto,
  type Tarjeta,
} from "@lib/study/escenas/segment-trees-foto";

export function describir(f: Foto) {
  const encendidos = f.barras
    .filter((b) => b.tono === "foco")
    .map((b) => `${tramo(b.l, b.r)} con ${b.valor}`);
  return [
    `Pirámide de resúmenes sobre ${f.n} valores: ${f.barras
      .filter((b) => b.l + 1 === b.r && b.fila === f.filas - 1)
      .map((b) => b.valor)
      .join(", ")}.`,
    f.rango ? `Rango ${tramo(f.rango[0], f.rango[1])}.` : "",
    encendidos.length ? `Destacados: ${encendidos.join("; ")}.` : "",
    f.pie ? `${f.pie}.` : "",
  ]
    .filter(Boolean)
    .join(" ");
}

export function SelectorOperacion(props: {
  valor: NombreOperacion;
  nombre: string;
  opciones: readonly NombreOperacion[];
  cambiar: (o: NombreOperacion) => void;
}) {
  return (
    <fieldset class="m-0 flex flex-col gap-0.5 border-0 p-0">
      <legend class="type-caption text-muted-foreground">
        Qué guarda cada nodo
      </legend>
      <div class="flex flex-wrap gap-x-5">
        <For each={props.opciones}>
          {(o) => (
            <label class="flex min-h-11 items-center gap-2 type-body-sm">
              <input
                type="radio"
                name={props.nombre}
                checked={props.valor === o}
                onChange={() => props.cambiar(o)}
              />
              {OPERACIONES[o].rotulo}
            </label>
          )}
        </For>
      </div>
    </fieldset>
  );
}

export function ElegirRango(props: {
  n: number;
  a: number;
  b: number;
  cambiar: (a: number, b: number) => void;
}) {
  return (
    <div class="grid grid-cols-2 gap-3">
      <label class="flex min-h-11 flex-col gap-1 type-caption">
        <span>
          Desde <span class="font-mono">{props.a}</span>
        </span>
        <input
          type="range"
          min="0"
          max={props.n - 1}
          value={props.a}
          onChange={(e) => {
            const a = Number(e.currentTarget.value);
            props.cambiar(a, Math.max(props.b, a + 1));
          }}
        />
      </label>
      <label class="flex min-h-11 flex-col gap-1 type-caption">
        <span>
          Hasta, sin incluir <span class="font-mono">{props.b}</span>
        </span>
        <input
          type="range"
          min="1"
          max={props.n}
          value={props.b}
          onChange={(e) => {
            const b = Number(e.currentTarget.value);
            props.cambiar(Math.min(props.a, b - 1), b);
          }}
        />
      </label>
    </div>
  );
}

export function Tarjetas(props: { tarjetas: readonly Tarjeta[] }) {
  return (
    <div class="my-auto grid gap-3 sm:auto-cols-fr sm:grid-flow-col">
      <For each={props.tarjetas}>
        {(t) => (
          <section
            aria-label={t.titulo}
            data-activa={t.activa ? "" : undefined}
            class="escena-estacion flex flex-col gap-2 rounded-2xl p-3 sm:p-4"
          >
            <span class="font-mono font-semibold">{t.titulo}</span>
            <dl class="m-0 flex flex-col gap-1">
              <For each={t.filas}>
                {([nombre, valor]) => (
                  <div class="flex items-baseline justify-between gap-3">
                    <dt class="type-caption text-muted-foreground">{nombre}</dt>
                    <dd
                      class={[
                        "m-0 font-mono text-lg font-semibold [overflow-wrap:anywhere]",
                        t.mal ? "text-destructive" : "",
                      ]}
                    >
                      {valor}
                    </dd>
                  </div>
                )}
              </For>
            </dl>
          </section>
        )}
      </For>
    </div>
  );
}
