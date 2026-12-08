/** @jsxImportSource @solidjs/web */
import { createSignal } from "@lib/reactivo";
import {
  CAPITULOS_EN_SITIO,
  EnSitioSim,
  operarEnSitio,
  type Agregar,
  type CapituloEnSitio,
} from "@lib/study/escenas/cpp-en-sitio";
import { BOTON, PRINCIPAL } from "./comun";
import { EscenaCeldas } from "./cpp-celdas";
import { Retos, Selector, usarTraza } from "./cpp-traza";

export type Capitulo = CapituloEnSitio | "libre";

const FORMAS: readonly { id: Agregar; texto: string }[] = [
  { id: "push_back", texto: "push_back" },
  { id: "try_push_back", texto: "try_push_back" },
  { id: "unchecked_push_back", texto: "unchecked_push_back" },
];

const RETOS = [
  { id: "lleno", texto: "Llénalo." },
  { id: "bad_alloc", texto: "Haz que lance." },
  { id: "nullopt", texto: "Consigue `nullopt`." },
  { id: "vacio", texto: "Vuelve a dejarlo sin objetos." },
] as const;

export default function EscenaEnSitio(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  let caja = new EnSitioSim(3);
  let n = 0;
  const [forma, setForma] = createSignal<Agregar>("push_back");
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const inicial = () =>
    props.capitulo === "libre"
      ? operarEnSitio(caja, "pop_back", "").pasos
      : CAPITULOS_EN_SITIO[props.capitulo]();
  const t = usarTraza({ ancla: () => raiz, inicial });
  const operar = (op: Agregar | "pop_back") => {
    n += 1;
    const p = operarEnSitio(caja, op, String(n));
    t.poner(p.pasos);
    setLogrados(new Set([...logrados(), ...p.logros]));
  };
  return (
    <EscenaCeldas
      ref={(el) => (raiz = el)}
      ancla={() => raiz}
      etiqueta="Un vector que guarda sus elementos dentro"
      traza={t}
      alReiniciar={() => {
        caja = new EnSitioSim(3);
        n = 0;
        setLogrados(new Set<string>());
        t.reiniciar();
      }}
    >
      {props.capitulo === "libre" && (
        <>
          <div class="flex flex-wrap items-end gap-2">
            <Selector
              nombre="Forma de añadir"
              valor={forma}
              opciones={FORMAS}
              alCambiar={setForma}
            />
            <button
              type="button"
              class={PRINCIPAL}
              onClick={() => operar(forma())}
            >
              Añadir
            </button>
            <button
              type="button"
              class={BOTON}
              onClick={() => operar("pop_back")}
            >
              Quitar
            </button>
          </div>
          <Retos retos={RETOS} logrados={logrados} />
        </>
      )}
    </EscenaCeldas>
  );
}
