/** @jsxImportSource @solidjs/web */
import { For, Match, Show, Switch, createEffect } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import {
  aTexto,
  colocar,
  colocarRejilla,
  leerAristas,
  listaDeAdyacencia,
  type Arista,
  type Caja,
  type Grafo,
} from "@lib/study/escenas/alg-grafo";
import {
  EJEMPLO,
  EJEMPLO_PESOS,
  REJILLA_EJEMPLO,
  REJILLA_PESOS,
  contarCaminosRejilla,
  miles,
  trazarCaminos,
  trazarLista,
  trazarPesos,
  type Ruta,
} from "@lib/study/escenas/bfs";
import { Lateral } from "./comun";
import { CampoDatos, Dato, Relato, usarPasos } from "./alg-pasos";
import {
  DibujoGrafo,
  type EstadoArista,
  type EstadoVertice,
} from "./alg-grafo";

export type Capitulo = "contar" | "lista" | "pesos";

const CLASE_RAIZ = "escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5";

const enCamino = (a: Arista, c: readonly string[]) =>
  c.some(
    (v, k) =>
      k > 0 &&
      ((a.a === c[k - 1] && a.b === v) || (a.b === c[k - 1] && a.a === v)),
  );

const CODIGO_CONTAR = [
  "función probar(camino, destino):",
  "    u ← último de camino",
  "    si u = destino:",
  "        anotar camino",
  "        devolver",
  "    para cada v en vecinos(g, u), de menor a mayor:",
  "        si v no está en camino:",
  "            probar(camino + v, destino)",
];

function Contar() {
  let raiz: HTMLDivElement | undefined;
  const [g, setG] = createSignal<Grafo>(EJEMPLO);
  const [t, setT] = createSignal("5");
  const [error, setError] = createSignal("");
  const s = () => g().vertices[0]!;
  const r = usarPasos(
    () => raiz,
    () => trazarCaminos(EJEMPLO, "0", "5"),
  );
  const paso = r.paso;
  const rejillas = createMemo(() =>
    [3, 4, 5].map((n) => ({ n, total: contarCaminosRejilla(n) })),
  );
  const vertice = (id: string): EstadoVertice => ({
    tono:
      id === t()
        ? "foco"
        : paso().camino.includes(id)
          ? "espera"
          : id === s()
            ? "hecho"
            : "normal",
    detalle: id === t() ? "destino" : id === s() ? "origen" : "",
  });
  const arista = (a: Arista): EstadoArista =>
    enCamino(a, paso().camino) ? { tono: "foco", resaltada: true } : {};
  const enviar = (texto: string) => {
    const l = leerAristas(texto, { pesos: "no" });
    if (!l.ok) return setError(l.error);
    if (l.grafo.vertices.length < 2)
      return setError("Hacen falta al menos dos vértices.");
    setError("");
    setG(texto === aTexto(EJEMPLO) ? EJEMPLO : l.grafo);
    const destino = l.grafo.vertices.at(-1)!;
    setT(destino);
    r.cargar(trazarCaminos(l.grafo, l.grafo.vertices[0]!, destino));
  };
  const lineas = () =>
    CODIGO_CONTAR.map((texto, k) => ({
      texto,
      activa: !paso().fin && r.i() > 0 && k === 3,
    }));
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE_RAIZ}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre="Caminos probados"
          valor={`${paso().probados} de ${paso().total}`}
          activa={!paso().fin && r.i() > 0}
        />
        <Dato
          nombre="El más corto, hasta ahora"
          valor={paso().mejor === undefined ? "—" : `${paso().mejor} aristas`}
          activa={paso().fin}
        />
      </div>
      <DibujoGrafo
        grafo={g}
        colocacion={(caja: Caja) =>
          g() === EJEMPLO
            ? colocarRejilla(REJILLA_EJEMPLO, caja)
            : colocar(g(), caja)
        }
        descripcion={() => paso().texto}
        vertice={vertice}
        arista={arista}
        alElegirVertice={(v) => {
          if (v === s()) return;
          setT(v);
          r.cargar(trazarCaminos(g(), s(), v));
        }}
        elegible={(v) => v !== s()}
      />
      <p class="m-0 type-caption text-muted-foreground">
        Vas de {s()} a {t()}. Toca otro vértice para cambiar el destino.
      </p>
      <Show when={paso().fin}>
        <div class="flex flex-wrap items-stretch gap-2">
          <For each={rejillas()}>
            {(f) => (
              <Dato
                nombre={`Caminos en rejilla ${f.n} × ${f.n}`}
                valor={miles(f.total)}
              />
            )}
          </For>
        </div>
        <p class="m-0 type-caption text-muted-foreground">
          Contados aquí mismo, de una esquina a la opuesta: con un lado más, la
          cuenta se dispara.
        </p>
      </Show>
      <CampoDatos
        etiqueta="Tu grafo: aristas como a-b, separadas por comas"
        inicial={aTexto(EJEMPLO)}
        accion="Probar"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "Ciclo", texto: "0-1, 1-2, 2-3, 3-4, 4-5, 5-0" },
          {
            nombre: "Muchas vueltas",
            texto: "0-1, 0-2, 1-2, 1-3, 2-3, 2-4, 3-4, 3-5, 4-5",
          },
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

