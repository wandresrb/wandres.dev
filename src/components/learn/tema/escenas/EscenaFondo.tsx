/** @jsxImportSource @solidjs/web */
import { Match, Show, Switch, createMemo, createSignal, flush } from "solid-js";
import {
  alternarArista,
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
  EJEMPLO as EJEMPLO_BFS,
  REJILLA_EJEMPLO as REJILLA_BFS,
} from "@lib/study/escenas/bfs";
import {
  CON_CICLO,
  EJEMPLO,
  REJILLA_EJEMPLO,
  trazarArranque,
  trazarCamino,
  trazarCiclos,
  trazarContraste,
  trazarCosto,
  trazarEstados,
  trazarHilo,
  trazarOrden,
  type Arranque,
  type FaseDfs,
  type Marca,
  type PasoDfs,
} from "@lib/study/escenas/dfs";
import { Lateral } from "./comun";
import { CampoDatos, Dato, Relato, usarPasos } from "./alg-pasos";
import {
  DibujoGrafo,
  type EstadoArista,
  type EstadoVertice,
} from "./alg-grafo";
import {
  Bandejas,
  Carriles,
  CintaOrden,
  Cronograma,
  DatoLargo,
  ListasVecinos,
} from "./dfs-partes";
import { Selector } from "./rec-partes";

export type Capitulo =
  | "hilo"
  | "estados"
  | "orden"
  | "arranque"
  | "ciclos"
  | "booleano"
  | "costo"
  | "libre"
  | "camino"
  | "contraste";

type CapituloCorrida = Exclude<Capitulo, "camino" | "contraste">;

const CLASE_RAIZ = "escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5";
const NOTA = "m-0 type-caption text-muted-foreground";
const MAX_ARISTAS = 16;
const LEER_DIRIGIDO = { dirigido: true, pesos: "no" } as const;
const LEER = { pesos: "no" } as const;

type Linea = { texto: string; fases?: readonly FaseDfs[] };

const CODIGO_HILO: Linea[] = [
  { texto: "función visitar(g, u):" },
  { texto: "    marcar u", fases: ["entra"] },
  {
    texto: "    para cada v en vecinos(g, u), de menor a mayor:",
    fases: ["entra"],
  },
  { texto: "        si v no está marcado:", fases: ["entra"] },
  { texto: "            visitar(g, v)", fases: ["entra"] },
  { texto: "    # sin vecinos nuevos: volver", fases: ["sale"] },
];

const CABEZA: Linea[] = [
  { texto: "función dfs(g):" },
  { texto: "    estado ← todos «sin visitar»", fases: ["inicio"] },
  { texto: "    para u desde 0 hasta V − 1:", fases: ["arranque"] },
  { texto: "        si estado[u] = sin visitar:", fases: ["arranque"] },
  { texto: "            visitar(g, u)", fases: ["arranque"] },
  { texto: "" },
  { texto: "función visitar(g, u):" },
  { texto: "    estado[u] ← abierto", fases: ["entra"] },
  { texto: "    agregar u a entrada", fases: ["entra"] },
  {
    texto: "    para cada v en vecinos(g, u), de menor a mayor:",
    fases: ["mira"],
  },
];

const COLA_VISITAR: Linea[] = [
  { texto: "    estado[u] ← cerrado", fases: ["sale"] },
  { texto: "    agregar u a salida", fases: ["sale"] },
];

const CODIGO: Linea[] = [
  ...CABEZA,
  { texto: "        si estado[v] = sin visitar:", fases: ["mira"] },
  { texto: "            visitar(g, v)", fases: ["entra"] },
  ...COLA_VISITAR,
];

const CODIGO_CICLO: Linea[] = [
  ...CABEZA,
  { texto: "        si estado[v] = abierto:", fases: ["mira"] },
  { texto: "            hay un ciclo" },
  { texto: "        si estado[v] = sin visitar:" },
  { texto: "            visitar(g, v)", fases: ["entra"] },
  ...COLA_VISITAR,
];

