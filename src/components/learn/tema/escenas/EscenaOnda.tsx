/** @jsxImportSource @solidjs/web */
import {
  For,
  Match,
  Show,
  Switch,
  createMemo,
  createSignal,
  flush,
} from "solid-js";
import {
  alternarArista,
  altoDeCapas,
  aTexto,
  colocar,
  colocarCapas,
  colocarRejilla,
  comparar,
  leerAristas,
  type Arista,
  type Banda,
  type Caja,
  type Grafo,
} from "@lib/study/escenas/alg-grafo";
import {
  EJEMPLO,
  REJILLA_EJEMPLO,
  capasDe,
  finalDe,
  trazarAncho,
  trazarBfs,
  trazarCapas,
  trazarPadres,
  trazarPrueba,
  type FaseBfs,
  type Marcar,
  type PasoAncho,
} from "@lib/study/escenas/bfs";
import { Lateral } from "./comun";
import { CampoDatos, Dato, Relato, usarPasos } from "./alg-pasos";
import {
  DibujoGrafo,
  type EstadoArista,
  type EstadoVertice,
} from "./alg-grafo";
import { ColaDibujada, TablaVertices } from "./bfs-partes";
import { Selector } from "./rec-partes";

export type Capitulo =
  | "onda"
  | "cola"
  | "marcar"
  | "capas"
  | "prueba"
  | "padres"
  | "ancho"
  | "libre";

const LEER = { pesos: "no" } as const;
const CLASE_RAIZ = "escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5";

const colocacionDe = (g: Grafo) => (c: Caja) =>
  g === EJEMPLO ? colocarRejilla(REJILLA_EJEMPLO, c) : colocar(g, c);

const marcaDe = (a: Arista, x: string | undefined, y: string | undefined) =>
  (a.a === x && a.b === y) || (a.a === y && a.b === x);

const enCamino = (a: Arista, c: readonly string[]) =>
  c.some((v, k) => k > 0 && marcaDe(a, c[k - 1], v));

function Franjas(props: { bandas: readonly Banda[]; fuera: boolean }) {
  return (
    <For each={props.bandas}>
      {(b) => {
        const ultima = () => props.fuera && b.capa === props.bandas.length - 1;
        return (
          <g>
            <rect
              x={b.x + 1}
              y={b.y + 1}
              width={b.ancho - 2}
              height={b.alto - 2}
              rx="12"
              class={b.capa % 2 ? "fill-foreground/5" : "fill-foreground/10"}
            />
            <Show
              when={b.enColumnas}
              fallback={
                <text
                  x={6}
                  y={b.y + b.alto / 2}
                  dominant-baseline="central"
                  class="fill-muted-foreground text-[12px]"
                >
                  {ultima() ? "fuera" : `capa ${b.capa}`}
                </text>
              }
            >
              <text
                x={b.x + b.ancho / 2}
                y={17}
                text-anchor="middle"
                class="fill-muted-foreground text-[13px]"
              >
                {ultima() ? "fuera" : `capa ${b.capa}`}
              </text>
            </Show>
          </g>
        );
      }}
    </For>
  );
}

function franjasDe(g: Grafo, s: string) {
  const { dist } = finalDe(g, s);
  const capas = capasDe(dist);
  const fuera = g.vertices.filter((v) => dist[v] === null);
  return {
    capas: fuera.length ? [...capas, fuera] : capas,
    fuera: fuera.length > 0,
  };
}

const CODIGO_ONDA: { texto: string; fases?: readonly string[] }[] = [
  { texto: "función ondas(g, s):" },
  { texto: "    capa ← {s}", fases: ["inicio"] },
  { texto: "    d ← 0", fases: ["inicio"] },
  { texto: "    mientras capa no esté vacía:", fases: ["fin"] },
  { texto: "        marcar capa con distancia d", fases: ["inicio", "capa"] },
  { texto: "        capa ← sus vecinos aún sin marcar", fases: ["capa"] },
  { texto: "        d ← d + 1", fases: ["capa"] },
];

