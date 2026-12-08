/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import { leerAristas, type Grafo } from "@lib/study/escenas/alg-grafo";
import {
  ARRANQUE_MODULOS,
  ARRANQUE_VESTIR,
  ARRANQUE_VUELTA,
  MODULOS,
  PRENDAS,
  VESTIR,
  VUELTA,
  esOrden,
  haciaAtras,
  minimoHaciaAtras,
  moverA,
  ordenPorDfs,
  todosLosOrdenes,
} from "@lib/study/escenas/orden-topologico";
import { DISCRETO, Lateral, usarControl } from "./comun";
import { CampoDatos, Dato } from "./alg-pasos";
import { LineaArcos } from "./orden-partes";

export type Capitulo = "ordenar" | "ciclo" | "varios";

const NOTA = "m-0 type-caption text-muted-foreground";

const CODIGO = [
  "función es_orden(g, lista):",
  "    lugar ← la posición de cada vértice en lista",
  "    para cada arista u → v:",
  "        si lugar[u] > lugar[v]:",
  "            devolver falso",
  "    devolver verdadero",
];

const DATOS: Record<Capitulo, { g: Grafo; lista: readonly string[] }> = {
  ordenar: { g: VESTIR, lista: ARRANQUE_VESTIR },
  ciclo: { g: VUELTA, lista: ARRANQUE_VUELTA },
  varios: { g: MODULOS, lista: ARRANQUE_MODULOS },
};

const INICIAL_VARIOS = "1->0, 1->2, 0->3, 2->3, 3->4";

const EJEMPLOS_VARIOS = [
  { nombre: "Los módulos", texto: INICIAL_VARIOS },
  { nombre: "Una fila", texto: "0->1, 1->2, 2->3" },
  { nombre: "Dos ramas", texto: "a->b, a->c, b->d, c->e" },
  { nombre: "Con ciclo", texto: "a->b, b->c, c->a" },
];

const LEER = {
  dirigido: true,
  pesos: "no",
  maxVertices: 7,
  maxAristas: 12,
} as const;

