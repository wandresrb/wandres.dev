/** @jsxImportSource @solidjs/web */
import { createSignal } from "@lib/reactivo";
import {
  CAPITULOS_PEGAR,
  correrCaja,
  type CapituloPegar,
  type Orden,
} from "@lib/study/escenas/cpp-pegar";
import type { FotoFichas } from "@lib/study/escenas/cpp-fichas";
import { PRINCIPAL } from "./comun";
import { EscenaFichas } from "./cpp-fichas";
import { Retos, Selector, usarTraza } from "./cpp-traza";

export type Capitulo = CapituloPegar | "libre";

const ORDENES = [
  { id: "antes", texto: "antes del #include" },
  { id: "despues", texto: "después del #include" },
] as const;

const RETOS = [
  { id: "rompe", texto: "Rompe `caja.hpp` sin tocarla." },
  { id: "arregla", texto: "Haz que compile sin borrar la macro." },
] as const;

export default function EscenaPegar(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const [orden, setOrden] = createSignal<Orden>("antes");
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const capitulo = () =>
    props.capitulo === "libre"
      ? correrCaja(orden(), false)
      : CAPITULOS_PEGAR[props.capitulo]();
  const t = usarTraza<FotoFichas>({
    ancla: () => raiz,
    inicial: () => capitulo().pasos,
  });
  const correr = () => {
    const c = capitulo();
    t.poner(c.pasos);
    const roto = c.pasos.at(-1)!.foto.fallo ? "rompe" : "arregla";
    setLogrados(new Set([...logrados(), roto]));
  };
  return (
    <EscenaFichas
      ref={(el) => (raiz = el)}
      ancla={() => raiz}
      etiqueta="El texto que pega include"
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
              nombre="La macro max va"
              valor={orden}
              opciones={ORDENES}
              alCambiar={setOrden}
            />
            <button type="button" class={PRINCIPAL} onClick={correr}>
              Preprocesar
            </button>
          </div>
          <Retos retos={RETOS} logrados={logrados} />
        </>
      )}
    </EscenaFichas>
  );
}
