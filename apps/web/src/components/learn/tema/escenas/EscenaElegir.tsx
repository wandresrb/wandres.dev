/** @jsxImportSource @solidjs/web */
import { createSignal } from "@lib/reactivo";
import {
  elegir,
  pasosEleccion,
  pasosElegir,
  SESIONES,
  type CapituloElegir as C,
  type Perfil,
} from "@lib/study/escenas/cpp-invalidacion";
import type { FotoFichas } from "@lib/study/escenas/cpp-fichas";
import { EscenaFichas } from "./cpp-fichas";
import { Retos, Selector, usarTraza } from "./cpp-traza";

export type Capitulo = C | "libre";

const DOMINANTE: { id: Perfil["dominante"]; texto: string }[] = [
  { id: "clave", texto: "buscar por clave" },
  { id: "rango", texto: "consultar por rango" },
  { id: "recorrer", texto: "recorrer todo" },
];
const SI_NO = [
  { id: "no", texto: "no" },
  { id: "si", texto: "sí" },
] as const;

const RETOS = [
  { id: "map", texto: "Haz que vuelva `map`." },
  { id: "flat_map", texto: "Haz que gane `flat_map`." },
  { id: "vector", texto: "Haz que gane `vector`." },
  { id: "unordered_map", texto: "Vuelve a `unordered_map`." },
] as const;

const APERTURA = "Cambia el perfil de uso y sigue qué queda en pie.";

export default function EscenaElegir(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const [dominante, setDominante] = createSignal(SESIONES.dominante);
  const [orden, setOrden] = createSignal<"si" | "no">("no");
  const [poco, setPoco] = createSignal<"si" | "no">("no");
  const [direcciones, setDirecciones] = createSignal<"si" | "no">("si");
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const perfil = (): Perfil => ({
    dominante: dominante(),
    orden: orden() === "si",
    cambiaPoco: poco() === "si",
    direcciones: direcciones() === "si",
  });
  const inicial = () =>
    props.capitulo === "libre"
      ? pasosElegir(perfil(), false, APERTURA)
      : pasosEleccion(props.capitulo).pasos;
  const t = usarTraza<FotoFichas>({ ancla: () => raiz, inicial });

  const correr = () => {
    setLogrados(new Set([...logrados(), elegir(perfil()).gana]));
    t.poner(inicial(), true);
  };
  const cambia =
    <T,>(poner: (v: T) => void) =>
    (v: T) => {
      poner(v);
      correr();
    };

  return (
    <EscenaFichas
      ref={(el) => {
        raiz = el;
      }}
      ancla={() => raiz}
      etiqueta="Contenedores y perfil de uso"
      traza={t}
      codigo={() =>
        pasosEleccion(props.capitulo === "libre" ? "elegir" : props.capitulo)
          .codigo
      }
    >
      {props.capitulo === "libre" && (
        <>
          <div class="flex flex-wrap items-end gap-2">
            <Selector
              nombre="Operación dominante"
              valor={dominante}
              opciones={DOMINANTE}
              alCambiar={cambia(setDominante)}
            />
            <Selector
              nombre="¿Hace falta orden?"
              valor={orden}
              opciones={SI_NO}
              alCambiar={cambia(setOrden)}
            />
            <Selector
              nombre="¿Cambia poco?"
              valor={poco}
              opciones={SI_NO}
              alCambiar={cambia(setPoco)}
            />
            <Selector
              nombre="¿Guardan punteros?"
              valor={direcciones}
              opciones={SI_NO}
              alCambiar={cambia(setDirecciones)}
            />
          </div>
          <Retos retos={RETOS} logrados={logrados} />
        </>
      )}
    </EscenaFichas>
  );
}
