/** @jsxImportSource solid-js */
import { Show, createEffect, on, onCleanup, untrack, type JSX } from "solid-js";
import { gsap } from "gsap";
import { reducido } from "./comun";

export function Celda(props: {
  x: number;
  y: number;
  w: number;
  h: number;
  texto: string;
  foco?: boolean | undefined;
  elegible?: boolean | undefined;
  mal?: boolean | undefined;
  chico?: boolean | undefined;
}) {
  return (
    <g>
      <rect
        x={props.x}
        y={props.y}
        width={props.w}
        height={props.h}
        rx="7"
        stroke-width="1.5"
        data-foco={props.foco ? "" : undefined}
        data-elegible={props.elegible ? "" : undefined}
        class="escena-cubeta transition-colors duration-200"
      />
      <text
        x={props.x + props.w / 2}
        y={props.y + props.h / 2}
        text-anchor="middle"
        dominant-baseline="central"
        class={`font-mono font-semibold ${props.chico ? "text-[11px]" : "text-[13px]"} ${props.mal ? "fill-destructive" : "fill-current"}`}
      >
        {props.texto}
      </text>
    </g>
  );
}

export function Rotulo(props: {
  x: number;
  y: number;
  texto: string;
  ancla?: "start" | "middle" | "end";
}) {
  return (
    <text
      x={props.x}
      y={props.y}
      text-anchor={props.ancla ?? "middle"}
      class="fill-muted-foreground font-mono text-[12px]"
    >
      {props.texto}
    </text>
  );
}

export function Flecha(props: {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  tono: "gold" | "foreground";
}) {
  const angulo = () =>
    (Math.atan2(props.y2 - props.y1, props.x2 - props.x1) * 180) / Math.PI;
  const trazo = () =>
    props.tono === "gold" ? "stroke-gold" : "stroke-foreground/50";
  const relleno = () =>
    props.tono === "gold" ? "fill-gold" : "fill-foreground/50";
  return (
    <g>
      <line
        x1={props.x1}
        y1={props.y1}
        x2={props.x2}
        y2={props.y2}
        stroke-width="2.5"
        class={trazo()}
      />
      <path
        d="M0 0 L-9 -5 L-9 5 Z"
        transform={`translate(${props.x2} ${props.y2}) rotate(${angulo()})`}
        class={relleno()}
      />
    </g>
  );
}

export function PiezaPolar(props: {
  cx: number;
  cy: number;
  giros: number;
  radio: number;
  desde?: { giros: number; radio: number } | undefined;
  radial?: boolean | undefined;
  children: JSX.Element;
}) {
  let el: SVGGElement | undefined;
  let linea: SVGLineElement | undefined;
  const pos = untrack(() => ({
    g: props.desde?.giros ?? props.giros,
    r: props.desde?.radio ?? props.radio,
  }));
  const xy = () => {
    const a = 2 * Math.PI * pos.g;
    return {
      x: props.cx + pos.r * Math.cos(a),
      y: props.cy - pos.r * Math.sin(a),
    };
  };
  const colocar = () => {
    const { x, y } = xy();
    el?.setAttribute("transform", `translate(${x} ${y})`);
    linea?.setAttribute("x2", String(x));
    linea?.setAttribute("y2", String(y));
  };
  createEffect(
    on(
      () =>
        [props.giros, props.radio, props.cx, props.cy, props.desde] as const,
      ([g, r], antes) => {
        gsap.killTweensOf(pos);
        if ((!antes && !props.desde) || reducido()) {
          pos.g = g;
          pos.r = r;
          colocar();
          return;
        }
        if (props.desde) {
          pos.g = props.desde.giros;
          pos.r = props.desde.radio;
        }
        gsap.to(pos, {
          g,
          r,
          duration: 0.8,
          ease: "power2.inOut",
          onUpdate: colocar,
        });
      },
    ),
  );
  onCleanup(() => gsap.killTweensOf(pos));
  const inicio = untrack(xy);
  return (
    <>
      <Show when={props.radial}>
        <line
          ref={linea}
          x1={props.cx}
          y1={props.cy}
          x2={inicio.x}
          y2={inicio.y}
          stroke-width="2"
          class="stroke-gold"
        />
      </Show>
      <g ref={el} transform={`translate(${inicio.x} ${inicio.y})`}>
        {props.children}
      </g>
    </>
  );
}

export function Ejes(props: {
  ancho: number;
  alto: number;
  cx: number;
  cy: number;
}) {
  return (
    <g class="stroke-border" stroke-width="1">
      <line x1={0} y1={props.cy} x2={props.ancho} y2={props.cy} />
      <line x1={props.cx} y1={0} x2={props.cx} y2={props.alto} />
    </g>
  );
}
