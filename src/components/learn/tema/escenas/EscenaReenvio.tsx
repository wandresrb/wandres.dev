/** @jsxImportSource @solidjs/web */
import { createSignal, flush } from "solid-js";
import {
  ARGS,
  FORMAS,
  pasosDe,
  pasosLibre,
  salidaDe,
  viajar,
  type Arg,
  type Capitulo as C,
  type Forma,
} from "@lib/study/escenas/cpp-reenvio";
import type { FotoFichas } from "@lib/study/escenas/cpp-fichas";
import { EscenaFichas } from "./cpp-fichas";
import { Retos, Selector, usarTraza } from "./cpp-traza";

export type Capitulo = C | "libre";

const OPCIONES_FORMA = (Object.keys(FORMAS) as Forma[]).map((id) => ({
  id,
  texto: `${FORMAS[id].firma}, ${FORMAS[id].cuerpo}`,
}));
const OPCIONES_ARG = (Object.keys(ARGS) as Arg[]).map((id) => ({
  id,
  texto: `${ARGS[id].codigo} (${ARGS[id].nota.split(":")[0]})`,
}));

const RETOS = [
  { id: "dos", texto: "Paga dos copias en una sola llamada." },
  {
    id: "mueve",
    texto: "Consigue que `Caja` mueva con una función plantilla.",
  },
  { id: "rechazo", texto: "Escribe una llamada que no compile." },
  {
    id: "perfecto",
    texto:
      "Con la misma función, consigue `copia` con `r` y `mueve` con `R{}`.",
  },
] as const;

export default function EscenaReenvio(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const [forma, setForma] = createSignal<Forma>("mal");
  const [arg, setArg] = createSignal<Arg>("rvalue");
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const inicial = () =>
    props.capitulo === "libre"
      ? pasosLibre(forma(), arg())
      : pasosDe(props.capitulo).pasos;
  const t = usarTraza<FotoFichas>({ ancla: () => raiz, inicial });

  const correr = () => {
    const v = viajar(forma(), arg());
    const salida = salidaDe(v);
    const hechos = new Set(logrados());
    if (salida.length === 2) hechos.add("dos");
    if (v.pasa === "mueve" && forma() !== "fijo") hechos.add("mueve");
    if (v.error) hechos.add("rechazo");
    if (forma() === "bien") hechos.add(`bien-${arg()}`);
    if (hechos.has("bien-lvalue") && hechos.has("bien-rvalue"))
      hechos.add("perfecto");
    setLogrados(hechos);
    t.poner(pasosLibre(forma(), arg()), true);
  };

  return (
    <EscenaFichas
      ref={(el) => {
        raiz = el;
      }}
      ancla={() => raiz}
      etiqueta="El viaje de un argumento"
      traza={t}
      codigo={() =>
        props.capitulo === "libre" ? [] : pasosDe(props.capitulo).codigo
      }
    >
      {props.capitulo === "libre" && (
        <>
          <div class="flex flex-wrap items-end gap-2">
            <Selector
              nombre="Función"
              valor={forma}
              opciones={OPCIONES_FORMA}
              alCambiar={(v) => {
                setForma(v);
                flush();
                correr();
              }}
            />
            <Selector
              nombre="Argumento"
              valor={arg}
              opciones={OPCIONES_ARG}
              alCambiar={(v) => {
                setArg(v);
                flush();
                correr();
              }}
            />
          </div>
          <Retos retos={RETOS} logrados={logrados} />
        </>
      )}
    </EscenaFichas>
  );
}
