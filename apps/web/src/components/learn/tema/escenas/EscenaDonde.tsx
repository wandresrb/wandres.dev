/** @jsxImportSource @solidjs/web */
import { createSignal } from "@lib/reactivo";
import {
  CAPITULOS_DONDE,
  probarLugares,
  type CapituloDonde,
} from "@lib/study/escenas/cpp-donde";
import type { FotoFichas } from "@lib/study/escenas/cpp-fichas";
import { PRINCIPAL } from "./comun";
import { EscenaFichas } from "./cpp-fichas";
import { Retos, Selector, usarTraza } from "./cpp-traza";

export type Capitulo = CapituloDonde | "libre";

const LUGARES = [
  { id: "cpu", texto: "cpu" },
  { id: "red", texto: "red" },
] as const;

const RETOS = [
  { id: "dos", texto: "Reparte el trabajo en dos lugares." },
  { id: "uno", texto: "Haz que `continues_on` sobre." },
  { id: "otro", texto: "Arranca en otro lugar." },
] as const;

export default function EscenaDonde(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const [comprime, setComprime] = createSignal<"cpu" | "red">("cpu");
  const [envia, setEnvia] = createSignal<"cpu" | "red">("red");
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const prueba = () => probarLugares(comprime(), envia());
  const capitulo = () =>
    props.capitulo === "libre" ? prueba() : CAPITULOS_DONDE[props.capitulo]();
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
      etiqueta="Dónde corre cada parte, como modelo de P2300"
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
              nombre="comprime"
              valor={comprime}
              opciones={LUGARES}
              alCambiar={setComprime}
            />
            <Selector
              nombre="envia"
              valor={envia}
              opciones={LUGARES}
              alCambiar={setEnvia}
            />
            <button type="button" class={PRINCIPAL} onClick={correr}>
              Correr
            </button>
          </div>
          <Retos retos={RETOS} logrados={logrados} />
        </>
      )}
    </EscenaFichas>
  );
}
