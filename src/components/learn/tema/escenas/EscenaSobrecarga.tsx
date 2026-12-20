/** @jsxImportSource @solidjs/web */
import { createSignal, flush } from "solid-js";
import {
  CONJUNTOS,
  TIPOS,
  correrLlamada,
  pasosSobrecarga,
  resolver,
  tipo,
  type CapituloSobrecarga as C,
} from "@lib/study/escenas/cpp-conceptos";
import type { FotoFichas } from "@lib/study/escenas/cpp-fichas";
import { EscenaFichas } from "./cpp-fichas";
import { Retos, Selector, usarTraza } from "./cpp-traza";

export type Capitulo = C | "libre";

const NOMBRES = CONJUNTOS.map((c) => ({ id: c.nombre, texto: c.nombre }));
const TIPOS_OPCION = TIPOS.map((t) => ({ id: t.nombre, texto: t.nombre }));

const RETOS = [
  { id: "ambigua", texto: "Consigue una llamada ambigua." },
  { id: "subsume", texto: "Haz que gane una entre dos o más válidas." },
  { id: "suelta", texto: "Haz que gane una versión sin restricción." },
  { id: "bool", texto: "Descubre qué dice `describe` con un `bool`." },
] as const;

export default function EscenaSobrecarga(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const [conjunto, setConjunto] = createSignal(CONJUNTOS[0]!.nombre);
  const [nombreTipo, setNombreTipo] = createSignal("int");
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const actual = () => CONJUNTOS.find((c) => c.nombre === conjunto())!;
  const inicial = () =>
    props.capitulo === "libre"
      ? correrLlamada(actual(), tipo(nombreTipo())).pasos
      : pasosSobrecarga(props.capitulo).pasos;
  const t = usarTraza<FotoFichas>({ ancla: () => raiz, inicial });

  const correr = () => {
    const r = resolver(actual(), tipo(nombreTipo()));
    const hechos = new Set(logrados());
    if (r.ambigua) hechos.add("ambigua");
    if (r.gana && r.viables.length > 1) hechos.add("subsume");
    if (r.gana?.id === "general" || r.gana?.id === "otro") hechos.add("suelta");
    if (conjunto() === "describe" && nombreTipo() === "bool")
      hechos.add("bool");
    setLogrados(hechos);
    t.poner(inicial(), true);
  };

  return (
    <EscenaFichas
      ref={(el) => {
        raiz = el;
      }}
      ancla={() => raiz}
      etiqueta="Candidatas de una llamada"
      traza={t}
      codigo={() =>
        props.capitulo === "libre"
          ? actual().codigo
          : pasosSobrecarga(props.capitulo).codigo
      }
    >
      {props.capitulo === "libre" && (
        <>
          <div class="flex flex-wrap items-end gap-2">
            <Selector
              nombre="Función"
              valor={conjunto}
              opciones={NOMBRES}
              alCambiar={(v) => {
                setConjunto(v);
                flush();
                correr();
              }}
            />
            <Selector
              nombre="Tipo del argumento"
              valor={nombreTipo}
              opciones={TIPOS_OPCION}
              alCambiar={(v) => {
                setNombreTipo(v);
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
