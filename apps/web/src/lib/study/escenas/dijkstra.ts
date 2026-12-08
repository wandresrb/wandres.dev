import {
  aTexto,
  aristaEntre,
  comparar,
  leerAristas,
  listaDeAdyacencia,
  type Arista,
  type Grafo,
} from "./alg-grafo";
import type { Pregunta } from "./alg-pregunta";
import {
  caminosSimples,
  compararPesos,
  contarCaminosRejilla,
  miles,
  type Ruta,
} from "./bfs";

function fijo(texto: string): Grafo {
  const l = leerAristas(texto, { dirigido: true, pesos: "si" });
  if (!l.ok) throw new Error(l.error);
  return l.grafo;
}

export const MAPA = fijo("0->1 4, 0->2 1, 2->1 2, 1->3 1, 2->3 5, 3->4 3, 5");

export const REJILLA_MAPA: Record<string, readonly [number, number]> = {
  "0": [0, 1],
  "1": [1, 0],
  "2": [1, 2],
  "3": [2, 0],
  "4": [3, 0],
  "5": [3, 2],
};

export const trampaCon = (peso: number) => fijo(`0->1 2, 0->2 5, 2->1 ${peso}`);

export const TRAMPA = trampaCon(-4);

export const esTrampa = (g: Grafo) =>
  aTexto(g).startsWith("0->1 2, 0->2 5, 2->1 ");

export const REJILLA_TRAMPA: Record<string, readonly [number, number]> = {
  "0": [0, 1],
  "1": [2, 1],
  "2": [1, 0],
};

export const PRUEBA = fijo(
  "0->1 1, 0->2 3, 0->3 5, 1->3 5, 1->4 3, 3->2 0, 4->2 1",
);

export const REJILLA_PRUEBA: Record<string, readonly [number, number]> = {
  "0": [0, 1],
  "1": [1, 0],
  "3": [1, 2],
  "4": [2, 0],
  "2": [3, 1],
};

export const num = (x: number) => (x < 0 ? `−${-x}` : String(x));

export const verD = (x: number | null | undefined) =>
  x === null || x === undefined ? "nada" : num(x);

export const par = (e: { d: number; id: string }) => `(${num(e.d)}, ${e.id})`;

const pesoDe = (g: Grafo, u: string, v: string) =>
  aristaEntre(g, u, v)?.peso ?? 1;

const enOrden = (opciones: readonly string[]) =>
  [...new Set(opciones)].sort((a, b) =>
    a.localeCompare(b, "es", { numeric: true }),
  );

export interface Distancias {
  d: Readonly<Record<string, number | null>>;
  ciclo: boolean;
}

export function distanciasReales(g: Grafo, s: string): Distancias {
  const ady = listaDeAdyacencia(g);
  const d: Record<string, number | null> = Object.fromEntries(
    g.vertices.map((v) => [v, null]),
  );
  d[s] = 0;
  const ronda = () => {
    let cambio = false;
    for (const u of g.vertices) {
      const du = d[u];
      if (du === null || du === undefined) continue;
      for (const v of ady.get(u)!) {
        const suma = du + pesoDe(g, u, v);
        const dv = d[v] ?? null;
        if (dv === null || suma < dv) {
          d[v] = suma;
          cambio = true;
        }
      }
    }
    return cambio;
  };
  for (let k = 1; k < g.vertices.length; k += 1) if (!ronda()) break;
  return { d, ciclo: ronda() };
}

export interface Entrada {
  n: number;
  id: string;
  d: number;
}

export const menorEntrada = (a: Entrada, b: Entrada) =>
  a.d - b.d || comparar(a.id, b.id) || a.n - b.n;

export interface Salida extends Entrada {
  vieja: boolean;
  mejoras: readonly string[];
}

export type FaseDijkstra =
  | "inicio"
  | "elige"
  | "saca"
  | "vieja"
  | "mira"
  | "mejora"
  | "no-mejora"
  | "bloqueada"
  | "reabre"
  | "atendido"
  | "fin";

export interface PasoDijkstra {
  fase: FaseDijkstra;
  origen: string;
  u?: string | undefined;
  v?: string | undefined;
  w?: number | undefined;
  suma?: number | undefined;
  fuera?: Entrada | undefined;
  cola: readonly Entrada[];
  d: Readonly<Record<string, number | null>>;
  padre: Readonly<Record<string, string | null>>;
  fijados: readonly Entrada[];
  frente: number | null;
  salidas: readonly Salida[];
  entradas: number;
  relajadas: number;
  mejorados: readonly string[];
  fijadosMal: readonly string[];
  malas: readonly string[];
  retrocede: boolean;
  texto: string;
  pregunta?: Pregunta | undefined;
}

