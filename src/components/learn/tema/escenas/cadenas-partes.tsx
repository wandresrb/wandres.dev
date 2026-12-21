/** @jsxImportSource @solidjs/web */

export type TonoCasilla = "foco" | "elegible" | "mal" | "tenue" | undefined;

export const CASILLA_ALTO = 36;

export function Casilla(props: {
  x: number;
  y: number;
  w: number;
  h?: number;
  letra: string;
  tono?: TonoCasilla;
}) {
  const alto = () => props.h ?? CASILLA_ALTO;
  return (
    <g class={props.tono === "tenue" ? "opacity-40" : undefined}>
      <rect
        x={props.x + 1}
        y={props.y}
        width={Math.max(1, props.w - 2)}
        height={alto()}
        rx="6"
        stroke-width="1.5"
        data-foco={props.tono === "foco" ? "" : undefined}
        data-elegible={props.tono === "elegible" ? "" : undefined}
        class={
          props.tono === "mal"
            ? "fill-destructive/15 stroke-destructive transition-colors duration-200"
            : "escena-cubeta transition-colors duration-200"
        }
      />
      <text
        x={props.x + props.w / 2}
        y={props.y + alto() / 2}
        text-anchor="middle"
        dominant-baseline="central"
        class={[
          "fill-current font-mono font-semibold",
          props.w < 18 ? "text-[13px]" : "text-[16px]",
        ]}
      >
        {props.letra}
      </text>
    </g>
  );
}

export const letras = (s: string) => [...s];
