/** @jsxImportSource @solidjs/web */
import { Show } from "solid-js";
import { createSignal } from "@lib/reactivo";
import {
  CAPITULOS_CORRUTINA,
  CODIGO_HASTA,
  Programa,
  logrosGenerador,
  type CapituloCorrutina,
  type PasoCorrutina,
} from "@lib/study/escenas/cpp-corrutinas";
import { BOTON } from "./comun";
import { EscenaMemoria } from "./cpp-memoria";
import { Retos, usarTraza } from "./cpp-traza";

export type Capitulo = CapituloCorrutina | "libre";

const RETOS = [
  { id: "dos", texto: "Recibe los dos valores." },
  { id: "final", texto: "Llega hasta `final_suspend`." },
  { id: "mitad", texto: "Destruye la corrutina a mitad de camino." },
] as const;

export default function EscenaCorrutina(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  let programa = new Programa(2);
  let visto = 0;
  const entregar = (): PasoCorrutina[] => {
    const nuevos = programa.g.pasos.slice(visto);
    visto = programa.g.pasos.length;
    for (const p of nuevos) p.codigo = CODIGO_HASTA;
    return nuevos;
  };
  const [fin, setFin] = createSignal(false);
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const inicial = (): readonly PasoCorrutina[] => {
    if (props.capitulo !== "libre")
      return CAPITULOS_CORRUTINA[props.capitulo]();
    programa = new Programa(2);
    visto = 0;
    return entregar();
  };
  const t = usarTraza({ ancla: () => raiz, inicial });
  const cerrar = () => {
    t.anadir(entregar());
    setLogrados(new Set([...logrados(), ...logrosGenerador(programa)]));
  };
  const siguiente = () => {
    if (programa.siguiente()) programa.recibe();
    else setFin(true);
    cerrar();
  };
  const destruir = () => {
    programa.destruir();
    setFin(true);
    cerrar();
  };
  return (
    <EscenaMemoria
      ref={(el) => (raiz = el)}
      ancla={() => raiz}
      etiqueta="Una corrutina, con la pila y el montón"
      traza={t}
      codigo={() => CODIGO_HASTA}
      alReiniciar={() => {
        setFin(false);
        setLogrados(new Set<string>());
        t.reiniciar();
      }}
    >
      <Show when={props.capitulo === "libre"}>
        <div class="flex flex-wrap gap-2">
          <button
            type="button"
            class={BOTON}
            disabled={fin()}
            onClick={siguiente}
          >
            g.siguiente()
          </button>
          <button
            type="button"
            class={BOTON}
            disabled={fin()}
            onClick={destruir}
          >
            Destruir g
          </button>
        </div>
        <Retos retos={RETOS} logrados={logrados} />
      </Show>
    </EscenaMemoria>
  );
}