export interface OpcionesDijkstra {
  cola?: "perezoso" | "disminuir";
  marca?: boolean;
  detalle?: "arista" | "salida";
  tope?: number;
  preguntas?: {
    salidas?: readonly number[];
    vieja?: boolean;
    relajar?: readonly number[];
  };
}

const TOPE = 40;

export function trazarDijkstra(
  g: Grafo,
  s: string,
  opciones: OpcionesDijkstra = {},
): PasoDijkstra[] {
  const {
    cola: modo = "perezoso",
    marca = false,
    detalle = "arista",
    tope = TOPE,
    preguntas = {},
  } = opciones;
  const fino = detalle === "arista";
  const ady = listaDeAdyacencia(g);
  const reales = distanciasReales(g, s);
  const d: Record<string, number | null> = Object.fromEntries(
    g.vertices.map((v) => [v, null]),
  );
  const padre: Record<string, string | null> = Object.fromEntries(
    g.vertices.map((v) => [v, null]),
  );
  const cola: Entrada[] = [];
  const fijados: Entrada[] = [];
  const salidas: { s: Omit<Salida, "mejoras">; mejoras: string[] }[] = [];
  const pasos: PasoDijkstra[] = [];
  let entradas = 0;
  let relajadas = 0;
  let frente: number | null = null;
  let mejorados: string[] = [];
  let retrocede = false;
  let preguntoVieja = false;

  const fijadosMal = () =>
    reales.ciclo
      ? []
      : fijados.filter((e) => d[e.id] !== reales.d[e.id]).map((e) => e.id);
  const foto = (
    fase: FaseDijkstra,
    texto: string,
    extra: Partial<PasoDijkstra> = {},
  ) =>
    pasos.push({
      fase,
      origen: s,
      cola: cola.map((e) => ({ ...e })),
      d: { ...d },
      padre: { ...padre },
      fijados: fijados.map((e) => ({ ...e })),
      frente,
      salidas: salidas.map((x) => ({ ...x.s, mejoras: [...x.mejoras] })),
      entradas,
      relajadas,
      mejorados: [...mejorados],
      fijadosMal: fijadosMal(),
      malas: [],
      retrocede,
      texto,
      ...extra,
    });
  const meter = (id: string) => {
    cola.push({ n: entradas, id, d: d[id]! });
    entradas += 1;
    cola.sort(menorEntrada);
  };
  const quienSale = (): Pregunta => ({
    texto:
      modo === "perezoso"
        ? "¿Qué entrada sale ahora de la cola?"
        : "¿A qué vértice le toca ahora?",
    opciones: enOrden(
      cola.slice(0, 4).map((e) => (modo === "perezoso" ? par(e) : e.id)),
    ),
    respuesta: modo === "perezoso" ? par(cola[0]!) : cola[0]!.id,
    pista:
      "Sale la de menor distancia, la que está más a la izquierda en la regla. Si empatan, la del vértice menor.",
  });
  const cuantoQueda = (
    u: string,
    v: string,
    w: number,
    final: number,
  ): Pregunta => ({
    texto: `d[${u}] = ${verD(d[u])}, el peso es ${num(w)} y d[${v}] = ${verD(d[v])}. ¿Cuánto vale d[${v}] después de mirar esta arista?`,
    opciones: enOrden([d[u]! + w, d[v], d[u]! + w + 1].map((x) => verD(x))),
    respuesta: verD(final),
    pista: marca
      ? "Solo cambia si mejora de forma estricta, y lo fijado no se toca."
      : "Solo cambia si d[u] + w es estrictamente menor que lo que ya hay.",
  });

  d[s] = 0;
  meter(s);
  foto(
    "inicio",
    `d[${s}] = 0: el origen está a 0 minutos de sí mismo. El resto queda en nada.`,
  );

  let cortada = false;
  while (cola.length) {
    if (salidas.length >= tope) {
      cortada = true;
      break;
    }
    const k = salidas.length;
    if (preguntas.salidas?.includes(k) && cola.length > 1)
      foto(
        "elige",
        modo === "perezoso"
          ? "Sale la entrada de menor distancia."
          : "Toca el no fijado con el menor d.",
        { pregunta: quienSale() },
      );
    const e = cola.shift()!;
    const u = e.id;
    const vieja = e.d > d[u]!;
    const salida = { s: { ...e, vieja }, mejoras: [] as string[] };
    salidas.push(salida);
    mejorados = [];
    if (vieja) {
      if (preguntas.vieja && !preguntoVieja) {
        preguntoVieja = true;
        foto("saca", `Sale ${par(e)}, y d[${u}] ya es ${num(d[u]!)}.`, {
          u,
          fuera: e,
          pregunta: {
            texto: `Salió ${par(e)}, pero d[${u}] ya vale ${num(d[u]!)}. ¿Qué haces con esta entrada?`,
            opciones: ["Descartarla", "Relajar sus aristas"],
            respuesta: "Descartarla",
            pista:
              "Es una distancia peor que la que ya conoces: relajar con ella no puede mejorar nada.",
          },
        });
      }
      foto(
        "vieja",
        `${par(e)} es vieja: ${num(e.d)} > d[${u}] = ${num(d[u]!)}. Se descarta sin hacer nada.`,
        { u, fuera: e },
      );
      continue;
    }

    fijados.push(e);
    retrocede = frente !== null && e.d < frente;
    frente = e.d;
    if (fino)
      foto(
        "saca",
        `Sale ${par(e)}. Es la de menor distancia y está vigente: ${u} queda fijado con d = ${num(e.d)}.`,
        { u, fuera: e },
      );
    retrocede = false;

    for (const v of ady.get(u)!) {
      const w = pesoDe(g, u, v);
      const suma = e.d + w;
      const antes = d[v] ?? null;
      const mejoraria = antes === null || suma < antes;
      const yaFijado = fijados.some((x) => x.id === v);
      const cambia = mejoraria && !(yaFijado && marca);
      const rel = { u, v, w, suma };
      if (preguntas.relajar?.includes(relajadas))
        foto("mira", `Mira la arista ${u}→${v}.`, {
          ...rel,
          pregunta: cuantoQueda(u, v, w, cambia ? suma : antes!),
        });
      relajadas += 1;
      if (!cambia) {
        if (fino)
          foto(
            mejoraria ? "bloqueada" : "no-mejora",
            mejoraria
              ? `${u}→${v}: ${num(e.d)} + (${num(w)}) = ${num(suma)} mejoraría d[${v}] = ${verD(antes)}, pero ${v} ya está fijado y lo fijado no se toca.`
              : `${u}→${v}: ${num(e.d)} + ${num(w)} = ${num(suma)} no mejora d[${v}] = ${verD(antes)}. No se mete nada.`,
            rel,
          );
        continue;
      }
      d[v] = suma;
      padre[v] = u;
      mejorados.push(v);
      salida.mejoras.push(`d[${v}] = ${num(suma)}`);
      if (yaFijado) {
        fijados.splice(
          fijados.findIndex((x) => x.id === v),
          1,
        );
        meter(v);
        if (fino)
          foto(
            "reabre",
            `${u}→${v}: ${num(e.d)} + (${num(w)}) = ${num(suma)} mejora d[${v}], que ya estaba fijado. Se reabre: fijado no significaba definitivo.`,
            rel,
          );
        continue;
      }
      const dentro = cola.find((x) => x.id === v);
      if (modo === "disminuir" && dentro) {
        dentro.d = suma;
        cola.sort(menorEntrada);
      } else meter(v);
      if (fino)
        foto(
          "mejora",
          modo === "disminuir" && antes !== null
            ? `${u}→${v}: ${num(e.d)} + ${num(w)} = ${num(suma)} mejora a ${verD(antes)}. La entrada de ${v} se mueve a su nuevo lugar.`
            : antes === null
              ? `${u}→${v}: d[${v}] era nada, ahora ${num(suma)}. padre[${v}] = ${u}, y entra ${par({ d: suma, id: v })}.`
              : `${u}→${v}: ${num(e.d)} + ${num(w)} = ${num(suma)} mejora a ${verD(antes)}. Entra ${par({ d: suma, id: v })} y la entrada vieja se queda dentro.`,
          rel,
        );
    }
    if (!fino)
      foto(
        "atendido",
        `Sale ${par(e)} y ${u} queda fijado. ${
          salida.mejoras.length
            ? `Relaja sus aristas: ${salida.mejoras.join(", ")}.`
            : ady.get(u)!.length
              ? "Sus aristas no mejoran nada."
              : "No tiene aristas."
        }`,
        { u, fuera: e },
      );
  }

  mejorados = [];
  const malas = reales.ciclo
    ? []
    : g.vertices.filter((v) => d[v] !== reales.d[v]);
  const fuera = g.vertices.filter((v) => d[v] === null);
  foto(
    "fin",
    cortada
      ? `Tras ${tope} salidas la cola sigue llena. Un ciclo que resta baja las distancias en cada vuelta, y esto nunca terminaría.`
      : reales.ciclo
        ? `Terminó, pero un ciclo que resta se alcanza desde ${s}: la distancia real ni siquiera existe, y d no vale.`
        : malas.length
          ? `La cola se vació sin ningún aviso, pero d[${malas[0]}] = ${verD(d[malas[0]!])} y la distancia real es ${verD(reales.d[malas[0]!])}.`
          : fuera.length
            ? `La cola se vació. ${fuera.join(" y ")} ${fuera.length === 1 ? "sigue" : "siguen"} en nada: ninguna arista lleva hasta ahí desde ${s}.`
            : `La cola se vació: todos los vértices tienen su distancia desde ${s}.`,
    { malas },
  );
  return pasos;
}

