/** @jsxImportSource @solidjs/web */
import { createSignal } from "@lib/reactivo";
import {
  CAPITULOS_DEDUCIR,
  FORMAS,
  LISTA_FORMAS,
  deducir,
  probarForma,
  type CapituloDeducir,
  type Forma,
} from "@lib/study/escenas/cpp-deducir";
import type { FotoFichas } from "@lib/study/escenas/cpp-fichas";
import { PRINCIPAL } from "./comun";
import { EscenaFichas } from "./cpp-fichas";
import { Retos, Selector, usarTraza } from "./cpp-traza";

export type Capitulo = CapituloDeducir | "libre";

const OPCIONES = LISTA_FORMAS.map((id) => ({
  id,
  texto: FORMAS[id].llamada,
}));

const RETOS = [
  { id: "Caja&", texto: "Consigue `Self = Caja&`." },
  { id: "Caja", texto: "Consigue `Self = Caja`." },
  { id: "const Caja", texto: "Consigue `Self = const Caja`." },
] as const;

export default function EscenaDeducir(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const [forma, setForma] = createSignal<Forma>("c");
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const capitulo = () =>
    props.capitulo === "libre"
      ? probarForma(forma())
      : CAPITULOS_DEDUCIR[props.capitulo]();
  const t = usarTraza<FotoFichas>({
    ancla: () => raiz,
    inicial: () => capitulo().pasos,
  });
  const correr = () => {
    t.poner(probarForma(forma()).pasos);
    setLogrados(new Set([...logrados(), deducir(FORMAS[forma()])]));
  };
  return (
    <EscenaFichas
      ref={(el) => (raiz = el)}
      ancla={() => raiz}
      etiqueta="Qué deduce el compilador del objeto"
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
              nombre="Llamada"
              valor={forma}
              opciones={OPCIONES}
              alCambiar={setForma}
            />
            <button type="button" class={PRINCIPAL} onClick={correr}>
              Deducir
            </button>
          </div>
          <Retos retos={RETOS} logrados={logrados} />
        </>
      )}
    </EscenaFichas>
  );
}
