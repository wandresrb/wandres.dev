/** @jsxImportSource @solidjs/web */
import { Show, createMemo, createSignal, flush } from "solid-js";
import {
  aTexto,
  colocar,
  colocarRejilla,
  leerAristas,
  type Arista,
  type Caja,
  type Grafo,
} from "@lib/study/escenas/alg-grafo";
import {
  DOS_PIEZAS,
  MODULOS,
  REJILLA_DOS_PIEZAS,
  REJILLA_MODULOS,
  trazarAristas,
  trazarCierre,
  type FaseCierre,
  type Variante,
} from "@lib/study/escenas/orden-topologico";
import { Lateral } from "./comun";
import { CampoDatos, Dato, Relato, usarPasos } from "./alg-pasos";
import {
  DibujoGrafo,
  type EstadoArista,
  type EstadoVertice,
} from "./alg-grafo";
import { CintaOrden, Cronograma, DatoLargo } from "./dfs-partes";
import { Selector } from "./rec-partes";
import { LineaArcos } from "./orden-partes";

export type Capitulo = "cierra" | "errores" | "ciclo" | "prueba";

const CLASE_RAIZ = "escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5";
const NOTA = "m-0 type-caption text-muted-foreground";

const LEER = {
  dirigido: true,
  pesos: "no",
  maxVertices: 8,
  maxAristas: 14,
} as const;

type Linea = { texto: string; fases?: readonly FaseCierre[] };

const codigoDe = (v: Variante): Linea[] => [
  { texto: "función orden_topologico(g):" },
  { texto: "    estado ← todos «sin visitar»", fases: ["inicio"] },
  { texto: "    salida ← lista vacía", fases: ["inicio"] },
  ...(v === "un-arranque"
    ? [{ texto: "    visitar(g, primer vértice)  # el error" }]
    : [
        {
          texto: "    para u desde 0 hasta V − 1:",
          fases: ["arranque"] as const,
        },
        {
          texto: "        si estado[u] = sin visitar:",
          fases: ["arranque"] as const,
        },
        { texto: "            visitar(g, u)", fases: ["arranque"] as const },
      ]),
  ...(v === "sin-invertir"
    ? [{ texto: "    # el error: aquí no se invierte" }]
    : [{ texto: "    invertir salida", fases: ["invierte"] as const }]),
  { texto: "    devolver salida", fases: ["fin"] },
  { texto: "" },
  { texto: "función visitar(g, u):" },
  { texto: "    estado[u] ← abierto", fases: ["entra"] },
  {
    texto: "    para cada v en vecinos(g, u), de menor a mayor:",
    fases: ["mira"],
  },
  { texto: "        si estado[v] = abierto:", fases: ["mira"] },
  { texto: "            hay un ciclo: no existe orden", fases: ["ciclo"] },
  { texto: "        si estado[v] = sin visitar:" },
  { texto: "            visitar(g, v)", fases: ["entra"] },
  { texto: "    estado[u] ← cerrado", fases: ["sale"] },
  { texto: "    agregar u a salida", fases: ["sale", "postorden"] },
];

const EJEMPLOS = [
  {
    nombre: "Ciclo en otra pieza",
    texto: "0->1, 0->2, 1->2, 3->4, 4->5, 5->3",
  },
  { nombre: "Dos entradas", texto: "0->1, 0->2, 1->3, 2->3" },
  { nombre: "Un ciclo desde el 0", texto: "0->1, 1->2, 2->0, 2->3" },
];

const colocacionDe = (g: Grafo) => (caja: Caja) =>
  aTexto(g) === aTexto(MODULOS)
    ? colocarRejilla(REJILLA_MODULOS, caja)
    : aTexto(g) === aTexto(DOS_PIEZAS)
      ? colocarRejilla(REJILLA_DOS_PIEZAS, caja)
      : colocar(g, caja);

const altoDe = (ancho: number) => (ancho < 480 ? 250 : 290);