export const finalDe = (g: Grafo, s: string) => trazarDijkstra(g, s).at(-1)!;

export function caminoDe(
  padre: Readonly<Record<string, string | null>>,
  s: string,
  t: string,
): string[] {
  const camino = [t];
  const vistos = new Set(camino);
  while (camino[0] !== s) {
    const p = padre[camino[0]!];
    if (!p || vistos.has(p)) return [];
    camino.unshift(p);
    vistos.add(p);
  }
  return camino;
}

export const pesoDeCamino = (g: Grafo, c: readonly string[]) =>
  c.slice(1).reduce((n, v, k) => n + pesoDe(g, c[k]!, v), 0);

export function extender(
  g: Grafo,
  ruta: readonly string[],
  v: string,
): string[] | null {
  const u = ruta.at(-1)!;
  if (ruta.includes(v)) return null;
  return listaDeAdyacencia(g).get(u)!.includes(v) ? [...ruta, v] : null;
}

export interface PasoRutas {
  fase: "inicio" | "bfs" | "reto" | "barato" | "explosion";
  resaltar: readonly string[];
  bfs: Ruta;
  barato: Ruta;
  total: number;
  texto: string;
  pregunta?: Pregunta | undefined;
}

export function trazarRutas(g: Grafo, s: string, t: string): PasoRutas[] {
  const { bfs, barato } = compararPesos(g, s, t);
  if (!bfs || !barato) throw new Error(`no hay camino de ${s} a ${t}`);
  const todas = caminosSimples(g, s, t);
  const comun = { bfs, barato, total: todas.length };
  const pesos = [...new Set(todas.map((c) => pesoDeCamino(g, c)))];
  return [
    {
      ...comun,
      fase: "inicio",
      resaltar: [],
      texto: `Cada círculo es un cruce, cada flecha una calle de un solo sentido y cada número sus minutos. Toca cruces, desde el ${s}, y traza una ruta hasta el ${t}.`,
    },
    {
      ...comun,
      fase: "bfs",
      resaltar: bfs.camino,
      texto: `BFS busca el camino con menos aristas: ${bfs.camino.join(", ")}. Son ${bfs.tramos} calles y ${bfs.minutos} minutos.`,
    },
    {
      ...comun,
      fase: "reto",
      resaltar: [],
      texto: `Hay ${todas.length} rutas de ${s} a ${t}. Prueba las que te falten.`,
      pregunta: {
        texto: `Prueba rutas en el mapa. ¿Cuántos minutos cuesta la más barata de ${s} a ${t}?`,
        opciones: enOrden(pesos.map(String)),
        respuesta: String(barato.minutos),
        pista: "Traza cada ruta y mira la suma en Minutos.",
      },
    },
    {
      ...comun,
      fase: "barato",
      resaltar: barato.camino,
      texto: `La más barata es ${barato.camino.join(", ")}: ${barato.tramos} calles y ${barato.minutos} minutos. Tiene más calles que la de BFS y cuesta ${bfs.minutos - barato.minutos} menos.`,
    },
    {
      ...comun,
      fase: "explosion",
      resaltar: [],
      texto: `Aquí bastó probar ${todas.length}. En una rejilla de 4 × 4 cruces hay ${miles(contarCaminosRejilla(4))} caminos entre dos esquinas, y en una de 5 × 5, ${miles(contarCaminosRejilla(5))}. Probarlos todos no es opción.`,
    },
  ];
}