export default function EscenaFlechas(props: { capitulo: Capitulo }) {
  const c = props.capitulo;
  let raiz: HTMLDivElement | undefined;
  const [g, setG] = createSignal(DATOS[c].g);
  const [lista, setLista] = createSignal<readonly string[]>(DATOS[c].lista);
  const [marcado, setMarcado] = createSignal<string>();
  const [movidas, setMovidas] = createSignal(0);
  const [mejor, setMejor] = createSignal(
    haciaAtras(DATOS[c].g, DATOS[c].lista).length,
  );
  const [hallados, setHallados] = createSignal<readonly string[]>([]);
  const [error, setError] = createSignal("");

  const atras = createMemo(() => haciaAtras(g(), lista()));
  const delante = () => g().aristas.length - atras().length;
  const minimo = createMemo(() => minimoHaciaAtras(g()));
  const todos = createMemo(() => todosLosOrdenes(g()));

  usarControl(() => raiz, {
    siguiente: () => false,
    anterior: () => false,
    estado: () => ({ i: 0, total: 1, sonando: false, bloqueada: false }),
  });

  const anotar = (nueva: readonly string[]) => {
    setMejor(Math.min(mejor(), haciaAtras(g(), nueva).length));
    if (esOrden(g(), nueva)) {
      const texto = nueva.join(", ");
      if (!hallados().includes(texto)) setHallados([...hallados(), texto]);
    }
  };
  const tocar = (v: string) => {
    const pieza = marcado();
    if (pieza === undefined) return setMarcado(v);
    setMarcado(undefined);
    if (pieza === v) return;
    const nueva = moverA(lista(), pieza, v);
    setLista(nueva);
    setMovidas(movidas() + 1);
    anotar(nueva);
  };
  const cargar = (grafo: Grafo, inicio: readonly string[]) => {
    setG(grafo);
    setLista(inicio);
    setMarcado(undefined);
    setMovidas(0);
    setHallados([]);
    setMejor(haciaAtras(grafo, inicio).length);
    anotar(inicio);
  };
  const enviar = (texto: string) => {
    const l = leerAristas(texto, LEER);
    if (!l.ok) return setError(l.error);
    setError("");
    cargar(l.grafo, l.grafo.vertices);
  };

  const dice = () => {
    const m = marcado();
    if (m !== undefined)
      return `Elegiste ${m}. Toca el lugar al que lo llevas.`;
    const rota = atras()[0];
    if (c === "ciclo") {
      if (movidas() === 0)
        return "Hay 4 reglas. Toca una pieza y luego el lugar al que la llevas. Intenta que ninguna flecha quede por debajo.";
      if (atras().length > minimo())
        return `${atras().length} hacia atrás. Sigue probando.`;
      return `Queda ${minimo()}, y de ahí no baja. Sigue la vuelta ${ordenPorDfs(g()).ciclo?.join(" → ")}: termina donde empezó, así que alguna de esas flechas tiene que ir hacia atrás.`;
    }
    if (!atras().length) {
      return c === "ordenar"
        ? `Las ${g().aristas.length} reglas se cumplen: toda flecha va hacia adelante.`
        : `Esta lista sirve. ${
            hallados().length < todos().length
              ? "Busca otra."
              : "No hay más: las encontraste todas."
          }`;
    }
    if (c === "varios" && !todos().length)
      return `Este grafo no admite ninguna lista: tiene un ciclo, y siempre queda alguna flecha hacia atrás.`;
    if (movidas() === 0)
      return "Toca una pieza y luego el lugar al que la llevas. Las que están en medio se corren.";
    return `Regla rota: ${rota!.a} debe ir antes que ${rota!.b}.`;
  };
  const lineas = () =>
    CODIGO.map((texto, k) => ({
      texto,
      activa: atras().length ? k === 4 : k === 5,
    }));

  return (
    <div
      ref={raiz}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre="Hacia adelante"
          valor={`${delante()} de ${g().aristas.length}`}
          activa={!atras().length}
        />
        <Dato nombre="Hacia atrás" valor={String(atras().length)} />
        <Show when={c === "ciclo"}>
          <Dato nombre="Tu mejor marca" valor={String(mejor())} />
        </Show>
        <Show when={c === "varios"}>
          <Dato
            nombre="Listas halladas"
            valor={`${hallados().length} de ${todos().length}`}
            activa={todos().length > 0 && hallados().length === todos().length}
          />
        </Show>
      </div>

      <LineaArcos
        grafo={g}
        lista={lista}
        casillas={() => g().vertices.length}
        conAbajo={() => true}
        descripcion={() =>
          `Lista: ${lista().join(", ")}. ${delante()} flechas hacia adelante y ${atras().length} hacia atrás.`
        }
        ficha={(id) => ({ tono: marcado() === id ? "foco" : "normal" })}
        alElegir={tocar}
      />

      <p class={NOTA}>
        Una flecha de a hasta b dice que a va antes que b. Por encima de la fila
        va hacia adelante; por debajo y punteada, hacia atrás.
      </p>
      <Show when={c !== "varios"}>
        <p class={NOTA}>
          {Object.entries(PRENDAS)
            .filter(([id]) => g().vertices.includes(id))
            .map(([id, prenda]) => `${id}: ${prenda}`)
            .join(" · ")}
        </p>
      </Show>
      <Show when={c === "varios" && hallados().length}>
        <div class="flex flex-col gap-1">
          <span class="type-caption text-muted-foreground">
            Listas que funcionan
          </span>
          <ul class="m-0 flex list-none flex-wrap gap-1 p-0">
            <For each={hallados()}>
              {(h) => (
                <li class="escena-estacion rounded-lg px-2 py-1 font-mono text-sm">
                  {h}
                </li>
              )}
            </For>
          </ul>
        </div>
      </Show>
      <Show when={movidas() > 0}>
        <button
          type="button"
          class={`${DISCRETO} self-start`}
          onClick={() =>
            cargar(g(), DATOS[c].g === g() ? DATOS[c].lista : g().vertices)
          }
        >
          Volver al inicio
        </button>
      </Show>
      <Show when={c === "varios"}>
        <CampoDatos
          etiqueta="Tu grafo: aristas como a->b, separadas por comas"
          inicial={INICIAL_VARIOS}
          accion="Probar"
          error={error}
          alEnviar={enviar}
          ejemplos={EJEMPLOS_VARIOS}
        />
      </Show>

      <Lateral ancla={() => raiz} codigo={lineas}>
        <div aria-live="polite" class="min-h-16 type-body">
          <p class="m-0">{dice()}</p>
        </div>
      </Lateral>
    </div>
  );
}