const CODIGO_LISTA = [
  "g ← una lista por vértice",
  "para cada arista u-v:",
  "    agregar v a g[u]",
  "    agregar u a g[v]",
  "",
  "función vecinos(g, u):",
  "    devolver g[u]",
];

function Lista() {
  let raiz: HTMLDivElement | undefined;
  const g = EJEMPLO;
  const lista = listaDeAdyacencia(g);
  const r = usarPasos(
    () => raiz,
    () => trazarLista(g),
  );
  const paso = r.paso;
  const [tocado, setTocado] = createSignal<string>();
  const [tocada, setTocada] = createSignal<Arista>();
  createEffect(
    () => r.i(),
    () => {
      setTocado(undefined);
      setTocada(undefined);
    },
  );
  const u = () => tocado() ?? (tocada() ? undefined : paso().u);
  const par = (): readonly [string, string] | undefined => {
    const a = tocada();
    if (a) return [a.a, a.b];
    return tocado() ? undefined : paso().arista;
  };
  const brilla = (dueno: string, vecino: string) => {
    const p = par();
    return Boolean(
      p &&
      ((p[0] === dueno && p[1] === vecino) ||
        (p[1] === dueno && p[0] === vecino)),
    );
  };
  const vertice = (id: string): EstadoVertice => ({
    tono: id === u() || par()?.includes(id) ? "foco" : "normal",
    resaltado: id === u(),
  });
  const arista = (a: Arista): EstadoArista => {
    const p = par();
    const en = p && brilla(a.a, a.b);
    if (en) return { tono: "foco", resaltada: true };
    return u() && (a.a === u() || a.b === u()) ? { tono: "hecha" } : {};
  };
  const lineas = () =>
    CODIGO_LISTA.map((texto, k) => ({
      texto,
      activa:
        !r.espera() && (par() ? k === 2 || k === 3 : u() ? k === 6 : k === 0),
    }));
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE_RAIZ}>
      <div class="flex flex-col gap-4 sm:flex-row">
        <div class="min-w-0 flex-[3]">
          <DibujoGrafo
            grafo={() => g}
            colocacion={(caja: Caja) => colocarRejilla(REJILLA_EJEMPLO, caja)}
            descripcion={() => paso().texto}
            vertice={vertice}
            arista={arista}
            alto={(ancho) => (ancho < 340 ? 280 : 320)}
            alElegirVertice={(v) => {
              setTocada(undefined);
              setTocado(v);
            }}
            alElegirArista={(a) => {
              setTocado(undefined);
              setTocada(a);
            }}
          />
        </div>
        <ol class="m-0 grid min-w-0 flex-[2] list-none grid-cols-2 content-start gap-1 p-0 sm:grid-cols-1">
          <For each={g.vertices}>
            {(v) => (
              <li
                data-activa={v === u() || par()?.includes(v) ? "" : undefined}
                class="escena-estacion flex items-baseline gap-2 rounded-xl px-3 py-1 font-mono text-sm"
              >
                <span class="font-semibold">{v}</span>
                <span class="text-muted-foreground">→</span>
                <span class="flex gap-1.5">
                  <For each={lista.get(v)!}>
                    {(w) => (
                      <span
                        class={
                          brilla(v, w)
                            ? "font-bold underline decoration-gold decoration-2 underline-offset-4"
                            : undefined
                        }
                      >
                        {w}
                      </span>
                    )}
                  </For>
                </span>
              </li>
            )}
          </For>
        </ol>
      </div>
      <p class="m-0 type-caption text-muted-foreground">
        Toca un vértice para ver su lista, o una arista para ver sus dos
        entradas.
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

