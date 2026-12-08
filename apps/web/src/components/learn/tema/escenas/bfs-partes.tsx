/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";
import { createMemo } from "@lib/reactivo";
import { Vuelo, usarAncho } from "./alg-pasos";

const ALTO_COLA = 86;
const FICHA = 54;

export function ColaDibujada<T>(props: {
  entradas: () => readonly T[];
  capacidad: () => number;
  texto: (e: T) => string;
  sub?: (e: T) => string;
}) {
  let caja: HTMLDivElement | undefined;
  const ancho = usarAncho(() => caja);
  const celda = createMemo(() =>
    Math.min(FICHA, ancho() / Math.max(4, props.capacidad())),
  );
  const descripcion = () => {
    const todos = props.entradas().map(props.texto);
    return todos.length
      ? `Cola, del frente al final: ${todos.join(", ")}.`
      : "Cola vacía.";
  };
  return (
    <div ref={caja} class="w-full">
      <svg
        role="img"
        aria-label={descripcion()}
        viewBox={`0 0 ${ancho()} ${ALTO_COLA}`}
        class="block h-auto w-full text-foreground"
      >
        <text x={0} y={13} class="fill-muted-foreground text-[13px]">
          Cola: sale por aquí
        </text>
        <text
          x={ancho()}
          y={13}
          text-anchor="end"
          class="fill-muted-foreground text-[13px]"
        >
          entra por el final
        </text>
        <rect
          x={0}
          y={24}
          width={ancho()}
          height={58}
          rx="12"
          stroke-width="1"
          class="fill-transparent stroke-border"
        />
        <Show when={!props.entradas().length}>
          <text
            x={ancho() / 2}
            y={53}
            text-anchor="middle"
            dominant-baseline="central"
            class="fill-muted-foreground text-[14px]"
          >
            vacía
          </text>
        </Show>
        <For each={props.entradas()}>
          {(e, k) => (
            <Vuelo x={() => k() * celda()} y={() => 28}>
              <rect
                x={3}
                width={celda() - 6}
                height={50}
                rx="9"
                stroke-width="1.5"
                class="escena-cubeta transition-colors duration-200"
              />
              <text
                x={celda() / 2}
                y={props.sub ? 20 : 25}
                text-anchor="middle"
                dominant-baseline="central"
                class="fill-foreground font-mono text-[15px] font-semibold"
              >
                {props.texto(e)}
              </text>
              <Show when={props.sub}>
                {(sub) => (
                  <text
                    x={celda() / 2}
                    y={38}
                    text-anchor="middle"
                    dominant-baseline="central"
                    class="fill-muted-foreground font-mono text-[12px]"
                  >
                    {sub()(e)}
                  </text>
                )}
              </Show>
            </Vuelo>
          )}
        </For>
      </svg>
    </div>
  );
}

export function TablaVertices(props: {
  nombre: string;
  filas: () => readonly { id: string; valor: string; activa?: boolean }[];
}) {
  return (
    <div class="flex flex-col gap-1">
      <span class="type-caption text-muted-foreground">{props.nombre}</span>
      <ol class="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(2.75rem,1fr))] gap-1 p-0">
        <For each={props.filas()}>
          {(f) => (
            <li
              data-activa={f.activa ? "" : undefined}
              class="escena-estacion flex flex-col items-center rounded-xl px-1 py-1"
            >
              <span class="type-caption text-muted-foreground">{f.id}</span>
              <span class="font-mono text-sm font-semibold">{f.valor}</span>
            </li>
          )}
        </For>
      </ol>
    </div>
  );
}
