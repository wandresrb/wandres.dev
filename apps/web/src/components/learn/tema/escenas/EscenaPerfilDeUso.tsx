/** @jsxImportSource @solidjs/web */
import { createMemo } from "@lib/reactivo";
import {
  guionEjemplo,
  guionPerfil,
  guionProblema,
  guionSimple,
  type PasoP,
} from "@lib/study/escenas/elegir-la-estructura-guiones";
import {
  guionCombinar,
  guionCostes,
  guionFrecuencia,
  guionGarantia,
} from "@lib/study/escenas/elegir-la-estructura-guiones-decidir";
import { Lateral } from "./comun";
import { Decir, usarRecorrido } from "./ed-recorrido";
import { EscenaDecision } from "./perfil-decision";
import { EscenaFrase, EscenaLibre } from "./perfil-libre";
import { Escenario } from "./perfil-piezas";
import { EscenaTablaViva } from "./perfil-tabla";
import { usarAngosto } from "./segmento-tablero";

const GUIONES = {
  problema: guionProblema,
  perfil: guionPerfil,
  ejemplo: guionEjemplo,
  simple: guionSimple,
  combinar: guionCombinar,
  frecuencia: guionFrecuencia,
  garantia: guionGarantia,
  costes: guionCostes,
} satisfies Record<string, () => PasoP[]>;

export type Capitulo =
  keyof typeof GUIONES | "frase" | "tabla" | "decision" | "libre";

function EscenaGuion(props: { capitulo: keyof typeof GUIONES }) {
  let raiz: HTMLDivElement | undefined;
  const guion = GUIONES[props.capitulo];
  const r = usarRecorrido<PasoP>({
    raiz: () => raiz,
    inicial: guion,
    tiempo: 2600,
  });
  const angosto = usarAngosto(() => raiz);
  const visto = createMemo(() => {
    const p = r.paso();
    if (!r.espera()) return p;
    if (p.perfil) return { ...p, corrida: undefined };
    return r.pasos()[r.i() - 1] ?? p;
  });
  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <Escenario paso={visto} angosto={angosto} />
      <Lateral ancla={() => raiz} codigo={() => visto().codigo}>
        <Decir recorrido={r} reiniciar={() => r.poner(guion())} />
      </Lateral>
    </div>
  );
}

export default function EscenaPerfilDeUso(props: { capitulo: Capitulo }) {
  const c = props.capitulo;
  return (
    <>
      {c === "frase" ? (
        <EscenaFrase />
      ) : c === "tabla" ? (
        <EscenaTablaViva />
      ) : c === "decision" ? (
        <EscenaDecision />
      ) : c === "libre" ? (
        <EscenaLibre />
      ) : (
        <EscenaGuion capitulo={c} />
      )}
    </>
  );
}
