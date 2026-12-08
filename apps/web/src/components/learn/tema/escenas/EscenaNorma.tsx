/** @jsxImportSource @solidjs/web */
import { createSignal } from "@lib/reactivo";
import {
  CAPITULOS_NORMA,
  COMPILADORES,
  PIEZAS,
  consultar,
  probarVoto,
  type CapituloNorma,
  type Compilador,
} from "@lib/study/escenas/cpp-norma";
import type { FotoFichas } from "@lib/study/escenas/cpp-fichas";
import { PRINCIPAL } from "./comun";
import { EscenaFichas } from "./cpp-fichas";
import { Retos, Selector, usarTraza } from "./cpp-traza";

export type Capitulo = CapituloNorma | "libre-voto" | "libre-preguntas";

const FAVOR = [12, 13, 14, 16].map((n) => ({
  id: String(n),
  texto: `${n} de 20`,
}));
const CONTRA = [4, 5, 6, 9].map((n) => ({
  id: String(n),
  texto: `${n} de 22`,
}));
const OPCIONES_PIEZAS = PIEZAS.map((p) => ({ id: p.id, texto: p.nombre }));

const RETOS_VOTO = [
  { id: "aprueba", texto: "Busca unos números con los que se apruebe." },
  { id: "contras", texto: "Llega a dos tercios, y aun así no se aprueba." },
  { id: "faltan", texto: "Respeta el tope, y aun así no se aprueba." },
] as const;

const RETOS_PREGUNTAS = [
  { id: "aqui", texto: "Encuentra algo que sí compile en esta Mac." },
  { id: "bandera", texto: "Encuentra algo que en GCC pida una bandera más." },
  { id: "sin-estado", texto: "Encuentra algo cuya tabla no dé versión." },
] as const;

export default function EscenaNorma(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const [favor, setFavor] = createSignal("14");
  const [contra, setContra] = createSignal("5");
  const [pieza, setPieza] = createSignal("reflexion");
  const [compilador, setCompilador] = createSignal<Compilador>("gcc");
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const prueba = () =>
    props.capitulo === "libre-voto"
      ? probarVoto(Number(favor()), Number(contra()))
      : consultar(pieza(), compilador());
  const capitulo = () =>
    props.capitulo === "libre-voto" || props.capitulo === "libre-preguntas"
      ? prueba()
      : CAPITULOS_NORMA[props.capitulo]();
  const t = usarTraza<FotoFichas>({
    ancla: () => raiz,
    inicial: () => capitulo().pasos,
  });
  const correr = () => {
    const p = prueba();
    t.poner(p.pasos);
    setLogrados(new Set([...logrados(), ...p.logros]));
  };
  return (
    <EscenaFichas
      ref={(el) => (raiz = el)}
      ancla={() => raiz}
      etiqueta="Qué significa C++26 hoy"
      traza={t}
      codigo={() => capitulo().codigo}
      alReiniciar={() => {
        setLogrados(new Set<string>());
        t.reiniciar();
      }}
    >
      {props.capitulo === "libre-voto" && (
        <>
          <div class="flex flex-wrap items-end gap-2">
            <Selector
              nombre="A favor"
              valor={favor}
              opciones={FAVOR}
              alCambiar={setFavor}
            />
            <Selector
              nombre="En contra"
              valor={contra}
              opciones={CONTRA}
              alCambiar={setContra}
            />
            <button type="button" class={PRINCIPAL} onClick={correr}>
              Contar
            </button>
          </div>
          <Retos retos={RETOS_VOTO} logrados={logrados} />
        </>
      )}
      {props.capitulo === "libre-preguntas" && (
        <>
          <div class="flex flex-wrap items-end gap-2">
            <Selector
              nombre="Característica"
              valor={pieza}
              opciones={OPCIONES_PIEZAS}
              alCambiar={setPieza}
            />
            <Selector
              nombre="Compilador"
              valor={compilador}
              opciones={COMPILADORES}
              alCambiar={setCompilador}
            />
            <button type="button" class={PRINCIPAL} onClick={correr}>
              Preguntar
            </button>
          </div>
          <Retos retos={RETOS_PREGUNTAS} logrados={logrados} />
        </>
      )}
    </EscenaFichas>
  );
}