const CODIGO_BOOLEANO: Linea[] = [
  { texto: "función visitar(g, u):" },
  { texto: "    visitado[u] ← verdadero", fases: ["entra"] },
  {
    texto: "    para cada v en vecinos(g, u), de menor a mayor:",
    fases: ["mira"],
  },
  { texto: "        si visitado[v]:", fases: ["mira"] },
  { texto: "            hay un ciclo  # el error", fases: ["mira"] },
  { texto: "        si no:" },
  { texto: "            visitar(g, v)", fases: ["entra"] },
];

const EJEMPLOS_LIBRE = [
  { nombre: "El del texto", texto: aTexto(EJEMPLO) },
  { nombre: "Un ciclo", texto: "0->1, 1->2, 2->0, 2->3" },
  { nombre: "Dos piezas", texto: "a->b, b->c, d->e, e->d" },
  { nombre: "Fila", texto: "0->1, 1->2, 2->3, 3->4, 4->5" },
];

const INICIAL_LIBRE = "0->1, 1->2, 2->0, 2->3, 4->3, 4->5";

const lectura = (texto: string): Grafo => {
  const l = leerAristas(texto, LEER_DIRIGIDO);
  return l.ok ? l.grafo : EJEMPLO;
};

const mismos = (x: Grafo, z: Grafo) => x.vertices.join() === z.vertices.join();

const colocacionDe = (g: Grafo) => (caja: Caja) =>
  mismos(g, EJEMPLO)
    ? colocarRejilla(REJILLA_EJEMPLO, caja)
    : mismos(g, EJEMPLO_BFS)
      ? colocarRejilla(REJILLA_BFS, caja)
      : colocar(g, caja);

const altoDe = (g: Grafo) => (ancho: number) =>
  mismos(g, EJEMPLO) ? (ancho < 480 ? 240 : 290) : ancho < 480 ? 320 : 360;

