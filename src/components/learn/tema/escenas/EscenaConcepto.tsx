/** @jsxImportSource @solidjs/web */
import { Show, createSignal, flush } from "solid-js";
import {
  CONCEPTOS,
  comprobar,
  pasosConcepto,
  pasosRequisito,
  type CapituloConcepto as C,
} from "@lib/study/escenas/cpp-conceptos";
import type { FotoFichas } from "@lib/study/escenas/cpp-fichas";
import { EscenaFichas } from "./cpp-fichas";
import { Retos, Selector, usarTraza } from "./cpp-traza";

export type Capitulo = C | "libre";

const NOMBRES = CONCEPTOS.map((c) => ({ id: c.nombre, texto: c.nombre }));

const RETOS = [
  { id: "falta", texto: "Prueba un tipo que no tenga la operación." },
  { id: "void", texto: "Prueba un tipo cuya operación devuelva `void`." },
  {
    id: "flecha",
    texto: "Encuentra un tipo que solo pase si quitas la flecha.",
  },
  { id: "campo", texto: "Encuentra un tipo donde `size` sea un campo." },
] as const;

export default function EscenaConcepto(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const [nombre, setNombre] = createSignal(CONCEPTOS[0]!.nombre);
  const [nombreTipo, setNombreTipo] = createSignal("Vacio");
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const concepto = () => CONCEPTOS.find((c) => c.nombre === nombre())!;
  const tipoActual = () =>
    concepto().tipos.find((x) => x.nombre === nombreTipo()) ??
    concepto().tipos[0]!;
  const opciones = () =>
    concepto().tipos.map((x) => ({ id: x.nombre, texto: x.nombre }));
  const inicial = () =>
    props.capitulo === "libre"
      ? pasosConcepto({ ...concepto(), tipos: [tipoActual()] })
      : pasosRequisito(props.capitulo).pasos;
  const t = usarTraza<FotoFichas>({ ancla: () => raiz, inicial });

  const correr = () => {
    setNombreTipo(tipoActual().nombre);
    const x = tipoActual();
    const r = comprobar(x, concepto().requisito);
    const hechos = new Set(logrados());
    if (!r.compila) hechos.add("falta");
    if (r.compila && x.ofrece[concepto().requisito.expresion] === "void")
      hechos.add("void");
    if (concepto().nombre === "SoloCompila" && x.nombre === "Vacio")
      hechos.add("flecha");
    if (concepto().nombre === "Medible" && x.nombre === "C")
      hechos.add("campo");
    setLogrados(hechos);
    t.poner(inicial());
  };

  return (
    <EscenaFichas
      ref={(el) => {
        raiz = el;
      }}
      ancla={() => raiz}
      etiqueta="Tipos frente a un concepto"
      traza={t}
      codigo={() =>
        props.capitulo === "libre"
          ? concepto().codigo
          : pasosRequisito(props.capitulo).codigo
      }
    >
      {props.capitulo === "libre" && (
        <>
          <div class="flex flex-wrap items-end gap-2">
            <Selector
              nombre="Concepto"
              valor={nombre}
              opciones={NOMBRES}
              alCambiar={(v) => {
                setNombre(v);
                flush();
                correr();
              }}
            />
            <Show when={nombre()} keyed>
              <Selector
                nombre="Tipo"
                valor={() => tipoActual().nombre}
                opciones={opciones()}
                alCambiar={(v) => {
                  setNombreTipo(v);
                  flush();
                  correr();
                }}
              />
            </Show>
          </div>
          <Retos retos={RETOS} logrados={logrados} />
        </>
      )}
    </EscenaFichas>
  );
}
