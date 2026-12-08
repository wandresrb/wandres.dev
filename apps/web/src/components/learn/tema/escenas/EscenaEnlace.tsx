/** @jsxImportSource @solidjs/web */
import { Show } from "solid-js";
import { createSignal } from "@lib/reactivo";
import {
  CAPITULOS_ENLACE,
  CODIGO_TABLA,
  reparar,
  type Arreglo,
  type ArregloMetodo,
  type CapituloEnlace,
  type PasoEnlace,
} from "@lib/study/escenas/cpp-enlace";
import { PRINCIPAL } from "./comun";
import { EscenaFichas } from "./cpp-fichas";
import { Retos, Selector, usarTraza } from "./cpp-traza";

export type Capitulo = CapituloEnlace | "libre";

const ARREGLOS: readonly { id: Arreglo; texto: string }[] = [
  { id: "nada", texto: "sin nada" },
  { id: "inline", texto: "inline" },
  { id: "static", texto: "static" },
];

const ARREGLOS_METODO: readonly { id: ArregloMetodo; texto: string }[] = [
  { id: "nada", texto: "sin nada" },
  { id: "inline", texto: "inline" },
  { id: "cpp", texto: "moverla a tabla.cpp" },
];

const RETOS = [
  { id: "tres", texto: "Mira los tres choques de la cabecera." },
  { id: "enlaza", texto: "Haz que enlace." },
  {
    id: "una-capacidad",
    texto: "Enlaza con una sola `capacidad` en el programa.",
  },
  { id: "al-cpp", texto: "Enlaza dejando `limpiar` en un solo `.cpp`." },
] as const;

const APERTURA: PasoEnlace = {
  texto:
    "Esta cabecera da `duplicate symbol`. Antes de enlazar, di cuántas entidades quieres de cada cosa.",
  lineas: [],
  foto: { zonas: [] },
  codigo: CODIGO_TABLA,
};

export default function EscenaEnlace(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const c = props.capitulo;
  const inicial = (): readonly PasoEnlace[] =>
    c === "libre" ? [APERTURA] : CAPITULOS_ENLACE[c]();
  const t = usarTraza({ ancla: () => raiz, inicial });
  const [capacidad, setCapacidad] = createSignal<Arreglo>("nada");
  const [hash, setHash] = createSignal<Arreglo>("nada");
  const [limpiar, setLimpiar] = createSignal<ArregloMetodo>("nada");
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const enlazar = () => {
    const r = reparar({
      capacidad: capacidad(),
      hash: hash(),
      limpiar: limpiar(),
    });
    t.poner(r.pasos);
    setLogrados(new Set([...logrados(), ...r.logros]));
  };
  return (
    <EscenaFichas
      ref={(el) => (raiz = el)}
      ancla={() => raiz}
      etiqueta="Archivos objeto y un enlazador"
      traza={t}
      codigo={() => []}
      alReiniciar={() => {
        setLogrados(new Set<string>());
        t.reiniciar();
      }}
    >
      <Show when={c === "libre"}>
        <div class="flex flex-wrap items-end gap-2">
          <Selector
            nombre="capacidad"
            valor={capacidad}
            opciones={ARREGLOS}
            alCambiar={setCapacidad}
          />
          <Selector
            nombre="hash"
            valor={hash}
            opciones={ARREGLOS}
            alCambiar={setHash}
          />
          <Selector
            nombre="Tabla::limpiar"
            valor={limpiar}
            opciones={ARREGLOS_METODO}
            alCambiar={setLimpiar}
          />
          <button type="button" class={PRINCIPAL} onClick={enlazar}>
            Enlazar
          </button>
        </div>
        <Retos retos={RETOS} logrados={logrados} />
      </Show>
    </EscenaFichas>
  );
}
