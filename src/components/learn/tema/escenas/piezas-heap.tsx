/** @jsxImportSource @solidjs/web */
import { gsap } from "gsap";
import { createEffect, onCleanup, untrack } from "solid-js";
import { reducido } from "./comun";

export interface Caja {
  x: number;
  y: number;
  w: number;
  h: number;
}

export type Tono = "normal" | "foco" | "par" | "rota";

const TINTA: Record<Tono, string> = {
  normal: "",
  foco: "",
  par: "stroke-foreground!",
  rota: "fill-destructive/15! stroke-destructive!",
};

export function Ficha(props: {
  lugar: () => (Caja & { redonda?: boolean }) | undefined;
  nace: () => { x: number; y: number };
  texto: () => string;
  tono: () => Tono;
  elegible: () => boolean;
}) {
  let el: SVGGElement | undefined;
  let alza: SVGGElement | undefined;
  let viva = false;
  createEffect(
    () => props.lugar(),
    (d, antes) => {
      if (!el || !alza) return;
      if (!d) {
        viva = false;
        if (reducido()) gsap.set(el, { opacity: 0 });
        else gsap.to(el, { opacity: 0, duration: 0.25, overwrite: true });
        return;
      }
      const x = d.x + d.w / 2;
      const y = d.y + d.h / 2;
      if (reducido()) {
        gsap.set(el, { x, y, opacity: 1 });
        viva = true;
        return;
      }
      if (!viva) gsap.set(el, { ...untrack(() => props.nace()), opacity: 0 });
      gsap.to(el, {
        x,
        y,
        opacity: 1,
        duration: 0.55,
        ease: "power2.inOut",
        overwrite: true,
      });
      if (viva && antes && !d.redonda && antes.y === d.y && antes.x !== d.x)
        gsap.fromTo(
          alza,
          { y: 0 },
          {
            y: d.x > antes.x ? -26 : 26,
            duration: 0.275,
            ease: "sine.out",
            yoyo: true,
            repeat: 1,
            overwrite: true,
          },
        );
      viva = true;
    },
  );
  onCleanup(() => gsap.killTweensOf([el, alza]));
  const caja = () => props.lugar() ?? { x: 0, y: 0, w: 40, h: 40 };
  return (
    <g ref={el} opacity="0" class="pointer-events-none">
      <g ref={alza}>
        <rect
          x={-caja().w / 2}
          y={-caja().h / 2}
          width={caja().w}
          height={caja().h}
          rx={props.lugar()?.redonda ? caja().w / 2 : 9}
          stroke-width={props.tono() === "normal" ? 1.5 : 2.5}
          data-foco={props.tono() === "foco" ? "" : undefined}
          data-elegible={props.elegible() ? "" : undefined}
          class={`escena-cubeta transition-colors duration-200 ${TINTA[props.tono()]}`}
        />
        <text
          text-anchor="middle"
          dominant-baseline="central"
          class="fill-foreground font-mono text-[16px] font-semibold"
        >
          {props.texto()}
        </text>
      </g>
    </g>
  );
}

export function Hueco(props: {
  caja: () => Caja & { redonda?: boolean };
  i: number;
  etiqueta: () => string;
  libre: () => boolean;
  visible: () => boolean;
  tocable: () => boolean;
  enfocable: () => boolean;
  tocar: () => void;
  bajo: number;
}) {
  const c = props.caja;
  return (
    <g
      role={props.tocable() ? "button" : undefined}
      tabindex={props.tocable() && props.enfocable() ? 0 : undefined}
      aria-label={props.tocable() ? props.etiqueta() : undefined}
      onClick={() => props.tocable() && props.tocar()}
      onKeyDown={(e) => {
        if (props.tocable() && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          props.tocar();
        }
      }}
      opacity={props.visible() ? 1 : 0}
      class={props.tocable() ? "cursor-pointer focus-ring" : undefined}
    >
      <rect
        x={c().x}
        y={c().y}
        width={c().w}
        height={c().h}
        rx={c().redonda ? c().w / 2 : 9}
        stroke-width="1.5"
        stroke-dasharray="4 4"
        class={
          props.libre()
            ? "fill-none stroke-muted-foreground/50"
            : "fill-transparent stroke-none"
        }
      />
      <text
        x={c().x + c().w / 2}
        y={c().y + c().h + props.bajo}
        text-anchor="middle"
        class="fill-muted-foreground font-mono text-[12px] [paint-order:stroke] stroke-background stroke-[3px]"
      >
        {props.i}
      </text>
    </g>
  );
}

export function Nota(props: {
  x: number;
  y: number;
  texto: string;
  alerta?: boolean | undefined;
}) {
  return (
    <text
      x={props.x}
      y={props.y}
      text-anchor="middle"
      class={[
        "pointer-events-none text-[12px] font-semibold [paint-order:stroke] stroke-background stroke-[4px]",
        props.alerta ? "fill-destructive" : "fill-foreground",
      ]}
    >
      {props.texto}
    </text>
  );
}

export function Cuenta(props: {
  nombre: string;
  valor: string;
  activa?: boolean | undefined;
}) {
  return (
    <div
      data-activa={props.activa ? "" : undefined}
      class="escena-estacion flex min-w-0 flex-col gap-0.5 rounded-2xl px-2.5 py-2 sm:px-3"
    >
      <span class="type-caption text-muted-foreground">{props.nombre}</span>
      <span class="font-mono text-sm font-semibold">{props.valor}</span>
    </div>
  );
}

export function arco(a: Caja, b: Caja) {
  const ax = a.x + a.w / 2;
  const bx = b.x + b.w / 2;
  if (a.y === b.y) {
    const y = a.y - 20;
    const alto = 12 + Math.abs(bx - ax) * 0.14;
    return `M${ax} ${y} C${ax} ${y - alto} ${bx} ${y - alto} ${bx} ${y}`;
  }
  const [arriba, abajo] = a.y < b.y ? [a, b] : [b, a];
  const x1 = arriba.x + arriba.w / 2;
  const x2 = abajo.x + abajo.w / 2;
  const y1 = arriba.y + arriba.h + 20;
  const y2 = abajo.y - 20;
  return `M${x1} ${y1} C${x1} ${y1 + 16} ${x2} ${y2 - 16} ${x2} ${y2}`;
}
