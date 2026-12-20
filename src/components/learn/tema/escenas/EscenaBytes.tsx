/** @jsxImportSource @solidjs/web */
import {
  CAPITULOS_BYTES,
  type CapituloBytes as Capitulo,
} from "@lib/study/escenas/cpp-casos";
import { EscenaCeldas } from "./cpp-celdas";
import { usarTraza } from "./cpp-traza";

export type { Capitulo };

export default function EscenaBytes(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const inicial = () => {
    const { pasos, codigo } = CAPITULOS_BYTES[props.capitulo]();
    return pasos.map((p) => ({ ...p, codigo }));
  };
  const t = usarTraza({ ancla: () => raiz, inicial });
  return (
    <EscenaCeldas
      ref={(el) => (raiz = el)}
      ancla={() => raiz}
      etiqueta="Los bytes que hay detrás de un puntero"
      traza={t}
    />
  );
}
