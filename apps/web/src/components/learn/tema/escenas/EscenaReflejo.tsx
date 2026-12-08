/** @jsxImportSource @solidjs/web */
import { createSignal } from "@lib/reactivo";
import type { FotoFichas } from "@lib/study/escenas/cpp-fichas";
import {
  CAPITULOS_REFLEXION,
  ENTIDADES,
  FUNCIONES,
  probarConsulta,
  type CapituloReflexion,
  type Funcion,
} from "@lib/study/escenas/cpp-reflexion";
import { PRINCIPAL } from "./comun";
import { EscenaFichas } from "./cpp-fichas";
import { Retos, Selector, usarTraza } from "./cpp-traza";

export type Capitulo = CapituloReflexion | "libre";

const OPCIONES = ENTIDADES.map((e) => ({ id: e.id, texto: e.texto }));

const RETOS = [
  { id: "campos", texto: "Lista los campos de un tipo." },
  { id: "enumeradores", texto: "Lista los enumeradores de un tipo." },
  { id: "error", texto: "Haz una pregunta que no compilaría." },
] as const;

export default function EscenaReflejo(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const [entidad, setEntidad] = createSignal("x");
  const [funcion, setFuncion] = createSignal<Funcion>("identifier_of");
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const prueba = () => probarConsulta(entidad(), funcion());
  const capitulo = () =>
    props.capitulo === "libre"
      ? prueba()
      : CAPITULOS_REFLEXION[props.capitulo]();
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
      etiqueta="Reflexión, como modelo de P2996"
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
              nombre="Función"
              valor={funcion}
              opciones={FUNCIONES}
              alCambiar={setFuncion}
            />
            <Selector
              nombre="Entidad"
              valor={entidad}
              opciones={OPCIONES}
              alCambiar={setEntidad}
            />
            <button type="button" class={PRINCIPAL} onClick={correr}>
              Preguntar
            </button>
          </div>
          <Retos retos={RETOS} logrados={logrados} />
        </>
      )}
    </EscenaFichas>
  );
}
