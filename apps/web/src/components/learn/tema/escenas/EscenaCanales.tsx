/** @jsxImportSource @solidjs/web */
import { createSignal } from "@lib/reactivo";
import {
  CAPITULOS_CANALES,
  probarCanal,
  type CapituloCanales,
  type Cierre,
  type Inicio,
} from "@lib/study/escenas/cpp-canales";
import { PRINCIPAL } from "./comun";
import { EscenaCeldas } from "./cpp-celdas";
import { Retos, Selector, usarTraza } from "./cpp-traza";

export type Capitulo = CapituloCanales | "libre";

const INICIOS: readonly { id: Inicio; texto: string }[] = [
  { id: "bien", texto: "Termina bien" },
  { id: "lanza", texto: "Falla" },
  { id: "parada", texto: "Se cancela" },
];
const CIERRES: readonly { id: Cierre; texto: string }[] = [
  { id: "nada", texto: "Nada" },
  { id: "upon_error", texto: "upon_error" },
  { id: "upon_stopped", texto: "upon_stopped" },
];

const RETOS = [
  { id: "recoge", texto: "Convierte un error en un valor." },
  { id: "vacio", texto: "Consigue un `optional` vacío." },
  { id: "lanza", texto: "Haz que `sync_wait` lance." },
] as const;

export default function EscenaCanales(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const [inicio, setInicio] = createSignal<Inicio>("lanza");
  const [cierre, setCierre] = createSignal<Cierre>("nada");
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const prueba = () => probarCanal(inicio(), cierre());
  const inicial = () =>
    props.capitulo === "libre"
      ? prueba().pasos
      : CAPITULOS_CANALES[props.capitulo]();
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
      etiqueta="Tres canales, como modelo de P2300"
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
              nombre="La operación"
              valor={inicio}
              opciones={INICIOS}
              alCambiar={setInicio}
            />
            <Selector
              nombre="Al final"
              valor={cierre}
              opciones={CIERRES}
              alCambiar={setCierre}
            />
            <button type="button" class={PRINCIPAL} onClick={correr}>
              Arrancar
            </button>
          </div>
          <Retos retos={RETOS} logrados={logrados} />
        </>
      )}
    </EscenaCeldas>
  );
}
