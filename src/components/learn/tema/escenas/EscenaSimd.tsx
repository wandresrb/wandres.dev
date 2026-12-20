/** @jsxImportSource @solidjs/web */
import { CAPITULOS_SIMD, type CapituloSimd } from "@lib/study/escenas/cpp-simd";
import { EscenaCeldas } from "./cpp-celdas";
import { usarTraza } from "./cpp-traza";

export type Capitulo = CapituloSimd;

export default function EscenaSimd(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const t = usarTraza({
    ancla: () => raiz,
    inicial: () => CAPITULOS_SIMD[props.capitulo](),
  });
  return (
    <EscenaCeldas
      ref={(el) => (raiz = el)}
      ancla={() => raiz}
      etiqueta="Ocho valores a la vez"
      traza={t}
    />
  );
}
