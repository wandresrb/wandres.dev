/** @jsxImportSource @solidjs/web */
import { For } from "solid-js";
import { createSignal } from "@lib/reactivo";
import {
  CODIGO_COPIA,
  codigoDe,
  correrLineas,
  inicioLibre,
  pasosCopia,
  pasosDe,
  type Capitulo as C,
  type Linea,
} from "@lib/study/escenas/cpp-raii";
import { BOTON, PRINCIPAL } from "./comun";
import { EscenaMemoria } from "./cpp-memoria";
import { Retos, usarTraza } from "./cpp-traza";

export type Capitulo = C | "copia" | "libre";

const AGREGAR: { linea: Linea; texto: string }[] = [
  { linea: "objeto", texto: "+ Objeto" },
  { linea: "abre", texto: "+ {" },
  { linea: "cierra", texto: "+ }" },
  { linea: "return", texto: "+ return" },
  { linea: "throw", texto: "+ throw" },
];

const RETOS = [
  { id: "nunca", texto: "Declara un objeto que nunca llegue a construirse." },
  { id: "tres", texto: "Destruye tres objetos con un `throw`." },
  { id: "return", texto: "Sal por un `return` con dos objetos vivos." },
  { id: "bloque", texto: "Haz que un objeto muera antes de que nazca otro." },
] as const;

const APERTURA =
  "Escribe tú la función con los botones y ejecútala. `main` la llama dentro de un `try`.";
const MAX_LINEAS = 8;

export default function EscenaSalidas(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const libre = props.capitulo === "libre";
  const [lineas, setLineas] = createSignal<readonly Linea[]>([
    "objeto",
    "objeto",
  ]);
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const inicial = () => {
    const c = props.capitulo;
    if (c === "libre") return [inicioLibre(APERTURA)];
    return c === "copia" ? pasosCopia() : pasosDe(c).pasos;
  };
  const t = usarTraza({ ancla: () => raiz, inicial });

  const editar = (nuevas: readonly Linea[]) => {
    setLineas(nuevas);
    t.poner(inicial());
  };
  const ejecutar = () => {
    const { pasos, salida } = correrLineas(lineas());
    const cierres = salida.filter((l) => l.startsWith("cierra")).length;
    const nacidos = salida.filter((l) => l.startsWith("abre")).length;
    const conCatch = salida.includes("catch");
    const hechos = new Set(logrados());
    if (lineas().filter((l) => l === "objeto").length > nacidos)
      hechos.add("nunca");
    if (conCatch && cierres >= 3) hechos.add("tres");
    if (lineas().includes("return") && !conCatch && cierres >= 2)
      hechos.add("return");
    if (
      salida.some(
        (l, k) => l.startsWith("cierra") && salida[k + 1]?.startsWith("abre"),
      )
    )
      hechos.add("bloque");
    setLogrados(hechos);
    t.poner(pasos, true);
  };
  const codigo = () => {
    const c = props.capitulo;
    if (c === "libre") return codigoDe(lineas());
    return c === "copia" ? CODIGO_COPIA : pasosDe(c).codigo;
  };

  return (
    <EscenaMemoria
      ref={(el) => {
        raiz = el;
      }}
      ancla={() => raiz}
      etiqueta="Pila del programa"
      traza={t}
      codigo={codigo}
    >
      {libre && (
        <>
          <div class="flex flex-wrap gap-2">
            <For each={AGREGAR}>
              {(a) => (
                <button
                  type="button"
                  class={BOTON}
                  disabled={lineas().length >= MAX_LINEAS}
                  onClick={() => editar([...lineas(), a.linea])}
                >
                  {a.texto}
                </button>
              )}
            </For>
            <button
              type="button"
              class={BOTON}
              disabled={!lineas().length}
              onClick={() => editar(lineas().slice(0, -1))}
            >
              Quitar
            </button>
            <button type="button" class={PRINCIPAL} onClick={ejecutar}>
              Ejecutar
            </button>
          </div>
          <Retos retos={RETOS} logrados={logrados} />
        </>
      )}
    </EscenaMemoria>
  );
}
