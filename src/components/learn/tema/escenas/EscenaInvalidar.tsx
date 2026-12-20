/** @jsxImportSource @solidjs/web */
import { Show, createSignal, flush } from "solid-js";
import {
  NOMBRES_OPERACION,
  fotoRegla,
  invalida,
  pasosInvalidar,
  type CapituloInvalidar as C,
  type NombreContenedor,
  type Operacion,
} from "@lib/study/escenas/cpp-invalidacion";
import type { FotoFichas, PasoFichas } from "@lib/study/escenas/cpp-fichas";
import { EscenaFichas } from "./cpp-fichas";
import { Retos, Selector, usarTraza } from "./cpp-traza";

export type Capitulo = C | "libre";

const CONTENEDORES = (Object.keys(NOMBRES_OPERACION) as NombreContenedor[]).map(
  (id) => ({ id, texto: id }),
);

const RETOS = [
  {
    id: "mitad",
    texto: "Mata un iterador y deja viva la referencia al mismo elemento.",
  },
  { id: "todo", texto: "Invalida los dos." },
  { id: "nada", texto: "Inserta sin invalidar nada." },
] as const;

export default function EscenaInvalidar(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const [contenedor, setContenedor] = createSignal<NombreContenedor>("vector");
  const [operacion, setOperacion] =
    createSignal<Operacion>("insertar-sin-sitio");
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const opciones = () =>
    Object.entries(NOMBRES_OPERACION[contenedor()]).map(([id, texto]) => ({
      id: id as Operacion,
      texto,
    }));
  const pasoLibre = (): PasoFichas => {
    const v = invalida(contenedor(), operacion());
    return {
      texto: v.mueve,
      lineas: [],
      foto: fotoRegla(contenedor(), operacion(), true),
    };
  };
  const inicial = (): readonly PasoFichas[] =>
    props.capitulo === "libre"
      ? [pasoLibre()]
      : pasosInvalidar(props.capitulo).pasos;
  const t = usarTraza<FotoFichas>({ ancla: () => raiz, inicial });

  const correr = () => {
    const v = invalida(contenedor(), operacion());
    const hechos = new Set(logrados());
    if (!v.iterador && v.referencia) hechos.add("mitad");
    if (!v.iterador && !v.referencia) hechos.add("todo");
    if (v.iterador && v.referencia && operacion() !== "borrar-otro")
      hechos.add("nada");
    setLogrados(hechos);
    t.poner(inicial());
  };

  return (
    <EscenaFichas
      ref={(el) => {
        raiz = el;
      }}
      ancla={() => raiz}
      etiqueta="Qué sigue siendo válido"
      traza={t}
      codigo={() =>
        pasosInvalidar(props.capitulo === "libre" ? "reglas" : props.capitulo)
          .codigo
      }
    >
      {props.capitulo === "libre" && (
        <>
          <div class="flex flex-wrap items-end gap-2">
            <Selector
              nombre="Contenedor"
              valor={contenedor}
              opciones={CONTENEDORES}
              alCambiar={(v) => {
                setContenedor(v);
                flush();
                setOperacion(opciones()[0]!.id);
                flush();
                correr();
              }}
            />
            <Show when={contenedor()} keyed>
              <Selector
                nombre="Operación"
                valor={operacion}
                opciones={opciones()}
                alCambiar={(v) => {
                  setOperacion(v);
                  flush();
                  correr();
                }}
              />
            </Show>
          </div>
          <Retos retos={RETOS} logrados={logrados} />
        </>
      )}
    </EscenaFichas>
  );
}
