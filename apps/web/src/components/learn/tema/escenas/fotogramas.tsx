/** @jsxImportSource @solidjs/web */
import { gsap } from "gsap";
import {
  Show,
  createContext,
  onSettled,
  useContext,
  type Accessor,
} from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import type { JSX } from "@solidjs/web";
import { reducido } from "./comun";

export const FPS = 30;

export const CURVA = {
  entra: gsap.parseEase("power3.out"),
  sale: gsap.parseEase("power3.in"),
  mueve: gsap.parseEase("power2.inOut"),
};

export function tramo(
  frame: number,
  desde: readonly [number, number],
  hasta: readonly [number, number],
  curva: (t: number) => number = CURVA.mueve,
) {
  const avance = (frame - desde[0]) / (desde[1] - desde[0]);
  const t = curva(Math.min(1, Math.max(0, avance)));
  return hasta[0] + (hasta[1] - hasta[0]) * t;
}

const Fotograma = createContext<Accessor<number>>(() => 0);

export const usarFotograma = () => useContext(Fotograma);

export function Secuencia(props: {
  desde: number;
  duracion: number;
  children: JSX.Element;
}) {
  const padre = usarFotograma();
  const relativo = createMemo(() => padre() - props.desde);
  return (
    <Show when={relativo() >= 0 && relativo() < props.duracion}>
      <Fotograma value={relativo}>{props.children}</Fotograma>
    </Show>
  );
}

export const Composicion = Fotograma;

export function usarFotogramas(
  duracion: number,
  raiz: () => HTMLElement | undefined,
) {
  const [frame, setFrame] = createSignal(0);
  const [sonando, setSonando] = createSignal(false);
  let vuelta = 0;
  let antes = 0;
  let tope = duracion;

  const pausar = () => {
    cancelAnimationFrame(vuelta);
    setSonando(false);
  };
  const girar = (ahora: number) => {
    const siguiente = frame() + ((ahora - antes) / 1000) * FPS;
    antes = ahora;
    if (siguiente >= tope) {
      setFrame(tope);
      pausar();
      return;
    }
    setFrame(siguiente);
    vuelta = requestAnimationFrame(girar);
  };
  const sonar = (hasta = duracion) => {
    pausar();
    tope = hasta;
    if (reducido()) {
      setFrame(hasta);
      return;
    }
    setSonando(true);
    antes = performance.now();
    vuelta = requestAnimationFrame(girar);
  };
  const ir = (f: number) => {
    pausar();
    setFrame(f);
  };

  onSettled(() => {
    const el = raiz();
    if (!el) return;
    const vista = new IntersectionObserver(([e]) => {
      if (!e?.isIntersecting) pausar();
    });
    vista.observe(el);
    return () => {
      vista.disconnect();
      cancelAnimationFrame(vuelta);
    };
  });

  return { frame, sonando, sonar, pausar, ir };
}
