/** @jsxImportSource @solidjs/web */
import { createSignal } from "@lib/reactivo";
import {
  CAPITULOS_MODULOS,
  probarFrontera,
  type CapituloModulos,
  type Uso,
} from "@lib/study/escenas/cpp-modulos";
import type { FotoFichas } from "@lib/study/escenas/cpp-fichas";
import { PRINCIPAL } from "./comun";
import { EscenaFichas } from "./cpp-fichas";
import { Retos, Selector, usarTraza } from "./cpp-traza";

export type Capitulo = CapituloModulos | "libre";

const EXPORTA = [
  { id: "si", texto: "con export" },
  { id: "no", texto: "sin export" },
] as const;
const USOS = [
  { id: "hipotenusa", texto: "hipotenusa" },
  { id: "cuadrado", texto: "cuadrado" },
  { id: "SOLO_AQUI", texto: "SOLO_AQUI" },
] as const;

const RETOS = [
  { id: "abre", texto: "Haz que `main` use `cuadrado`." },
  { id: "cierra", texto: "Déjala sin `hipotenusa`." },
  { id: "macro", texto: "Intenta que cruce la macro." },
] as const;

export default function EscenaFrontera(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const [hipotenusa, setHipotenusa] = createSignal<"si" | "no">("si");
  const [cuadrado, setCuadrado] = createSignal<"si" | "no">("no");
  const [usa, setUsa] = createSignal<Uso>("cuadrado");
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const prueba = () =>
    probarFrontera({
      hipotenusa: hipotenusa() === "si",
      cuadrado: cuadrado() === "si",
      usa: usa(),
    });
  const capitulo = () =>
    props.capitulo === "libre" ? prueba() : CAPITULOS_MODULOS[props.capitulo]();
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
      etiqueta="La frontera de un módulo"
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
              nombre="hipotenusa"
              valor={hipotenusa}
              opciones={EXPORTA}
              alCambiar={setHipotenusa}
            />
            <Selector
              nombre="cuadrado"
              valor={cuadrado}
              opciones={EXPORTA}
              alCambiar={setCuadrado}
            />
            <Selector
              nombre="main usa"
              valor={usa}
              opciones={USOS}
              alCambiar={setUsa}
            />
            <button type="button" class={PRINCIPAL} onClick={correr}>
              Compilar main
            </button>
          </div>
          <Retos retos={RETOS} logrados={logrados} />
        </>
      )}
    </EscenaFichas>
  );
}
