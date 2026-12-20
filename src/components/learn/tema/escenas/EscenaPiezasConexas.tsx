/** @jsxImportSource @solidjs/web */
import { For, Match, Show, Switch, createSignal, flush } from "solid-js";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import {
  alternarArista,
  aTexto,
  colocar,
  colocarRejilla,
  leerAristas,
  type Arista,
  type Caja,
  type Grafo,
} from "@lib/study/escenas/alg-grafo";
import { miles } from "@lib/study/escenas/bfs";
import {
  PIEZAS,
  REJILLA_PIEZAS,
  trazarPiezas,
  trazarReinicio,
  type Arrancar,
  type PasoPiezas,
  type PasoReinicio,
} from "@lib/study/escenas/dfs";
import { Lateral } from "./comun";
import { CampoDatos, Dato, Relato, usarAncho, usarPasos } from "./alg-pasos";
import {
  DibujoGrafo,
  type EstadoArista,
  type EstadoVertice,
} from "./alg-grafo";
import { TablaVertices } from "./bfs-partes";
import { DatoLargo, Islas } from "./dfs-partes";
import { Selector } from "./rec-partes";

export type Capitulo = "red" | "aislado" | "reinicio";

const CLASE_RAIZ = "escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5";
const NOTA = "m-0 type-caption text-muted-foreground";
const LEER = { pesos: "no" } as const;
const MAX_ARISTAS = 16;

type Linea = { texto: string; fases?: readonly PasoPiezas["fase"][] };

const PIE: Linea[] = [
  { texto: "" },
  { texto: "función marcar_con(g, u, c):" },
  { texto: "    comp[u] ← c", fases: ["marca"] },
  { texto: "    para cada v en vecinos(g, u):", fases: ["marca"] },
  { texto: "        si comp[v] = nada:", fases: ["marca"] },
  { texto: "            marcar_con(g, v, c)", fases: ["marca"] },
];

const POR_VERTICES: Linea[] = [
  { texto: "función componentes(g):" },
  { texto: "    comp ← V valores, todos nada", fases: ["inicio"] },
  { texto: "    c ← 0", fases: ["inicio"] },
  { texto: "    para u desde 0 hasta V − 1:", fases: ["arranca"] },
  { texto: "        si comp[u] = nada:", fases: ["arranca"] },
  { texto: "            marcar_con(g, u, c)", fases: ["arranca"] },
  { texto: "            c ← c + 1", fases: ["arranca"] },
  { texto: "    devolver (c, comp)", fases: ["fin"] },
  ...PIE,
];

const POR_ARISTAS: Linea[] = [
  { texto: "función componentes_mal(g):" },
  { texto: "    comp ← V valores, todos nada", fases: ["inicio"] },
  { texto: "    c ← 0", fases: ["inicio"] },
  { texto: "    para cada arista (a, b):  # el error", fases: ["arranca"] },
  { texto: "        si comp[a] = nada:", fases: ["arranca"] },
  { texto: "            marcar_con(g, a, c)", fases: ["arranca"] },
  { texto: "            c ← c + 1", fases: ["arranca"] },
  { texto: "    devolver (c, comp)", fases: ["fin"] },
  ...PIE,
];

const EJEMPLOS_AISLADO = [
  { nombre: "El del texto", texto: aTexto(PIEZAS) },
  { nombre: "Tres sueltos", texto: "0-1, 2, 3, 4" },
  { nombre: "Sin aristas", texto: "a, b, c" },
];

const colocacionDe = (g: Grafo) => (caja: Caja) =>
  g.vertices.join() === PIEZAS.vertices.join()
    ? colocarRejilla(REJILLA_PIEZAS, caja)
    : colocar(g, caja);

