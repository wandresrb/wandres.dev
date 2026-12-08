/** @jsxImportSource @solidjs/web */
import { createSignal } from "@lib/reactivo";
import {
  CAPITULOS_CONTRATOS,
  SEMANTICAS,
  probarModo,
  type CapituloContratos,
  type Semantica,
} from "@lib/study/escenas/cpp-contratos";
import type { FotoFichas } from "@lib/study/escenas/cpp-fichas";
import { PRINCIPAL } from "./comun";
import { EscenaFichas } from "./cpp-fichas";
import { Retos, Selector, usarTraza } from "./cpp-traza";

export type Capitulo = CapituloContratos | "libre";

const OPCIONES = SEMANTICAS.map((s) => ({ id: s.id, texto: s.texto }));
const VALORES = ["0", "2"].map((id) => ({ id, texto: `b = ${id}` }));

const RETOS = [
  { id: "estrella", texto: "Comprueba, avisa y aun así divide entre cero." },
  { id: "rapido", texto: "Termina sin pasar por el manejador." },
  { id: "limpio", texto: "Comprueba, y que el contrato se cumpla." },
] as const;

export default function EscenaContrato(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const [semantica, setSemantica] = createSignal<Semantica>("observe");
  const [b, setB] = createSignal("0");
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const prueba = () => probarModo(semantica(), Number(b()));
  const capitulo = () =>
    props.capitulo === "libre"
      ? prueba()
      : CAPITULOS_CONTRATOS[props.capitulo]();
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
      etiqueta="Contratos, como modelo de P2900"
      traza={t}
      codigo={() => capitulo().codigo}
      alReiniciar={() => {
        setLogrados(new Set<string>());
        t.reiniciar();
      }}
    >
      {props.capitulo === "libre" && (
        <>
          <div class="flex flex-wrap items-end gap-2">
            <Selector
              nombre="Semántica"
              valor={semantica}
              opciones={OPCIONES}
              alCambiar={setSemantica}
            />
            <Selector
              nombre="Llamada"
              valor={b}
              opciones={VALORES}
              alCambiar={setB}
            />
            <button type="button" class={PRINCIPAL} onClick={correr}>
              Llamar
            </button>
          </div>
          <Retos retos={RETOS} logrados={logrados} />
        </>
      )}
    </EscenaFichas>
  );
}
