/** @jsxImportSource @solidjs/web */
import {
  CAPITULOS_LANZAR,
  type CapituloLanzar,
} from "@lib/study/escenas/cpp-errores";
import { EscenaMemoria } from "./cpp-memoria";
import { usarTraza } from "./cpp-traza";

export type Capitulo = CapituloLanzar;

export default function EscenaLanzar(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const t = usarTraza({
    ancla: () => raiz,
    inicial: () => CAPITULOS_LANZAR[props.capitulo](),
  });
  return (
    <EscenaMemoria
      ref={(el) => (raiz = el)}
      ancla={() => raiz}
      etiqueta="Una excepción sube por la pila"
      traza={t}
      codigo={() => []}
    />
  );
}
