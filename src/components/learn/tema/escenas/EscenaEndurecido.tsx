/** @jsxImportSource @solidjs/web */
import {
  CAPITULOS_ENDURECIDO,
  type CapituloEndurecido,
} from "@lib/study/escenas/cpp-endurecido";
import { EscenaCeldas } from "./cpp-celdas";
import { usarTraza } from "./cpp-traza";

export type Capitulo = CapituloEndurecido;

export default function EscenaEndurecido(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const t = usarTraza({
    ancla: () => raiz,
    inicial: () => CAPITULOS_ENDURECIDO[props.capitulo](),
  });
  return (
    <EscenaCeldas
      ref={(el) => (raiz = el)}
      ancla={() => raiz}
      etiqueta="Una biblioteca endurecida"
      traza={t}
    />
  );
}
