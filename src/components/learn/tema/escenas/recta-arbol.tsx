/** @jsxImportSource @solidjs/web */
import { For } from "solid-js";
import type { ArbolF } from "@lib/study/escenas/indices-aprendidos-foto";
import { num } from "@lib/study/escenas/persistente-foto";

export function ArbolRectas(props: {
  arbol: () => ArbolF;
  angosto: () => boolean;
}) {
  const a = props.arbol;
  const ancho = () => (props.angosto() ? 340 : 520);
  const lado = () => {
    const n = a().rectas.length;
    return Math.min(props.angosto() ? 64 : 92, (ancho() - 8) / n - 6);
  };
  const xDe = (k: number) => {
    const n = a().rectas.length;
    const paso = lado() + 6;
    return (ancho() - paso * n) / 2 + 3 + k * paso;
  };
  const raizW = () => Math.min(ancho() - 8, 58 * a().inicios.length + 12);
  const raizX = () => (ancho() - raizW()) / 2;
  const celda = () => (raizW() - 12) / a().inicios.length;
  const textoChico = () => celda() < 44;
  return (
    <svg
      role="img"
      aria-label={`Un nodo con ${a().inicios.length} inicios de tramo, ${a().inicios.map(num).join(", ")}, sobre ${a().rectas.length} nodos que guardan una recta cada uno.`}
      viewBox={`0 0 ${ancho()} 228`}
      class="h-auto w-full text-foreground"
    >
      <For each={a().rectas}>
        {(r, k) => (
          <path
            d={`M ${raizX() + 6 + celda() * (k() + 0.5)} 58 C ${raizX() + 6 + celda() * (k() + 0.5)} 95, ${xDe(k()) + lado() / 2} 95, ${xDe(k()) + lado() / 2} 118`}
            stroke-width={r.foco ? 2.5 : 1.5}
            class={r.foco ? "fill-none stroke-gold" : "fill-none stroke-border"}
          />
        )}
      </For>
      <rect
        x={raizX()}
        y="8"
        width={raizW()}
        height="50"
        rx="10"
        stroke-width="1.5"
        class="escena-cubeta"
      />
      <For each={a().inicios}>
        {(v, k) => (
          <text
            x={raizX() + 6 + celda() * (k() + 0.5)}
            y="33"
            text-anchor="middle"
            dominant-baseline="central"
            class={[
              "fill-foreground font-mono font-semibold",
              textoChico() ? "text-[11px]" : "text-[14px]",
            ]}
          >
            {num(v)}
          </text>
        )}
      </For>
      <For each={a().rectas}>
        {(r, k) => {
          const w = () => lado();
          const mayor = () => Math.max(...a().rectas.map((x) => x.a), 1e-9);
          const sube = () => 10 + 34 * Math.sqrt(r.a / mayor());
          return (
            <g transform={`translate(${xDe(k())} 118)`}>
              <rect
                width={w()}
                height="60"
                rx="10"
                stroke-width="1.5"
                data-foco={r.foco ? "" : undefined}
                class="escena-cubeta"
              />
              <line
                x1="8"
                x2={w() - 8}
                y1={52}
                y2={52 - sube()}
                stroke-width="2.5"
                stroke-linecap="round"
                class={r.foco ? "stroke-gold" : "stroke-foreground"}
              />
              <text
                x={w() / 2}
                y="78"
                text-anchor="middle"
                class="fill-muted-foreground font-mono text-[11px]"
              >
                {r.n}
              </text>
            </g>
          );
        }}
      </For>
      <text
        x={ancho() / 2}
        y="224"
        text-anchor="middle"
        class="fill-muted-foreground text-[12px]"
      >
        cada nodo guarda una recta; debajo, cuántas claves cubre
      </text>
    </svg>
  );
}
