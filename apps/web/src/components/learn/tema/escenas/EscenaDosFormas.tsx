/** @jsxImportSource @solidjs/web */
import { CAPITULOS_CELDAS_ODR } from "@lib/study/escenas/cpp-enlace";
import { EscenaCeldas } from "./cpp-celdas";
import { usarTraza } from "./cpp-traza";

export type Capitulo = keyof typeof CAPITULOS_CELDAS_ODR;

export default function EscenaDosFormas(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const t = usarTraza({
    ancla: () => raiz,
    inicial: () => CAPITULOS_CELDAS_ODR[props.capitulo](),
  });
  return (
    <EscenaCeldas
      ref={(el) => (raiz = el)}
      ancla={() => raiz}
      etiqueta="Dos formas para un mismo nombre"
      traza={t}
    />
  );
}
