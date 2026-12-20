/** @jsxImportSource solid-js */
import { Show, batch, createSignal } from "solid-js";
import { aTexto, type Arista, type Grafo } from "@lib/study/escenas/alg-grafo";
import {
  CIUDADES,
  TRIANGULO,
  altoDe,
  leerGrafo,
  lugaresDe,
  pesoDe,
  tramo,
  trazarCaminos,
  trazarMezcla,
  trazarPrim,
  verEntrada,
  type EntradaPrim,
  type FasePrim,
  type ModoCola,
  type PasoPrim,
} from "@lib/study/escenas/expansion-minima";
import {
  DibujoGrafo,
  type EstadoArista,
  type EstadoVertice,
} from "./alg-grafo";
import { CampoDatos, Dato, Relato, usarPasos } from "./alg-pasos";
import { Lateral } from "./comun";
import { CLASE_RAIZ, NOTA } from "./dijkstra-partes";
import {
  CAMPO_GRAFO,
  EJEMPLOS_GRAFO,
  Fichas,
  Manchas,
  type ItemFicha,
} from "./expansion-partes";
import { Selector } from "./rec-partes";

export type Capitulo = "traza" | "mezcla" | "perezoso" | "caminos";

type Eleccion = "prim" | "mezcla";

type Linea = { texto: string; fases?: readonly FasePrim[] };

const lineasPrim = (modo: ModoCola): Linea[] => [
  { texto: "función prim(grafo):" },
  { texto: "    dentro[0] ← verdadero", fases: ["inicio"] },
  { texto: "    meter en cola cada arista que sale del 0", fases: ["inicio"] },
  { texto: "    mientras la cola no esté vacía:", fases: ["elige"] },
  { texto: "        (p, v, u) ← sacar el menor de la cola", fases: ["elige"] },
  modo === "sin-comprobar"
    ? { texto: "        # no comprueba dentro[v]: el error" }
    : {
        texto: "        si dentro[v]: seguir   # entrada vieja",
        fases: ["descarta"],
      },
  { texto: "        dentro[v] ← verdadero", fases: ["entra"] },
  { texto: "        agregar (u, v, p) al árbol", fases: ["entra"] },
  { texto: "        para cada arista (v, x, q):", fases: ["mete"] },
  { texto: "            si no dentro[x]:", fases: ["mete"] },
  {
    texto:
      modo === "indice"
        ? "                meter o bajar x en la cola"
        : "                meter (q, x, v) en la cola",
    fases: ["mete"],
  },
  { texto: "    devolver árbol", fases: ["fin"] },
];

const CODIGO_MEZCLA: Linea[] = [
  { texto: "función casi_prim(grafo):   # el error" },
  { texto: "    árbol ← lista vacía", fases: ["inicio"] },
  { texto: "    mientras falte tocar un vértice:" },
  {
    texto: "        e ← la más barata de TODO el grafo",
    fases: ["entra", "fuera"],
  },
  { texto: "        agregar e a árbol", fases: ["entra", "fuera"] },
  { texto: "    devolver árbol", fases: ["fin"] },
];

const CODIGO_CAMINOS: Linea[] = [
  { texto: "# las dos sacan el menor de una cola", fases: ["compara"] },
  { texto: "# y solo cambia la prioridad:" },
  { texto: "prim:     (peso de la arista, v)" },
  { texto: "dijkstra: (d[u] + peso de la arista, v)" },
];

