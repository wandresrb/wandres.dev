/** @jsxImportSource @solidjs/web */
import { createSignal } from "@lib/reactivo";
import type { FotoFichas } from "@lib/study/escenas/cpp-fichas";
import {
  CAPITULOS_NUEVO26,
  probarIndice,
  type CapituloNuevo26,
} from "@lib/study/escenas/cpp-nuevo26";
import { PRINCIPAL } from "./comun";
import { EscenaFichas } from "./cpp-fichas";
import { Retos, Selector, usarTraza } from "./cpp-traza";

export type Capitulo = CapituloNuevo26 | "libre";

const INDICES = [0, 1, 2, 3].map((n) => ({
  id: String(n),
  texto: `xs...[${n}]`,
}));

const RETOS = [
  { id: "primero", texto: "Saca el primero." },
  { id: "ultimo", texto: "Saca el último." },
  { id: "fuera", texto: "Consigue el error de `clang`." },
] as const;

export default function EscenaNuevo26(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const [indice, setIndice] = createSignal("0");
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const prueba = () => probarIndice(Number(indice()));
  const capitulo = () =>
    props.capitulo === "libre" ? prueba() : CAPITULOS_NUEVO26[props.capitulo]();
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
      etiqueta="Una mejora pequeña del lenguaje"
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
              nombre="Índice"
              valor={indice}
              opciones={INDICES}
              alCambiar={setIndice}
            />
            <button type="button" class={PRINCIPAL} onClick={correr}>
              Compilar
            </button>
          </div>
          <Retos retos={RETOS} logrados={logrados} />
        </>
      )}
    </EscenaFichas>
  );
}
