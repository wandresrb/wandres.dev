/** @jsxImportSource @solidjs/web */
import { createSignal } from "@lib/reactivo";
import type { FotoFichas } from "@lib/study/escenas/cpp-fichas";
import {
  CAPITULOS_REDES,
  FALLOS,
  NOMBRE_RED,
  REDES,
  probarRed,
  type CapituloRedes,
  type Fallo,
  type Red,
} from "@lib/study/escenas/cpp-redes";
import { PRINCIPAL } from "./comun";
import { EscenaFichas } from "./cpp-fichas";
import { Retos, Selector, usarTraza } from "./cpp-traza";

export type Capitulo = CapituloRedes | "libre";

const LISTA_FALLOS = (Object.keys(FALLOS) as Fallo[]).map((id) => ({
  id,
  texto: FALLOS[id],
}));
const LISTA_REDES = REDES.map((id) => ({ id, texto: NOMBRE_RED[id] }));

const RETOS = [
  { id: "antes", texto: "Atrapa un fallo sin correr el programa." },
  { id: "hilos", texto: "Atrapa la carrera de datos." },
  { id: "fuga", texto: "Atrapa la fuga al terminar." },
] as const;

export default function EscenaRedes(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const [fallo, setFallo] = createSignal<Fallo>("liberar");
  const [red, setRed] = createSignal<Red>("avisos");
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const prueba = () => probarRed(fallo(), red());
  const capitulo = () =>
    props.capitulo === "libre" ? prueba() : CAPITULOS_REDES[props.capitulo]();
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
      etiqueta="Las redes que atrapan un fallo"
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
              nombre="Fallo"
              valor={fallo}
              opciones={LISTA_FALLOS}
              alCambiar={setFallo}
            />
            <Selector
              nombre="Red"
              valor={red}
              opciones={LISTA_REDES}
              alCambiar={setRed}
            />
            <button type="button" class={PRINCIPAL} onClick={correr}>
              Probar
            </button>
          </div>
          <Retos retos={RETOS} logrados={logrados} />
        </>
      )}
    </EscenaFichas>
  );
}
