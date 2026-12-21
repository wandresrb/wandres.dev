/** @jsxImportSource @solidjs/web */
import { Show, createSignal, flush } from "solid-js";
import {
  leerAristas,
  type Arista,
  type Grafo,
} from "@lib/study/escenas/alg-grafo";
import {
  MAL_NUMERADO,
  NEGATIVOS,
  RUTA,
  ordenPorDfs,
  trazarRelajar,
  type Objetivo,
  type PasoRelajar,
} from "@lib/study/escenas/orden-topologico";
import { Lateral } from "./comun";
import { CampoDatos, Dato, Relato, usarPasos } from "./alg-pasos";
import { Selector } from "./rec-partes";
import { LineaArcos, type EstadoArco, type EstadoFicha } from "./orden-partes";

export type Capitulo = "minimo" | "orden" | "maximo" | "libre";

type Procesar = "topologico" | "numero";

const NOTA = "m-0 type-caption text-muted-foreground";

const LEER = {
  dirigido: true,
  pesos: "si",
  maxVertices: 7,
  maxAristas: 12,
} as const;

const TEXTO_LIBRE = "a->b 2, a->c -1, c->b 1, d->c 5, b->e 3";

const leido = leerAristas(TEXTO_LIBRE, LEER);

const INICIAL: Record<Capitulo, Grafo> = {
  minimo: NEGATIVOS,
  orden: MAL_NUMERADO,
  maximo: RUTA,
  libre: leido.ok ? leido.grafo : NEGATIVOS,
};

const EJEMPLOS = [
  { nombre: "Uno sin alcanzar", texto: TEXTO_LIBRE },
  {
    nombre: "El de pesos negativos",
    texto: "0->1 3, 0->2 5, 1->2 -4, 1->3 6, 2->3 2, 2->4 3, 3->5 1, 4->5 2",
  },
  {
    nombre: "Los días del proyecto",
    texto: "0->1 3, 0->2 2, 1->3 4, 2->3 1, 2->4 6, 3->5 2, 4->5 1",
  },
  { nombre: "Con ciclo", texto: "a->b 1, b->c 1, c->a 1" },
];

type Linea = {
  texto: string;
  activa?: (p: PasoRelajar) => boolean;
};

const codigoDe = (o: Objetivo, procesar: Procesar): Linea[] => [
  {
    texto: `función ${o === "minimo" ? "caminos_minimos" : "caminos_maximos"}(g, s):`,
  },
  { texto: "    dist ← todos nada", activa: (p) => p.fase === "inicio" },
  { texto: "    dist[s] ← 0", activa: (p) => p.fase === "inicio" },
  {
    texto:
      procesar === "numero"
        ? "    para cada u en vértices por número:  # el error"
        : "    para cada u en orden_topologico(g):",
    activa: (p) => p.fase === "procesa",
  },
  { texto: "        si dist[u] = nada:", activa: (p) => p.fase === "salta" },
  { texto: "            continuar", activa: (p) => p.fase === "salta" },
  {
    texto: "        para cada (v, w) en vecinos(g, u):",
    activa: (p) => p.fase === "relaja",
  },
  {
    texto: `            si dist[v] = nada o dist[u] + w ${o === "minimo" ? "<" : ">"} dist[v]:`,
    activa: (p) => p.fase === "relaja",
  },
  {
    texto: "                dist[v] ← dist[u] + w",
    activa: (p) => Boolean(p.mejora),
  },
  { texto: "    devolver dist", activa: (p) => p.fase === "fin" },
];

const conMenos = (n: number | null | undefined) =>
  n === null || n === undefined ? "nada" : n < 0 ? `−${-n}` : String(n);

const padreEn = (camino: readonly string[], a: Arista) =>
  camino.some((v, k) => k > 0 && camino[k - 1] === a.a && v === a.b);

