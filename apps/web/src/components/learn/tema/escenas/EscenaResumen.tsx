/** @jsxImportSource @solidjs/web */
import { createSignal } from "@lib/reactivo";
import {
  EJEMPLO,
  pasosAmdahl,
  pasosResumir,
} from "@lib/study/escenas/cpp-medir";
import { Selector, usarTraza } from "./cpp-traza";
import { PRINCIPAL } from "./comun";
import { EscenaCeldas } from "./cpp-celdas";

export type Capitulo = "resumir" | "resumir-libre" | "amdahl" | "amdahl-libre";

const COLAS = ["14", "20", "90", "400"].map((id) => ({
  id,
  texto: `${id} ms`,
}));
const PARTES = ["10", "20", "40", "60", "80"].map((id) => ({
  id,
  texto: `${id} %`,
}));
const VECES = ["2", "4", "10", "100"].map((id) => ({
  id,
  texto: `${id} veces`,
}));

export default function EscenaResumen(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const [cola, setCola] = createSignal("90");
  const [parte, setParte] = createSignal("20");
  const [veces, setVeces] = createSignal("2");
  const datos = () => [...EJEMPLO.slice(0, -1), Number(cola())];
  const libre = () =>
    props.capitulo === "resumir-libre"
      ? pasosResumir(datos(), false)
      : pasosAmdahl(Number(parte()) / 100, Number(veces()), false);
  const inicial = () =>
    props.capitulo === "resumir"
      ? pasosResumir()
      : props.capitulo === "amdahl"
        ? pasosAmdahl()
        : libre();
  const t = usarTraza({ ancla: () => raiz, inicial });
  const correr = () => t.poner(libre());
  return (
    <EscenaCeldas
      ref={(el) => (raiz = el)}
      ancla={() => raiz}
      etiqueta="Resumir una medición"
      traza={t}
    >
      {props.capitulo === "resumir-libre" && (
        <div class="flex flex-wrap items-end gap-2">
          <Selector
            nombre="La medición más lenta"
            valor={cola}
            opciones={COLAS}
            alCambiar={setCola}
          />
          <button type="button" class={PRINCIPAL} onClick={correr}>
            Resumir
          </button>
        </div>
      )}
      {props.capitulo === "amdahl-libre" && (
        <div class="flex flex-wrap items-end gap-2">
          <Selector
            nombre="La función gasta"
            valor={parte}
            opciones={PARTES}
            alCambiar={setParte}
          />
          <Selector
            nombre="La aceleras"
            valor={veces}
            opciones={VECES}
            alCambiar={setVeces}
          />
          <button type="button" class={PRINCIPAL} onClick={correr}>
            Calcular
          </button>
        </div>
      )}
    </EscenaCeldas>
  );
}
