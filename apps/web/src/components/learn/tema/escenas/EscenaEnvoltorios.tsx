/** @jsxImportSource @solidjs/web */
import { createSignal } from "@lib/reactivo";
import {
  CAPITULOS_ENVOLTORIOS,
  probarEnvoltorio,
  type CapituloEnvoltorios,
  type Envoltorio,
  type Uso,
} from "@lib/study/escenas/cpp-envoltorios";
import type { FotoFichas } from "@lib/study/escenas/cpp-fichas";
import { PRINCIPAL } from "./comun";
import { EscenaFichas } from "./cpp-fichas";
import { Retos, Selector, usarTraza } from "./cpp-traza";

export type Capitulo = CapituloEnvoltorios | "libre";

const TIPOS: readonly { id: Envoltorio; texto: string }[] = [
  { id: "function_ref", texto: "function_ref" },
  { id: "function", texto: "function" },
];
const USOS: readonly { id: Uso; texto: string }[] = [
  { id: "llamar", texto: "Se llama mientras dura" },
  { id: "guardar", texto: "Se guarda en un campo" },
];

const RETOS = [
  { id: "barato", texto: "Elige la pieza justa para llamar y no guardar." },
  { id: "guarda", texto: "Elige la pieza justa para guardar." },
  { id: "cuelga", texto: "Consigue una vista colgante." },
] as const;

export default function EscenaEnvoltorios(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const [tipo, setTipo] = createSignal<Envoltorio>("function_ref");
  const [uso, setUso] = createSignal<Uso>("llamar");
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const prueba = () => probarEnvoltorio(tipo(), uso());
  const capitulo = () =>
    props.capitulo === "libre"
      ? prueba()
      : CAPITULOS_ENVOLTORIOS[props.capitulo]();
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
      etiqueta="Envoltorios del borrador de C++26"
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
              nombre="Envoltorio"
              valor={tipo}
              opciones={TIPOS}
              alCambiar={setTipo}
            />
            <Selector
              nombre="Uso"
              valor={uso}
              opciones={USOS}
              alCambiar={setUso}
            />
            <button type="button" class={PRINCIPAL} onClick={correr}>
              Probar
            </button>
          </div>
          <Retos retos={RETOS} logrados={logrados} />
        </>
      )}
    </EscenaFichas>
  );
}