function Frente() {
  let raiz: HTMLDivElement | undefined;
  const r = usarPasos(
    () => raiz,
    () => trazarCapas(EJEMPLO, "0", true),
  );
  const paso = r.paso;
  const [origen, setOrigen] = createSignal("0");
  const capas = () => {
    const d = paso().dist;
    const hasta: string[][] = [];
    for (const v of Object.keys(d).sort(comparar))
      (hasta[d[v]!] ??= []).push(v);
    return hasta;
  };
  const vertice = (id: string): EstadoVertice => {
    const d = paso().dist[id];
    const enFrente = paso().frente.includes(id);
    return {
      tono: enFrente
        ? "foco"
        : d !== undefined
          ? "hecho"
          : paso().fin
            ? "apagado"
            : "normal",
      nota: d === undefined ? undefined : String(d),
      resaltado: enFrente,
      detalle: d === undefined ? "sin tocar" : `a ${d} aristas`,
    };
  };
  const arista = (a: Arista): EstadoArista => {
    const [x, y] = [paso().dist[a.a], paso().dist[a.b]];
    if (x === undefined || y === undefined) return {};
    if (x !== y && Math.max(x, y) === paso().capa && !paso().fin)
      return { tono: "foco", resaltada: true };
    return { tono: "hecha" };
  };
  const fase = () =>
    paso().fin ? "fin" : paso().capa === 0 ? "inicio" : "capa";
  const lineas = () =>
    CODIGO_ONDA.map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.fases?.includes(fase()) ?? false),
    }));
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE_RAIZ}>
      <DibujoGrafo
        grafo={() => EJEMPLO}
        colocacion={colocacionDe(EJEMPLO)}
        descripcion={() =>
          `Grafo de ${EJEMPLO.vertices.length} vértices. ${paso().texto}`
        }
        vertice={vertice}
        arista={arista}
        alElegirVertice={(v) => {
          setOrigen(v);
          r.cargar(trazarCapas(EJEMPLO, v, true));
        }}
      />
      <p class="m-0 type-caption text-muted-foreground">
        La piedra cae en {origen()}. Toca otro vértice para tirarla ahí. El
        número en la esquina es la distancia.
      </p>
      <div class="flex flex-wrap items-stretch gap-2">
        <For each={capas()} keyed={false}>
          {(c, k) => (
            <Dato
              nombre={`Capa ${k}`}
              valor={c().join(", ")}
              activa={!paso().fin && k === paso().capa}
            />
          )}
        </For>
        <Show when={paso().sinAlcanzar.length}>
          <Dato nombre="Sin tocar" valor={paso().sinAlcanzar.join(", ")} />
        </Show>
      </div>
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

type Linea = { texto: string; fases?: readonly FaseBfs[] };

const BIEN: Linea[] = [
  { texto: "función bfs(g, s):" },
  { texto: "    dist ← array de V valores, todos nada", fases: ["inicio"] },
  { texto: "    dist[s] ← 0", fases: ["inicio"] },
  { texto: "    cola ← cola vacía", fases: ["inicio"] },
  { texto: "    meter s en cola", fases: ["inicio"] },
  { texto: "    mientras cola no esté vacía:", fases: ["fin"] },
  { texto: "        u ← sacar de cola", fases: ["saca", "atendido"] },
  {
    texto: "        para cada v en vecinos(g, u), de menor a mayor:",
    fases: ["mira", "atendido"],
  },
  { texto: "            si dist[v] = nada:", fases: ["descubre", "ya-visto"] },
  { texto: "                dist[v] ← dist[u] + 1", fases: ["descubre"] },
  { texto: "                meter v en cola", fases: ["descubre"] },
  { texto: "    devolver dist", fases: ["fin"] },
];

const MAL: Linea[] = [
  { texto: "función bfs_mal(g, s):" },
  { texto: "    dist[s] ← 0", fases: ["inicio"] },
  { texto: "    meter s en cola", fases: ["inicio"] },
  { texto: "    mientras cola no esté vacía:", fases: ["fin"] },
  { texto: "        u ← sacar de cola", fases: ["saca", "atendido"] },
  { texto: "        si u está marcado: seguir", fases: ["atendido"] },
  {
    texto: "        marcar u  # el error: al sacar",
    fases: ["saca", "atendido"],
  },
  {
    texto: "        para cada v en vecinos(g, u), de menor a mayor:",
    fases: ["atendido"],
  },
  { texto: "            si v no está marcado:", fases: ["atendido"] },
  { texto: "                dist[v] ← dist[u] + 1", fases: ["atendido"] },
  { texto: "                meter v en cola", fases: ["atendido"] },
  { texto: "    devolver dist", fases: ["fin"] },
];