const CODIGO_PESOS: { texto: string; fases?: readonly string[] }[] = [
  { texto: "función menos_tramos(g, s, t):" },
  { texto: "    padre ← bfs(g, s)", fases: ["bfs"] },
  { texto: "    devolver el camino por padres", fases: ["bfs"] },
  { texto: "" },
  { texto: "función menos_minutos(g, s, t):" },
  { texto: "    probar todos los caminos", fases: ["barato"] },
  { texto: "    devolver el de menor suma", fases: ["barato"] },
];

function Pesos() {
  let raiz: HTMLDivElement | undefined;
  const [g, setG] = createSignal<Grafo>(EJEMPLO_PESOS);
  const [t, setT] = createSignal("3");
  const [error, setError] = createSignal("");
  const s = () => g().vertices[0]!;
  const r = usarPasos(
    () => raiz,
    () => trazarPesos(EJEMPLO_PESOS, "0", "3"),
  );
  const paso = r.paso;
  const ruta = (x: Ruta | null) =>
    x
      ? `${x.tramos} ${x.tramos === 1 ? "tramo" : "tramos"}, ${x.minutos} min`
      : "—";
  const vistoBfs = () => paso().fase !== "inicio";
  const vistoBarato = () =>
    paso().fase === "barato" || paso().fase === "veredicto";
  const vertice = (id: string): EstadoVertice => ({
    tono:
      id === t()
        ? "foco"
        : paso().resaltar.includes(id)
          ? "espera"
          : id === s()
            ? "hecho"
            : "normal",
    detalle: id === t() ? "destino" : id === s() ? "origen" : "",
  });
  const arista = (a: Arista): EstadoArista =>
    enCamino(a, paso().resaltar)
      ? {
          tono:
            paso().fase === "veredicto" && !paso().acierta ? "alerta" : "foco",
          resaltada: true,
        }
      : {};
  const enviar = (texto: string) => {
    const l = leerAristas(texto, { pesos: "si", pesoMin: 1 });
    if (!l.ok) return setError(l.error);
    if (l.grafo.vertices.length < 2)
      return setError("Hacen falta al menos dos vértices.");
    setError("");
    setG(texto === aTexto(EJEMPLO_PESOS) ? EJEMPLO_PESOS : l.grafo);
    const destino = l.grafo.vertices.at(-1)!;
    setT(destino);
    r.cargar(trazarPesos(l.grafo, l.grafo.vertices[0]!, destino));
  };
  const lineas = () =>
    CODIGO_PESOS.map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.fases?.includes(paso().fase) ?? false),
    }));
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE_RAIZ}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre="Con BFS"
          valor={vistoBfs() ? ruta(paso().bfs) : "?"}
          activa={paso().fase === "bfs"}
        />
        <Dato
          nombre="El más barato"
          valor={vistoBarato() ? ruta(paso().barato) : "?"}
          activa={paso().fase === "barato"}
        />
      </div>
      <DibujoGrafo
        grafo={g}
        colocacion={(caja: Caja) =>
          g() === EJEMPLO_PESOS
            ? colocarRejilla(REJILLA_PESOS, caja)
            : colocar(g(), caja)
        }
        alto={(ancho) => (ancho < 480 ? 260 : 300)}
        descripcion={() => paso().texto}
        vertice={vertice}
        arista={arista}
        alElegirVertice={(v) => {
          if (v === s()) return;
          setT(v);
          r.cargar(trazarPesos(g(), s(), v));
        }}
        elegible={(v) => v !== s()}
      />
      <p class="m-0 type-caption text-muted-foreground">
        De {s()} a {t()}. Toca otro vértice para cambiar el destino.
      </p>
      <CampoDatos
        etiqueta="Tus tramos: a-b y sus minutos, como a-b 4"
        inicial={aTexto(EJEMPLO_PESOS)}
        accion="Comparar"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "Todos iguales", texto: "0-1 2, 1-2 2, 2-3 2, 0-3 2" },
          { nombre: "Directo y barato", texto: "0-1 5, 1-2 5, 2-3 5, 0-3 3" },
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

export default function EscenaCaminos(props: { capitulo: Capitulo }) {
  return (
    <Switch fallback={<Contar />}>
      <Match when={props.capitulo === "lista"}>
        <Lista />
      </Match>
      <Match when={props.capitulo === "pesos"}>
        <Pesos />
      </Match>
    </Switch>
  );
}