export interface Libreta {
  d: Readonly<Record<string, number | null>>;
  relajadas: number;
  mejoras: number;
}

export const libretaInicial = (g: Grafo, s: string): Libreta => ({
  d: { ...Object.fromEntries(g.vertices.map((v) => [v, null])), [s]: 0 },
  relajadas: 0,
  mejoras: 0,
});

export type Efecto = "mejora" | "no-mejora" | "sin-camino";

export interface Relajo {
  libreta: Libreta;
  efecto: Efecto;
  suma: number | null;
  antes: number | null;
}

export function relajarArista(lib: Libreta, a: Arista): Relajo {
  const du = lib.d[a.a] ?? null;
  const antes = lib.d[a.b] ?? null;
  if (du === null)
    return { libreta: lib, efecto: "sin-camino", suma: null, antes };
  const suma = du + (a.peso ?? 1);
  const mejora = antes === null || suma < antes;
  return {
    libreta: {
      d: mejora ? { ...lib.d, [a.b]: suma } : lib.d,
      relajadas: lib.relajadas + 1,
      mejoras: lib.mejoras + (mejora ? 1 : 0),
    },
    efecto: mejora ? "mejora" : "no-mejora",
    suma,
    antes,
  };
}

export const textoDe = (a: Arista, r: Relajo) => {
  const du = r.libreta.d[a.a] ?? null;
  const flecha = `${a.a}→${a.b}`;
  const peso = num(a.peso ?? 1);
  if (r.efecto === "sin-camino")
    return `${flecha}: d[${a.a}] es nada. Todavía no conoces ningún camino hasta ${a.a}, así que no hay nada que sumar.`;
  if (r.efecto === "no-mejora")
    return `${flecha}: ${verD(du)} + ${peso} = ${verD(r.suma)} no es menor que d[${a.b}] = ${verD(r.antes)}. No cambia nada.`;
  return r.antes === null
    ? `${flecha}: d[${a.b}] era nada. Ahora conoces un camino de ${verD(r.suma)}: d[${a.b}] ← ${verD(r.suma)}.`
    : `${flecha}: ${verD(du)} + ${peso} = ${verD(r.suma)} es menor que ${verD(r.antes)}. d[${a.b}] ← ${verD(r.suma)}.`;
};

