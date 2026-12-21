/** @jsxImportSource @solidjs/web */
import {
  CAPITULOS_DECIDIR,
  type CapituloDecidir,
} from "@lib/study/escenas/cpp-borrado";
import { EscenaCeldas } from "./cpp-celdas";
import { usarTraza } from "./cpp-traza";

export type Capitulo = CapituloDecidir;

export default function EscenaDecidir(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const t = usarTraza({
    ancla: () => raiz,
    inicial: () => CAPITULOS_DECIDIR[props.capitulo](),
  });
  return (
    <EscenaCeldas
      ref={(el) => (raiz = el)}
      ancla={() => raiz}
      etiqueta={
        props.capitulo === "total"
          ? "Una función que no sabe qué hay en la lista"
          : "Qué herramienta para qué conjunto de tipos"
      }
      traza={t}
    />
  );
}