const EJEMPLOS: Record<string, { nombre: string; texto: string }[]> = {
  marcar: [
    { nombre: "El del texto", texto: aTexto(EJEMPLO) },
    { nombre: "Triángulo", texto: "0-1, 0-2, 1-2" },
    {
      nombre: "Todos con todos",
      texto: "0-1, 0-2, 0-3, 0-4, 1-2, 1-3, 1-4, 2-3, 2-4, 3-4",
    },
  ],
  ancho: [
    { nombre: "El del texto", texto: aTexto(EJEMPLO) },
    { nombre: "Camino", texto: "0-1, 1-2, 2-3, 3-4, 4-5, 5-6" },
    {
      nombre: "Rejilla",
      texto: "0-1, 1-2, 3-4, 4-5, 6-7, 7-8, 0-3, 1-4, 2-5, 3-6, 4-7, 5-8",
    },
    {
      nombre: "Estrella",
      texto: "0-1, 0-2, 0-3, 0-4, 0-5, 0-6, 0-7, 0-8, 0-9",
    },
  ],
  libre: [
    { nombre: "Camino", texto: "0-1, 1-2, 2-3, 3-4, 4-5" },
    { nombre: "Ciclo", texto: "0-1, 1-2, 2-3, 3-4, 4-5, 5-0" },
    { nombre: "Estrella", texto: "0-1, 0-2, 0-3, 0-4, 0-5, 0-6" },
    { nombre: "Dos piezas", texto: "a-b, b-c, c-a, d-e" },
  ],
};

const INICIAL: Record<string, string> = {
  marcar: aTexto(EJEMPLO),
  ancho: EJEMPLOS.ancho![3]!.texto,
  libre: "a-b, a-c, b-d, c-d, d-e, f",
};

type CapituloCorrida = "cola" | "marcar" | "capas" | "ancho" | "libre";