export interface PasoGuion {
  libreta: Libreta;
  arista?: Arista | undefined;
  efecto?: Efecto | undefined;
  du?: number | null | undefined;
  suma?: number | null | undefined;
  texto: string;
  pregunta?: Pregunta | undefined;
}

export function trazarGuion(
  g: Grafo,
  s: string,
  guion: readonly (readonly [string, string])[],
  preguntarEn: readonly number[],
): PasoGuion[] {
  let libreta = libretaInicial(g, s);
  const pasos: PasoGuion[] = [
    {
      libreta,
      texto: `Tu libreta d guarda la mejor distancia conocida. Al principio solo sabes d[${s}] = 0; lo demás es nada: todavía no conoces ningún camino.`,
    },
  ];
  guion.forEach(([u, v], k) => {
    const arista = aristaEntre(g, u, v)!;
    const du = libreta.d[u] ?? null;
    const r = relajarArista(libreta, arista);
    if (preguntarEn.includes(k))
      pasos.push({
        libreta,
        arista,
        du,
        texto: `Mira la arista ${u}→${v}.`,
        pregunta: {
          texto: `d[${u}] = ${verD(du)}, el peso es ${num(arista.peso!)} y d[${v}] = ${verD(r.antes)}. ¿Cuánto vale d[${v}] después de relajar?`,
          opciones: enOrden(
            [r.suma, r.antes, (du ?? 0) + 1].map((x) => verD(x)),
          ),
          respuesta: verD(r.efecto === "mejora" ? r.suma : r.antes),
          pista: "Compara d[u] + w con lo que ya hay, y quédate con el menor.",
        },
      });
    libreta = r.libreta;
    pasos.push({
      libreta,
      arista,
      efecto: r.efecto,
      du,
      suma: r.suma,
      texto: textoDe(arista, r),
    });
  });
  pasos.push({
    libreta,
    texto:
      "Relajar nunca empeora nada, y cada d es el peso de un camino que existe. Lo difícil es el orden: 0→1 se relajó antes de tiempo y hubo que corregirlo.",
  });
  return pasos;
}

