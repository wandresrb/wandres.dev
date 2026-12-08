/** @jsxImportSource @solidjs/web */
import { createSignal } from "@lib/reactivo";
import {
  juzgar,
  pasoDeclaracion,
  pasosDe,
  textoDeclaracion,
  type Capitulo as C,
  type Declaracion,
  type Palabra,
} from "@lib/study/escenas/cpp-calculo";
import type {
  Ficha,
  FotoFichas,
  PasoFichas,
} from "@lib/study/escenas/cpp-fichas";
import { PRINCIPAL } from "./comun";
import { EscenaFichas } from "./cpp-fichas";
import { Retos, Selector, usarTraza } from "./cpp-traza";

export type Capitulo = C | "libre";

const PALABRAS: { id: Palabra; texto: string }[] = [
  { id: "const", texto: "const" },
  { id: "constexpr", texto: "constexpr" },
  { id: "constinit", texto: "constinit" },
];
const VALORES: { id: Declaracion["valor"]; texto: string }[] = [
  { id: "0", texto: "0" },
  { id: "leer()", texto: "leer()" },
];
const DESPUES = [
  { id: "no", texto: "no la toco" },
  { id: "si", texto: "++n" },
] as const;

const RETOS = [
  { id: "cambia", texto: "Una global lista al compilar que se pueda cambiar." },
  { id: "const", texto: "Una constante cuyo valor llega al ejecutar." },
  { id: "rechazo", texto: "Haz que `constexpr` rechace el valor." },
  { id: "asigna", texto: "Haz que el compilador te prohíba `++n`." },
] as const;

const vacia: FotoFichas = {
  zonas: [
    { id: "z-si", titulo: "Compila", fichas: [] },
    { id: "z-no", titulo: "No compila", fichas: [] },
  ],
};
const APERTURA = "Elige una palabra, un valor y qué haces después.";

export default function EscenaEvaluador(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  let estado = { si: [] as Ficha[], no: [] as Ficha[] };
  const inicial = (): readonly PasoFichas[] =>
    props.capitulo === "libre"
      ? [{ texto: APERTURA, lineas: [], foto: vacia, codigo: [] }]
      : pasosDe(props.capitulo).pasos;
  const t = usarTraza<FotoFichas>({ ancla: () => raiz, inicial });
  const [palabra, setPalabra] = createSignal<Palabra>("constinit");
  const [valor, setValor] = createSignal<Declaracion["valor"]>("0");
  const [despues, setDespues] = createSignal<"no" | "si">("si");
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const [hechas, setHechas] = createSignal<readonly string[]>([]);

  const declarar = () => {
    const d: Declaracion = {
      palabra: palabra(),
      valor: valor(),
      cambia: despues() === "si",
    };
    const e = juzgar(d);
    const r = pasoDeclaracion(d, estado);
    const codigo = [...hechas(), textoDeclaracion(d)];
    setHechas(codigo);
    const nuevos = new Set(logrados());
    if (!e && d.palabra === "constinit" && d.cambia) nuevos.add("cambia");
    if (!e && d.palabra === "const" && d.valor !== "0") nuevos.add("const");
    if (d.palabra === "constexpr" && d.valor !== "0") nuevos.add("rechazo");
    if (e?.startsWith("cannot assign")) nuevos.add("asigna");
    setLogrados(nuevos);
    t.anadir([
      { texto: r.texto, lineas: [codigo.length - 1], foto: r.foto, codigo },
    ]);
  };
  const reiniciar = () => {
    estado = { si: [], no: [] };
    setHechas([]);
    t.reiniciar();
  };

  return (
    <EscenaFichas
      ref={(el) => {
        raiz = el;
      }}
      ancla={() => raiz}
      etiqueta="Lo que ocurre al compilar"
      traza={t}
      codigo={() =>
        props.capitulo === "libre" ? [] : pasosDe(props.capitulo).codigo
      }
      alReiniciar={reiniciar}
    >
      {props.capitulo === "libre" && (
        <>
          <div class="flex flex-wrap items-end gap-2">
            <Selector
              nombre="Palabra"
              valor={palabra}
              opciones={PALABRAS}
              alCambiar={setPalabra}
            />
            <Selector
              nombre="Valor inicial"
              valor={valor}
              opciones={VALORES}
              alCambiar={setValor}
            />
            <Selector
              nombre="Después"
              valor={despues}
              opciones={DESPUES}
              alCambiar={setDespues}
            />
            <button type="button" class={PRINCIPAL} onClick={declarar}>
              Declarar
            </button>
          </div>
          <Retos retos={RETOS} logrados={logrados} />
        </>
      )}
    </EscenaFichas>
  );
}
