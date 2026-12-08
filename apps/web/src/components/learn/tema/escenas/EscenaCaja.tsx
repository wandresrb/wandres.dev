/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";
import { createSignal } from "@lib/reactivo";
import {
  BancoCaja,
  CAPITULOS,
  type CapituloGuiado,
  type Copia,
  type FotoCaja,
  type Operacion,
  type PasoCaja,
} from "@lib/study/escenas/cpp-borrado";
import { BOTON } from "./comun";
import { EscenaFichas } from "./cpp-fichas";
import { Retos, Selector, usarTraza } from "./cpp-traza";

export type Capitulo = CapituloGuiado | "libre";

const BOTONES: { op: Operacion; texto: string }[] = [
  { op: "cuadrado", texto: "+ Cuadrado" },
  { op: "poligono", texto: "+ Poligono" },
  { op: "copiar", texto: "Copiar el último" },
  { op: "escalar", texto: "Escalar el último" },
];

const COPIAS: readonly { id: Copia; texto: string }[] = [
  { id: "clonar", texto: "con clonar" },
  { id: "compartir", texto: "con shared_ptr" },
];

const RETOS = [
  { id: "mezcla", texto: "Guarda dos tipos distintos." },
  { id: "copia", texto: "Haz una copia de verdad." },
  { id: "aparte", texto: "Escala uno sin tocar a los demás." },
  { id: "compartido", texto: "Escala uno y cambia otro." },
] as const;

const APERTURA = "Llena la lista. Antes de escalar, di a cuántos afecta.";

export default function EscenaCaja(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const [copia, setCopia] = createSignal<Copia>("clonar");
  let banco = new BancoCaja(copia());
  const inicial = (): readonly PasoCaja[] => {
    if (props.capitulo !== "libre") return CAPITULOS[props.capitulo]();
    banco = new BancoCaja(copia());
    return [banco.inicio(APERTURA)];
  };
  const t = usarTraza<FotoCaja>({ ancla: () => raiz, inicial });
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const operar = (op: Operacion) => {
    t.anadir([banco.operar(op)]);
    setLogrados(new Set([...logrados(), ...banco.logros]));
  };
  return (
    <EscenaFichas
      ref={(el) => (raiz = el)}
      ancla={() => raiz}
      etiqueta="La caja del borrado de tipos"
      traza={t}
      codigo={() => []}
      alReiniciar={() => {
        setLogrados(new Set<string>());
        t.reiniciar();
      }}
    >
      <Show when={props.capitulo === "libre"}>
        <Selector
          nombre="Copiar se hace"
          valor={copia}
          opciones={COPIAS}
          alCambiar={(v) => {
            setCopia(v);
            t.reiniciar();
          }}
        />
        <div class="flex flex-wrap gap-2">
          <For each={BOTONES}>
            {(b) => (
              <button type="button" class={BOTON} onClick={() => operar(b.op)}>
                {b.texto}
              </button>
            )}
          </For>
        </div>
        <Retos retos={RETOS} logrados={logrados} />
      </Show>
    </EscenaFichas>
  );
}