export interface PasoVuelta {
  fase: "arbol" | "sube" | "invierte" | "nada";
  d: Readonly<Record<string, number | null>>;
  padre: Readonly<Record<string, string | null>>;
  subida: readonly string[];
  camino: readonly string[];
  suma: number;
  texto: string;
  pregunta?: Pregunta | undefined;
}

export function historiaDePadre(g: Grafo, s: string, v: string): string[] {
  const valores: string[] = [];
  for (const p of trazarDijkstra(g, s)) {
    const x = p.padre[v];
    if (x && valores.at(-1) !== x) valores.push(x);
  }
  return valores;
}

export function trazarVuelta(g: Grafo, s: string, t: string): PasoVuelta[] {
  const { d, padre } = finalDe(g, s);
  const comun = { d, padre, subida: [], camino: [], suma: 0 };
  const disputado = g.vertices.find((v) => historiaDePadre(g, s, v).length > 1);
  const pasos: PasoVuelta[] = [];
  const arbol =
    "d dice cuánto cuesta llegar, pero no por dónde. Para eso, cada mejora anota padre[v]: el vértice desde el que se consiguió.";
  if (disputado) {
    const historia = historiaDePadre(g, s, disputado);
    pasos.push({
      ...comun,
      fase: "arbol",
      texto: arbol,
      pregunta: {
        texto: `padre[${disputado}] empezó en ${historia[0]}, y después d[${disputado}] mejoró. ¿Cuánto vale al final?`,
        opciones: enOrden([...historia, s]),
        respuesta: historia.at(-1)!,
        pista:
          "padre se reescribe cada vez que d mejora, no solo la primera vez.",
      },
    });
  }
  pasos.push({
    ...comun,
    fase: "arbol",
    texto: disputado
      ? `Por eso padre[${disputado}] terminó en ${padre[disputado]}. Cada flecha gruesa apunta hacia su padre. El camino se lee al revés, desde el destino.`
      : arbol,
  });
  if (d[t] === null) {
    pasos.push({
      ...comun,
      fase: "nada",
      subida: [t],
      texto: `padre[${t}] = nada, y ${t} no es el origen: no hay camino hasta ahí.`,
    });
    return pasos;
  }
  const subida = [t];
  let suma = 0;
  pasos.push({
    ...comun,
    fase: "sube",
    subida: [...subida],
    texto:
      t === s
        ? `${t} es el origen: el camino es solo ${t}.`
        : `Empieza en el destino, ${t}, que está en ${verD(d[t])} en la regla.`,
  });
  while (subida.at(-1) !== s) {
    const v = subida.at(-1)!;
    const p = padre[v]!;
    const w = pesoDe(g, p, v);
    suma += w;
    subida.push(p);
    pasos.push({
      ...comun,
      fase: "sube",
      subida: [...subida],
      suma,
      texto: `padre[${v}] = ${p}. La arista ${p}→${v} pesa ${num(w)}: de ${verD(d[v])} vuelves a ${verD(d[p])}.`,
    });
  }
  const camino = [...subida].reverse();
  pasos.push({
    ...comun,
    fase: "invierte",
    subida: [...subida],
    camino,
    suma,
    texto: `Invertida, la lista es el camino: ${camino.join(", ")}. Sus pesos suman ${num(suma)}, que es d[${t}]. Cada vértice guardó un solo número, y con eso sale el camino entero.`,
  });
  return pasos;
}

export interface PasoPrueba {
  fase: "momento" | "cruce" | "cierre";
  v: string;
  d: Readonly<Record<string, number | null>>;
  fijados: readonly string[];
  camino: readonly string[];
  x?: string | undefined;
  y?: string | undefined;
  hastaY?: number | undefined;
  total?: number | undefined;
  texto: string;
  pregunta?: Pregunta | undefined;
}

