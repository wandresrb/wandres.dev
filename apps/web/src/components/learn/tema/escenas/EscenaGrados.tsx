/** @jsxImportSource @solidjs/web */
import { Match, Show, Switch } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import {
  alternarArista,
  colocar,
  colocarRejilla,
  leerAristas,
  type Arista,
  type Caja,
  type Grafo,
} from "@lib/study/escenas/alg-grafo";
import {
  CASA,
  CASA_CON_CICLO,
  REJILLA_CASA,
  TAREAS,
  cadenaMasLarga,
  trazarGrados,
  trazarKahn,
  trazarRondas,
  type PasoKahn,
} from "@lib/study/escenas/orden-topologico";
import { Lateral } from "./comun";
import { CampoDatos, Dato, Relato, usarPasos } from "./alg-pasos";
import {
  DibujoGrafo,
  type EstadoArista,
  type EstadoVertice,
} from "./alg-grafo";
import { CintaOrden, DatoLargo } from "./dfs-partes";
import { Selector } from "./rec-partes";
import { Calendario, TiraGrados } from "./orden-partes";

export type Capitulo = "grados" | "elige" | "atasco" | "rondas";

const CLASE_RAIZ = "escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5";
const NOTA = "m-0 type-caption text-muted-foreground";
const MAX_ARISTAS = 14;
const LEER = {
  dirigido: true,
  pesos: "no",
  maxVertices: 8,
  maxAristas: MAX_ARISTAS,
} as const;

const LEYENDA = Object.entries(TAREAS)
  .map(([id, nombre]) => `${id}: ${nombre}`)
  .join(" · ");

const CODIGO: { texto: string; activa?: (p: PasoKahn) => boolean }[] = [
  { texto: "función kahn(g):" },
  {
    texto: "    grado ← flechas que entran a cada vértice",
    activa: (p) => p.fase === "inicio",
  },
  {
    texto: "    listas ← los de grado 0",
    activa: (p) => p.fase === "inicio",
  },
  { texto: "    mientras listas no esté vacía:" },
  {
    texto: "        u ← sacar uno de listas",
    activa: (p) => p.fase === "saca",
  },
  { texto: "        agregar u a salida", activa: (p) => p.fase === "saca" },
  { texto: "        para cada v en vecinos(g, u):" },
  {
    texto: "            grado[v] ← grado[v] − 1",
    activa: (p) => p.fase === "resta",
  },
  { texto: "            si grado[v] = 0:" },
  {
    texto: "                agregar v a listas",
    activa: (p) => Boolean(p.libera),
  },
  {
    texto: "    si quedan vértices: hay un ciclo",
    activa: (p) => p.fase === "atasco",
  },
  { texto: "    devolver salida", activa: (p) => p.fase === "fin" },
];

const EJEMPLOS = [
  {
    nombre: "La casa",
    texto: CASA.aristas.map((a) => `${a.a}->${a.b}`).join(", "),
  },
  { nombre: "Los módulos", texto: "1->0, 1->2, 0->3, 2->3, 3->4" },
  { nombre: "Sin dependencias", texto: "a, b, c" },
  { nombre: "Con ciclo", texto: "a->b, b->c, c->a, c->d" },
];

const esCasa = (g: Grafo) => g.vertices.join() === CASA.vertices.join();

const colocacionDe = (g: Grafo) => (caja: Caja) =>
  esCasa(g) ? colocarRejilla(REJILLA_CASA, caja) : colocar(g, caja);

const altoDe = (ancho: number) => (ancho < 480 ? 250 : 290);

