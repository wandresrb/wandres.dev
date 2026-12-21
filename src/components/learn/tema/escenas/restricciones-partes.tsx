/** @jsxImportSource @solidjs/web */
import {
  createEffect,
  createMemo,
  createSignal,
  onSettled,
} from "solid-js";
import type { PasoCurva } from "@lib/study/escenas/restricciones-reales";
import { reducido } from "./comun";
import type { Medida, crearGraficaMedida } from "./alg-grafica";

export function Curva(props: {
  paso: () => PasoCurva;
  oculta: () => boolean;
  clave: () => string;
  etiqueta: string;
}) {
  let lienzo: HTMLDivElement | undefined;
  const [grafica, setGrafica] =
    createSignal<ReturnType<typeof crearGraficaMedida>>();
  const medida = createMemo<Medida>(() => {
    const p = props.paso();
    return {
      forma: p.forma,
      marcas: p.marcas,
      ejeX: p.ejeX,
      ejeY: p.ejeY,
      series: p.series,
      compacto: true,
      hasta: props.oculta() ? p.hasta - 1 : p.hasta,
      ...(p.log ? { log: true } : {}),
    };
  });
  let pintada = "";
  createEffect(
    () => {
      const g = grafica();
      if (!g) return undefined;
      return { g, m: medida(), clave: props.clave() };
    },
    (v) => {
      if (!v) return;
      v.g.pintar(v.m, v.clave !== pintada, !reducido());
      pintada = v.clave;
    },
  );
  onSettled(() => {
    if (!lienzo) return;
    const nodo = lienzo;
    const observador = new ResizeObserver(() => grafica()?.medir());
    observador.observe(nodo);
    const tema = new MutationObserver(() => grafica()?.retintar());
    tema.observe(document.documentElement, { attributeFilter: ["class"] });
    let vivo = true;
    void import("./alg-grafica").then(({ crearGraficaMedida }) => {
      if (vivo) setGrafica(crearGraficaMedida(nodo));
    });
    return () => {
      vivo = false;
      observador.disconnect();
      tema.disconnect();
      grafica()?.cerrar();
    };
  });
  return (
    <div
      ref={lienzo}
      role="img"
      aria-label={props.etiqueta}
      class="h-72 w-full sm:h-80"
    />
  );
}
