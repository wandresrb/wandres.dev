/** @jsxImportSource @solidjs/web */
import { createSignal } from "@lib/reactivo";
import {
  CAPITULOS_RIELES,
  ESLABONES,
  TEXTOS,
  probarCadena,
  type CapituloRieles,
} from "@lib/study/escenas/cpp-errores";
import type { PasoCeldas } from "@lib/study/escenas/cpp-celdas";
import { PRINCIPAL } from "./comun";
import { EscenaCeldas } from "./cpp-celdas";
import { Retos, Selector, usarTraza } from "./cpp-traza";

export type Capitulo = CapituloRieles | "libre";

const OPCIONES_TEXTO = TEXTOS.map((id) => ({ id, texto: `"${id}"` }));

const RETOS = [
  { id: "valor", texto: "Llega al final con un valor." },
  { id: "negativo", texto: "Cambia de riel en un paso que no sea el primero." },
  { id: "vacio", texto: "Termina con el error `vacio`." },
  { id: "recupera", texto: "Vuelve del riel del error." },
] as const;

const APERTURA: PasoCeldas = {
  texto:
    "Elige el texto y los pasos. Antes de correrlo, di en qué riel termina.",
  lineas: [],
  foto: { tiras: [], cuentas: [], barras: [], salida: [] },
  codigo: [],
};

export default function EscenaRieles(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const inicial = (): readonly PasoCeldas[] =>
    props.capitulo === "libre"
      ? [APERTURA]
      : CAPITULOS_RIELES[props.capitulo]();
  const t = usarTraza({ ancla: () => raiz, inicial });
  const [texto, setTexto] = createSignal("-3");
  const [a, setA] = createSignal<string>("positivo");
  const [b, setB] = createSignal<string>("doble");
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const correr = () => {
    const p = probarCadena(texto(), [a(), b()]);
    t.poner(p.pasos);
    setLogrados(new Set([...logrados(), ...p.logros]));
  };
  return (
    <EscenaCeldas
      ref={(el) => (raiz = el)}
      ancla={() => raiz}
      etiqueta="Un valor o un error, en dos rieles"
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
              nombre="Texto"
              valor={texto}
              opciones={OPCIONES_TEXTO}
              alCambiar={setTexto}
            />
            <Selector
              nombre="Paso 1"
              valor={a}
              opciones={ESLABONES}
              alCambiar={setA}
            />
            <Selector
              nombre="Paso 2"
              valor={b}
              opciones={ESLABONES}
              alCambiar={setB}
            />
            <button type="button" class={PRINCIPAL} onClick={correr}>
              Correr
            </button>
          </div>
          <Retos retos={RETOS} logrados={logrados} />
        </>
      )}
    </EscenaCeldas>
  );
}
