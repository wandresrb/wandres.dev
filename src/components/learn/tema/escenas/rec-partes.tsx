/** @jsxImportSource @solidjs/web */
import { For } from "solid-js";
import type { LineaCodigo } from "@lib/study/escenas/recursion";
import { BOTON, PRINCIPAL } from "./comun";

export function Selector<T extends string>(props: {
  etiqueta: string;
  opciones: readonly { id: T; nombre: string }[];
  valor: () => T;
  alElegir: (v: T) => void;
}) {
  return (
    <div class="flex flex-col gap-1">
      <span class="type-caption text-muted-foreground">{props.etiqueta}</span>
      <div
        role="group"
        aria-label={props.etiqueta}
        class="flex flex-wrap gap-1.5"
      >
        <For each={props.opciones}>
          {(o) => (
            <button
              type="button"
              aria-pressed={props.valor() === o.id ? "true" : "false"}
              class={props.valor() === o.id ? PRINCIPAL : BOTON}
              onClick={() => props.alElegir(o.id)}
            >
              {o.nombre}
            </button>
          )}
        </For>
      </div>
    </div>
  );
}

export const lineasDe = (
  codigo: readonly LineaCodigo[],
  clave: string | undefined,
  retenida: boolean,
) =>
  codigo.map((l) => ({
    texto: l.texto,
    activa: !retenida && l.clave !== undefined && l.clave === clave,
  }));
