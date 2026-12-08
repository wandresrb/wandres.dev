/** @jsxImportSource @solidjs/web */
import { createSignal } from "@lib/reactivo";
import {
  CAPITULOS_TODOS,
  probarTodos,
  type CapituloTodos,
  type Quien,
} from "@lib/study/escenas/cpp-donde";
import type { FotoFichas } from "@lib/study/escenas/cpp-fichas";
import { PRINCIPAL } from "./comun";
import { EscenaFichas } from "./cpp-fichas";
import { Retos, Selector, usarTraza } from "./cpp-traza";

export type Capitulo = CapituloTodos | "libre";

const FALLAS: readonly { id: Quien | "nadie"; texto: string }[] = [
  { id: "nadie", texto: "Ninguno" },
  { id: "a", texto: "a" },
  { id: "b", texto: "b" },
];
const COOPERA = [
  { id: "si", texto: "Sí" },
  { id: "no", texto: "No" },
] as const;

const RETOS = [
  { id: "valores", texto: "Consigue los dos valores." },
  { id: "para", texto: "Que el otro pare." },
  { id: "espera", texto: "Que `when_all` tenga que esperar de todos modos." },
] as const;

export default function EscenaTodos(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const [falla, setFalla] = createSignal<Quien | "nadie">("a");
  const [coopera, setCoopera] = createSignal<"si" | "no">("si");
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const prueba = () => probarTodos(falla(), coopera() === "si");
  const capitulo = () =>
    props.capitulo === "libre" ? prueba() : CAPITULOS_TODOS[props.capitulo]();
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
      etiqueta="Esperar a todos, como modelo de P2300"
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
              nombre="Falla"
              valor={falla}
              opciones={FALLAS}
              alCambiar={setFalla}
            />
            <Selector
              nombre="¿Mira stop_token?"
              valor={coopera}
              opciones={COOPERA}
              alCambiar={setCoopera}
            />
            <button type="button" class={PRINCIPAL} onClick={correr}>
              Arrancar
            </button>
          </div>
          <Retos retos={RETOS} logrados={logrados} />
        </>
      )}
    </EscenaFichas>
  );
}
