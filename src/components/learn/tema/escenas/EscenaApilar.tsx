/** @jsxImportSource @solidjs/web */
import {
  Match,
  Show,
  Switch,
  createMemo,
  createSignal,
  flush,
  onSettled,
} from "solid-js";
import {
  colocar,
  colocarRejilla,
  leerAristas,
  type Arista,
  type Caja,
  type Grafo,
} from "@lib/study/escenas/alg-grafo";
import { miles } from "@lib/study/escenas/bfs";
import {
  PILA_EJEMPLO,
  REJILLA_PILA,
  medirRecursion,
  trazarCadena,
  trazarMemoria,
  trazarPila,
  type MarcarPila,
  type PasoCadena,
  type PasoPila,
} from "@lib/study/escenas/dfs";
import { Lateral } from "./comun";
import { CampoDatos, Dato, Relato, usarPasos } from "./alg-pasos";
import {
  DibujoGrafo,
  type EstadoArista,
  type EstadoVertice,
} from "./alg-grafo";
import { Carriles, CintaOrden, DatoLargo, PilaTendida } from "./dfs-partes";
import { Selector } from "./rec-partes";

export type Capitulo = "cadena" | "pila" | "memoria";

const CLASE_RAIZ = "escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5";
const NOTA = "m-0 type-caption text-muted-foreground";
const LEER = { pesos: "no" } as const;

type Linea = { texto: string; fases?: readonly PasoPila["fase"][] };

const AL_SACAR: Linea[] = [
  { texto: "función dfs_con_pila(g, s):" },
  { texto: "    visitado ← V valores, todos falso", fases: ["inicio"] },
  { texto: "    pila ← [s]", fases: ["inicio"] },
  { texto: "    mientras pila no esté vacía:" },
  { texto: "        u ← sacar de pila", fases: ["saca", "descarta"] },
  { texto: "        si visitado[u]:", fases: ["descarta"] },
  { texto: "            continuar", fases: ["descarta"] },
  { texto: "        visitado[u] ← verdadero", fases: ["saca"] },
  { texto: "        agregar u a entrada", fases: ["saca"] },
  {
    texto: "        para cada v en vecinos(g, u), de mayor a menor:",
    fases: ["mete"],
  },
  { texto: "            si no visitado[v]:", fases: ["mete"] },
  { texto: "                meter v en pila", fases: ["mete"] },
];

const AL_METER: Linea[] = [
  { texto: "función dfs_mal(g, s):" },
  { texto: "    visitado[s] ← verdadero", fases: ["inicio"] },
  { texto: "    pila ← [s]", fases: ["inicio"] },
  { texto: "    mientras pila no esté vacía:" },
  { texto: "        u ← sacar de pila", fases: ["saca"] },
  { texto: "        agregar u a entrada", fases: ["saca"] },
  {
    texto: "        para cada v en vecinos(g, u), de mayor a menor:",
    fases: ["mete"],
  },
  { texto: "            si no visitado[v]:", fases: ["mete"] },
  {
    texto: "                visitado[v] ← verdadero  # el error",
    fases: ["mete"],
  },
  { texto: "                meter v en pila", fases: ["mete"] },
];

const EJEMPLOS_MEMORIA = [
  {
    nombre: "Todos con todos",
    texto: "0-1, 0-2, 0-3, 0-4, 1-2, 1-3, 1-4, 2-3, 2-4, 3-4",
  },
  { nombre: "Cadena", texto: "0-1, 1-2, 2-3, 3-4, 4-5" },
  { nombre: "Estrella", texto: "0-1, 0-2, 0-3, 0-4, 0-5" },
];

const colocacionDe = (g: Grafo) => (caja: Caja) =>
  g === PILA_EJEMPLO ? colocarRejilla(REJILLA_PILA, caja) : colocar(g, caja);