function Corrida(props: { capitulo: CapituloCorrida }) {
  const c = props.capitulo;
  let raiz: HTMLDivElement | undefined;
  const primero = () => {
    if (c === "cola" || c === "capas") return EJEMPLO;
    const l = leerAristas(INICIAL[c]!, LEER);
    return l.ok ? (c === "marcar" ? EJEMPLO : l.grafo) : EJEMPLO;
  };
  const [g, setG] = createSignal<Grafo>(primero());
  const [s, setS] = createSignal(g().vertices[0]!);
  const [marcar, setMarcar] = createSignal<Marcar>("al-sacar");
  const [error, setError] = createSignal("");

  const pasosDe = (): PasoAncho[] => {
    if (c === "ancho") return trazarAncho(g(), s());
    const orden = finalDe(g(), s()).atendidos;
    const pasos =
      c === "marcar"
        ? trazarBfs(g(), s(), {
            marcar: marcar(),
            detalle: "vertice",
            preguntarEn: orden.slice(2, 3),
          })
        : c === "capas"
          ? trazarBfs(g(), s(), {
              detalle: "vertice",
              preguntarEn: orden.slice(1, 2),
            })
          : trazarBfs(g(), s(), {
              preguntarEn: orden.slice(1, c === "cola" ? 3 : 2),
            });
    return pasos.map((p) => ({ ...p, capaMayor: 0 }));
  };
  const r = usarPasos(
    () => raiz,
    () => pasosDe(),
  );
  const paso = r.paso;
  const capacidad = createMemo(() =>
    Math.max(...r.pasos().map((p) => p.cola.length)),
  );
  const enCola = (id: string) => paso().cola.some((e) => e.id === id);
  const real = createMemo(() => finalDe(g(), s()).dist);
  const acabo = () => paso().fase === "fin";
  const malas = () =>
    g().vertices.filter((v) => acabo() && paso().dist[v] !== real()[v]);

  const vertice = (id: string): EstadoVertice => {
    const p = paso();
    const d = p.dist[id];
    const nuevo = p.fase === "descubre" && id === p.v;
    return {
      tono: malas().includes(id)
        ? "alerta"
        : id === p.u
          ? "foco"
          : enCola(id)
            ? "espera"
            : p.atendidos.includes(id)
              ? "hecho"
              : acabo()
                ? "apagado"
                : "normal",
      nota: d === null || d === undefined ? undefined : String(d),
      resaltado: nuevo,
      detalle: d === null ? "sin descubrir" : `distancia ${d}`,
    };
  };
  const arista = (a: Arista): EstadoArista => {
    const p = paso();
    if (p.v && marcaDe(a, p.u, p.v))
      return {
        tono: p.fase === "descubre" ? "foco" : "normal",
        resaltada: true,
      };
    if (p.padre[a.b] === a.a || p.padre[a.a] === a.b) return { tono: "hecha" };
    return {};
  };

  const lanzar = () => {
    flush();
    r.cargar(pasosDe());
  };
  const elegirOrigen = (v: string) => {
    setS(v);
    lanzar();
  };
  const enviar = (texto: string) => {
    const l = leerAristas(texto, LEER);
    if (!l.ok) return setError(l.error);
    setError("");
    setG(texto === aTexto(EJEMPLO) ? EJEMPLO : l.grafo);
    setS(l.grafo.vertices[0]!);
    lanzar();
  };

  const bloque = () => (c === "marcar" && marcar() === "al-sacar" ? MAL : BIEN);
  const lineas = () =>
    bloque().map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.fases?.includes(paso().fase) ?? false),
    }));

  const franjas = createMemo(() => franjasDe(g(), s()));
  const enCapas = c === "capas";
  const frente = () => paso().cola[0]?.d;
  const final = () => paso().cola.at(-1)?.d;

  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE_RAIZ}>
      <Show when={c === "marcar"}>
        <Selector
          etiqueta="Cuándo se marca un vértice"
          opciones={[
            { id: "al-sacar", nombre: "Al sacarlo (el error)" },
            { id: "al-meter", nombre: "Al meterlo" },
          ]}
          valor={marcar}
          alElegir={(v) => {
            setMarcar(v);
            lanzar();
          }}
        />
      </Show>

      <div class="flex flex-wrap items-stretch gap-2">
        <Show when={c === "cola" || c === "libre"}>
          <Dato
            nombre="u, el que salió"
            valor={paso().u ?? "—"}
            activa={paso().fase === "saca"}
          />
          <Dato
            nombre="v, el que mira"
            valor={paso().v ?? "—"}
            activa={paso().fase === "descubre"}
          />
        </Show>
        <Show when={c === "marcar"}>
          <Dato
            nombre="Entradas a la cola"
            valor={String(paso().entradas)}
            activa={paso().marcar === "al-sacar"}
          />
          <Dato
            nombre="Vértices alcanzables"
            valor={String(finalDe(g(), s()).atendidos.length)}
          />
          <Dato
            nombre="¿dist correctas?"
            valor={
              acabo()
                ? malas().length
                  ? `No: ${malas().join(", ")}`
                  : "Sí"
                : "—"
            }
          />
        </Show>
        <Show when={enCapas}>
          <Dato nombre="d del frente" valor={frente()?.toString() ?? "—"} />
          <Dato nombre="d del final" valor={final()?.toString() ?? "—"} />
          <Dato
            nombre="Diferencia"
            valor={frente() === undefined ? "—" : String(final()! - frente()!)}
            activa
          />
        </Show>
        <Show when={c === "ancho"}>
          <Dato nombre="En la cola" valor={String(paso().cola.length)} activa />
          <Dato nombre="Máximo" valor={String(paso().maxCola)} />
          <Dato nombre="Capa más ancha" valor={String(paso().capaMayor)} />
        </Show>
      </div>

      <DibujoGrafo
        grafo={g}
        descripcion={() =>
          `Grafo de ${g().vertices.length} vértices. ${paso().texto}`
        }
        {...(enCapas
          ? {
              alto: (ancho: number) => altoDeCapas(franjas().capas, ancho, 22),
              colocacion: (caja: Caja) =>
                colocarCapas(franjas().capas, caja).posiciones,
              fondo: (caja: Caja) => (
                <Franjas
                  bandas={colocarCapas(franjas().capas, caja).bandas}
                  fuera={franjas().fuera}
                />
              ),
            }
          : { colocacion: (caja: Caja) => colocacionDe(g())(caja) })}
        vertice={vertice}
        arista={arista}
        alElegirVertice={elegirOrigen}
      />
      <ColaDibujada
        entradas={() => paso().cola}
        capacidad={capacidad}
        texto={(e) => e.id}
        sub={(e) => `d ${e.d}`}
      />
      <Show when={c === "ancho"}>
        <Tamanos valores={() => paso().tamanos} total={g().vertices.length} />
      </Show>
      <Show when={c === "cola" || c === "marcar" || c === "libre"}>
        <TablaVertices
          nombre="dist"
          filas={() =>
            g().vertices.map((v) => ({
              id: v,
              valor: paso().dist[v]?.toString() ?? "nada",
              activa: paso().fase === "descubre" && v === paso().v,
            }))
          }
        />
      </Show>
      <p class="m-0 type-caption text-muted-foreground">
        Borde dorado: espera en la cola. Relleno gris: ya atendido. Toca un
        vértice para empezar desde él; ahora el origen es {s()}.
      </p>

      <Show when={c === "marcar" || c === "ancho" || c === "libre"}>
        <CampoDatos
          etiqueta="Tu grafo: aristas como a-b, separadas por comas"
          inicial={INICIAL[c]!}
          accion="Recorrer"
          error={error}
          alEnviar={enviar}
          ejemplos={EJEMPLOS[c]!}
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
        <Show when={c === "marcar" && acabo()}>
          <p class="m-0 type-body font-semibold">
            {paso().marcar === "al-sacar"
              ? `Entraron ${paso().entradas} veces para ${paso().atendidos.length} vértices.`
              : `Cada vértice entró una sola vez: ${paso().entradas} entradas.`}
          </p>
        </Show>
      </Lateral>
    </div>
  );
}

