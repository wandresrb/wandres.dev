/** @jsxImportSource @solidjs/web */
import { createSignal } from "@lib/reactivo";
import {
  CAPITULOS_CATEGORIAS,
  EJEMPLOS,
  NOMBRE,
  clasificar,
  type Categoria,
  type CapituloCategorias,
} from "@lib/study/escenas/cpp-categorias-ub";
import type { FotoFichas } from "@lib/study/escenas/cpp-fichas";
import { PRINCIPAL } from "./comun";
import { EscenaFichas } from "./cpp-fichas";
import { Retos, Selector, usarTraza } from "./cpp-traza";

export type Capitulo = CapituloCategorias | "libre";

const LISTA = EJEMPLOS.map((e) => ({ id: e.id, texto: e.texto }));
const CATEGORIAS = (Object.keys(NOMBRE) as Categoria[]).map((c) => ({
  id: c,
  texto: NOMBRE[c],
}));

const RETOS = [
  { id: "mal", texto: "Acierta uno que no sea un programa válido." },
  { id: "varia", texto: "Acierta uno válido que varíe." },
  { id: "falta", texto: "Acierta uno que falle al ejecutar." },
] as const;

export default function EscenaCategorias(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const [caso, setCaso] = createSignal(LISTA[0]!.id);
  const [categoria, setCategoria] = createSignal<Categoria>("indefinido");
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const prueba = () => clasificar(caso(), categoria());
  const capitulo = () =>
    props.capitulo === "libre"
      ? prueba()
      : CAPITULOS_CATEGORIAS[props.capitulo]();
  const t = usarTraza<FotoFichas>({
    ancla: () => raiz,
    inicial: () => capitulo().pasos,
  });
  const correr = () => {
    const p = prueba();
    t.poner(p.pasos);
    if (p.bien) setLogrados(new Set([...logrados(), p.familia]));
  };
  return (
    <EscenaFichas
      ref={(el) => (raiz = el)}
      ancla={() => raiz}
      etiqueta="Las categorías de lo que puede pasar"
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
              nombre="Código"
              valor={caso}
              opciones={LISTA}
              alCambiar={setCaso}
            />
            <Selector
              nombre="Es"
              valor={categoria}
              opciones={CATEGORIAS}
              alCambiar={setCategoria}
            />
            <button type="button" class={PRINCIPAL} onClick={correr}>
              Comprobar
            </button>
          </div>
          <Retos retos={RETOS} logrados={logrados} />
        </>
      )}
    </EscenaFichas>
  );
}
