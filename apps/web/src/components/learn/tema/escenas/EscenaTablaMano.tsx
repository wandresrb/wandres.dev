/** @jsxImportSource @solidjs/web */
import { createSignal } from "@lib/reactivo";
import type { FotoFichas } from "@lib/study/escenas/cpp-fichas";
import {
  CAMBIOS,
  CAPITULOS_TABLA,
  probarTabla,
  type Cambio,
  type CapituloTabla,
} from "@lib/study/escenas/cpp-tabla";
import { PRINCIPAL } from "./comun";
import { EscenaFichas } from "./cpp-fichas";
import { Retos, Selector, usarTraza } from "./cpp-traza";

export type Capitulo = CapituloTabla | "libre";

const RETOS = [
  { id: "CRUZADA", texto: "Haz que la tabla mienta." },
  { id: "CON_Z", texto: "Haz que la tabla se quede vieja." },
] as const;

export default function EscenaTablaMano(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const [cambio, setCambio] = createSignal<Cambio>("NADA");
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const prueba = () => probarTabla(cambio());
  const capitulo = () =>
    props.capitulo === "libre" ? prueba() : CAPITULOS_TABLA[props.capitulo]();
  const t = usarTraza<FotoFichas>({
    ancla: () => raiz,
    inicial: () => capitulo().pasos,
  });
  const correr = () => {
    const p = prueba();
    t.poner(p.pasos);
    setLogrados(new Set([...logrados(), ...p.logros]));
  };
  return (
    <EscenaFichas
      ref={(el) => (raiz = el)}
      ancla={() => raiz}
      etiqueta="Una tabla de campos, a mano"
      traza={t}
      codigo={() => capitulo().codigo}
      alReiniciar={() => {
        setLogrados(new Set<string>());
        t.reiniciar();
      }}
    >
      {props.capitulo === "libre" && (
        <>
          <div class="flex flex-wrap items-end gap-2">
            <Selector
              nombre="Cambio"
              valor={cambio}
              opciones={CAMBIOS}
              alCambiar={setCambio}
            />
            <button type="button" class={PRINCIPAL} onClick={correr}>
              Compilar
            </button>
          </div>
          <Retos retos={RETOS} logrados={logrados} />
        </>
      )}
    </EscenaFichas>
  );
}
