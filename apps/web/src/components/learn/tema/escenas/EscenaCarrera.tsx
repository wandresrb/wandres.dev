/** @jsxImportSource @solidjs/web */
import { Show } from "solid-js";
import { createSignal } from "@lib/reactivo";
import {
  ACCESOS,
  CAPITULOS_CARRERA,
  ORDENES,
  logrosPar,
  pasosPar,
  type CapituloCarrera,
  type IdAcceso,
  type Orden,
} from "@lib/study/escenas/cpp-carreras";
import { PRINCIPAL } from "./comun";
import { EscenaFichas } from "./cpp-fichas";
import { Retos, Selector, usarTraza } from "./cpp-traza";

export type Capitulo = CapituloCarrera | "libre";

const OPCIONES = ACCESOS.map((a) => ({ id: a.id, texto: a.texto }));

const RETOS = [
  { id: "carrera", texto: "Encuentra una carrera." },
  { id: "distintas", texto: "Dos escrituras sin carrera." },
  { id: "lecturas", texto: "La misma posición, sin conflicto." },
  { id: "ordenada", texto: "Un conflicto que algo ordena." },
] as const;

export default function EscenaCarrera(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const [a, setA] = createSignal<IdAcceso>("esc0");
  const [b, setB] = createSignal<IdAcceso>("lee0");
  const [orden, setOrden] = createSignal<Orden>("nada");
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const inicial = () =>
    props.capitulo === "libre"
      ? pasosPar(a(), b(), orden(), false).slice(0, 1)
      : CAPITULOS_CARRERA[props.capitulo]();
  const t = usarTraza({ ancla: () => raiz, inicial });
  const correr = () => {
    t.poner(pasosPar(a(), b(), orden(), false));
    setLogrados(new Set([...logrados(), ...logrosPar(a(), b(), orden())]));
  };
  return (
    <EscenaFichas
      ref={(el) => (raiz = el)}
      ancla={() => raiz}
      etiqueta="La prueba de una carrera de datos"
      traza={t}
      codigo={() => []}
      alReiniciar={() => {
        setLogrados(new Set<string>());
        t.reiniciar();
      }}
    >
      <Show when={props.capitulo === "libre"}>
        <div class="flex flex-wrap items-end gap-2">
          <Selector
            nombre="Hilo 1"
            valor={a}
            opciones={OPCIONES}
            alCambiar={setA}
          />
          <Selector
            nombre="Hilo 2"
            valor={b}
            opciones={OPCIONES}
            alCambiar={setB}
          />
          <Selector
            nombre="Los ordena"
            valor={orden}
            opciones={ORDENES}
            alCambiar={setOrden}
          />
          <button type="button" class={PRINCIPAL} onClick={correr}>
            Probar
          </button>
        </div>
        <Retos retos={RETOS} logrados={logrados} />
      </Show>
    </EscenaFichas>
  );
}
