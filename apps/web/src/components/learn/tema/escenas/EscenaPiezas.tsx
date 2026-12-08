/** @jsxImportSource @solidjs/web */
import { createSignal } from "@lib/reactivo";
import type { FotoFichas } from "@lib/study/escenas/cpp-fichas";
import {
  CAPITULOS_PIEZAS,
  ESPECIFICACIONES,
  probarFormato,
  type CapituloPiezas,
} from "@lib/study/escenas/cpp-piezas";
import { PRINCIPAL } from "./comun";
import { EscenaFichas } from "./cpp-fichas";
import { Retos, Selector, usarTraza } from "./cpp-traza";

export type Capitulo = CapituloPiezas | "libre";

const HUECOS = ESPECIFICACIONES.map((e) => ({ id: e.id, texto: e.texto }));
const VALORES = ["7", "255", "3.14159"].map((id) => ({ id, texto: id }));

const RETOS = [
  { id: "06.2f", texto: "Rellena con ceros." },
  { id: "x", texto: "Escribe en hexadecimal." },
  { id: "^6", texto: "Centra un valor." },
] as const;

export default function EscenaPiezas(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const [hueco, setHueco] = createSignal("06.2f");
  const [valor, setValor] = createSignal("3.14159");
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const prueba = () => probarFormato(hueco(), Number(valor()));
  const capitulo = () =>
    props.capitulo === "libre" ? prueba() : CAPITULOS_PIEZAS[props.capitulo]();
  const t = usarTraza<FotoFichas>({
    ancla: () => raiz,
    inicial: () => capitulo().pasos,
  });
  const correr = () => {
    const p = prueba();
    t.poner(p.pasos);
    setLogrados(new Set([...logrados(), ...p.logros]));
  };
  return (
    <EscenaFichas
      ref={(el) => (raiz = el)}
      ancla={() => raiz}
      etiqueta="Una pieza de C++23"
      traza={t}
      codigo={() => capitulo().codigo}
      alReiniciar={() => {
        setLogrados(new Set<string>());
        t.reiniciar();
      }}
    >
      {props.capitulo === "libre" && (
        <>
          <div class="flex flex-wrap items-end gap-2">
            <Selector
              nombre="Hueco"
              valor={hueco}
              opciones={HUECOS}
              alCambiar={setHueco}
            />
            <Selector
              nombre="Valor"
              valor={valor}
              opciones={VALORES}
              alCambiar={setValor}
            />
            <button type="button" class={PRINCIPAL} onClick={correr}>
              Imprimir
            </button>
          </div>
          <Retos retos={RETOS} logrados={logrados} />
        </>
      )}
    </EscenaFichas>
  );
}
