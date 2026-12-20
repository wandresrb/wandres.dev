/** @jsxImportSource @solidjs/web */
import {
  TEMPORALES,
  pasosTemporal,
  type CapituloTemporal,
} from "@lib/study/escenas/cpp-categorias-de-valor";
import { EscenaMemoria } from "./cpp-memoria";
import { usarTraza } from "./cpp-traza";

export type Capitulo = CapituloTemporal;

export default function EscenaTemporal(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const t = usarTraza({
    ancla: () => raiz,
    inicial: () => pasosTemporal(props.capitulo),
  });
  return (
    <EscenaMemoria
      ref={(el) => (raiz = el)}
      ancla={() => raiz}
      etiqueta="La vida de un temporal"
      traza={t}
      codigo={() => TEMPORALES[props.capitulo].codigo}
    />
  );
}
