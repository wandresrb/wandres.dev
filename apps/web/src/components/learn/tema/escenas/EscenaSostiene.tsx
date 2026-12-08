/** @jsxImportSource @solidjs/web */
import { createSignal } from "@lib/reactivo";
import {
  CAPITULOS,
  FUENTES,
  inicioLibre,
  probar,
  type CapituloGuiado,
  type Fuente,
  type PasoMemoria,
} from "@lib/study/escenas/cpp-sostiene";
import { PRINCIPAL } from "./comun";
import { EscenaMemoria } from "./cpp-memoria";
import { Retos, Selector, usarTraza } from "./cpp-traza";

export type Capitulo = CapituloGuiado | "libre";

const RETOS = [
  { id: "cuelga", texto: "Deja una vista colgando de un vector." },
  { id: "duena", texto: "Haz que la vista sea la dueña." },
  { id: "prestada", texto: "Sobrevive a la muerte de un `string_view`." },
  { id: "texto", texto: "Cuelga una vista prestada." },
] as const;

export default function EscenaSostiene(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const inicial = (): readonly PasoMemoria[] =>
    props.capitulo === "libre"
      ? [
          {
            texto:
              "Elige qué recibe la vista. Antes de correrlo, di quién sostiene los datos.",
            lineas: [],
            foto: inicioLibre(),
            codigo: [],
          },
        ]
      : CAPITULOS[props.capitulo]();
  const t = usarTraza({ ancla: () => raiz, inicial });
  const [fuente, setFuente] = createSignal<Fuente>("nombre");
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const correr = () => {
    const p = probar(fuente());
    t.poner(p.pasos);
    setLogrados(new Set([...logrados(), ...p.logros]));
  };
  return (
    <EscenaMemoria
      ref={(el) => (raiz = el)}
      ancla={() => raiz}
      etiqueta="Quién sostiene los datos de una vista"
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
              nombre="La vista recibe"
              valor={fuente}
              opciones={FUENTES}
              alCambiar={setFuente}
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