export default function EscenaRelajar(props: { capitulo: Capitulo }) {
  const c = props.capitulo;
  let raiz: HTMLDivElement | undefined;
  const [g, setG] = createSignal(INICIAL[c]);
  const [s, setS] = createSignal(g().vertices.at(c === "orden" ? -1 : 0)!);
  const [objetivo, setObjetivo] = createSignal<Objetivo>(
    c === "maximo" ? "maximo" : "minimo",
  );
  const [procesar, setProcesar] = createSignal<Procesar>("topologico");
  const [error, setError] = createSignal("");

  const pasosDe = () =>
    trazarRelajar(g(), s(), {
      objetivo: objetivo(),
      preguntar: c === "minimo" || c === "maximo",
      ...(procesar() === "numero" ? { orden: g().vertices } : {}),
    });
  const r = usarPasos(
    () => raiz,
    () => pasosDe(),
  );
  const paso = r.paso;
  const lanzar = () => r.cargar(pasosDe());

  const ficha = (id: string): EstadoFicha => {
    const p = paso();
    const lugar = p.orden.indexOf(id);
    const nota = conMenos(p.dist[id]);
    const fin = p.fase === "fin";
    return {
      nota,
      detalle: `distancia ${nota}`,
      tono:
        fin && p.camino.includes(id)
          ? "foco"
          : id === p.v
            ? "elegible"
            : id === p.u
              ? p.fase === "salta"
                ? "apagado"
                : "foco"
              : p.dist[id] === null && (fin || lugar < p.k)
                ? "apagado"
                : lugar < p.k
                  ? "hecho"
                  : "normal",
    };
  };
  const arco = (a: Arista): EstadoArco => {
    const p = paso();
    if (p.fase === "fin" && padreEn(p.camino, a))
      return { tono: "foco", resaltada: true };
    if (p.fase === "relaja" && p.u === a.a && p.v === a.b)
      return { tono: "foco", resaltada: true };
    const lugar = p.orden.indexOf(a.a);
    const hecho = lugar < p.k && lugar >= 0 && p.dist[a.a] !== null;
    return hecho && p.orden.indexOf(a.b) > lugar ? { tono: "hecha" } : {};
  };
  const lineas = () =>
    codigoDe(objetivo(), procesar()).map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.activa?.(paso()) ?? false),
    }));
  const enviar = (texto: string) => {
    const l = leerAristas(texto, LEER);
    if (!l.ok) return setError(l.error);
    const { ciclo } = ordenPorDfs(l.grafo);
    if (ciclo)
      return setError(
        `Tiene el ciclo ${ciclo.join(" → ")}: sin orden topológico no se puede.`,
      );
    setError("");
    setG(l.grafo);
    setS(l.grafo.vertices[0]!);
    flush();
    lanzar();
  };

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <Show when={c === "orden"}>
        <Selector
          etiqueta="En qué orden se procesa"
          opciones={[
            { id: "topologico", nombre: "Orden topológico" },
            { id: "numero", nombre: "Por número" },
          ]}
          valor={procesar}
          alElegir={(v) => {
            setProcesar(v);
            flush();
            lanzar();
          }}
        />
      </Show>
      <Show when={c === "libre"}>
        <Selector
          etiqueta="Qué camino se busca"
          opciones={[
            { id: "minimo", nombre: "El de menor costo" },
            { id: "maximo", nombre: "El más largo" },
          ]}
          valor={objetivo}
          alElegir={(v) => {
            setObjetivo(v);
            flush();
            lanzar();
          }}
        />
      </Show>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre="Turno de"
          valor={paso().u ?? "—"}
          activa={paso().fase === "procesa"}
        />
        <Dato
          nombre={paso().v ? `dist[${paso().v}]` : "dist[v]"}
          valor={
            paso().fase === "relaja"
              ? paso().mejora
                ? `${conMenos(paso().antes)} → ${conMenos(paso().propuesto)}`
                : `sigue en ${conMenos(paso().antes)}`
              : "—"
          }
          activa={Boolean(paso().mejora)}
        />
        <Dato
          nombre="Aristas relajadas"
          valor={`${paso().relajadas} de ${g().aristas.length}`}
        />
      </div>

      <LineaArcos
        grafo={g}
        lista={() => paso().orden}
        casillas={() => g().vertices.length}
        conAbajo={() => procesar() === "numero"}
        conValores
        descripcion={() =>
          `Vértices en orden: ${paso()
            .orden.map((v) => `${v} con distancia ${conMenos(paso().dist[v])}`)
            .join(", ")}.`
        }
        ficha={ficha}
        arco={arco}
        {...(c === "libre"
          ? {
              alElegir: (v: string) => {
                setS(v);
                flush();
                lanzar();
              },
            }
          : {})}
      />

      <p class={NOTA}>
        {procesar() === "numero"
          ? "Debajo de cada vértice está su dist. Las flechas punteadas de abajo apuntan a alguien que ya tuvo su turno."
          : "Debajo de cada vértice está su dist. Lo que queda a la izquierda del turno ya no cambia: ninguna flecha vuelve."}
      </p>
      <Show when={c === "libre"}>
        <p class={NOTA}>
          Toca un vértice para usarlo de origen; ahora es {s()}.
        </p>
        <CampoDatos
          etiqueta="Tu grafo: aristas con peso, como a->b 4"
          inicial={TEXTO_LIBRE}
          accion="Ejecutar"
          error={error}
          alEnviar={enviar}
          ejemplos={EJEMPLOS}
        />
      </Show>

      <Lateral ancla={() => raiz} codigo={lineas}>
        <Relato
          paso={paso}
          espera={r.espera}
          aviso={r.aviso}
          responder={r.responder}
          corriendo={r.corriendo}
        />
      </Lateral>
    </div>
  );
}
