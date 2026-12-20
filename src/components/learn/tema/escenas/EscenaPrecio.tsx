/** @jsxImportSource @solidjs/web */
import {
  CAPITULOS_PRECIO,
  type CapituloPrecio,
} from "@lib/study/escenas/cpp-precio";
import { EscenaCeldas } from "./cpp-celdas";
import { usarTraza } from "./cpp-traza";

export type Capitulo = CapituloPrecio;

export default function EscenaPrecio(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const t = usarTraza({
    ancla: () => raiz,
    inicial: () => CAPITULOS_PRECIO[props.capitulo](),
  });
  return (
    <EscenaCeldas
      ref={(el) => (raiz = el)}
      ancla={() => raiz}
      etiqueta={
        props.capitulo === "copia"
          ? "Lo que cuesta copiar un shared_ptr"
          : "Lo que cuesta una tabla al compilar"
      }
      traza={t}
    />
  );
}
