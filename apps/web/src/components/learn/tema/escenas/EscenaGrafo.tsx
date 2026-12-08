/** @jsxImportSource @solidjs/web */
import { For } from "solid-js";
import { createSignal } from "@lib/reactivo";
import type { FotoFichas } from "@lib/study/escenas/cpp-fichas";
import {
  CAPITULOS_SENDERS,
  Mando,
  jugarMando,
  type CapituloSenders,
} from "@lib/study/escenas/cpp-senders";
import { BOTON } from "./comun";
import { EscenaFichas } from "./cpp-fichas";
import { Retos, usarTraza } from "./cpp-traza";

export type Capitulo = CapituloSenders | "libre";

const RETOS = [
  { id: "nada", texto: "Conecta, y comprueba que no corrió nada." },
  { id: "corrio", texto: "Haz que corra." },
  { id: "dos", texto: "Haz que corra otra vez, con el mismo sender." },
] as const;

const ACCIONES = [
  ["describir", "Describir"],
  ["conectar", "Conectar"],
  ["arrancar", "Arrancar"],
] as const;

export default function EscenaGrafo(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  let mando = new Mando();
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const capitulo = () =>
    props.capitulo === "libre"
      ? jugarMando(new Mando(), "conectar")
      : CAPITULOS_SENDERS[props.capitulo]();
  const t = usarTraza<FotoFichas>({
    ancla: () => raiz,
    inicial: () => capitulo().pasos,
  });
  return (
    <EscenaFichas
      ref={(el) => (raiz = el)}
      ancla={() => raiz}
      etiqueta="Un plan de trabajo, como modelo de P2300"
      traza={t}
      codigo={() => capitulo().codigo}
      alReiniciar={() => {
        mando = new Mando();
        setLogrados(new Set<string>());
        t.reiniciar();
      }}
    >
      {props.capitulo === "libre" && (
        <>
          <div class="flex flex-wrap gap-2">
            <For each={ACCIONES}>
              {([a, texto]) => (
                <button
                  type="button"
                  class={BOTON}
                  onClick={() => {
                    const p = jugarMando(mando, a);
                    t.anadir(p.pasos);
                    setLogrados(new Set([...logrados(), ...p.logros]));
                  }}
                >
                  {texto}
                </button>
              )}
            </For>
          </div>
          <Retos retos={RETOS} logrados={logrados} />
        </>
      )}
    </EscenaFichas>
  );
}
