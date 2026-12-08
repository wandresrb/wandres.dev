/** @jsxImportSource @solidjs/web */
import { For } from "solid-js";

export interface Punto {
  x: number;
  y: number;
}

export function nodoDe(
  p: number,
  zona: { x0: number; ancho: number; y0: number; nivel: number },
): Punto {
  const nivel = Math.floor(Math.log2(p + 1));
  const enNivel = p + 1 - 2 ** nivel;
  return {
    x: zona.x0 + (zona.ancho * (enNivel + 0.5)) / 2 ** nivel,
    y: zona.y0 + nivel * zona.nivel,
  };
}

export function Aristas(props: {
  tam: () => number;
  nodo: (p: number) => Punto;
}) {
  const hijos = () =>
    Array.from({ length: Math.max(0, props.tam() - 1) }, (_, k) => k + 1);
  return (
    <For each={hijos()}>
      {(p) => {
        const hijo = () => props.nodo(p);
        const padre = () => props.nodo(Math.floor((p - 1) / 2));
        return (
          <line
            x1={padre().x}
            y1={padre().y}
            x2={hijo().x}
            y2={hijo().y}
            stroke-width="1.5"
            class="stroke-border"
          />
        );
      }}
    </For>
  );
}
