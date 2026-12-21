/** @jsxImportSource @solidjs/web */
import { createSignal, flush } from "solid-js";
import {
  CAMBIOS,
  CAPITULOS_GRAFO,
  CUATRO,
  probarCambio,
  probarGrafo,
  type Cambio,
  type CapituloGrafo,
  type Grafo,
} from "@lib/study/escenas/cpp-grafo-modulos";
import type { FotoFichas } from "@lib/study/escenas/cpp-fichas";
import { BOTON, PRINCIPAL } from "./comun";
import { EscenaFichas } from "./cpp-fichas";
import { Retos, Selector, usarTraza } from "./cpp-traza";

export type Capitulo = CapituloGrafo | "libre";

const MODULOS = Object.keys(CUATRO).map((id) => ({ id, texto: id }));

const RETOS = [
  { id: "ciclo", texto: "Crea un ciclo." },
  { id: "plano", texto: "Deja un grafo que compile en dos rondas." },
  { id: "todos", texto: "Haz un cambio que recompile a todos." },
  { id: "nadie", texto: "Cambia una interfaz sin arrastrar a nadie." },
] as const;

export default function EscenaOrdenModulos(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const [grafo, setGrafo] = createSignal<Grafo>(CUATRO);
  const [quien, setQuien] = createSignal("app");
  const [a, setA] = createSignal("texto");
  const [donde, setDonde] = createSignal("texto");
  const [cambio, setCambio] = createSignal<Cambio>("interfaz");
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const capitulo = () =>
    props.capitulo === "libre"
      ? probarGrafo(grafo())
      : CAPITULOS_GRAFO[props.capitulo]();
  const t = usarTraza<FotoFichas>({
    ancla: () => raiz,
    inicial: () => capitulo().pasos,
  });
  const lograr = (l: ReadonlySet<string>) =>
    setLogrados(new Set([...logrados(), ...l]));
  const alternar = () => {
    if (quien() === a()) return;
    const actuales = grafo()[quien()]!;
    setGrafo({
      ...grafo(),
      [quien()]: actuales.includes(a())
        ? actuales.filter((x) => x !== a())
        : [...actuales, a()],
    });
    flush();
    const p = probarGrafo(grafo());
    t.poner(p.pasos);
    lograr(p.logros);
  };
  const cambiar = () => {
    const p = probarCambio(grafo(), donde(), cambio());
    t.poner(p.pasos);
    lograr(p.logros);
  };
  const codigo = () =>
    props.capitulo === "libre"
      ? probarGrafo(grafo()).codigo
      : CAPITULOS_GRAFO[props.capitulo]().codigo;
  return (
    <EscenaFichas
      ref={(el) => (raiz = el)}
      ancla={() => raiz}
      etiqueta="El orden de compilación de los módulos"
      traza={t}
      codigo={codigo}
      alReiniciar={() => {
        setGrafo(CUATRO);
        setLogrados(new Set<string>());
        t.poner(probarGrafo(CUATRO).pasos);
      }}
    >
      {props.capitulo === "libre" && (
        <>
          <div class="flex flex-wrap items-end gap-2">
            <Selector
              nombre="Módulo"
              valor={quien}
              opciones={MODULOS}
              alCambiar={setQuien}
            />
            <Selector
              nombre="Importa o deja de importar"
              valor={a}
              opciones={MODULOS}
              alCambiar={setA}
            />
            <button type="button" class={BOTON} onClick={alternar}>
              Cambiar import
            </button>
          </div>
          <div class="flex flex-wrap items-end gap-2">
            <Selector
              nombre="Cambio en"
              valor={donde}
              opciones={MODULOS}
              alCambiar={setDonde}
            />
            <Selector
              nombre="Qué cambia"
              valor={cambio}
              opciones={CAMBIOS}
              alCambiar={setCambio}
            />
            <button type="button" class={PRINCIPAL} onClick={cambiar}>
              Aplicar cambio
            </button>
          </div>
          <Retos retos={RETOS} logrados={logrados} />
        </>
      )}
    </EscenaFichas>
  );
}
