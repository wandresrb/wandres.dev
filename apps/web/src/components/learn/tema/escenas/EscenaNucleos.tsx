/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";
import { createSignal } from "@lib/reactivo";
import {
  CAPITULOS_BUFER,
  CODIGO_BUFER,
  logrosBufer,
  nucleos,
  type CapituloBufer,
  type Nucleos,
  type PasoNucleos,
} from "@lib/study/escenas/cpp-bufer";
import { Grabador } from "@lib/study/escenas/cpp-traza";
import type { FotoFichas } from "@lib/study/escenas/cpp-fichas";
import { BOTON } from "./comun";
import { EscenaFichas } from "./cpp-fichas";
import { Retos, usarTraza } from "./cpp-traza";

export type Capitulo = CapituloBufer | "libre";

const RETOS = [
  { id: "viejos", texto: "Termina con `r1 = 0` y `r2 = 0`." },
  { id: "nuevos", texto: "Termina con `r1 = 1` y `r2 = 1`." },
  { id: "uno", texto: "Termina con solo uno en 1." },
] as const;

const BOTONES = [
  { id: "a0", texto: "Avanza hilo 1" },
  { id: "a1", texto: "Avanza hilo 2" },
  { id: "v0", texto: "Vacía búfer 0" },
  { id: "v1", texto: "Vacía búfer 1" },
] as const;

const apertura = (m: Nucleos): PasoNucleos => ({
  texto: "Tú decides qué núcleo avanza y cuándo se vacía cada búfer.",
  lineas: [],
  foto: m.foto(),
  codigo: CODIGO_BUFER,
});

export default function EscenaNucleos(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const [m, setM] = createSignal(nucleos());
  const [abiertos, setAbiertos] = createSignal<readonly string[]>(
    m().movimientos(),
  );
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const inicial = () =>
    props.capitulo === "libre"
      ? [apertura(m())]
      : CAPITULOS_BUFER[props.capitulo]();
  const t = usarTraza({ ancla: () => raiz, inicial });
  const mover = (id: string) => {
    const g = new Grabador<FotoFichas>(m().foto);
    g.paso([], () => m().aplicar(id));
    for (const p of g.pasos) p.codigo = CODIGO_BUFER;
    t.anadir(g.pasos);
    setAbiertos(m().movimientos());
    setLogrados(new Set([...logrados(), ...logrosBufer(m())]));
  };
  return (
    <EscenaFichas
      ref={(el) => (raiz = el)}
      ancla={() => raiz}
      etiqueta="Dos núcleos con búfer de escritura y una memoria"
      traza={t}
      codigo={() => CODIGO_BUFER}
      alReiniciar={() => {
        const n = nucleos();
        setM(n);
        setAbiertos(n.movimientos());
        setLogrados(new Set<string>());
        t.poner(
          props.capitulo === "libre"
            ? [apertura(n)]
            : CAPITULOS_BUFER[props.capitulo](),
        );
      }}
    >
      <Show when={props.capitulo === "libre"}>
        <div class="flex flex-wrap gap-2">
          <For each={BOTONES}>
            {(b) => (
              <button
                type="button"
                class={BOTON}
                disabled={!abiertos().includes(b.id)}
                onClick={() => mover(b.id)}
              >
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
