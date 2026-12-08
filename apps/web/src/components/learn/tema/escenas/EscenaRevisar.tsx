/** @jsxImportSource @solidjs/web */
import { createSignal } from "@lib/reactivo";
import {
  CAPITULOS_REVISAR,
  VALORES_N,
  probarCopia,
  type CapituloRevisar,
  type Version,
} from "@lib/study/escenas/cpp-revisar";
import type { FotoFichas } from "@lib/study/escenas/cpp-fichas";
import { PRINCIPAL } from "./comun";
import { EscenaFichas } from "./cpp-fichas";
import { Retos, Selector, usarTraza } from "./cpp-traza";

export type Capitulo = CapituloRevisar | "libre";

const VERSIONES = [
  { id: "vieja", texto: "la original" },
  { id: "nueva", texto: "la arreglada" },
] as const;
const VALORES = VALORES_N.map((n) => ({ id: String(n), texto: String(n) }));

const RETOS = [
  { id: "desborda", texto: "Desborda la comprobación." },
  { id: "signo", texto: "Cuela un tamaño con signo." },
  { id: "para", texto: "Detén uno de esos ataques." },
] as const;

export default function EscenaRevisar(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const [n, setN] = createSignal(String(VALORES_N[0]));
  const [version, setVersion] = createSignal<Version>("vieja");
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const prueba = () => probarCopia(Number(n()), version());
  const capitulo = () =>
    props.capitulo === "libre" ? prueba() : CAPITULOS_REVISAR[props.capitulo]();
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
      etiqueta="Revisar una función con límites"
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
              nombre="n"
              valor={n}
              opciones={VALORES}
              alCambiar={setN}
            />
            <Selector
              nombre="Función"
              valor={version}
              opciones={VERSIONES}
              alCambiar={setVersion}
            />
            <button type="button" class={PRINCIPAL} onClick={correr}>
              Enviar paquete
            </button>
          </div>
          <Retos retos={RETOS} logrados={logrados} />
        </>
      )}
    </EscenaFichas>
  );
}
