/** @jsxImportSource @solidjs/web */
import { createSignal } from "@lib/reactivo";
import {
  CAPITULOS_OPTIMIZADOR,
  probarLee,
  type CapituloOptimizador,
} from "@lib/study/escenas/cpp-optimizador";
import type { FotoFichas } from "@lib/study/escenas/cpp-fichas";
import { PRINCIPAL } from "./comun";
import { EscenaFichas } from "./cpp-fichas";
import { Retos, Selector, usarTraza } from "./cpp-traza";

export type Capitulo = CapituloOptimizador | "libre";

const ORDENES = [
  { id: "lee", texto: "lee y luego comprueba" },
  { id: "if", texto: "comprueba y luego lee" },
] as const;
const BANDERAS = [
  { id: "no", texto: "sin bandera" },
  { id: "si", texto: "-fno-delete-null-pointer-checks" },
] as const;

const RETOS = [
  { id: "borra", texto: "Haz que el compilador borre la comprobación." },
  { id: "bandera", texto: "Consérvala con una bandera, sin tocar el código." },
  { id: "arregla", texto: "Arregla el código." },
] as const;

export default function EscenaOptimizador(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const [orden, setOrden] = createSignal<"lee" | "if">("lee");
  const [bandera, setBandera] = createSignal<"no" | "si">("no");
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const prueba = () =>
    probarLee({
      ifPrimero: orden() === "if",
      conservaNulos: bandera() === "si",
    });
  const capitulo = () =>
    props.capitulo === "libre"
      ? prueba()
      : CAPITULOS_OPTIMIZADOR[props.capitulo]();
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
      etiqueta="Lo que el optimizador asume y borra"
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
              nombre="La función"
              valor={orden}
              opciones={ORDENES}
              alCambiar={setOrden}
            />
            <Selector
              nombre="Bandera"
              valor={bandera}
              opciones={BANDERAS}
              alCambiar={setBandera}
            />
            <button type="button" class={PRINCIPAL} onClick={correr}>
              Compilar con -O2
            </button>
          </div>
          <Retos retos={RETOS} logrados={logrados} />
        </>
      )}
    </EscenaFichas>
  );
}
