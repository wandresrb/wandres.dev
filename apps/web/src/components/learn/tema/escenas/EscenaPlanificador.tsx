/** @jsxImportSource @solidjs/web */
import { Show } from "solid-js";
import { createSignal } from "@lib/reactivo";
import {
  CAPITULOS_PLAN,
  correrPlan,
  logrosPlan,
  type CapituloPlan,
} from "@lib/study/escenas/cpp-planificador";
import type { PasoCeldas } from "@lib/study/escenas/cpp-celdas";
import { PRINCIPAL } from "./comun";
import { EscenaCeldas } from "./cpp-celdas";
import { Retos, Selector, usarTraza } from "./cpp-traza";

export type Capitulo = CapituloPlan | "libre";

const PASOS = [
  { id: "1", texto: "1" },
  { id: "2", texto: "2" },
  { id: "3", texto: "3" },
] as const;
type N = (typeof PASOS)[number]["id"];

const LISTO = [
  { id: "no", texto: "falso" },
  { id: "si", texto: "verdadero" },
] as const;

const RETOS = [
  { id: "alterna", texto: "Que las dos tareas se alternen." },
  { id: "distinta", texto: "Dales pasos distintos, y sigue la cola." },
  { id: "sin-pausa", texto: "Que cada tarea corra entera antes de la otra." },
] as const;

const APERTURA: PasoCeldas = {
  texto:
    "Elige los pasos de cada tarea. Lleva la cola en la cabeza, y di qué se imprimirá.",
  lineas: [],
  foto: { tiras: [], cuentas: [], barras: [], salida: [] },
  codigo: [],
};

export default function EscenaPlanificador(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const inicial = (): readonly PasoCeldas[] =>
    props.capitulo === "libre" ? [APERTURA] : CAPITULOS_PLAN[props.capitulo]();
  const t = usarTraza({ ancla: () => raiz, inicial });
  const [a, setA] = createSignal<N>("1");
  const [b, setB] = createSignal<N>("2");
  const [listo, setListo] = createSignal<"si" | "no">("no");
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const correr = () => {
    const o = { a: Number(a()), b: Number(b()), ready: listo() === "si" };
    const r = correrPlan(o);
    t.poner(r.pasos);
    setLogrados(new Set([...logrados(), ...logrosPlan(o, r.impreso)]));
  };
  return (
    <EscenaCeldas
      ref={(el) => (raiz = el)}
      ancla={() => raiz}
      etiqueta="Un planificador: una cola de mangos y un hilo"
      traza={t}
      alReiniciar={() => {
        setLogrados(new Set<string>());
        t.reiniciar();
      }}
    >
      <Show when={props.capitulo === "libre"}>
        <div class="flex flex-wrap items-end gap-2">
          <Selector
            nombre="Pasos de a"
            valor={a}
            opciones={PASOS}
            alCambiar={setA}
          />
          <Selector
            nombre="Pasos de b"
            valor={b}
            opciones={PASOS}
            alCambiar={setB}
          />
          <Selector
            nombre="await_ready"
            valor={listo}
            opciones={LISTO}
            alCambiar={setListo}
          />
          <button type="button" class={PRINCIPAL} onClick={correr}>
            Correr
          </button>
        </div>
        <Retos retos={RETOS} logrados={logrados} />
      </Show>
    </EscenaCeldas>
  );
}
