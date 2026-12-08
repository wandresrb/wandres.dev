/** @jsxImportSource @solidjs/web */
import { createSignal } from "@lib/reactivo";
import {
  CAPITULOS_CELDAS,
  MUESTRAS,
  pasoMuestra,
  type CapituloCeldas,
} from "@lib/study/escenas/cpp-rangos";
import type { PasoCeldas } from "@lib/study/escenas/cpp-celdas";
import { PRINCIPAL } from "./comun";
import { EscenaCeldas } from "./cpp-celdas";
import { Retos, Selector, usarTraza } from "./cpp-traza";

export type Capitulo = CapituloCeldas | "catalogo";

const OPCIONES = MUESTRAS.map((m) => ({ id: m.id, texto: m.id }));

const RETOS = [
  { id: "menos", texto: "Saca menos de lo que entra." },
  { id: "plano", texto: "Aplana un rango de rangos." },
  { id: "pares", texto: "Recorre dos rangos a la vez." },
  { id: "nuevo", texto: "Prueba uno que Apple clang 21 no trae." },
] as const;

export default function EscenaAdaptador(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const inicial = (): readonly PasoCeldas[] =>
    props.capitulo === "catalogo"
      ? [pasoMuestra("filter")]
      : CAPITULOS_CELDAS[props.capitulo]();
  const t = usarTraza({ ancla: () => raiz, inicial });
  const [id, setId] = createSignal("filter");
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const probar = () => {
    const m = MUESTRAS.find((x) => x.id === id())!;
    t.anadir([pasoMuestra(m.id)]);
    setLogrados(
      new Set([
        ...logrados(),
        ...(m.entrada.length > m.salida.length ? ["menos"] : []),
        ...(m.id === "join" ? ["plano"] : []),
        ...(m.id === "zip" ? ["pares"] : []),
        ...(m.sinClang ? ["nuevo"] : []),
      ]),
    );
  };
  return (
    <EscenaCeldas
      ref={(el) => (raiz = el)}
      ancla={() => raiz}
      etiqueta="Lo que entra y lo que sale de un rango"
      traza={t}
      alReiniciar={() => {
        setLogrados(new Set<string>());
        t.reiniciar();
      }}
    >
      {props.capitulo === "catalogo" && (
        <>
          <div class="flex flex-wrap items-end gap-2">
            <Selector
              nombre="Adaptador"
              valor={id}
              opciones={OPCIONES}
              alCambiar={setId}
            />
            <button type="button" class={PRINCIPAL} onClick={probar}>
              Probar
            </button>
          </div>
          <Retos retos={RETOS} logrados={logrados} />
        </>
      )}
    </EscenaCeldas>
  );
}
