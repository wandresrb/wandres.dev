/** @jsxImportSource @solidjs/web */
import type { JSX } from "@solidjs/web";
import { usarControl } from "./comun";

export const RAIZ = "escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5";

const FOCO =
  "cursor-pointer outline-none [&:focus-visible>circle]:stroke-foreground [&:focus-visible>circle]:stroke-[3] [&:focus-visible>rect]:stroke-foreground [&:focus-visible>rect]:stroke-[3]";

export const usarJuego = (raiz: () => HTMLElement | undefined) =>
  usarControl(raiz, {
    siguiente: () => false,
    anterior: () => false,
    estado: () => ({ i: 0, total: 1, sonando: false, bloqueada: false }),
  });

export function Pulsable(props: {
  aria: string;
  alTocar: () => void;
  children: JSX.Element;
}) {
  return (
    <g
      role="button"
      tabindex="0"
      aria-label={props.aria}
      class={FOCO}
      onClick={() => props.alTocar()}
      onKeyDown={(e) => {
        if (e.key !== "Enter" && e.key !== " ") return;
        e.preventDefault();
        props.alTocar();
      }}
    >
      {props.children}
    </g>
  );
}

export function Dicho(props: { texto: string }) {
  return (
    <p aria-live="polite" class="m-0 min-h-16 type-body">
      {props.texto}
    </p>
  );
}