function Tamanos(props: { valores: () => readonly number[]; total: number }) {
  const ALTO = 72;
  const mayor = () => Math.max(1, ...props.valores());
  return (
    <svg
      role="img"
      aria-label={`Tamaño de la cola tras cada salida: ${props.valores().join(", ")}.`}
      viewBox={`0 0 ${props.total * 24} ${ALTO}`}
      preserveAspectRatio="xMinYMid meet"
      class="block h-[72px] w-full text-foreground"
    >
      <For each={props.valores()} keyed={false}>
        {(v, k) => (
          <g>
            <rect
              x={k * 24 + 3}
              y={ALTO - 20 - (v() / mayor()) * (ALTO - 28)}
              width={18}
              height={(v() / mayor()) * (ALTO - 28)}
              rx="3"
              class="fill-gold/60"
            />
            <text
              x={k * 24 + 12}
              y={ALTO - 6}
              text-anchor="middle"
              class="fill-muted-foreground font-mono text-[12px]"
            >
              {v()}
            </text>
          </g>
        )}
      </For>
    </svg>
  );
}

const CODIGO_PRUEBA = [
  "# lo que se demuestra",
  "dist[v] = menor número de aristas de s a v",
  "",
  "# el invariante de la cola",
  "d del frente ≤ … ≤ d del final ≤ d del frente + 1",
];

const MAX_ARISTAS = 16;

