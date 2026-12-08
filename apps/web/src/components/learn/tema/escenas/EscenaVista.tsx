/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";
import { createSignal } from "@lib/reactivo";
import {
  BancoVista,
  VISTAS,
  pasosVista,
  type CapituloVista,
  type OperacionVista,
  type PasoMemoria,
} from "@lib/study/escenas/cpp-propiedad-y-vistas";
import { BOTON } from "./comun";
import { EscenaMemoria } from "./cpp-memoria";
import { Retos, usarTraza } from "./cpp-traza";

export type Capitulo = CapituloVista;

const BOTONES: { op: OperacionVista; texto: string }[] = [
  { op: "vista", texto: "Crear la vista" },
  { op: "leer", texto: "Leer la vista" },
  { op: "crecer", texto: 's += " tres"' },
  { op: "morir", texto: "Terminar s" },
];

const RETOS = [
  { id: "lee", texto: "Lee una vista válida." },
  { id: "realoja", texto: "Cuélgala haciendo crecer al dueño." },
  { id: "dueno", texto: "Cuélgala terminando al dueño." },
] as const;

const APERTURA =
  "`s` es la dueña. Crea una vista, cambia a la dueña y pregúntate si la vista sigue valiendo.";

export default function EscenaVista(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  let banco = new BancoVista();
  const inicial = (): readonly PasoMemoria[] => {
    if (props.capitulo !== "libre") return pasosVista(props.capitulo);
    banco = new BancoVista();
    return [banco.inicio(APERTURA)];
  };
  const t = usarTraza({ ancla: () => raiz, inicial });
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const operar = (op: OperacionVista) => {
    t.anadir([banco.operar(op)]);
    setLogrados(new Set([...logrados(), ...banco.logros]));
  };
  return (
    <EscenaMemoria
      ref={(el) => (raiz = el)}
      ancla={() => raiz}
      etiqueta="Una vista sobre memoria ajena"
      traza={t}
      codigo={() =>
        props.capitulo === "libre"
          ? banco.codigo
          : VISTAS[props.capitulo].codigo
      }
    >
      <Show when={props.capitulo === "libre"}>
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
    </EscenaMemoria>
  );
}
