/** @jsxImportSource @solidjs/web */
import { createSignal } from "@lib/reactivo";
import {
  CAPITULOS,
  FUNCIONES,
  inicioLibre,
  probar,
  type CapituloGuiado,
  type Fn,
  type FotoPoli,
  type PasoPoli,
  type Tipo,
} from "@lib/study/escenas/cpp-polimorfismo";
import { PRINCIPAL } from "./comun";
import { EscenaFichas } from "./cpp-fichas";
import { Retos, Selector, usarTraza } from "./cpp-traza";

export type Capitulo = CapituloGuiado | "libre";

const TIPOS: readonly { id: Tipo; texto: string }[] = [
  { id: "Base", texto: "Base" },
  { id: "Deriv", texto: "Deriv" },
];
const NOMBRES = FUNCIONES.map((id) => ({ id, texto: `${id}()` }));

const RETOS = [
  { id: "tipo-real", texto: "Haz que decida el objeto y no el puntero." },
  { id: "oculta", texto: "Haz que decida el puntero y no el objeto." },
  { id: "baja", texto: "Escribe una línea que no compile." },
] as const;

export default function EscenaVtable(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const inicial = (): readonly PasoPoli[] =>
    props.capitulo === "libre"
      ? [
          {
            texto:
              "Elige el puntero, el objeto y la función. Antes de llamar, di qué corre.",
            lineas: [],
            foto: inicioLibre(),
            codigo: [],
          },
        ]
      : CAPITULOS[props.capitulo]();
  const t = usarTraza<FotoPoli>({ ancla: () => raiz, inicial });
  const [puntero, setPuntero] = createSignal<Tipo>("Base");
  const [objeto, setObjeto] = createSignal<Tipo>("Deriv");
  const [fn, setFn] = createSignal<Fn>("quien");
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const llamar = () => {
    const p = probar(puntero(), objeto(), fn());
    t.anadir([p.paso]);
    setLogrados(new Set([...logrados(), ...p.logros]));
  };
  return (
    <EscenaFichas
      ref={(el) => (raiz = el)}
      ancla={() => raiz}
      etiqueta="Del nombre a la función que corre"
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
              nombre="Puntero"
              valor={puntero}
              opciones={TIPOS}
              alCambiar={setPuntero}
            />
            <Selector
              nombre="Objeto"
              valor={objeto}
              opciones={TIPOS}
              alCambiar={setObjeto}
            />
            <Selector
              nombre="Función"
              valor={fn}
              opciones={NOMBRES}
              alCambiar={setFn}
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