function Corrida(props: { capitulo: Exclude<Capitulo, "rondas"> }) {
  const c = props.capitulo;
  let raiz: HTMLDivElement | undefined;
  const [g, setG] = createSignal(c === "atasco" ? CASA_CON_CICLO : CASA);
  const [marcado, setMarcado] = createSignal<string>();
  const [aviso, setAviso] = createSignal("");
  const [error, setError] = createSignal("");
  const r = usarPasos(
    () => raiz,
    () => (c === "grados" ? trazarGrados(g()) : trazarKahn(g())),
  );
  const paso = r.paso;
  const V = () => g().vertices.length;
  const tapado = () => paso().fase === "inicio" && Boolean(r.espera());

  const ciclo = () => paso().ciclo;
  const enCiclo = (a: Arista) =>
    ciclo().some((v, k) => k > 0 && ciclo()[k - 1] === a.a && v === a.b);

  const vertice = (id: string): EstadoVertice => {
    const p = paso();
    const hecho = p.salida.includes(id);
    return {
      tono: tapado()
        ? "normal"
        : p.fase === "atasco" && p.quedan.includes(id)
          ? "alerta"
          : marcado() === id || id === (p.fase === "resta" ? p.v : p.u)
            ? "foco"
            : hecho
              ? "hecho"
              : p.listas.includes(id)
                ? "espera"
                : "normal",
      nota: hecho || tapado() ? undefined : String(p.grado[id]),
      resaltado: Boolean(p.libera) && id === p.v,
      detalle: hecho
        ? "ya salió"
        : `grado ${p.grado[id]}${p.listas.includes(id) ? ", lista" : ""}`,
    };
  };
  const arista = (a: Arista): EstadoArista => {
    const p = paso();
    if (enCiclo(a)) return { tono: "alerta", resaltada: true };
    if (p.fase === "resta" && p.u === a.a && p.v === a.b)
      return { tono: "foco", resaltada: true };
    return p.quitadas.includes(`${a.a}|${a.b}`) ? { tono: "apagada" } : {};
  };
  const lineas = () =>
    CODIGO.map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.activa?.(paso()) ?? false),
    }));

  const cambiar = (nuevo: Grafo) => {
    setG(nuevo);
    r.cargar(trazarKahn(nuevo));
  };
  const elegir = (v: string) => {
    const hechos = paso().salida;
    const pasos = trazarKahn(g(), [...hechos, v]);
    r.cargar(pasos);
    r.irA(
      pasos.findIndex(
        (p) => p.fase === "saca" && p.salida.length === hechos.length + 1,
      ),
    );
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
    cambiar(l.grafo);
  };

  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE_RAIZ}>
      <DibujoGrafo
        grafo={g}
        alto={altoDe}
        colocacion={(caja) => colocacionDe(g())(caja)}
        descripcion={() =>
          `Grafo de ${V()} vértices. Listos: ${paso().listas.join(", ") || "ninguno"}. Ya salieron: ${paso().salida.join(", ") || "ninguno"}.`
        }
        vertice={vertice}
        arista={arista}
        {...(c === "elige"
          ? {
              alElegirVertice: elegir,
              elegible: (v: string) => paso().listas.includes(v),
            }
          : c === "atasco"
            ? {
                alElegirVertice: tocar,
                alElegirArista: (a: Arista) => {
                  setMarcado(undefined);
                  setAviso("");
                  cambiar(alternarArista(g(), a.a, a.b));
                },
              }
            : {})}
      />
      <Show when={esCasa(g())}>
        <p class={NOTA}>{LEYENDA}</p>
      </Show>
      <TiraGrados
        vertices={() => g().vertices}
        grado={(v) => (tapado() ? undefined : paso().grado[v])}
        activo={() => (paso().fase === "resta" ? paso().v : undefined)}
      />
      <div class="flex flex-wrap items-stretch gap-2">
        <DatoLargo
          nombre="listas: los de grado 0"
          valor={tapado() ? "—" : paso().listas.join(", ") || "nadie"}
          activa={Boolean(paso().libera)}
        />
        <Dato
          nombre="Flechas borradas"
          valor={`${paso().restadas} de ${g().aristas.length}`}
        />
      </div>
      <CintaOrden nombre="salida" valores={() => paso().salida} total={V} />
      <Show when={c === "elige"}>
        <p class={NOTA}>
          Toca un vértice dorado para que sea el siguiente, o sigue con
          «Siguiente» y sale el primero que entró en listas.
        </p>
        <CampoDatos
          etiqueta="Tu proyecto: aristas como a->b, separadas por comas"
          inicial={EJEMPLOS[0]!.texto}
          accion="Ejecutar"
          error={error}
          alEnviar={enviar}
          ejemplos={EJEMPLOS}
        />
      </Show>
      <Show when={c === "atasco"}>
        <p role="status" class={NOTA}>
          {aviso() ||
            (marcado() === undefined
              ? "Toca una arista para quitarla. Toca dos vértices para trazar una del primero al segundo."
              : `Elegiste ${marcado()}: ahora toca a dónde apunta.`)}
        </p>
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

