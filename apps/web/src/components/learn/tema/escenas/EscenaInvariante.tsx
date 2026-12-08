/** @jsxImportSource @solidjs/web */
import { Show } from "solid-js";
import { createSignal } from "@lib/reactivo";
import {
  Banco,
  PROGRAMAS,
  pasosDe,
  type Capitulo as C,
  type PasoObjeto,
} from "@lib/study/escenas/cpp-clases-e-invariantes";
import { BOTON, PRINCIPAL } from "./comun";
import { AvisoFallo, Consola } from "./cpp-memoria";
import { Reglas, TableroObjeto } from "./cpp-objeto";
import { LateralTraza, Retos, usarTraza } from "./cpp-traza";

export type Capitulo = C;

const RETOS = [
  { id: "signo", texto: "Crea una fracción con denominador negativo." },
  { id: "reduce", texto: "Crea una fracción que haya que reducir." },
  { id: "lanza", texto: "Haz que el constructor lance." },
  {
    id: "privado",
    texto: "Intenta escribir `d_` desde fuera y que no compile.",
  },
  { id: "publico", texto: "Abre los campos y rompe la regla." },
  {
    id: "fuga",
    texto: "Rompe la regla con los campos todavía privados.",
  },
] as const;

const APERTURA =
  "Crea una fracción y mira qué deja el constructor. Luego intenta romperla.";

export default function EscenaInvariante(props: { capitulo: Capitulo }) {
  const libre = props.capitulo === "libre";
  let banco = new Banco();
  let raiz: HTMLDivElement | undefined;
  const inicial = (): readonly PasoObjeto[] => {
    if (props.capitulo !== "libre") return pasosDe(props.capitulo);
    banco = new Banco();
    return [banco.inicio(APERTURA)];
  };
  const t = usarTraza({ ancla: () => raiz, inicial });
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const [n, setN] = createSignal(6);
  const [d, setD] = createSignal(-8);
  const operar = (p: PasoObjeto) => {
    t.anadir([p]);
    setLogrados(new Set([...logrados(), ...banco.logros]));
  };
  const foto = () => t.paso().foto;
  return (
    <div
      ref={raiz}
      tabindex="0"
      role="group"
      aria-label="Un objeto y su regla"
      onKeyDown={t.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 focus-ring sm:p-5"
    >
      <TableroObjeto foto={foto} angosto={t.angosto} />
      <Reglas reglas={() => foto().reglas} />
      <AvisoFallo fallo={() => foto().fallo} />
      <Show when={props.capitulo === "lista"}>
        <Consola lineas={() => foto().salida} />
      </Show>
      <Show when={libre}>
        <div class="flex flex-col gap-3 border-t border-border pt-4">
          <form
            class="flex flex-wrap items-end gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              operar(banco.crear(n(), d()));
            }}
          >
            <label class="flex flex-col gap-1 type-caption">
              n
              <input
                type="number"
                class="cpp-campo cpp-numero font-mono"
                value={n()}
                onInput={(e) => setN(e.currentTarget.valueAsNumber || 0)}
              />
            </label>
            <label class="flex flex-col gap-1 type-caption">
              d
              <input
                type="number"
                class="cpp-campo cpp-numero font-mono"
                value={d()}
                onInput={(e) => setD(e.currentTarget.valueAsNumber || 0)}
              />
            </label>
            <button type="submit" class={PRINCIPAL}>
              Crear
            </button>
          </form>
          <div class="flex flex-wrap gap-2">
            <button
              type="button"
              class={BOTON}
              onClick={() => operar(banco.escribir())}
            >
              <code>f.d_ = 0</code>
            </button>
            <button
              type="button"
              class={BOTON}
              onClick={() => operar(banco.referencia())}
            >
              <code>f.den() = 0</code>
            </button>
            <button
              type="button"
              class={BOTON}
              onClick={() => operar(banco.abrir())}
            >
              {foto().acceso === "private"
                ? "Abrir los campos"
                : "Cerrar los campos"}
            </button>
          </div>
          <Retos retos={RETOS} logrados={logrados} />
        </div>
      </Show>
      <LateralTraza
        ancla={() => raiz}
        traza={t}
        codigo={() =>
          props.capitulo === "libre" ? [] : PROGRAMAS[props.capitulo].codigo
        }
      />
    </div>
  );
}