function Corrida(props: { capitulo: CapituloCorrida }) {
  const c = props.capitulo;
  let raiz: HTMLDivElement | undefined;
  const inicial = () => {
    if (c === "hilo") return EJEMPLO_BFS;
    if (c === "ciclos") return CON_CICLO;
    if (c === "libre") return lectura(INICIAL_LIBRE);
    return EJEMPLO;
  };
  const [g, setG] = createSignal<Grafo>(inicial());
  const [s, setS] = createSignal(g().vertices[0]!);
  const [marca, setMarca] = createSignal<Marca>(
    c === "booleano" ? "booleano" : "tres-estados",
  );
  const [modo, setModo] = createSignal<Arranque>("uno");
  const [direccion, setDireccion] = createSignal(true);
  const [marcado, setMarcado] = createSignal<string>();
  const [aviso, setAviso] = createSignal("");
  const [error, setError] = createSignal("");

  const pasosDe = (): PasoDfs[] => {
    if (c === "hilo") return trazarHilo(g(), s());
    if (c === "estados") return trazarEstados(g());
    if (c === "arranque") return trazarArranque(g(), modo(), s());
    if (c === "ciclos" || c === "booleano") return trazarCiclos(g(), marca());
    if (c === "costo")
      return trazarCosto(direccion() ? g() : { ...g(), dirigido: false });
    return trazarOrden(g());
  };
  const r = usarPasos(
    () => raiz,
    () => pasosDe(),
  );
  const paso = r.paso;
  const lanzar = () => {
    flush();
    r.cargar(pasosDe());
  };
  const grafo = () => paso().grafo;
  const V = () => g().vertices.length;
  const ultimo = createMemo(() => r.pasos().at(-1)!);
  const binario = () => paso().marca === "booleano";
  const conLibreta = c === "ciclos" || c === "booleano";

  const vertice = (id: string): EstadoVertice => {
    const p = paso();
    const e = p.estado[id]!;
    const mirado = p.fase === "mira" && id === p.v;
    const visto = e !== "sin-visitar";
    return {
      tono:
        mirado && !binario() && p.llega === "abierto"
          ? "alerta"
          : id === p.hilo.at(-1)
            ? "foco"
            : binario() && visto
              ? "hecho"
              : e === "abierto"
                ? "espera"
                : e === "cerrado"
                  ? "hecho"
                  : p.fase === "fin"
                    ? "apagado"
                    : "normal",
      nota:
        c === "hilo" || !visto
          ? undefined
          : binario() || e === "cerrado"
            ? "✓"
            : "…",
      resaltado: p.fase === "entra" && id === p.u,
      detalle: e === "sin-visitar" ? "sin visitar" : e,
    };
  };

  const arista = (a: Arista): EstadoArista => {
    const p = paso();
    const entre = (x: string | undefined, z: string | undefined) =>
      (a.a === x && a.b === z) || (!p.grafo.dirigido && a.a === z && a.b === x);
    if (p.fase === "mira" && entre(p.u, p.v)) {
      if (binario())
        return { tono: "alerta", resaltada: true, rotulo: "¿ciclo?" };
      return p.llega === "abierto"
        ? { tono: "alerta", resaltada: true, rotulo: "ciclo" }
        : { tono: "normal", resaltada: true };
    }
    if (p.hilo.some((v, k) => k > 0 && entre(p.hilo[k - 1], v)))
      return { tono: "foco", resaltada: true };
    const vista = p.vistas.find((x) => entre(x.a, x.b));
    if (!vista) return {};
    if (vista.llega === "sin-visitar") return { tono: "hecha" };
    if (binario()) return { tono: "alerta", rotulo: "¿ciclo?" };
    return vista.llega === "abierto"
      ? { tono: "alerta", rotulo: "ciclo" }
      : { tono: "apagada" };
  };

  const cambiar = (nuevo: Grafo) => {
    setG(nuevo);
    lanzar();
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
  const elegirOrigen = (v: string) => {
    setS(v);
    lanzar();
  };
  const enviar = (texto: string) => {
    const l = leerAristas(texto, LEER_DIRIGIDO);
    if (!l.ok) return setError(l.error);
    setError("");
    setS(l.grafo.vertices[0]!);
    cambiar(l.grafo);
  };

  const bloque = () => {
    if (c === "hilo") return CODIGO_HILO;
    if (conLibreta)
      return marca() === "booleano" ? CODIGO_BOOLEANO : CODIGO_CICLO;
    return CODIGO;
  };
  const lineas = () =>
    bloque().map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.fases?.includes(paso().fase) ?? false),
    }));

  const cuantas = (llega: string) =>
    paso().vistas.filter((x) => x.llega === llega).length;
  const sinVisitar = () =>
    g().vertices.filter((v) => paso().estado[v] === "sin-visitar");
  const bandeja = () =>
    paso().fase === "entra"
      ? ("abierto" as const)
      : paso().fase === "sale"
        ? ("cerrado" as const)
        : undefined;
  const conCrono = c === "orden" || c === "arranque" || c === "libre";

  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE_RAIZ}>
      <Show when={c === "arranque"}>
        <Selector
          etiqueta="Quién arranca el recorrido"
          opciones={[
            { id: "uno", nombre: "Una sola llamada" },
            { id: "bucle", nombre: "El bucle de dfs" },
          ]}
          valor={modo}
          alElegir={(v) => {
            setModo(v);
            lanzar();
          }}
        />
      </Show>
      <Show when={c === "booleano"}>
        <Selector
          etiqueta="Qué guarda el código de cada vértice"
          opciones={[
            { id: "booleano", nombre: "Un booleano (el error)" },
            { id: "tres-estados", nombre: "Tres estados" },
          ]}
          valor={marca}
          alElegir={(v) => {
            setMarca(v);
            lanzar();
          }}
        />
      </Show>
      <Show when={c === "costo"}>
        <Selector
          etiqueta="Las aristas de este grafo"
          opciones={[
            { id: "si", nombre: "Tienen sentido" },
            { id: "no", nombre: "Valen en los dos sentidos" },
          ]}
          valor={() => (direccion() ? "si" : "no")}
          alElegir={(v) => {
            setDireccion(v === "si");
            lanzar();
          }}
        />
      </Show>

      <Show when={c === "ciclos"}>
        <div class="flex flex-wrap items-stretch gap-2">
          <Dato
            nombre="Llegan a un abierto"
            valor={String(cuantas("abierto"))}
            activa={paso().llega === "abierto"}
          />
          <Dato
            nombre="Llegan a un cerrado"
            valor={String(cuantas("cerrado"))}
            activa={paso().llega === "cerrado"}
          />
        </div>
      </Show>
      <Show when={c === "booleano"}>
        <div class="flex flex-wrap items-stretch gap-2">
          <Dato
            nombre="Avisos de ciclo"
            valor={String(paso().alarmas)}
            activa={paso().fase === "mira"}
          />
          <Dato
            nombre="Ciclos de verdad"
            valor={paso().fase === "fin" ? String(ultimo().ciclos.length) : "—"}
          />
        </div>
      </Show>
      <Show when={c === "costo"}>
        <div class="flex flex-wrap items-stretch gap-2">
          <Dato
            nombre="Vértices abiertos"
            valor={`${paso().entrada.length} de ${V()}`}
            activa={paso().fase === "entra"}
          />
          <Dato nombre="Lecturas" valor={String(paso().lecturas)} activa />
        </div>
      </Show>

      <DibujoGrafo
        grafo={grafo}
        alto={(ancho) => altoDe(g())(ancho)}
        colocacion={(caja) =>
          c === "libre" ? colocar(g(), caja) : colocacionDe(g())(caja)
        }
        descripcion={() =>
          `Grafo de ${V()} vértices. Llamadas abiertas: ${paso().hilo.join(", ") || "ninguna"}.`
        }
        vertice={vertice}
        arista={arista}
        {...(c === "hilo" || c === "arranque"
          ? {
              alElegirVertice: elegirOrigen,
              elegible: () => c === "hilo" || modo() === "uno",
            }
          : conLibreta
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

      <Show when={c === "hilo"}>
        <CintaOrden
          nombre="El hilo, de donde lo ataste hasta tu mano"
          valores={() => paso().hilo}
          total={() => ultimo().maxHilo}
        />
        <p class={NOTA}>
          Toca un vértice para empezar desde él; ahora es {s()}. El hilo es la
          línea dorada: se alarga al avanzar y se recoge al volver.
        </p>
      </Show>
      <Show when={c === "estados"}>
        <Bandejas
          estado={() => paso().estado}
          vertices={() => g().vertices}
          activo={bandeja}
        />
        <p class={NOTA}>
          En el dibujo, … marca un vértice abierto y ✓ uno cerrado.
        </p>
      </Show>
      <Show when={conCrono}>
        <Cronograma
          barras={() => paso().barras}
          reloj={() => paso().reloj}
          total={() => ultimo().reloj}
          filas={() => paso().filas}
        />
        <p class={NOTA}>
          Cada barra es una llamada: dura mientras el vértice está abierto. Lee
          una columna de arriba abajo y tienes las llamadas de ese momento, y
          quién llamó a quién.
        </p>
      </Show>
      <Show when={c === "orden" || c === "libre"}>
        <CintaOrden
          nombre="Entradas: preorden"
          valores={() => paso().entrada}
          total={V}
        />
        <CintaOrden
          nombre="Salidas: postorden"
          valores={() => paso().salida}
          total={V}
        />
      </Show>
      <Show when={c === "libre" && paso().fase === "fin"}>
        <p class="m-0 type-body font-semibold">
          {paso().ciclos.length
            ? `Hay ciclo: ${paso().ciclos[0]!.join(" → ")}.`
            : "Ningún ciclo."}
        </p>
      </Show>
      <Show when={c === "arranque"}>
        <div class="flex flex-wrap items-stretch gap-2">
          <DatoLargo
            nombre="Arranques"
            valor={paso().arranques.join(", ") || "—"}
          />
          <DatoLargo
            nombre="Sin visitar"
            valor={sinVisitar().join(", ") || "nadie"}
            activa={paso().fase === "fin" && sinVisitar().length > 0}
          />
        </div>
        <Show when={modo() === "uno"}>
          <p class={NOTA}>
            Toca un vértice para llamar a visitar desde él; ahora es {s()}.
          </p>
        </Show>
      </Show>
      <Show when={conLibreta}>
        <p role="status" class={NOTA}>
          {aviso() ||
            (marcado() === undefined
              ? "Toca dos vértices para trazar una arista del primero al segundo, o toca una arista para quitarla."
              : `Elegiste ${marcado()}: ahora toca a dónde apunta.`)}
        </p>
      </Show>
      <Show when={c === "costo"}>
        <ListasVecinos
          lista={() => listaDeAdyacencia(paso().grafo)}
          leidos={() => paso().leidos}
          abiertos={() => paso().hilo}
        />
        <p class={NOTA}>
          Cada fila es la lista de un vértice. Las casillas resaltadas ya se
          leyeron; una llamada abierta sigue donde iba al volver.
        </p>
      </Show>
      <Show when={c === "libre"}>
        <CampoDatos
          etiqueta="Tu grafo: aristas como a->b, separadas por comas"
          inicial={INICIAL_LIBRE}
          accion="Recorrer"
          error={error}
          alEnviar={enviar}
          ejemplos={EJEMPLOS_LIBRE}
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

const CODIGO_CAMINO = [
  "# DFS: la primera salida sin visitar",
  "para cada v en vecinos(g, u), de menor a mayor:",
  "    si v no está marcado: visitar(g, v)",
  "",
  "# BFS: toda una capa antes que la siguiente",
  "u ← sacar de cola",
];

const enCamino = (a: Arista, c: readonly string[]) =>
  c.some(
    (v, k) =>
      k > 0 &&
      ((a.a === c[k - 1] && a.b === v) || (a.a === v && a.b === c[k - 1])),
  );

const EJEMPLOS_CAMINO = [
  { nombre: "Triángulo", texto: "0-1, 1-2, 0-2" },
  { nombre: "Ciclo de 6", texto: "0-1, 1-2, 2-3, 3-4, 4-5, 0-5" },
  { nombre: "Rejilla", texto: "0-1, 1-2, 3-4, 4-5, 0-3, 1-4, 2-5" },
];

function Camino() {
  let raiz: HTMLDivElement | undefined;
  const leer = (t: string) => leerAristas(t, LEER);
  const primero = leer(EJEMPLOS_CAMINO[0]!.texto);
  const [g, setG] = createSignal<Grafo>(
    primero.ok ? primero.grafo : EJEMPLO_BFS,
  );
  const [t, setT] = createSignal(g().vertices.at(-1)!);
  const [error, setError] = createSignal("");
  const s = () => g().vertices[0]!;
  const r = usarPasos(
    () => raiz,
    () => trazarCamino(g(), s(), t()),
  );
  const paso = r.paso;
  const largo = (c: readonly string[] | null) =>
    c ? String(c.length - 1) : "—";
  const vertice = (id: string): EstadoVertice => ({
    tono:
      id === paso().resaltar.at(-1)
        ? "foco"
        : paso().resaltar.includes(id)
          ? "espera"
          : "normal",
    nota: id === s() ? "origen" : id === t() ? "fin" : undefined,
    detalle: id === t() ? "destino" : "",
  });
  const arista = (a: Arista): EstadoArista =>
    enCamino(a, paso().resaltar) ? { tono: "foco", resaltada: true } : {};
  const lanzar = () => {
    flush();
    r.cargar(trazarCamino(g(), s(), t()));
  };
  const enviar = (texto: string) => {
    const l = leer(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    setG(l.grafo);
    setT(l.grafo.vertices.at(-1)!);
    lanzar();
  };
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE_RAIZ}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre="Aristas con DFS"
          valor={
            paso().fase === "inicio"
              ? "—"
              : paso().fase === "dfs"
                ? String(paso().resaltar.length - 1)
                : largo(paso().dfs)
          }
          activa={paso().fase === "dfs"}
        />
        <Dato
          nombre="Aristas con BFS"
          valor={
            paso().fase === "bfs" || paso().fase === "veredicto"
              ? largo(paso().bfs)
              : "—"
          }
          activa={paso().fase === "bfs"}
        />
      </div>
      <DibujoGrafo
        grafo={g}
        colocacion={(caja) => colocar(g(), caja)}
        alto={(ancho) => (ancho < 480 ? 280 : 320)}
        descripcion={() =>
          `Grafo de ${g().vertices.length} vértices. ${paso().texto}`
        }
        vertice={vertice}
        arista={arista}
        alElegirVertice={(v) => {
          setT(v);
          lanzar();
        }}
        elegible={(v) => v !== s()}
      />
      <p class={NOTA}>Toca un vértice para cambiar el destino.</p>
      <CampoDatos
        etiqueta="Tu grafo: aristas como a-b, separadas por comas"
        inicial={EJEMPLOS_CAMINO[0]!.texto}
        accion="Comparar"
        error={error}
        alEnviar={enviar}
        ejemplos={EJEMPLOS_CAMINO}
      />
      <Lateral
        ancla={() => raiz}
        codigo={() => CODIGO_CAMINO.map((texto) => ({ texto }))}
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

const EJEMPLOS_CONTRASTE = [
  { nombre: "Estrella", texto: "0-1, 0-2, 0-3, 0-4, 0-5, 0-6" },
  { nombre: "Cadena", texto: "0-1, 1-2, 2-3, 3-4, 4-5, 5-6" },
  { nombre: "Árbol", texto: "0-1, 0-2, 1-3, 1-4, 2-5, 2-6" },
];

const CODIGO_CONTRASTE = [
  "# BFS guarda en su cola",
  "los que esperan turno: una o dos capas",
  "",
  "# DFS guarda en sus llamadas",
  "los abiertos: una rama, de la raíz a u",
];

function Contraste() {
  let raiz: HTMLDivElement | undefined;
  const primero = leerAristas(EJEMPLOS_CONTRASTE[0]!.texto, LEER);
  const [g, setG] = createSignal<Grafo>(
    primero.ok ? primero.grafo : EJEMPLO_BFS,
  );
  const [s, setS] = createSignal(g().vertices[0]!);
  const [error, setError] = createSignal("");
  const r = usarPasos(
    () => raiz,
    () => trazarContraste(g(), s()),
  );
  const paso = r.paso;
  const V = () => g().vertices.length;
  const lanzar = () => {
    flush();
    r.cargar(trazarContraste(g(), s()));
  };
  const enviar = (texto: string) => {
    const l = leerAristas(texto, LEER);
    if (!l.ok) return setError(l.error);
    setError("");
    setG(l.grafo);
    setS(l.grafo.vertices[0]!);
    lanzar();
  };
  const carriles = () => [
    {
      nombre: "BFS: en la cola a la vez",
      valor: paso().vistos > 0 ? `${paso().cola} de ${V()}` : "—",
      parte: paso().vistos > 0 ? paso().cola / V() : 0,
    },
    {
      nombre: "DFS: llamadas abiertas a la vez",
      valor: paso().vistos > 1 ? `${paso().llamadas} de ${V()}` : "—",
      parte: paso().vistos > 1 ? paso().llamadas / V() : 0,
    },
  ];
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE_RAIZ}>
      <DibujoGrafo
        grafo={g}
        colocacion={(caja) => colocar(g(), caja)}
        alto={(ancho) => (ancho < 480 ? 260 : 300)}
        descripcion={() => `Grafo de ${V()} vértices, desde ${s()}.`}
        vertice={(id) => ({ tono: id === s() ? "foco" : "normal" })}
        alElegirVertice={(v) => {
          setS(v);
          lanzar();
        }}
      />
      <Carriles
        carriles={carriles}
        descripcion={() =>
          carriles()
            .map((c) => `${c.nombre}: ${c.valor}`)
            .join(". ")
        }
      />
      <p class={NOTA}>Toca un vértice para empezar desde él.</p>
      <CampoDatos
        etiqueta="Tu grafo: aristas como a-b, separadas por comas"
        inicial={EJEMPLOS_CONTRASTE[0]!.texto}
        accion="Medir"
        error={error}
        alEnviar={enviar}
        ejemplos={EJEMPLOS_CONTRASTE}
      />
      <Lateral
        ancla={() => raiz}
        codigo={() => CODIGO_CONTRASTE.map((texto) => ({ texto }))}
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

export default function EscenaFondo(props: { capitulo: Capitulo }) {
  const c = props.capitulo;
  return (
    <Switch fallback={<Corrida capitulo={c as CapituloCorrida} />}>
      <Match when={c === "camino"}>
        <Camino />
      </Match>
      <Match when={c === "contraste"}>
        <Contraste />
      </Match>
    </Switch>
  );
}