function Corrida(props: { capitulo: Exclude<Capitulo, "prueba"> }) {
  const c = props.capitulo;
  let raiz: HTMLDivElement | undefined;
  const [g, setG] = createSignal(c === "ciclo" ? DOS_PIEZAS : MODULOS);
  const [variante, setVariante] = createSignal<Variante>(
    c === "cierra" ? "bien" : c === "ciclo" ? "un-arranque" : "sin-invertir",
  );
  const [error, setError] = createSignal("");
  const pasosDe = () => trazarCierre(g(), variante(), c === "cierra");
  const r = usarPasos(
    () => raiz,
    () => pasosDe(),
  );
  const paso = r.paso;
  const V = () => g().vertices.length;
  const lanzar = () => r.cargar(pasosDe());
  const enFila = () => paso().lista !== null;
  const ciclo = () => paso().ciclos[0] ?? [];
  const enCiclo = (a: Arista) =>
    ciclo().some((v, k) => k > 0 && ciclo()[k - 1] === a.a && v === a.b);

  const vertice = (id: string): EstadoVertice => {
    const p = paso();
    const e = p.estado[id]!;
    const visto = e !== "sin-visitar";
    return {
      tono: ciclo().includes(id)
        ? "alerta"
        : id === p.hilo.at(-1)
          ? "foco"
          : e === "abierto"
            ? "espera"
            : e === "cerrado"
              ? "hecho"
              : "normal",
      nota: !visto ? undefined : e === "cerrado" ? "✓" : "…",
      resaltado: p.fase === "entra" && id === p.u,
      detalle: e === "sin-visitar" ? "sin visitar" : e,
    };
  };
  const arista = (a: Arista): EstadoArista => {
    const p = paso();
    if (enCiclo(a)) return { tono: "alerta", resaltada: true, rotulo: "ciclo" };
    if (p.fase === "mira" && p.u === a.a && p.v === a.b)
      return { tono: "normal", resaltada: true };
    if (p.hilo.some((v, k) => k > 0 && p.hilo[k - 1] === a.a && v === a.b))
      return { tono: "foco", resaltada: true };
    return p.vistas.some((x) => x.a === a.a && x.b === a.b)
      ? { tono: "hecha" }
      : {};
  };
  const lineas = () =>
    codigoDe(variante()).map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.fases?.includes(paso().fase) ?? false),
    }));
  const enviar = (texto: string) => {
    const l = leerAristas(texto, LEER);
    if (!l.ok) return setError(l.error);
    setError("");
    setG(l.grafo);
    flush();
    lanzar();
  };

  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE_RAIZ}>
      <Show when={c === "errores"}>
        <Selector
          etiqueta="Qué hace este código"
          opciones={[
            { id: "sin-invertir", nombre: "No invierte" },
            { id: "un-arranque", nombre: "Arranca una vez" },
            { id: "bien", nombre: "Lo hace bien" },
          ]}
          valor={variante}
          alElegir={(v) => {
            setVariante(v);
            flush();
            lanzar();
          }}
        />
      </Show>
      <Show when={c === "ciclo"}>
        <Selector
          etiqueta="Desde dónde arranca"
          opciones={[
            { id: "un-arranque", nombre: "Solo desde el primero" },
            { id: "bien", nombre: "Desde cada vértice" },
          ]}
          valor={variante}
          alElegir={(v) => {
            setVariante(v);
            flush();
            lanzar();
          }}
        />
      </Show>

      <Show
        when={enFila()}
        fallback={
          <DibujoGrafo
            grafo={g}
            alto={altoDe}
            colocacion={(caja) => colocacionDe(g())(caja)}
            descripcion={() =>
              `Grafo de ${V()} vértices. Llamadas abiertas: ${paso().hilo.join(", ") || "ninguna"}. Salidas: ${paso().salida.join(", ") || "ninguna"}.`
            }
            vertice={vertice}
            arista={arista}
          />
        }
      >
        <LineaArcos
          grafo={g}
          lista={() => paso().lista ?? []}
          casillas={() => paso().lista?.length ?? V()}
          conAbajo={() => true}
          descripcion={() => `Lista: ${paso().lista?.join(", ") ?? ""}.`}
          arco={(a) => {
            const lista = paso().lista ?? [];
            return lista.indexOf(a.a) < lista.indexOf(a.b)
              ? { tono: "foco" }
              : {};
          }}
        />
      </Show>

      <Show
        when={!enFila()}
        fallback={
          <p class={NOTA}>
            Una flecha por encima de la fila va hacia adelante. Por debajo y
            punteada, hacia atrás.
          </p>
        }
      >
        <CintaOrden
          nombre="salida: el primero en cerrar, a la izquierda"
          valores={() => paso().salida}
          total={V}
        />
        <p class={NOTA}>En el dibujo, … marca un abierto y ✓ un cerrado.</p>
      </Show>
      <Show when={enFila() && paso().faltan.length}>
        <div class="flex flex-wrap items-stretch gap-2">
          <DatoLargo
            nombre="No llegaron a la lista"
            valor={paso().faltan.join(", ")}
            activa
          />
        </div>
      </Show>
      <Show when={c === "ciclo"}>
        <CampoDatos
          etiqueta="Tu grafo: aristas como a->b, separadas por comas"
          inicial={EJEMPLOS[0]!.texto}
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