export function trazarPrueba(g: Grafo, s: string, v: string): PasoPrueba[] {
  const pasos = trazarDijkstra(g, s, { detalle: "salida" });
  const donde = pasos.findIndex((p) => p.fase === "atendido" && p.u === v);
  const antes = pasos[donde - 1]!;
  const { d } = antes;
  const dv = d[v]!;
  const fijados = antes.fijados.map((e) => e.id);
  const mejor = caminoDe(pasos.at(-1)!.padre, s, v).join();
  const otros = caminosSimples(g, s, v).filter((c) => c.join() !== mejor);
  const comun = { v, d, fijados };
  const salida: PasoPrueba[] = [
    {
      ...comun,
      fase: "momento",
      camino: [],
      texto: `Están fijados ${fijados.join(" y ")}. El no fijado más cercano es ${v}, con d = ${dv}. Afirmación: ${v} ya no puede mejorar. Supón que existe un camino más barato.`,
    },
  ];
  otros.forEach((camino, k) => {
    const i = camino.findIndex((u) => !fijados.includes(u));
    const x = camino[i - 1]!;
    const y = camino[i]!;
    const hastaY = pesoDeCamino(g, camino.slice(0, i + 1));
    const total = pesoDeCamino(g, camino);
    salida.push({
      ...comun,
      fase: "cruce",
      camino,
      x,
      y,
      hastaY,
      total,
      texto: `${camino.join(", ")} empieza en lo fijado y en algún punto sale: cruza de ${x} a ${y}. Como ${x} está fijado, ya relajó esa arista, así que d[${y}] = ${verD(d[y])} no pasa de ${hastaY}. Y ${v} va antes que ${y}: ${dv} ≤ ${verD(d[y])}. El resto suma ${num(total - hastaY)}.`,
      ...(k === 1
        ? {
            pregunta: {
              texto: `Este camino sale de lo fijado hacia ${y}, con d[${y}] = ${verD(d[y])}. ¿Puede costar menos de ${dv} en total?`,
              opciones: ["Sí, si lo que falta es corto", "No"],
              respuesta: "No",
              pista: `Ya gastó al menos d[${y}], que es ${verD(d[y])}, y lo que falta no resta.`,
            },
          }
        : {}),
    });
  });
  salida.push({
    ...comun,
    fase: "cierre",
    camino: caminoDe(pasos.at(-1)!.padre, s, v),
    texto: `Ningún camino bajó de ${dv}: los ${otros.length} se comprobaron de verdad. La cadena vale para cualquier grafo, y el único paso que usa una hipótesis es «el resto pesa 0 o más».`,
  });
  return salida;
}

export type TipoCosto = "mapa" | "denso";

export const MARCAS_COSTO = [125, 250, 500, 1000] as const;

function azar(semilla: number) {
  let x = semilla >>> 0;
  return (n: number) => {
    x = (x + 0x6d2b79f5) >>> 0;
    let t = Math.imul(x ^ (x >>> 15), 1 | x);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) % n;
  };
}

type Lista = [number, number][][];

function grafoMapa(V: number, semilla: number): Lista {
  const r = azar(semilla);
  const ady: Lista = Array.from({ length: V }, () => []);
  for (let v = 1; v < V; v += 1) ady[r(v)]!.push([v, 1 + r(100)]);
  for (let k = 0; k < 2 * V + 1; k += 1) {
    const [a, b] = [r(V), r(V)];
    if (a !== b) ady[a]!.push([b, 1 + r(100)]);
  }
  return ady;
}

function grafoDenso(V: number): Lista {
  return Array.from({ length: V }, (_, i) =>
    Array.from({ length: V - i - 1 }, (_, k): [number, number] => {
      const j = i + k + 1;
      return [j, 2 * (j - i) - 1];
    }),
  );
}

export function conHeap(ady: Lista) {
  const d = new Array<number>(ady.length).fill(Infinity);
  const distancia: number[] = [];
  const vertice: number[] = [];
  let ops = 0;
  const menor = (a: number, b: number) => {
    ops += 1;
    return (
      distancia[a]! < distancia[b]! ||
      (distancia[a] === distancia[b] && vertice[a]! < vertice[b]!)
    );
  };
  const cambiar = (a: number, b: number) => {
    [distancia[a], distancia[b]] = [distancia[b]!, distancia[a]!];
    [vertice[a], vertice[b]] = [vertice[b]!, vertice[a]!];
  };
  const push = (x: number, v: number) => {
    distancia.push(x);
    vertice.push(v);
    let i = distancia.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (!menor(i, p)) break;
      cambiar(i, p);
      i = p;
    }
  };
  const pop = () => {
    const par = [distancia[0]!, vertice[0]!] as const;
    const fin = distancia.length - 1;
    cambiar(0, fin);
    distancia.pop();
    vertice.pop();
    let i = 0;
    for (;;) {
      const [a, b] = [2 * i + 1, 2 * i + 2];
      let m = i;
      if (a < fin && menor(a, m)) m = a;
      if (b < fin && menor(b, m)) m = b;
      if (m === i) break;
      cambiar(i, m);
      i = m;
    }
    return par;
  };
  d[0] = 0;
  push(0, 0);
  while (distancia.length) {
    const [x, u] = pop();
    if (x > d[u]!) continue;
    for (const [v, w] of ady[u]!) {
      ops += 1;
      if (x + w < d[v]!) {
        d[v] = x + w;
        push(d[v]!, v);
      }
    }
  }
  return { d, ops };
}