export default function EscenaPrim(props: { capitulo: Capitulo }) {
  const c = props.capitulo;
  let raiz: HTMLDivElement | undefined;
  const caminos = c === "caminos";
  const inicial = caminos ? TRIANGULO : CIUDADES;
  const [g, setG] = createSignal<Grafo>(inicial);
  const [s, setS] = createSignal(inicial.vertices[0]!);
  const [modo, setModo] = createSignal<ModoCola>("perezoso");
  const [eleccion, setEleccion] = createSignal<Eleccion>("mezcla");
  const [error, setError] = createSignal("");

  const pasosDe = (d: Grafo, o: string, preguntar = true): PasoPrim[] => {
    if (caminos) return trazarCaminos(d, o, preguntar);
    if (c === "mezcla" && eleccion() === "mezcla") return trazarMezcla(d, o);
    if (c === "perezoso") return trazarPrim(d, o, { modo: modo() });
    return trazarPrim(d, o, { preguntar: c === "traza" && preguntar });
  };
  const r = usarPasos<PasoPrim>(
    () => raiz,
    () => pasosDe(inicial, inicial.vertices[0]!),
  );
  const paso = r.paso;

  const enviar = (texto: string) => {
    const l = leerGrafo(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    const o = l.grafo.vertices[0]!;
    batch(() => {
      setG(l.grafo);
      setS(o);
      r.cargar(pasosDe(l.grafo, o));
    });
  };
  const tocar = (v: string) => {
    const pasos = pasosDe(g(), v, false);
    batch(() => {
      setS(v);
      r.cargar(pasos);
      if (caminos) r.irA(pasos.length - 1);
    });
  };
  const volver = () => r.cargar(pasosDe(g(), s()));

  const vertice = (v: string): EstadoVertice => {
    const p = paso();
    const nota = p.notas?.[v];
    if (caminos)
      return {
        tono: v === p.origen ? "foco" : "normal",
        nota,
        detalle:
          v === p.origen ? "origen" : `distancia ${nota ?? "por calcular"}`,
      };
    const entra = p.fase !== "descarta" && p.sale?.v === v;
    if (entra) return { tono: "foco", resaltado: true };
    if (p.dentro.includes(v)) return { tono: "hecho", detalle: "dentro" };
    return p.cola.some((e) => e.v === v)
      ? { tono: "espera", detalle: "en la cola" }
      : {};
  };
  const arista = (x: Arista): EstadoArista => {
    const p = paso();
    if (caminos)
      return p.arbol.includes(x)
        ? { tono: "hecha", resaltada: true }
        : { tono: "apagada" };
    if (p.foco === x)
      return p.fase === "descarta" || p.fase === "fuera"
        ? { tono: "alerta", resaltada: true }
        : { tono: "foco", resaltada: true };
    if (p.arbol.includes(x)) return { tono: "hecha" };
    if (c === "mezcla") return {};
    return p.dentro.includes(x.a) !== p.dentro.includes(x.b)
      ? {}
      : { tono: "apagada" };
  };
  const fichas = (): ItemFicha[] =>
    (r.espera() ? [...paso().cola].sort((a, b) => a.n - b.n) : paso().cola).map(
      (e: EntradaPrim, k) => ({
        clave: e.n,
        texto: verEntrada(e),
        estado: paso().dentro.includes(e.v)
          ? "fuera"
          : k === 0 && !r.espera()
            ? "foco"
            : "normal",
      }),
    );
  const lineas = () => {
    const base = caminos
      ? CODIGO_CAMINOS
      : c === "mezcla" && eleccion() === "mezcla"
        ? CODIGO_MEZCLA
        : lineasPrim(c === "perezoso" ? modo() : "perezoso");
    return base.map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.fases?.includes(paso().fase) ?? false),
    }));
  };

  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE_RAIZ}>
      <Show when={c === "mezcla"}>
        <Selector
          etiqueta="Qué arista se toma"
          opciones={[
            { id: "mezcla", nombre: "La más barata del grafo" },
            { id: "prim", nombre: "La más barata que sale del árbol" },
          ]}
          valor={eleccion}
          alElegir={(v) =>
            batch(() => {
              setEleccion(v);
              volver();
            })
          }
        />
      </Show>
      <Show when={c === "perezoso"}>
        <Selector
          etiqueta="Si aparece una arista mejor hacia un vértice"
          opciones={[
            { id: "perezoso", nombre: "Meter otra entrada" },
            { id: "indice", nombre: "Bajar la que hay" },
            { id: "sin-comprobar", nombre: "Meter otra y no comprobar" },
          ]}
          valor={modo}
          alElegir={(v) =>
            batch(() => {
              setModo(v);
              volver();
            })
          }
        />
      </Show>

      <div class="flex flex-wrap items-stretch gap-2">
        <Show
          when={!caminos}
          fallback={
            <>
              <Dato nombre="Origen" valor={paso().origen} />
              <Dato
                nombre="Peso del árbol"
                valor={String(pesoDe(paso().arbol))}
              />
            </>
          }
        >
          <Dato
            nombre="Dentro"
            valor={`${paso().dentro.length} de ${g().vertices.length}`}
          />
          <Dato nombre="Peso" valor={String(pesoDe(paso().arbol))} />
          <Show
            when={c === "perezoso"}
            fallback={
              <Dato
                nombre="Trozos del árbol"
                valor={String(
                  paso().trozos.filter(
                    (t) => t.length > 1 || t.includes(paso().origen),
                  ).length,
                )}
                activa={paso().roto}
              />
            }
          >
            <Dato
              nombre="Descartadas"
              valor={String(paso().descartadas)}
              activa={paso().fase === "descarta"}
            />
            <Dato nombre="Mayor cola" valor={String(paso().maxCola)} />
          </Show>
        </Show>
      </div>

      <DibujoGrafo
        grafo={g}
        descripcion={() =>
          `Árbol: ${paso().arbol.map(tramo).join(", ") || "vacío"}. Origen ${paso().origen}.`
        }
        alto={(ancho) => altoDe(g())(ancho)}
        colocacion={(caja) => lugaresDe(g())(caja)}
        vertice={vertice}
        arista={arista}
        fondo={(caja) => (
          <Show when={!caminos}>
            <Manchas
              lugares={lugaresDe(g())(caja)}
              trozos={() =>
                paso().trozos.filter(
                  (t) =>
                    t.length > 1 ||
                    (t.includes(paso().origen) && c !== "mezcla"),
                )
              }
              aristas={() => paso().arbol}
              solos
              oro
            />
          </Show>
        )}
        alElegirVertice={tocar}
        elegible={() => !r.espera() && (!caminos || Boolean(paso().libre))}
      />

      <Show when={!caminos && !(c === "mezcla" && eleccion() === "mezcla")}>
        <Fichas
          titulo="La cola, como (peso, vértice)"
          items={fichas}
          vacia="Vacía."
        />
      </Show>
      <p class={NOTA}>
        {caminos
          ? "El número junto a cada vértice es su distancia desde el origen."
          : "Lo dorado es lo que ya está dentro. Una entrada tachada es vieja: su vértice ya entró. Toca un vértice para empezar desde él."}
      </p>

      <CampoDatos
        etiqueta={CAMPO_GRAFO}
        inicial={aTexto(inicial)}
        accion="Ejecutar"
        error={error}
        alEnviar={enviar}
        ejemplos={
          caminos
            ? [
                { nombre: "El triángulo", texto: aTexto(TRIANGULO) },
                ...EJEMPLOS_GRAFO.slice(0, 3),
              ]
            : EJEMPLOS_GRAFO
        }
      />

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
