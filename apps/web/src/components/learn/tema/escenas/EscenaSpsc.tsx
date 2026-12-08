/** @jsxImportSource @solidjs/web */
import { Show } from "solid-js";
import { createSignal } from "@lib/reactivo";
import type { PasoCeldas } from "@lib/study/escenas/cpp-celdas";
import {
  CODIGO_SPSC,
  ColaEnEscena,
  pasosCopia,
  pasosResuelto,
} from "@lib/study/escenas/cpp-spsc";
import { BOTON } from "./comun";
import { EscenaCeldas } from "./cpp-celdas";
import { Retos, usarTraza } from "./cpp-traza";

export type Capitulo = "resuelto" | "copia" | "libre";

const RETOS = [
  { id: "llena", texto: "Llena la cola y mira cómo rechaza." },
  { id: "vacia", texto: "Saca de una cola vacía." },
  { id: "vuelta", texto: "Da la vuelta: que `tail` pase de 2." },
] as const;

const apertura = (c: ColaEnEscena): PasoCeldas[] => {
  const p = c.pasos;
  return [
    {
      texto: "Capacidad 2. Pon y saca, y di antes en qué celda va a caer.",
      lineas: [],
      foto: { tiras: [], cuentas: [], barras: [], salida: [] },
      codigo: CODIGO_SPSC,
    },
    ...p,
  ];
};

export default function EscenaSpsc(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  let cola = new ColaEnEscena();
  let visto = 0;
  const [siguiente, setSiguiente] = createSignal(1);
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const inicial = () =>
    props.capitulo === "libre"
      ? apertura(cola)
      : props.capitulo === "copia"
        ? pasosCopia()
        : pasosResuelto();
  const t = usarTraza({ ancla: () => raiz, inicial });
  const lograr = (id: string) => setLogrados(new Set([...logrados(), id]));
  const entregar = () => {
    const nuevos = cola.pasos.slice(visto);
    visto = cola.pasos.length;
    for (const p of nuevos) p.codigo = CODIGO_SPSC;
    t.anadir(nuevos);
  };
  const poner = () => {
    const x = siguiente();
    if (cola.ejecutar({ que: "poner", x })) setSiguiente(x + 1);
    else lograr("llena");
    if (cola.q.tail > 2) lograr("vuelta");
    entregar();
  };
  const sacar = () => {
    if (cola.ejecutar({ que: "sacar" }) === undefined) lograr("vacia");
    entregar();
  };
  return (
    <EscenaCeldas
      ref={(el) => (raiz = el)}
      ancla={() => raiz}
      etiqueta="La cola de un productor y un consumidor"
      traza={t}
      alReiniciar={() => {
        cola = new ColaEnEscena();
        visto = 0;
        setSiguiente(1);
        setLogrados(new Set<string>());
        t.poner(inicial());
      }}
    >
      <Show when={props.capitulo === "libre"}>
        <div class="flex flex-wrap gap-2">
          <button type="button" class={BOTON} onClick={poner}>
            poner({siguiente()})
          </button>
          <button type="button" class={BOTON} onClick={sacar}>
            sacar()
          </button>
        </div>
        <Retos retos={RETOS} logrados={logrados} />
      </Show>
    </EscenaCeldas>
  );
}