export function conArray(ady: Lista) {
  const V = ady.length;
  const d = new Array<number>(V).fill(Infinity);
  const fijado = new Uint8Array(V);
  let ops = 0;
  d[0] = 0;
  for (;;) {
    let u = -1;
    for (let v = 0; v < V; v += 1) {
      ops += 1;
      if (!fijado[v] && d[v]! < Infinity && (u < 0 || d[v]! < d[u]!)) u = v;
    }
    if (u < 0) break;
    fijado[u] = 1;
    for (const [v, w] of ady[u]!) {
      ops += 1;
      if (d[u]! + w < d[v]!) d[v] = d[u]! + w;
    }
  }
  return { d, ops };
}

export function medirCola(V: number, tipo: TipoCosto, semilla = V) {
  const ady = tipo === "mapa" ? grafoMapa(V, semilla) : grafoDenso(V);
  return {
    V,
    E: ady.reduce((n, l) => n + l.length, 0),
    heap: conHeap(ady).ops,
    array: conArray(ady).ops,
  };
}

export interface PasoCosto {
  hasta: number;
  marcas: readonly number[];
  series: readonly {
    nombre: string;
    valores: readonly number[];
    tono: "heroe" | "base";
  }[];
  V: number;
  E: number;
  heap: number;
  array: number;
  texto: string;
  pregunta?: Pregunta | undefined;
}

export function trazarCosto(tipo: TipoCosto): PasoCosto[] {
  const medidas = MARCAS_COSTO.map((V) => medirCola(V, tipo));
  const series = [
    {
      nombre: "Heap",
      valores: medidas.map((m) => m.heap),
      tono: "heroe" as const,
    },
    {
      nombre: "Array",
      valores: medidas.map((m) => m.array),
      tono: "base" as const,
    },
  ];
  return medidas.map((m, k) => {
    const siguiente = medidas[k + 1];
    const gana = m.heap < m.array ? "heap" : "array";
    return {
      ...m,
      hasta: k + 1,
      marcas: MARCAS_COSTO,
      series,
      texto: `Con ${miles(m.V)} vértices y ${miles(m.E)} aristas: heap, ${miles(m.heap)} operaciones; array, ${miles(m.array)}. Gana el ${gana}.`,
      ...(k === 1 && siguiente && tipo === "mapa"
        ? {
            pregunta: {
              texto: `Si V se duplica, de ${m.V} a ${siguiente.V}, ¿por cuánto se multiplica lo que hace el array?`,
              opciones: ["× 2", "× 4", "× 8"],
              respuesta: "× 4",
              pista: "Busca entre V vértices, y lo hace una vez por vértice.",
            },
          }
        : {}),
    };
  });
}

export interface Pieza<K> {
  clave: K;
  x: number;
  ancho: number;
}

export function carriles<K>(
  piezas: readonly Pieza<K>[],
  hueco = 4,
): Map<K, number> {
  const fines: number[] = [];
  const salida = new Map<K, number>();
  for (const p of [...piezas].sort((a, b) => a.x - b.x)) {
    const inicio = p.x - p.ancho / 2;
    let carril = fines.findIndex((fin) => fin + hueco <= inicio);
    if (carril < 0) carril = fines.length;
    fines[carril] = p.x + p.ancho / 2;
    salida.set(p.clave, carril);
  }
  return salida;
}

export function escalaRegla(
  min: number,
  max: number,
  ancho: number,
  borde: number,
) {
  const rango = Math.max(1, max - min);
  const util = ancho - 2 * borde;
  return (d: number) => borde + ((d - min) / rango) * util;
}

export function marcasRegla(
  min: number,
  max: number,
  pixeles: number,
): number[] {
  const porUnidad = pixeles / Math.max(1, max - min);
  const paso =
    [1, 2, 5, 10, 20, 50, 100].find((p) => p * porUnidad >= 28) ?? 200;
  const marcas: number[] = [];
  for (let m = Math.ceil(min / paso) * paso; m <= max; m += paso)
    marcas.push(m);
  return marcas;
}
