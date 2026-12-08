/** @jsxImportSource @solidjs/web */
import { createSignal } from "@lib/reactivo";
import {
  ADAPTADORES,
  CAPITULOS,
  probar,
  type CapituloGuiado,
  type FotoTubo,
  type Origen,
  type PasoTubo,
} from "@lib/study/escenas/cpp-rangos";
import { PRINCIPAL } from "./comun";
import { EscenaFichas } from "./cpp-fichas";
import { Retos, Selector, usarTraza } from "./cpp-traza";

export type Capitulo = CapituloGuiado | "libre";

const NOMBRES = Object.keys(ADAPTADORES).map((id) => ({ id, texto: id }));
const ORIGENES: readonly { id: Origen; texto: string }[] = [
  { id: "v", texto: "v {1, 2, 3, 4, 5, 6}" },
  { id: "iota", texto: "iota(1), sin final" },
];

const RETOS = [
  { id: "temprano", texto: "Termina sin mirar todo `v`." },
  { id: "doble", texto: "Haz que una función corra dos veces por elemento." },
  { id: "corta", texto: "Termina una tubería sobre `iota(1)`." },
  { id: "sin-fin", texto: "Arma una tubería que no termine nunca." },
] as const;

const VACIA: FotoTubo = {
  zonas: [{ id: "tuberia", titulo: "Tubería", fichas: [] }],
  salida: [],
};

export default function EscenaTuberia(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const inicial = (): readonly PasoTubo[] =>
    props.capitulo === "libre"
      ? [
          {
            texto:
              "Arma tu tubería. Antes de correrla, di qué se imprime primero.",
            lineas: [],
            foto: VACIA,
            codigo: [],
          },
        ]
      : CAPITULOS[props.capitulo]();
  const t = usarTraza<FotoTubo>({ ancla: () => raiz, inicial });
  const [origen, setOrigen] = createSignal<Origen>("v");
  const [a, setA] = createSignal("filter(par)");
  const [b, setB] = createSignal("transform(x10)");
  const [c, setC] = createSignal("take(2)");
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const correr = () => {
    const p = probar(origen(), [a(), b(), c()]);
    t.poner(p.pasos);
    setLogrados(new Set([...logrados(), ...p.logros]));
  };
  return (
    <EscenaFichas
      ref={(el) => (raiz = el)}
      ancla={() => raiz}
      etiqueta="Una tubería perezosa"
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
              nombre="Datos"
              valor={origen}
              opciones={ORIGENES}
              alCambiar={setOrigen}
            />
            <Selector
              nombre="Etapa 1"
              valor={a}
              opciones={NOMBRES}
              alCambiar={setA}
            />
            <Selector
              nombre="Etapa 2"
              valor={b}
              opciones={NOMBRES}
              alCambiar={setB}
            />
            <Selector
              nombre="Etapa 3"
              valor={c}
              opciones={NOMBRES}
              alCambiar={setC}
            />
            <button type="button" class={PRINCIPAL} onClick={correr}>
              Correr
            </button>
          </div>
          <Retos retos={RETOS} logrados={logrados} />
        </>
      )}
    </EscenaFichas>
  );
}
