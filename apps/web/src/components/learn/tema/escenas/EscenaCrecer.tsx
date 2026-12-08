/** @jsxImportSource @solidjs/web */
import { Show } from "solid-js";
import { createSignal } from "@lib/reactivo";
import {
  BancoVector,
  codigoCrecer,
  pasosCrecer,
  type CapituloCrecer,
  type PasoCrecer,
} from "@lib/study/escenas/cpp-semantica-de-movimiento";
import { PRINCIPAL } from "./comun";
import { EscenaMemoria } from "./cpp-memoria";
import { Retos, usarTraza } from "./cpp-traza";

export type Capitulo = CapituloCrecer;

const RETOS = [
  { id: "ocho", texto: "Llega a capacidad 8 sin una sola copia." },
  { id: "siete", texto: "Haz que el vector copie 7 elementos." },
] as const;

const APERTURA =
  "Marca o quita `noexcept` y añade elementos. Mira en qué columna cae cada uno.";

export default function EscenaCrecer(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const [seguro, setSeguro] = createSignal(true);
  let banco = new BancoVector(true);
  const inicial = (): readonly PasoCrecer[] => {
    if (props.capitulo !== "libre") return pasosCrecer(props.capitulo);
    banco = new BancoVector(seguro());
    return [banco.inicio(APERTURA)];
  };
  const t = usarTraza({ ancla: () => raiz, inicial });
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const push = () => {
    t.anadir(banco.push());
    const nuevos = new Set(logrados());
    if (banco.capacidad >= 8 && banco.copias === 0) nuevos.add("ocho");
    if (banco.copias >= 7) nuevos.add("siete");
    setLogrados(nuevos);
  };
  const foto = () => t.paso().foto;
  return (
    <EscenaMemoria
      ref={(el) => (raiz = el)}
      ancla={() => raiz}
      etiqueta="Un vector que crece"
      traza={t}
      codigo={() => codigoCrecer(props.capitulo, seguro())}
    >
      <dl class="m-0 flex flex-wrap gap-2">
        <div class="cpp-celda flex min-w-24 flex-col items-center rounded-xl px-3 py-1">
          <dt class="type-caption text-muted-foreground">copias</dt>
          <dd class="m-0 font-mono text-lg font-semibold">{foto().copias}</dd>
        </div>
        <div class="cpp-celda flex min-w-24 flex-col items-center rounded-xl px-3 py-1">
          <dt class="type-caption text-muted-foreground">movimientos</dt>
          <dd class="m-0 font-mono text-lg font-semibold">
            {foto().movimientos}
          </dd>
        </div>
      </dl>
      <Show when={props.capitulo === "libre"}>
        <div class="flex flex-wrap items-center gap-3">
          <label class="flex min-h-11 items-center gap-2 font-mono text-sm">
            <input
              type="checkbox"
              class="focus-ring"
              checked={seguro()}
              onChange={(e) => {
                setSeguro(e.currentTarget.checked);
                t.reiniciar();
              }}
            />
            noexcept
          </label>
          <button type="button" class={PRINCIPAL} onClick={push}>
            emplace_back
          </button>
        </div>
        <Retos retos={RETOS} logrados={logrados} />
      </Show>
    </EscenaMemoria>
  );
}
