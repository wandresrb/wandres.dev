/** @jsxImportSource @solidjs/web */
import { createSignal } from "@lib/reactivo";
import {
  ALGORITMOS,
  CAPITULOS,
  CONTENEDORES,
  inicioLibre,
  probar,
  type Algoritmo,
  type CapituloGuiado,
  type Contenedor,
} from "@lib/study/escenas/cpp-capacidades";
import type { FotoFichas, PasoFichas } from "@lib/study/escenas/cpp-fichas";
import { PRINCIPAL } from "./comun";
import { EscenaFichas } from "./cpp-fichas";
import { Retos, Selector, usarTraza } from "./cpp-traza";

export type Capitulo = CapituloGuiado | "libre";

const RETOS = [
  { id: "rechazo", texto: "Provoca un error de compilación." },
  { id: "adelante", texto: "Encuentra algo que `forward_list` aguante." },
  { id: "cara", texto: "Haz una llamada que compile y salga cara." },
  { id: "salta", texto: "Usa un algoritmo que necesite saltar." },
] as const;

const texto = <T extends string>(l: readonly T[]) =>
  l.map((id) => ({ id, texto: id }));

export default function EscenaCapacidades(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const inicial = (): readonly PasoFichas[] =>
    props.capitulo === "libre"
      ? [
          {
            texto:
              "Elige un contenedor y un algoritmo. Antes de compilar, di si pasa.",
            lineas: [],
            foto: inicioLibre(),
            codigo: [],
          },
        ]
      : CAPITULOS[props.capitulo]();
  const t = usarTraza<FotoFichas>({ ancla: () => raiz, inicial });
  const [contenedor, setContenedor] = createSignal<Contenedor>("list");
  const [algoritmo, setAlgoritmo] = createSignal<Algoritmo>("sort");
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const compilar = () => {
    const p = probar(contenedor(), algoritmo());
    t.anadir([p.paso]);
    setLogrados(new Set([...logrados(), ...p.logros]));
  };
  return (
    <EscenaFichas
      ref={(el) => (raiz = el)}
      ancla={() => raiz}
      etiqueta="Qué sabe hacer cada iterador"
      traza={t}
      codigo={() => []}
      alReiniciar={() => {
        setLogrados(new Set<string>());
        t.reiniciar();
      }}
    >
      {props.capitulo === "libre" && (
        <>
          <div class="flex flex-wrap items-end gap-2">
            <Selector
              nombre="Contenedor"
              valor={contenedor}
              opciones={texto(CONTENEDORES)}
              alCambiar={setContenedor}
            />
            <Selector
              nombre="Algoritmo"
              valor={algoritmo}
              opciones={texto(ALGORITMOS)}
              alCambiar={setAlgoritmo}
            />
            <button type="button" class={PRINCIPAL} onClick={compilar}>
              Compilar
            </button>
          </div>
          <Retos retos={RETOS} logrados={logrados} />
        </>
      )}
    </EscenaFichas>
  );
}
