/** @jsxImportSource @solidjs/web */
import { For } from "solid-js";
import { createSignal } from "@lib/reactivo";
import type { FotoFichas } from "@lib/study/escenas/cpp-fichas";
import {
  CAPITULOS_RETIRAR,
  Reclamo,
  jugar,
  type CapituloRetirar,
  type Jugada,
  type Modo,
} from "@lib/study/escenas/cpp-retirar";
import { BOTON } from "./comun";
import { EscenaFichas } from "./cpp-fichas";
import { Retos, Selector, usarTraza } from "./cpp-traza";

export type Capitulo = CapituloRetirar | "libre";

const MODOS: readonly { id: Modo; texto: string }[] = [
  { id: "nada", texto: "Sin protección: delete" },
  { id: "hazard", texto: "Hazard pointer: retire" },
  { id: "rcu", texto: "RCU: rcu_retire" },
];

const JUGADAS: readonly { id: Jugada; texto: string }[] = [
  { id: "cargar", texto: "Lector carga" },
  { id: "usar", texto: "Lector usa" },
  { id: "terminar", texto: "Lector termina" },
  { id: "reemplazar", texto: "Escritor reemplaza" },
  { id: "liberar", texto: "Escritor libera" },
];

const RETOS = [
  { id: "fallo", texto: "Sin protección, consigue un uso después de liberar." },
  { id: "espera", texto: "Con protección, retira mientras un lector mira." },
  { id: "diferido", texto: "Haz que el borrado ocurra al terminar el lector." },
] as const;

export default function EscenaRetirar(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const [modo, setModo] = createSignal<Modo>("nada");
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  let estado = new Reclamo(modo());
  const capitulo = () =>
    props.capitulo === "libre"
      ? jugar(new Reclamo("nada"), "terminar")
      : CAPITULOS_RETIRAR[props.capitulo]();
  const t = usarTraza<FotoFichas>({
    ancla: () => raiz,
    inicial: () => capitulo().pasos,
  });
  const reiniciar = (m: Modo) => {
    estado = new Reclamo(m);
    t.poner(jugar(estado, "terminar").pasos);
  };
  const operar = (j: Jugada) => {
    const p = jugar(estado, j);
    t.anadir(p.pasos);
    setLogrados(new Set([...logrados(), ...p.logros]));
  };
  return (
    <EscenaFichas
      ref={(el) => (raiz = el)}
      ancla={() => raiz}
      etiqueta="Borrar sin cerrojos"
      traza={t}
      codigo={() => capitulo().codigo}
      alReiniciar={() => {
        setLogrados(new Set<string>());
        if (props.capitulo === "libre") reiniciar(modo());
        else t.reiniciar();
      }}
    >
      {props.capitulo === "libre" && (
        <>
          <Selector
            nombre="Protección"
            valor={modo}
            opciones={MODOS}
            alCambiar={(m) => {
              setModo(m);
              reiniciar(m);
            }}
          />
          <div class="flex flex-wrap gap-2">
            <For each={JUGADAS}>
              {(j) => (
                <button
                  type="button"
                  class={BOTON}
                  onClick={() => operar(j.id)}
                >
                  {j.texto}
                </button>
              )}
            </For>
          </div>
          <Retos retos={RETOS} logrados={logrados} />
        </>
      )}
    </EscenaFichas>
  );
}
