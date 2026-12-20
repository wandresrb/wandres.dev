/** @jsxImportSource @solidjs/web */
import {
  CAPITULOS_CASOS,
  type CapituloCasos as Capitulo,
} from "@lib/study/escenas/cpp-casos";
import type { FotoFichas } from "@lib/study/escenas/cpp-fichas";
import { EscenaFichas } from "./cpp-fichas";
import { usarTraza } from "./cpp-traza";

export type { Capitulo };

export default function EscenaCasos(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const capitulo = () => CAPITULOS_CASOS[props.capitulo]();
  const t = usarTraza<FotoFichas>({
    ancla: () => raiz,
    inicial: () => capitulo().pasos,
  });
  return (
    <EscenaFichas
      ref={(el) => (raiz = el)}
      ancla={() => raiz}
      etiqueta="Los casos de comportamiento indefinido"
      traza={t}
      codigo={() => capitulo().codigo}
    />
  );
}
