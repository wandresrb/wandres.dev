/** @jsxImportSource @solidjs/web */
import { createSignal } from "@lib/reactivo";
import {
  CAPITULOS,
  CAPTURAS,
  DESTINOS,
  inicioLibre,
  probar,
  type Captura,
  type CapituloGuiado,
  type Destino,
  type PasoMemoria,
} from "@lib/study/escenas/cpp-lambdas";
import { PRINCIPAL } from "./comun";
import { EscenaMemoria } from "./cpp-memoria";
import { Retos, Selector, usarTraza } from "./cpp-traza";

export type Capitulo = CapituloGuiado | "libre";

const RETOS = [
  { id: "cuelga", texto: "Deja una lambda colgando." },
  { id: "devuelta", texto: "Devuelve una lambda que funcione." },
  { id: "aqui", texto: "Captura por referencia sin que cuelgue." },
] as const;

export default function EscenaLambda(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const inicial = (): readonly PasoMemoria[] =>
    props.capitulo === "libre"
      ? [
          {
            texto:
              "Elige la captura y qué se hace con la lambda. Antes de correrla, di si cuelga.",
            lineas: [],
            foto: inicioLibre(),
            codigo: [],
          },
        ]
      : CAPITULOS[props.capitulo]();
  const t = usarTraza({ ancla: () => raiz, inicial });
  const [captura, setCaptura] = createSignal<Captura>("referencia");
  const [destino, setDestino] = createSignal<Destino>("devolver");
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const correr = () => {
    const p = probar(captura(), destino());
    t.poner(p.pasos);
    setLogrados(new Set([...logrados(), ...p.logros]));
  };
  return (
    <EscenaMemoria
      ref={(el) => (raiz = el)}
      ancla={() => raiz}
      etiqueta="Una clausura en memoria"
      traza={t}
      codigo={() => []}
      alReiniciar={() => {
        setLogrados(new Set<string>());
        t.reiniciar();
      }}
    >
      {props.capitulo === "libre" && (
        <>
          <div class="flex flex-wrap items-end gap-2">
            <Selector
              nombre="Captura"
              valor={captura}
              opciones={CAPTURAS}
              alCambiar={setCaptura}
            />
            <Selector
              nombre="La lambda"
              valor={destino}
              opciones={DESTINOS}
              alCambiar={setDestino}
            />
            <button type="button" class={PRINCIPAL} onClick={correr}>
              Correr
            </button>
          </div>
          <Retos retos={RETOS} logrados={logrados} />
        </>
      )}
    </EscenaMemoria>
  );
}
