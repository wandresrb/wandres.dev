/** @jsxImportSource @solidjs/web */
import { createSignal } from "@lib/reactivo";
import {
  CODIGO_LLAMADAS,
  Instanciador,
  TIPOS_T,
  pasosDe,
  textoLlamada,
  type Capitulo as C,
  type Llamada,
  type TipoT,
} from "@lib/study/escenas/cpp-plantillas";
import type { FotoFichas, PasoFichas } from "@lib/study/escenas/cpp-fichas";
import { PRINCIPAL } from "./comun";
import { EscenaFichas } from "./cpp-fichas";
import { Retos, Selector, usarTraza } from "./cpp-traza";

export type Capitulo = C | "libre";

const VALORES = ["1", "2", "2.5", "3L"].map((v) => ({ id: v, texto: v }));
const EXPLICITOS = [
  { id: "", texto: "deducir" },
  ...TIPOS_T.map((t) => ({ id: t, texto: `<${t}>` })),
];

const RETOS = [
  { id: "tres", texto: "Consigue tres funciones en el archivo objeto." },
  { id: "reuso", texto: "Haz una llamada que no genere nada nuevo." },
  { id: "conflicto", texto: "Provoca un conflicto de deducción." },
  { id: "arreglo", texto: "Arregla ese conflicto sin cambiar los argumentos." },
] as const;

const APERTURA = "Elige los argumentos y llama a `mayor`.";

export default function EscenaInstancias(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  let sesion = new Instanciador();
  const libre = props.capitulo === "libre";
  const inicial = (): readonly PasoFichas[] =>
    props.capitulo === "libre"
      ? [
          {
            texto: APERTURA,
            lineas: [],
            foto: sesion.foto(),
            codigo: CODIGO_LLAMADAS.slice(0, 2),
          },
        ]
      : pasosDe(props.capitulo).pasos;
  const t = usarTraza<FotoFichas>({ ancla: () => raiz, inicial });
  const [a, setA] = createSignal("1");
  const [b, setB] = createSignal("2.5");
  const [explicito, setExplicito] = createSignal("");
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const [llamadas, setLlamadas] = createSignal<readonly string[]>([]);

  const llamar = () => {
    const l: Llamada = {
      a: a(),
      b: b(),
      ...(explicito() && { explicito: explicito() as TipoT }),
    };
    const texto = sesion.llamar(l);
    const hechas = [...llamadas(), `${textoLlamada(l)};`];
    setLlamadas(hechas);
    setLogrados(
      new Set([
        ...logrados(),
        ...(sesion.usos.size >= 3 ? ["tres"] : []),
        ...(sesion.reusos ? ["reuso"] : []),
        ...(sesion.conflictos ? ["conflicto"] : []),
        ...(sesion.conflictos && sesion.arreglos ? ["arreglo"] : []),
      ]),
    );
    t.anadir([
      {
        texto,
        lineas: [hechas.length + 2],
        foto: sesion.foto(),
        codigo: [...CODIGO_LLAMADAS.slice(0, 3), ...hechas],
      },
    ]);
  };
  const reiniciar = () => {
    sesion = new Instanciador();
    setLlamadas([]);
    t.reiniciar();
  };

  return (
    <EscenaFichas
      ref={(el) => {
        raiz = el;
      }}
      ancla={() => raiz}
      etiqueta="Plantilla y funciones generadas"
      traza={t}
      codigo={() =>
        props.capitulo === "libre" ? [] : pasosDe(props.capitulo).codigo
      }
      alReiniciar={reiniciar}
    >
      {libre && (
        <>
          <div class="flex flex-wrap items-end gap-2">
            <Selector
              nombre="Tipo T"
              valor={explicito}
              opciones={EXPLICITOS}
              alCambiar={setExplicito}
            />
            <Selector
              nombre="Primer argumento"
              valor={a}
              opciones={VALORES}
              alCambiar={setA}
            />
            <Selector
              nombre="Segundo argumento"
              valor={b}
              opciones={VALORES}
              alCambiar={setB}
            />
            <button type="button" class={PRINCIPAL} onClick={llamar}>
              Llamar
            </button>
          </div>
          <Retos retos={RETOS} logrados={logrados} />
        </>
      )}
    </EscenaFichas>
  );
}
