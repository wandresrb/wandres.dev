/** @jsxImportSource @solidjs/web */
import type { FotoFichas } from "@lib/study/escenas/cpp-fichas";
import {
  CAPITULOS_GENERAR,
  type CapituloGenerar,
} from "@lib/study/escenas/cpp-generar";
import { EscenaFichas } from "./cpp-fichas";
import { usarTraza } from "./cpp-traza";

export type Capitulo = CapituloGenerar;

export default function EscenaGenerar(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const capitulo = () => CAPITULOS_GENERAR[props.capitulo]();
  const t = usarTraza<FotoFichas>({
    ancla: () => raiz,
    inicial: () => capitulo().pasos,
  });
  return (
    <EscenaFichas
      ref={(el) => (raiz = el)}
      ancla={() => raiz}
      etiqueta="Generar tipos, como modelo del borrador"
      traza={t}
      codigo={() => capitulo().codigo}
    />
  );
}
