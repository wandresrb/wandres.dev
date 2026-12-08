/** @jsxImportSource @solidjs/web */
import { Show } from "solid-js";
import { createSignal } from "@lib/reactivo";
import {
  CAPITULOS_TORNASOL,
  ELECCIONES,
  INSTRUCCIONES_GUION,
  PRUEBAS,
  pasosElegir,
  probar,
  type CapituloTornasol,
  type Eleccion,
  type IdPrueba,
  type PasoTornasol,
} from "@lib/study/escenas/cpp-tornasol";
import { PRINCIPAL } from "./comun";
import { EscenaFichas } from "./cpp-fichas";
import { Retos, Selector, usarTraza } from "./cpp-traza";

export type Capitulo = CapituloTornasol | "instrucciones" | "elegir" | "libre";

const RETOS = [
  {
    id: "los-dos-viejos",
    texto: "Haz posible que los dos lean el valor viejo.",
  },
  { id: "orden-total", texto: "Hazlo imposible." },
  {
    id: "publica",
    texto: "Haz imposible leer el dato sin escribir, viendo la bandera.",
  },
  { id: "carrera", texto: "Provoca una carrera de datos." },
] as const;

const APERTURA: PasoTornasol = {
  texto:
    "Elige una prueba y un orden. Antes de correrla, di qué resultados esperas.",
  lineas: [],
  foto: { zonas: [] },
  codigo: [],
};

export default function EscenaTornasol(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const c = props.capitulo;
  const inicial = (): readonly PasoTornasol[] =>
    c === "libre"
      ? [APERTURA]
      : c === "instrucciones"
        ? INSTRUCCIONES_GUION()
        : c === "elegir"
          ? pasosElegir()
          : CAPITULOS_TORNASOL[c]();
  const t = usarTraza({ ancla: () => raiz, inicial });
  const [prueba, setPrueba] = createSignal<IdPrueba>("bufer");
  const [orden, setOrden] = createSignal<Eleccion>("relaxed");
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const correr = () => {
    const r = probar(prueba(), orden());
    t.poner(r.pasos);
    setLogrados(new Set([...logrados(), ...r.logros]));
  };
  return (
    <EscenaFichas
      ref={(el) => (raiz = el)}
      ancla={() => raiz}
      etiqueta="Las ejecuciones que el modelo de memoria permite"
      traza={t}
      codigo={() => []}
      alReiniciar={() => {
        setLogrados(new Set<string>());
        t.reiniciar();
      }}
    >
      <Show when={c === "libre"}>
        <div class="flex flex-wrap items-end gap-2">
          <Selector
            nombre="Prueba"
            valor={prueba}
            opciones={PRUEBAS}
            alCambiar={setPrueba}
          />
          <Selector
            nombre="Orden"
            valor={orden}
            opciones={ELECCIONES}
            alCambiar={setOrden}
          />
          <button type="button" class={PRINCIPAL} onClick={correr}>
            Correr
          </button>
        </div>
        <Retos retos={RETOS} logrados={logrados} />
      </Show>
    </EscenaFichas>
  );
}
