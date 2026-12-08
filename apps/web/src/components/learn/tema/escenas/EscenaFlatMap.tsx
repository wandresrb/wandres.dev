/** @jsxImportSource @solidjs/web */
import { createSignal } from "@lib/reactivo";
import {
  CAPITULOS_FLAT,
  CLAVES_LIBRES,
  FlatSim,
  operarFlat,
  type CapituloFlat,
} from "@lib/study/escenas/cpp-flat";
import { BOTON, PRINCIPAL } from "./comun";
import { EscenaCeldas } from "./cpp-celdas";
import { Retos, Selector, usarTraza } from "./cpp-traza";

export type Capitulo = CapituloFlat | "libre";

const OPCIONES = CLAVES_LIBRES.map((id) => ({ id, texto: id }));

const RETOS = [
  { id: "inicio", texto: "Inserta una clave que desplace a todas." },
  { id: "final", texto: "Inserta una clave que no desplace a nadie." },
  { id: "falta", texto: "Busca una clave que no esté." },
] as const;

const semilla = () => {
  const f = new FlatSim();
  for (const k of ["c", "f", "j"]) f.insertar(k, f.claves.length);
  return f;
};

export default function EscenaFlatMap(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  let tabla = semilla();
  const [clave, setClave] = createSignal(CLAVES_LIBRES[0]!);
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const inicial = () =>
    props.capitulo === "libre"
      ? operarFlat(tabla, "buscar", "c").pasos
      : CAPITULOS_FLAT[props.capitulo]();
  const t = usarTraza({ ancla: () => raiz, inicial });
  const operar = (op: "insertar" | "buscar") => {
    const p = operarFlat(tabla, op, clave());
    t.poner(p.pasos);
    setLogrados(new Set([...logrados(), ...p.logros]));
  };
  return (
    <EscenaCeldas
      ref={(el) => (raiz = el)}
      ancla={() => raiz}
      etiqueta="Un flat_map en memoria"
      traza={t}
      alReiniciar={() => {
        tabla = semilla();
        setLogrados(new Set<string>());
        t.reiniciar();
      }}
    >
      {props.capitulo === "libre" && (
        <>
          <div class="flex flex-wrap items-end gap-2">
            <Selector
              nombre="Clave"
              valor={clave}
              opciones={OPCIONES}
              alCambiar={setClave}
            />
            <button
              type="button"
              class={PRINCIPAL}
              onClick={() => operar("insertar")}
            >
              Insertar
            </button>
            <button
              type="button"
              class={BOTON}
              onClick={() => operar("buscar")}
            >
              Buscar
            </button>
          </div>
          <Retos retos={RETOS} logrados={logrados} />
        </>
      )}
    </EscenaCeldas>
  );
}
