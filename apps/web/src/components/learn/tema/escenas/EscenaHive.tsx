/** @jsxImportSource @solidjs/web */
import { createSignal } from "@lib/reactivo";
import {
  BALAS,
  CAPITULOS_HIVE,
  operarHive,
  semillaHive,
  type CapituloHive,
} from "@lib/study/escenas/cpp-hive";
import { BOTON, PRINCIPAL } from "./comun";
import { EscenaCeldas } from "./cpp-celdas";
import { Retos, Selector, usarTraza } from "./cpp-traza";

export type Capitulo = CapituloHive | "libre";

const OPCIONES = BALAS.map((id) => ({ id, texto: id }));

const RETOS = [
  { id: "hueco", texto: "Deja un hueco." },
  { id: "reusa", texto: "Haz que se reutilice." },
  { id: "nuevo", texto: "Haz que abra otro bloque." },
] as const;

export default function EscenaHive(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  let colmena = semillaHive();
  const [bala, setBala] = createSignal("b2");
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const inicial = () =>
    props.capitulo === "libre"
      ? operarHive(colmena, "borrar", "ninguna").pasos
      : CAPITULOS_HIVE[props.capitulo]();
  const t = usarTraza({ ancla: () => raiz, inicial });
  const operar = (op: "insertar" | "borrar") => {
    const p = operarHive(colmena, op, bala());
    t.poner(p.pasos);
    setLogrados(new Set([...logrados(), ...p.logros]));
  };
  return (
    <EscenaCeldas
      ref={(el) => (raiz = el)}
      ancla={() => raiz}
      etiqueta="Elementos en bloques"
      traza={t}
      alReiniciar={() => {
        colmena = semillaHive();
        setLogrados(new Set<string>());
        t.reiniciar();
      }}
    >
      {props.capitulo === "libre" && (
        <>
          <div class="flex flex-wrap items-end gap-2">
            <Selector
              nombre="Bala"
              valor={bala}
              opciones={OPCIONES}
              alCambiar={setBala}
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
              onClick={() => operar("borrar")}
            >
              Borrar
            </button>
          </div>
          <Retos retos={RETOS} logrados={logrados} />
        </>
      )}
    </EscenaCeldas>
  );
}