function Prueba() {
  let raiz: HTMLDivElement | undefined;
  const s = "0";
  const [g, setG] = createSignal<Grafo>(EJEMPLO);
  const [marcado, setMarcado] = createSignal<string>();
  const [aviso, setAviso] = createSignal("");
  const r = usarPasos(
    () => raiz,
    () => trazarPrueba(EJEMPLO, s),
  );
  const paso = r.paso;
  const franjas = createMemo(() => franjasDe(g(), s));

  const cambiar = (nuevo: Grafo) => {
    const donde = r.i();
    const pasos = trazarPrueba(nuevo, s);
    setG(nuevo);
    r.cargar(pasos);
    r.irA(Math.min(donde, pasos.length - 1));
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
  const vertice = (id: string): EstadoVertice => ({
    tono:
      id === marcado() || id === paso().u
        ? "foco"
        : id === paso().v
          ? paso().fase === "supon"
            ? "alerta"
            : "espera"
          : "normal",
    detalle: id === marcado() ? "elegido" : "",
    resaltado: id === marcado(),
  });
  const arista = (a: Arista): EstadoArista =>
    enCamino(a, paso().camino) ? { tono: "foco", resaltada: true } : {};
  const lineas = () =>
    CODIGO_PRUEBA.map((texto) => ({
      texto,
      activa: texto.startsWith("dist[v]"),
    }));

  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE_RAIZ}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre="Aristas que saltan una capa"
          valor={String(paso().saltan)}
          activa
        />
        <Dato nombre="Aristas" valor={String(g().aristas.length)} />
        <Dato nombre="dist comprobadas" valor={String(paso().comprobados)} />
      </div>
      <DibujoGrafo
        grafo={g}
        alto={(ancho) => altoDeCapas(franjas().capas, ancho, 22)}
        colocacion={(caja) => colocarCapas(franjas().capas, caja).posiciones}
        fondo={(caja) => (
          <Franjas
            bandas={colocarCapas(franjas().capas, caja).bandas}
            fuera={franjas().fuera}
          />
        )}
        descripcion={() =>
          `Grafo por capas desde ${s}, con ${g().aristas.length} aristas.`
        }
        vertice={vertice}
        arista={arista}
        alElegirVertice={tocar}
        alElegirArista={(a) => {
          setMarcado(undefined);
          cambiar(alternarArista(g(), a.a, a.b));
        }}
      />
      <p role="status" class="m-0 type-caption text-muted-foreground">
        {aviso() ||
          (marcado() === undefined
            ? "Toca dos vértices para unirlos, o una arista para quitarla."
            : `Elegiste ${marcado()}: ahora toca el otro.`)}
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

const CODIGO_PADRES: { texto: string; fases?: readonly string[] }[] = [
  { texto: "función camino(padre, s, t):" },
  { texto: "    c ← [t]", fases: ["sube"] },
  { texto: "    mientras t ≠ s:", fases: ["sube"] },
  { texto: "        t ← padre[t]", fases: ["sube"] },
  { texto: "        si t = nada: devolver nada", fases: ["nada"] },
  { texto: "        agregar t a c", fases: ["sube"] },
  { texto: "    devolver c invertido", fases: ["invierte"] },
];

function Padres() {
  let raiz: HTMLDivElement | undefined;
  const s = "0";
  const [t, setT] = createSignal("5");
  const r = usarPasos(
    () => raiz,
    () => trazarPadres(EJEMPLO, s, "5"),
  );
  const paso = r.paso;
  const flechaDe = (a: Arista) => {
    if (!paso().arbol) return undefined;
    if (paso().padre[a.b] === a.a) return "b-a" as const;
    if (paso().padre[a.a] === a.b) return "a-b" as const;
    return undefined;
  };
  const arista = (a: Arista): EstadoArista => {
    const flecha = flechaDe(a);
    if (enCamino(a, paso().subida))
      return { tono: "foco", resaltada: true, flecha };
    if (flecha) return { tono: "hecha", flecha };
    return paso().arbol ? { tono: "apagada" } : {};
  };
  const vertice = (id: string): EstadoVertice => {
    const d = paso().dist[id];
    const sube = paso().subida;
    return {
      tono:
        id === sube.at(-1)
          ? "foco"
          : sube.includes(id)
            ? "espera"
            : d === null
              ? "apagado"
              : "normal",
      nota: d === null || d === undefined ? undefined : String(d),
      resaltado: id === sube.at(-1),
    };
  };
  const lineas = () =>
    CODIGO_PADRES.map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.fases?.includes(paso().fase) ?? false),
    }));
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE_RAIZ}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="Destino" valor={t()} />
        <Dato
          nombre={paso().camino.length ? "Camino" : "Lista, desde el destino"}
          valor={
            (paso().camino.length ? paso().camino : paso().subida).join(", ") ||
            "—"
          }
          activa={paso().fase === "invierte"}
        />
      </div>
      <DibujoGrafo
        grafo={() => EJEMPLO}
        colocacion={colocacionDe(EJEMPLO)}
        descripcion={() => paso().texto}
        vertice={vertice}
        arista={arista}
        alElegirVertice={(v) => {
          setT(v);
          r.cargar(trazarPadres(EJEMPLO, s, v));
        }}
      />
      <Show when={paso().arbol}>
        <TablaVertices
          nombre="padre"
          filas={() =>
            EJEMPLO.vertices.map((v) => ({
              id: v,
              valor: paso().padre[v] ?? "nada",
              activa: paso().subida.at(-2) === v,
            }))
          }
        />
      </Show>
      <p class="m-0 type-caption text-muted-foreground">
        Toca un vértice para elegir otro destino.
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

export default function EscenaOnda(props: { capitulo: Capitulo }) {
  const c = props.capitulo;
  return (
    <Switch fallback={<Corrida capitulo={c as CapituloCorrida} />}>
      <Match when={c === "onda"}>
        <Frente />
      </Match>
      <Match when={c === "prueba"}>
        <Prueba />
      </Match>
      <Match when={c === "padres"}>
        <Padres />
      </Match>
    </Switch>
  );
}