function Red(props: { aislado: boolean }) {
  const aislado = props.aislado;
  let raiz: HTMLDivElement | undefined;
  const [g, setG] = createSignal<Grafo>(PIEZAS);
  const [arrancar, setArrancar] = createSignal<Arrancar>(
    aislado ? "aristas" : "vertices",
  );
  const [marcado, setMarcado] = createSignal<string>();
  const [aviso, setAviso] = createSignal("");
  const [error, setError] = createSignal("");
  const pasosDe = () => trazarPiezas(g(), arrancar(), !aislado);
  const r = usarPasos(
    () => raiz,
    () => pasosDe(),
  );
  const paso = r.paso;

  const vertice = (id: string): EstadoVertice => {
    const p = paso();
    const c = p.comp[id];
    return {
      tono: p.sueltos.includes(id)
        ? "alerta"
        : id === p.u && p.fase !== "fin"
          ? "foco"
          : c !== null && c !== undefined
            ? "hecho"
            : "normal",
      nota: c === null || c === undefined ? undefined : String(c),
      resaltado: p.fase === "marca" && id === p.u,
      detalle: c === null ? "sin pieza" : `pieza ${c}`,
    };
  };
  const arista = (a: Arista): EstadoArista => {
    const p = paso();
    if (
      p.fase === "marca" &&
      ((p.padre[a.b] === a.a && a.b === p.u) ||
        (p.padre[a.a] === a.b && a.a === p.u))
    )
      return { tono: "foco", resaltada: true };
    const [x, z] = [p.comp[a.a], p.comp[a.b]];
    return x !== null && x === z ? { tono: "hecha" } : {};
  };
  const cambiar = (nuevo: Grafo) => {
    setG(nuevo);
    const pasos = trazarPiezas(nuevo, arrancar(), false);
    r.cargar(pasos);
    r.irA(pasos.length - 1);
  };
  const tocar = (v: string) => {
    const antes = marcado();
    setAviso("");
    if (antes === undefined) return setMarcado(v);
    setMarcado(undefined);
    if (antes === v) return;
    const nuevo = alternarArista(g(), antes, v);
    if (nuevo.aristas.length > MAX_ARISTAS)
      return setAviso(`Caben hasta ${MAX_ARISTAS} aristas.`);
    cambiar(nuevo);
  };
  const enviar = (texto: string) => {
    const l = leerAristas(texto, LEER);
    if (!l.ok) return setError(l.error);
    setError("");
    setG(l.grafo);
    flush();
    r.cargar(pasosDe());
  };
  const bloque = () => (arrancar() === "aristas" ? POR_ARISTAS : POR_VERTICES);
  const lineas = () =>
    bloque().map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.fases?.includes(paso().fase) ?? false),
    }));

  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE_RAIZ}>
      <Show when={aislado}>
        <Selector
          etiqueta="Desde dónde arranca cada recorrido"
          opciones={[
            { id: "aristas", nombre: "Desde las aristas (el error)" },
            { id: "vertices", nombre: "Desde los vértices" },
          ]}
          valor={arrancar}
          alElegir={(v) => {
            setArrancar(v);
            flush();
            r.cargar(pasosDe());
          }}
        />
      </Show>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre="Piezas"
          valor={String(paso().c)}
          activa={paso().fase === "arranca"}
        />
        <DatoLargo
          nombre="Arranques"
          valor={paso().arranques.join(", ") || "—"}
        />
      </div>
      <DibujoGrafo
        grafo={g}
        colocacion={(caja) => colocacionDe(g())(caja)}
        alto={(ancho) => (ancho < 480 ? 340 : 380)}
        descripcion={() =>
          `Red de ${g().vertices.length} máquinas. Piezas halladas: ${paso().c}.`
        }
        vertice={vertice}
        arista={arista}
        fondo={(caja) => (
          <Islas
            grafo={g}
            grupos={() => paso().grupos}
            lugares={colocacionDe(g())(caja)}
          />
        )}
        {...(aislado
          ? {}
          : {
              alElegirVertice: tocar,
              alElegirArista: (a: Arista) => {
                setMarcado(undefined);
                setAviso("");
                cambiar(alternarArista(g(), a.a, a.b));
              },
            })}
      />
      <TablaVertices
        nombre="comp"
        filas={() =>
          g().vertices.map((v) => ({
            id: v,
            valor: paso().comp[v]?.toString() ?? "nada",
            activa: paso().fase === "marca" && v === paso().u,
          }))
        }
      />
      <Show
        when={aislado}
        fallback={
          <p role="status" class={NOTA}>
            {aviso() ||
              (marcado() === undefined
                ? "Toca un cable para cortarlo, o dos máquinas para unirlas."
                : `Elegiste ${marcado()}: ahora toca la otra máquina.`)}
          </p>
        }
      >
        <CampoDatos
          etiqueta="Tu grafo: aristas como a-b; un nombre solo es un vértice suelto"
          inicial={aTexto(PIEZAS)}
          accion="Contar"
          error={error}
          alEnviar={enviar}
          ejemplos={EJEMPLOS_AISLADO}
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

const ALTO_AREA = 260;
const PIE_AREA = 24;
const TECHO_AREA = 22;

