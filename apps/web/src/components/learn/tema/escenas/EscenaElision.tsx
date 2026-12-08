/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";
import { createSignal } from "@lib/reactivo";
import {
  CASOS,
  contar,
  pasosElision,
  type Caso,
} from "@lib/study/escenas/cpp-categorias-de-valor";
import { PRINCIPAL } from "./comun";
import { EscenaMemoria } from "./cpp-memoria";
import { Retos, Selector, usarTraza } from "./cpp-traza";

export type Capitulo = Caso | "libre";

const RETOS = [
  {
    id: "objeto",
    texto: "Devuelve un objeto con nombre sin ningún movimiento.",
  },
  { id: "mal", texto: "Empeora un programa que no movía nada." },
  {
    id: "dos",
    texto: "Haz que no se pueda construir en el sitio del resultado.",
  },
  { id: "fijo", texto: "Devuelve un tipo que no se copia ni se mueve." },
  { id: "error", texto: "Haz que ese mismo tipo deje de compilar." },
] as const;

const RETO: Partial<Record<Caso, string>> = {
  nombrado: "objeto",
  "con-move": "mal",
  condicional: "dos",
  "fijo-prvalue": "fijo",
  "fijo-nombre": "error",
};

const ETIQUETAS = ["construye", "copia", "mueve"] as const;

export default function EscenaElision(props: {
  capitulo: Capitulo;
  predecir?: boolean;
}) {
  let raiz: HTMLDivElement | undefined;
  const inicial = () =>
    pasosElision(
      props.capitulo === "libre" ? "prvalue" : props.capitulo,
      Boolean(props.predecir),
    ).map((p) => ({ ...p }));
  const [caso, setCaso] = createSignal<Caso>("prvalue");
  const t = usarTraza({ ancla: () => raiz, inicial });
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const correr = () => {
    t.poner(pasosElision(caso()), true);
    const r = RETO[caso()];
    if (r) setLogrados(new Set([...logrados(), r]));
  };
  const cuenta = () => contar(t.paso().foto.salida);
  const codigo = () =>
    CASOS[props.capitulo === "libre" ? caso() : props.capitulo].codigo;
  return (
    <EscenaMemoria
      ref={(el) => (raiz = el)}
      ancla={() => raiz}
      etiqueta="Devolver por valor"
      traza={t}
      codigo={codigo}
    >
      <dl class="m-0 flex flex-wrap gap-2">
        <For each={ETIQUETAS}>
          {(e) => (
            <div class="cpp-celda flex min-w-20 flex-col items-center rounded-xl px-3 py-1">
              <dt class="type-caption text-muted-foreground">{e}</dt>
              <dd class="m-0 font-mono text-lg font-semibold">{cuenta()[e]}</dd>
            </div>
          )}
        </For>
      </dl>
      <Show when={props.capitulo === "libre"}>
        <form
          class="flex flex-wrap items-end gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            correr();
          }}
        >
          <Selector
            nombre="Código"
            valor={caso}
            opciones={(Object.keys(CASOS) as Caso[]).map((id) => ({
              id,
              texto: CASOS[id].titulo,
            }))}
            alCambiar={setCaso}
          />
          <button type="submit" class={PRINCIPAL}>
            Correr
          </button>
        </form>
        <Retos retos={RETOS} logrados={logrados} />
      </Show>
    </EscenaMemoria>
  );
}
