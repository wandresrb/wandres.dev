/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";
import { createSignal } from "@lib/reactivo";
import {
  Banco,
  PROGRAMAS,
  pasosDe,
  type Capitulo as C,
  type Operacion,
  type PasoMemoria,
} from "@lib/study/escenas/cpp-propiedad-y-vistas";
import { BOTON } from "./comun";
import { EscenaMemoria } from "./cpp-memoria";
import { Retos, usarTraza } from "./cpp-traza";

export type Capitulo = C;

const BOTONES: { op: Operacion; texto: string }[] = [
  { op: "copiar", texto: "auto b = a" },
  { op: "observar", texto: "weak_ptr w = a" },
  { op: "reset-a", texto: "a.reset()" },
  { op: "reset-b", texto: "b.reset()" },
  { op: "lock", texto: "w.lock()" },
];

const RETOS = [
  { id: "lock", texto: "Consigue un dueño a partir de un observador." },
  {
    id: "bloque-vivo",
    texto: "Mata el objeto y deja su bloque reservado.",
  },
  { id: "lock-nulo", texto: "Haz que `lock()` devuelva un puntero nulo." },
] as const;

const APERTURA =
  "`a` es el único dueño. Copia, observa y suelta, y mira las casillas del bloque.";

export default function EscenaDuenos(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  let banco = new Banco();
  const inicial = (): readonly PasoMemoria[] => {
    if (props.capitulo !== "libre") return pasosDe(props.capitulo);
    banco = new Banco();
    return [banco.inicio(APERTURA)];
  };
  const t = usarTraza({ ancla: () => raiz, inicial });
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const operar = (op: Operacion) => {
    t.anadir([banco.operar(op)]);
    setLogrados(new Set([...logrados(), ...banco.logros]));
  };
  return (
    <EscenaMemoria
      ref={(el) => (raiz = el)}
      ancla={() => raiz}
      etiqueta="Dueños de un objeto"
      traza={t}
      codigo={() =>
        props.capitulo === "libre"
          ? banco.codigo
          : PROGRAMAS[props.capitulo].codigo
      }
    >
      <Show when={props.capitulo === "libre"}>
        <div class="flex flex-wrap gap-2">
          <For each={BOTONES}>
            {(b) => (
              <button type="button" class={BOTON} onClick={() => operar(b.op)}>
                <code>{b.texto}</code>
              </button>
            )}
          </For>
        </div>
        <Retos retos={RETOS} logrados={logrados} />
      </Show>
    </EscenaMemoria>
  );
}
