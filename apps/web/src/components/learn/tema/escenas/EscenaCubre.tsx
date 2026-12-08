/** @jsxImportSource @solidjs/web */
import { createSignal } from "@lib/reactivo";
import {
  CAPITULOS_CUBRE,
  CASOS,
  DEFENSAS,
  probarDefensa,
  type CapituloCubre,
  type Defensa,
} from "@lib/study/escenas/cpp-endurecido";
import type { FotoFichas } from "@lib/study/escenas/cpp-fichas";
import { PRINCIPAL } from "./comun";
import { EscenaFichas } from "./cpp-fichas";
import { Retos, Selector, usarTraza } from "./cpp-traza";

export type Capitulo = CapituloCubre | "libre";

const OPCIONES = CASOS.map((c) => ({ id: c.id, texto: c.nombre }));

const RETOS = [
  { id: "endurecer", texto: "Un error que detiene la biblioteca." },
  { id: "asan", texto: "Un error que solo encuentras en las pruebas." },
  { id: "tsan", texto: "Un error de dos hilos." },
] as const;

export default function EscenaCubre(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const [caso, setCaso] = createSignal("vector");
  const [defensa, setDefensa] = createSignal<Defensa>("endurecer");
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const prueba = () => probarDefensa(caso(), defensa());
  const capitulo = () =>
    props.capitulo === "libre" ? prueba() : CAPITULOS_CUBRE[props.capitulo]();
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
      etiqueta="Lo que se gana al recompilar"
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
              nombre="Error"
              valor={caso}
              opciones={OPCIONES}
              alCambiar={setCaso}
            />
            <Selector
              nombre="Defensa"
              valor={defensa}
              opciones={DEFENSAS}
              alCambiar={setDefensa}
            />
            <button type="button" class={PRINCIPAL} onClick={correr}>
              Probar
            </button>
          </div>
          <Retos retos={RETOS} logrados={logrados} />
        </>
      )}
    </EscenaFichas>
  );
}
