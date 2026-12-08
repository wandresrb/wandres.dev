/** @jsxImportSource @solidjs/web */
import { For } from "solid-js";
import { createSignal } from "@lib/reactivo";
import {
  BancoAtomico,
  bancoResuelto,
  pasosAtomico,
  type OpAtomica,
} from "@lib/study/escenas/cpp-atomico";
import { BOTON } from "./comun";
import { EscenaCeldas } from "./cpp-celdas";
import { Retos, usarTraza } from "./cpp-traza";

const OPERACIONES: readonly { id: OpAtomica; texto: string }[] = [
  { id: "store", texto: "store(1)" },
  { id: "load", texto: "load()" },
  { id: "fetch_add", texto: "fetch_add(1)" },
  { id: "cas", texto: "compare_exchange(e, 5)" },
];

const RETOS = [
  { id: "falla", texto: "Haz que el intercambio falle." },
  { id: "acierta", texto: "Haz que acierte después de fallar." },
] as const;

export default function EscenaAtomico() {
  let raiz: HTMLDivElement | undefined;
  let banco = bancoResuelto();
  let visto = banco.pasos.length;
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const t = usarTraza({
    ancla: () => raiz,
    inicial: () => pasosAtomico(banco),
  });
  const hacer = (op: OpAtomica) => {
    const ok = banco.hacer(op);
    if (op === "cas") {
      const antes = logrados();
      if (!ok) setLogrados(new Set([...antes, "falla"]));
      else if (antes.has("falla")) setLogrados(new Set([...antes, "acierta"]));
    }
    t.anadir(pasosAtomico(banco).slice(visto));
    visto = banco.pasos.length;
  };
  return (
    <EscenaCeldas
      ref={(el) => (raiz = el)}
      ancla={() => raiz}
      etiqueta="Las operaciones de un atómico"
      traza={t}
      alReiniciar={() => {
        banco = new BancoAtomico();
        banco.hacer("load");
        visto = banco.pasos.length;
        setLogrados(new Set<string>());
        t.poner(pasosAtomico(banco));
      }}
    >
      <div class="flex flex-wrap gap-2">
        <For each={OPERACIONES}>
          {(o) => (
            <button type="button" class={BOTON} onClick={() => hacer(o.id)}>
              {o.texto}
            </button>
          )}
        </For>
      </div>
      <Retos retos={RETOS} logrados={logrados} />
    </EscenaCeldas>
  );
}
