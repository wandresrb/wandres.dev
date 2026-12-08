/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";
import { createSignal } from "@lib/reactivo";
import {
  Banco,
  OPERACIONES,
  PROGRAMAS,
  pasosDe,
  type Capitulo as C,
  type Operacion,
  type PasoBuffer,
} from "@lib/study/escenas/cpp-semantica-de-movimiento";
import { BOTON } from "./comun";
import { EscenaMemoria } from "./cpp-memoria";
import { Retos, usarTraza } from "./cpp-traza";

export type Capitulo = C;

const RETOS = [
  { id: "copiar", texto: "Copia `a` y mira la cuenta." },
  { id: "mover", texto: "Mueve `a` y mira la cuenta." },
  { id: "rota", texto: "Usa `a` después de moverlo." },
  { id: "util", texto: "Hazlo útil otra vez y úsalo bien." },
] as const;

const BOTONES: { op: Operacion; texto: string }[] = [
  { op: "copiar", texto: "b = a" },
  { op: "mover", texto: "b = std::move(a)" },
  { op: "front", texto: "a.front()" },
  { op: "reasignar", texto: "a = {4, 5}" },
];

const CUENTAS = [
  ["reservas", "reservas"],
  ["enteros", "enteros copiados"],
  ["palabras", "palabras escritas"],
] as const;

const APERTURA =
  "`a` es tuyo. Copia, mueve y usa lo que queda. Mira la cuenta de abajo.";

export default function EscenaBuffer(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  let banco = new Banco();
  const inicial = (): readonly PasoBuffer[] => {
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
      etiqueta="Memoria de un búfer"
      traza={t}
      codigo={() =>
        props.capitulo === "libre"
          ? banco.codigo
          : PROGRAMAS[props.capitulo].codigo
      }
      alReiniciar={() => {
        setLogrados(new Set<string>());
        t.reiniciar();
      }}
    >
      <dl class="m-0 flex flex-wrap gap-2">
        <For each={CUENTAS}>
          {([k, nombre]) => (
            <div class="cpp-celda flex min-w-24 flex-col items-center rounded-xl px-3 py-1">
              <dt class="type-caption text-muted-foreground">{nombre}</dt>
              <dd class="m-0 font-mono text-lg font-semibold">
                {t.paso().foto.trabajo[k]}
              </dd>
            </div>
          )}
        </For>
      </dl>
      <Show when={props.capitulo === "libre"}>
        <div class="flex flex-wrap gap-2">
          <For each={BOTONES}>
            {(b) => (
              <button
                type="button"
                class={BOTON}
                title={OPERACIONES[b.op]}
                onClick={() => operar(b.op)}
              >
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
