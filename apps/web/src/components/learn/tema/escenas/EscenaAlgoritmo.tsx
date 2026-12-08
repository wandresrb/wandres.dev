/** @jsxImportSource @solidjs/web */
import { createSignal } from "@lib/reactivo";
import type { PasoCeldas } from "@lib/study/escenas/cpp-celdas";
import {
  ALGORITMOS,
  CAPITULOS,
  DATOS,
  probar,
  type Algoritmo,
  type CapituloGuiado,
} from "@lib/study/escenas/cpp-iteradores";
import { PRINCIPAL } from "./comun";
import { EscenaCeldas } from "./cpp-celdas";
import { Retos, Selector, usarTraza } from "./cpp-traza";

export type Capitulo = CapituloGuiado | "libre";

const VALORES = [1, 2, 4, 20, 25, 30].map((v) => ({
  id: String(v),
  texto: String(v),
}));

const RETOS = [
  { id: "no-esta", texto: "Haz que `find` devuelva `end`." },
  { id: "no-quita", texto: "Haz que `remove` no quite nada." },
  { id: "vecinos", texto: "Deja repetidos que `unique` no pueda quitar." },
  { id: "ausente", texto: "Busca con `lower_bound` un valor que no está." },
  { id: "sin-orden", texto: "Usa `lower_bound` donde no debes." },
] as const;

const APERTURA: PasoCeldas = {
  texto:
    "Elige un algoritmo y unos datos. Antes de correrlo, di dónde acabará.",
  lineas: [],
  foto: { tiras: [], cuentas: [], barras: [], salida: [] },
  codigo: [],
};

export default function EscenaAlgoritmo(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const inicial = (): readonly PasoCeldas[] =>
    props.capitulo === "libre" ? [APERTURA] : CAPITULOS[props.capitulo]();
  const t = usarTraza({ ancla: () => raiz, inicial });
  const [algoritmo, setAlgoritmo] = createSignal<Algoritmo>("find");
  const [datos, setDatos] = createSignal(DATOS[0]!.id);
  const [valor, setValor] = createSignal("25");
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const correr = () => {
    const p = probar(algoritmo(), datos(), Number(valor()));
    t.poner(p.pasos);
    setLogrados(new Set([...logrados(), ...p.logros]));
  };
  return (
    <EscenaCeldas
      ref={(el) => (raiz = el)}
      ancla={() => raiz}
      etiqueta={
        props.capitulo === "indice"
          ? "Lo que le pasa a un índice"
          : "Un algoritmo recorre la memoria con iteradores"
      }
      traza={t}
      alReiniciar={() => {
        setLogrados(new Set<string>());
        t.reiniciar();
      }}
    >
      {props.capitulo === "libre" && (
        <>
          <div class="flex flex-wrap items-end gap-2">
            <Selector
              nombre="Algoritmo"
              valor={algoritmo}
              opciones={ALGORITMOS}
              alCambiar={setAlgoritmo}
            />
            <Selector
              nombre="Datos"
              valor={datos}
              opciones={DATOS.map((d) => ({
                id: d.id,
                texto: `{${d.valores.join(", ")}}`,
              }))}
              alCambiar={setDatos}
            />
            <Selector
              nombre="Valor"
              valor={valor}
              opciones={VALORES}
              alCambiar={setValor}
            />
            <button type="button" class={PRINCIPAL} onClick={correr}>
              Correr
            </button>
          </div>
          <Retos retos={RETOS} logrados={logrados} />
        </>
      )}
    </EscenaCeldas>
  );
}