const CODIGO_PRUEBA: { texto: string; caso?: string }[] = [
  { texto: "# en visitar(g, u), al mirar la arista u → v:" },
  { texto: "si estado[v] = sin visitar:", caso: "sin-visitar" },
  {
    texto: "    visitar(g, v)  # v se cierra dentro de u",
    caso: "sin-visitar",
  },
  { texto: "si estado[v] = cerrado:", caso: "cerrado" },
  { texto: "    seguir  # v ya se cerró", caso: "cerrado" },
  { texto: "si estado[v] = abierto:", caso: "abierto" },
  { texto: "    hay un ciclo: no es un DAG", caso: "abierto" },
];

const NOMBRE_CASO = {
  "sin-visitar": "Sin visitar",
  cerrado: "Cerrado",
  abierto: "Abierto",
} as const;

function Prueba() {
  let raiz: HTMLDivElement | undefined;
  const r = usarPasos(
    () => raiz,
    () => trazarAristas(MODULOS),
  );
  const paso = r.paso;
  const anteriores = createMemo(() => r.pasos().slice(1, r.i()));
  const arista = (a: Arista): EstadoArista => {
    if (paso().u === a.a && paso().v === a.b && !r.espera())
      return { tono: "foco", resaltada: true };
    return anteriores().some((p) => p.u === a.a && p.v === a.b)
      ? { tono: "hecha" }
      : {};
  };
  const vertice = (id: string): EstadoVertice => ({
    tono: r.espera()
      ? "normal"
      : id === paso().v
        ? "foco"
        : id === paso().u
          ? "espera"
          : "normal",
  });
  const lineas = () =>
    CODIGO_PRUEBA.map((l) => ({
      texto: l.texto,
      activa: !r.espera() && l.caso === paso().caso,
    }));
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE_RAIZ}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre="Encuentra a v"
          valor={paso().caso ? NOMBRE_CASO[paso().caso!] : "—"}
          activa={paso().fase === "arista"}
        />
        <Dato
          nombre="Aristas vistas"
          valor={`${paso().vistas} de ${MODULOS.aristas.length}`}
        />
        <Dato
          nombre="Se cierra antes"
          valor={paso().fase === "arista" && !r.espera() ? paso().v! : "—"}
        />
      </div>
      <DibujoGrafo
        grafo={() => MODULOS}
        alto={(ancho) => (ancho < 480 ? 220 : 250)}
        colocacion={(caja) => colocarRejilla(REJILLA_MODULOS, caja)}
        descripcion={() =>
          paso().fase === "arista"
            ? `Arista de ${paso().u} a ${paso().v}.`
            : "Grafo de 5 vértices."
        }
        vertice={vertice}
        arista={arista}
      />
      <Cronograma
        barras={() => paso().barras}
        reloj={() => paso().reloj}
        total={() => paso().total}
        filas={() => paso().filas}
      />
      <p class={NOTA}>
        La línea vertical es el momento en que se mira la arista. Compara dónde
        terminan las barras de sus dos extremos.
      </p>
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

export default function EscenaCierre(props: { capitulo: Capitulo }) {
  const corrida = () =>
    props.capitulo === "prueba" ? undefined : props.capitulo;
  return (
    <Show when={corrida()} fallback={<Prueba />}>
      {(c) => <Corrida capitulo={c()} />}
    </Show>
  );
}