const CODIGO_RONDAS = [
  { texto: "listas ← los de grado 0", fases: ["inicio"] },
  { texto: "mientras listas no esté vacía:", fases: [] },
  { texto: "    ronda ← hasta P vértices de listas", fases: ["ronda"] },
  { texto: "    hacer a la vez los de ronda", fases: ["ronda"] },
  { texto: "    borrar sus flechas y restar grados", fases: [] },
  { texto: "devolver el número de rondas", fases: ["fin"] },
];

const PERSONAS = [
  { id: "1", nombre: "1 persona" },
  { id: "2", nombre: "2 personas" },
  { id: "3", nombre: "3 personas" },
] as const;

type Personas = (typeof PERSONAS)[number]["id"];

function Rondas() {
  let raiz: HTMLDivElement | undefined;
  const [personas, setPersonas] = createSignal<Personas>("3");
  const pasosDe = () => trazarRondas(CASA, Number(personas()));
  const r = usarPasos(
    () => raiz,
    () => pasosDe(),
  );
  const paso = r.paso;
  const total = createMemo(() => r.pasos().at(-1)!.rondas.length);
  const vertice = (id: string): EstadoVertice => {
    const p = paso();
    return {
      tono: p.enCurso.includes(id)
        ? "foco"
        : p.hechas.includes(id)
          ? "hecho"
          : p.espera.includes(id) && !r.espera()
            ? "espera"
            : "normal",
    };
  };
  const arista = (a: Arista): EstadoArista =>
    paso().hechas.includes(a.a) ? { tono: "apagada" } : {};
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE_RAIZ}>
      <Selector
        etiqueta="Quiénes trabajan en la obra"
        opciones={PERSONAS}
        valor={personas}
        alElegir={(v) => {
          setPersonas(v);
          r.cargar(pasosDe());
        }}
      />
      <DibujoGrafo
        grafo={() => CASA}
        alto={altoDe}
        colocacion={(caja) => colocarRejilla(REJILLA_CASA, caja)}
        descripcion={() =>
          `La obra. En curso: ${paso().enCurso.join(", ") || "nada"}. Hechas: ${paso().hechas.join(", ") || "ninguna"}.`
        }
        vertice={vertice}
        arista={arista}
      />
      <p class={NOTA}>{LEYENDA}</p>
      <Calendario
        rondas={() => (r.espera() ? [] : paso().rondas)}
        total={() => (r.espera() ? 0 : total())}
        actual={() => (paso().fase === "ronda" ? paso().rondas.length - 1 : -1)}
      />
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre="Rondas"
          valor={paso().rondas.length ? String(paso().rondas.length) : "—"}
          activa={paso().fase === "fin"}
        />
        <Dato
          nombre="Cadena más larga"
          valor={`${cadenaMasLarga(CASA)} tareas`}
        />
      </div>
      <Lateral
        ancla={() => raiz}
        codigo={() =>
          CODIGO_RONDAS.map((l) => ({
            texto: l.texto,
            activa: !r.espera() && l.fases.includes(paso().fase),
          }))
        }
      >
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

export default function EscenaGrados(props: { capitulo: Capitulo }) {
  const c = props.capitulo;
  return (
    <Switch fallback={<Corrida capitulo={c as Exclude<Capitulo, "rondas">} />}>
      <Match when={c === "rondas"}>
        <Rondas />
      </Match>
    </Switch>
  );
}
