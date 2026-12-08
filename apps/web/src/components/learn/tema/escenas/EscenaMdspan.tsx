/** @jsxImportSource @solidjs/web */
import { createSignal } from "@lib/reactivo";
import {
  CAPITULOS_MDSPAN,
  probarCelda,
  type CapituloMdspan,
  type Disposicion,
} from "@lib/study/escenas/cpp-mdspan";
import { PRINCIPAL } from "./comun";
import { EscenaCeldas } from "./cpp-celdas";
import { Retos, Selector, usarTraza } from "./cpp-traza";

export type Capitulo = CapituloMdspan | "libre";

const FILAS = [
  { id: "0", texto: "0" },
  { id: "1", texto: "1" },
];
const COLUMNAS = [...FILAS, { id: "2", texto: "2" }];
const ORDENES = [
  { id: "right", texto: "layout_right" },
  { id: "left", texto: "layout_left" },
] as const;

const RETOS = [
  { id: "distinta", texto: "Halla una celda que cambie de posición." },
  { id: "igual", texto: "Halla una celda que no cambie." },
] as const;

export default function EscenaMdspan(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const [fila, setFila] = createSignal("1");
  const [col, setCol] = createSignal("1");
  const [orden, setOrden] = createSignal<Disposicion>("right");
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const prueba = () => probarCelda(Number(fila()), Number(col()), orden());
  const inicial = () =>
    props.capitulo === "libre"
      ? prueba().pasos
      : CAPITULOS_MDSPAN[props.capitulo]();
  const t = usarTraza({ ancla: () => raiz, inicial });
  const correr = () => {
    const p = prueba();
    t.poner(p.pasos);
    setLogrados(new Set([...logrados(), ...p.logros]));
  };
  return (
    <EscenaCeldas
      ref={(el) => (raiz = el)}
      ancla={() => raiz}
      etiqueta="Un mdspan traduce índices"
      traza={t}
      alReiniciar={() => {
        setLogrados(new Set<string>());
        t.reiniciar();
      }}
    >
      {props.capitulo === "libre" && (
        <>
          <div class="flex flex-wrap items-end gap-2">
            <Selector
              nombre="Fila"
              valor={fila}
              opciones={FILAS}
              alCambiar={setFila}
            />
            <Selector
              nombre="Columna"
              valor={col}
              opciones={COLUMNAS}
              alCambiar={setCol}
            />
            <Selector
              nombre="Orden"
              valor={orden}
              opciones={ORDENES}
              alCambiar={setOrden}
            />
            <button type="button" class={PRINCIPAL} onClick={correr}>
              Leer
            </button>
          </div>
          <Retos retos={RETOS} logrados={logrados} />
        </>
      )}
    </EscenaCeldas>
  );
}
