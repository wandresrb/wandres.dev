/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";
import { createMemo } from "@lib/reactivo";
import {
  describirDisposicion,
  pasosDisposicion,
  type CapituloDisposicion,
  type FotoDisposicion,
  type Nodo,
} from "@lib/study/escenas/cpp-contenedores";
import { AvisoFallo, Consola, Flecha, Mover } from "./cpp-memoria";
import { LateralTraza, usarTraza } from "./cpp-traza";

export type Capitulo = CapituloDisposicion;

const ESTADO: Record<NonNullable<Nodo["estado"]>, string> = {
  lleno: "base",
  vacio: "apagada",
  nuevo: "nueva",
  liberado: "error",
  objeto: "base",
};

function Bloque(props: { n: Nodo }) {
  const conDetalle = () => Boolean(props.n.detalle);
  return (
    <g>
      <rect
        width={props.n.w}
        height={props.n.h}
        rx="6"
        class="cpp-ficha"
        data-estado={ESTADO[props.n.estado ?? "lleno"]}
      />
      <Show when={props.n.estado === "liberado"}>
        <line
          x1="6"
          y1={props.n.h - 6}
          x2={props.n.w - 6}
          y2="6"
          class="cpp-tachado"
        />
      </Show>
      <text
        x={conDetalle() ? 10 : props.n.w / 2}
        y={conDetalle() ? 18 : props.n.h / 2}
        text-anchor={conDetalle() ? "start" : "middle"}
        dominant-baseline={conDetalle() ? "auto" : "central"}
        class="fill-current font-mono text-[12px] font-semibold"
      >
        {props.n.titulo}
      </text>
      <Show when={props.n.detalle}>
        <text x="10" y="34" class="fill-muted-foreground font-mono text-[10px]">
          {props.n.detalle}
        </text>
      </Show>
    </g>
  );
}

export function Lienzo(props: { foto: () => FotoDisposicion; alto: number }) {
  const nodos = createMemo(
    () => new Map(props.foto().nodos.map((n) => [n.id, n])),
  );
  const ids = createMemo(() => [...nodos().keys()]);
  return (
    <svg
      role="img"
      aria-label={describirDisposicion(props.foto())}
      viewBox={`0 0 ${props.foto().ancho} ${props.alto}`}
      class="mx-auto h-auto w-full max-w-lg text-foreground"
    >
      <For each={ids()}>
        {(id) => (
          <Show when={nodos().get(id)} keyed>
            {(n) => (
              <Mover x={n.x} y={n.y}>
                <Bloque n={n} />
              </Mover>
            )}
          </Show>
        )}
      </For>
      <For
        each={props
          .foto()
          .aristas.filter((a) => nodos().get(a.desde) && nodos().get(a.hacia))}
      >
        {(a) => (
          <Flecha
            a={nodos().get(a.desde)!}
            b={nodos().get(a.hacia)!}
            angosto
            colgante={Boolean(a.roto)}
          />
        )}
      </For>
    </svg>
  );
}

export default function EscenaDisposicion(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const inicial = () => pasosDisposicion(props.capitulo).pasos;
  const t = usarTraza<FotoDisposicion>({ ancla: () => raiz, inicial });
  const alto = Math.max(...inicial().map((p) => p.foto.alto));
  return (
    <div
      ref={raiz}
      tabindex="0"
      role="group"
      aria-label="Bloques que un contenedor pide al montón"
      onKeyDown={t.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 focus-ring sm:p-5"
    >
      <Lienzo foto={() => t.paso().foto} alto={alto} />
      <AvisoFallo fallo={() => t.paso().foto.fallo} />
      <Consola lineas={() => t.paso().foto.salida} />
      <LateralTraza
        ancla={() => raiz}
        traza={t}
        codigo={() => pasosDisposicion(props.capitulo).codigo}
      />
    </div>
  );
}