function Area(props: { paso: () => PasoReinicio }) {
  let caja: HTMLDivElement | undefined;
  const ancho = usarAncho(() => caja);
  const starts = () =>
    props.paso().piezas.reduce((n, p) => n + p.recorridos, 0);
  const sx = () => ancho() / Math.max(1, starts());
  const sy = () =>
    (ALTO_AREA - PIE_AREA - TECHO_AREA) /
    Math.max(1, ...props.paso().piezas.map((p) => p.porRecorrido));
  const xDe = (k: number) =>
    props
      .paso()
      .piezas.slice(0, k)
      .reduce((n, p) => n + p.recorridos * sx(), 0);
  const base = ALTO_AREA - PIE_AREA;
  return (
    <div ref={caja} class="w-full">
      <svg
        role="img"
        aria-label={`Lecturas: ${miles(props.paso().acumulado)}, contra ${miles(props.paso().bien)} sin reiniciar.`}
        viewBox={`0 0 ${ancho()} ${ALTO_AREA}`}
        class="block h-auto w-full text-foreground"
      >
        <text x={0} y={13} class="fill-muted-foreground text-[13px]">
          Alto: lecturas de un recorrido
        </text>
        <line
          x1={0}
          x2={ancho()}
          y1={base}
          y2={base}
          stroke-width="1"
          class="stroke-border"
        />
        <text
          x={ancho()}
          y={ALTO_AREA - 6}
          text-anchor="end"
          class="fill-muted-foreground text-[13px]"
        >
          Ancho: cuántos recorridos
        </text>
        <For keyed={false} each={props.paso().piezas}>
          {(p, k) => {
            const alto = () => p().porRecorrido * sy();
            const visible = () => k < props.paso().muros;
            const w = () => p().recorridos * sx();
            return (
              <g>
                <Show when={visible()}>
                  <rect
                    x={xDe(k) + 1}
                    y={base - alto()}
                    width={Math.max(1, w() - 2)}
                    height={alto()}
                    rx="4"
                    class="fill-foreground/20 stroke-foreground/40"
                  />
                  <Show when={w() > 52}>
                    <text
                      x={xDe(k) + w() / 2}
                      y={base - alto() / 2}
                      text-anchor="middle"
                      dominant-baseline="central"
                      class="fill-foreground font-mono text-[13px] font-semibold"
                    >
                      {miles(p().total)}
                    </text>
                  </Show>
                </Show>
                <rect
                  x={xDe(k)}
                  y={base - alto()}
                  width={Math.max(2, sx())}
                  height={alto()}
                  class="fill-gold"
                />
              </g>
            );
          }}
        </For>
      </svg>
    </div>
  );
}

const CODIGO_REINICIO = [
  "# una vez, sin reiniciar",
  "para u desde 0 hasta V − 1:",
  "    si comp[u] = nada: marcar_con(g, u, c)",
  "",
  "# el error: olvidar lo anterior",
  "para u desde 0 hasta V − 1:",
  "    visitado ← todos falso",
  "    recorrer(g, u)",
];

function Reinicio() {
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const r = usarPasos(
    () => raiz,
    () => trazarReinicio([100, 200, 300]),
  );
  const paso = r.paso;
  const enviar = (texto: string) => {
    const l = leerNumeros(texto, {
      min: 2,
      max: 300,
      largoMin: 1,
      largoMax: 5,
    });
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(trazarReinicio(l.valores));
  };
  const lineas = () =>
    CODIGO_REINICIO.map((texto, k) => ({
      texto,
      activa: paso().fase === "bien" ? k > 0 && k < 3 : k > 4,
    }));
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE_RAIZ}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="Sin reiniciar" valor={miles(paso().bien)} />
        <Dato
          nombre="Reiniciando"
          valor={paso().muros ? miles(paso().acumulado) : "—"}
          activa={paso().muros > 0}
        />
      </div>
      <Area paso={paso} />
      <p class={NOTA}>
        Cada línea dorada es un recorrido de los que bastan. Cada bloque es la
        misma pieza recorrida una vez por vértice. Las áreas están a escala.
      </p>
      <CampoDatos
        etiqueta="Vértices de cada pieza, de 2 a 300"
        inicial="100, 200, 300"
        accion="Medir"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "Una pieza enorme", texto: "300" },
          { nombre: "Muchas pequeñas", texto: "20, 20, 20, 20, 20" },
        ]}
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

export default function EscenaPiezasConexas(props: { capitulo: Capitulo }) {
  const c = props.capitulo;
  return (
    <Switch fallback={<Red aislado={c === "aislado"} />}>
      <Match when={c === "reinicio"}>
        <Reinicio />
      </Match>
    </Switch>
  );
}