function ConPila(props: { memoria: boolean }) {
  const memoria = props.memoria;
  let raiz: HTMLDivElement | undefined;
  const primero = leerAristas(EJEMPLOS_MEMORIA[0]!.texto, LEER);
  const [g, setG] = createSignal<Grafo>(
    memoria && primero.ok ? primero.grafo : PILA_EJEMPLO,
  );
  const [marcar, setMarcar] = createSignal<MarcarPila>("al-sacar");
  const [error, setError] = createSignal("");
  const s = () => g().vertices[0]!;
  const pasosDe = () =>
    memoria ? trazarMemoria(g(), s()) : trazarPila(g(), s(), marcar());
  const r = usarPasos(
    () => raiz,
    () => pasosDe(),
  );
  const paso = r.paso;
  const capacidad = createMemo(() =>
    Math.max(...r.pasos().map((p) => p.pila.length)),
  );
  const acabo = () => paso().fase === "fin";
  const enPila = (id: string) => paso().pila.some((e) => e.id === id);

  const vertice = (id: string): EstadoVertice => {
    const p = paso();
    return {
      tono:
        id === p.u && p.fase !== "fin"
          ? "foco"
          : p.orden.includes(id)
            ? "hecho"
            : enPila(id)
              ? "espera"
              : "normal",
      nota: p.marcados.includes(id) ? "✓" : undefined,
      detalle: p.orden.includes(id) ? "visitado" : "",
    };
  };
  const arista = (a: Arista): EstadoArista => {
    const p = paso();
    const otro = a.a === p.u ? a.b : a.b === p.u ? a.a : undefined;
    return p.fase === "mete" && otro !== undefined && enPila(otro)
      ? { tono: "foco", resaltada: true }
      : {};
  };
  const enviar = (texto: string) => {
    const l = leerAristas(texto, LEER);
    if (!l.ok) return setError(l.error);
    setError("");
    setG(l.grafo);
    flush();
    r.cargar(pasosDe());
  };
  const bloque = () => (marcar() === "al-meter" ? AL_METER : AL_SACAR);
  const lineas = () =>
    bloque().map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.fases?.includes(paso().fase) ?? false),
    }));

  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE_RAIZ}>
      <Show when={!memoria}>
        <Selector
          etiqueta="Cuándo se marca un vértice"
          opciones={[
            { id: "al-sacar", nombre: "Al sacarlo" },
            { id: "al-meter", nombre: "Al meterlo (el error)" },
          ]}
          valor={marcar}
          alElegir={(v) => {
            setMarcar(v);
            flush();
            r.cargar(pasosDe());
          }}
        />
      </Show>
      <DibujoGrafo
        grafo={g}
        colocacion={(caja) => colocacionDe(g())(caja)}
        alto={(ancho) => (ancho < 480 ? 240 : 280)}
        descripcion={() =>
          `Grafo de ${g().vertices.length} vértices. Visitados: ${paso().orden.join(", ") || "ninguno"}.`
        }
        vertice={vertice}
        arista={arista}
      />
      <PilaTendida entradas={() => paso().pila} capacidad={capacidad} />
      <CintaOrden
        nombre="Orden de visita"
        valores={() => paso().orden}
        total={() => g().vertices.length}
      />
      <Show
        when={!memoria}
        fallback={
          <div class="flex flex-wrap items-stretch gap-2">
            <Dato
              nombre="Máximo en la pila"
              valor={String(paso().maxPila)}
              activa
            />
            <Dato nombre="Vértices" valor={String(g().vertices.length)} />
            <Dato nombre="Aristas" valor={String(g().aristas.length)} />
            <Dato
              nombre="Llamadas con recursión"
              valor={acabo() ? String(paso().llamadas) : "—"}
            />
          </div>
        }
      >
        <div class="flex flex-wrap items-stretch gap-2">
          <DatoLargo
            nombre="La recursión da"
            valor={paso().recursion.join(", ")}
          />
          <DatoLargo
            nombre="¿Coincide?"
            valor={acabo() ? (paso().coincide ? "Sí" : "No") : "—"}
            activa={acabo()}
          />
        </div>
        <p class={NOTA}>
          ✓ marca lo visitado según el código. «otra» es una entrada de un
          vértice que ya estaba en la pila.
        </p>
      </Show>
      <Show when={memoria}>
        <CampoDatos
          etiqueta="Tu grafo: aristas como a-b, separadas por comas"
          inicial={EJEMPLOS_MEMORIA[0]!.texto}
          accion="Recorrer"
          error={error}
          alEnviar={enviar}
          ejemplos={EJEMPLOS_MEMORIA}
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

const CODIGO_CADENA = [
  "función visitar(g, u):",
  "    marcar u",
  "    para cada v en vecinos(g, u):",
  "        si v no está marcado:",
  "            visitar(g, v)  # u queda esperando",
];

const carrilesDe = (p: PasoCadena) => [
  {
    nombre: "Recursión",
    valor: p.medido ? `${miles(p.llamadas)} de ${miles(p.n)}` : "—",
    parte: p.llamadas / p.n,
    ...(p.desborda ? { alerta: true } : {}),
  },
  {
    nombre: "Pila propia",
    valor: p.medido ? `${miles(p.visitados)} de ${miles(p.n)}` : "—",
    parte: p.visitados / p.n,
  },
];

function Cadena() {
  let raiz: HTMLDivElement | undefined;
  const r = usarPasos<PasoCadena>(
    () => raiz,
    () => trazarCadena(),
  );
  const paso = r.paso;
  onSettled(() => {
    r.cargar(trazarCadena(medirRecursion));
  });
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE_RAIZ}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="Vértices en la cadena" valor={miles(paso().n)} activa />
        <Dato
          nombre="¿Falló?"
          valor={
            paso().medido ? (paso().desborda ? "Sí: sin pila" : "No") : "—"
          }
          activa={paso().desborda}
        />
        <Dato
          nombre="Máximo en la pila propia"
          valor={paso().medido ? String(paso().maxPila) : "—"}
        />
      </div>
      <Carriles
        carriles={() => carrilesDe(paso())}
        descripcion={() =>
          carrilesDe(paso())
            .map((c) => `${c.nombre}: ${c.valor}`)
            .join(". ")
        }
      />
      <p class={NOTA}>
        Cuánto de la cadena recorrió cada versión. Se ejecuta de verdad en tu
        navegador, y el límite es el suyo: otro navegador da otro número.
      </p>
      <Lateral
        ancla={() => raiz}
        codigo={() =>
          CODIGO_CADENA.map((texto) => ({
            texto,
            activa: texto.includes("visitar(g, v)"),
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

export default function EscenaApilar(props: { capitulo: Capitulo }) {
  const c = props.capitulo;
  return (
    <Switch fallback={<ConPila memoria={c === "memoria"} />}>
      <Match when={c === "cadena"}>
        <Cadena />
      </Match>
    </Switch>
  );
}
