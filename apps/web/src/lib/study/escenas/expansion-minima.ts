import {
  aTexto,
  colocar,
  colocarRejilla,
  comparar,
  leerAristas,
  type Arista,
  type Caja,
  type Grafo,
  type LecturaGrafo,
  type Posiciones,
} from "./alg-grafo";
import type { Pregunta } from "./alg-pregunta";
import { miles } from "./bfs";
import { finalDe } from "./dijkstra";

function fijo(texto: string): Grafo {
  const l = leerAristas(texto, { pesos: "si" });
  if (!l.ok) throw new Error(l.error);
  return l.grafo;
}

export const CIUDADES = fijo(
  "0-1 4, 0-2 1, 1-2 2, 1-3 5, 2-3 8, 2-4 10, 3-4 2, 3-5 6, 4-5 3",
);

export const TRIANGULO = fijo("0-1 2, 0-2 3, 1-2 2");

export const EMPATES = fijo("0-1 5, 0-2 5, 1-2 1, 2-3 2, 3-4 3, 1-4 6, 0-3 7");

export const LEJANA = fijo(
  "1-2 2, 3-4 2, 4-5 3, 0-1 4, 0-2 4, 1-3 5, 3-5 6, 2-3 8, 2-4 10",
);

const REJILLAS = new Map<Grafo, Record<string, readonly [number, number]>>([
  [
    CIUDADES,
    {
      "0": [0, 1],
      "1": [1, 0],
      "2": [1, 2],
      "3": [2, 0],
      "4": [2, 2],
      "5": [3, 1],
    },
  ],
  [
    LEJANA,
    {
      "0": [0, 1],
      "1": [1, 0],
      "2": [1, 2],
      "3": [2, 0],
      "4": [2, 2],
      "5": [3, 1],
    },
  ],
  [TRIANGULO, { "0": [0, 1], "1": [1, 0], "2": [2, 1] }],
  [
    EMPATES,
    { "0": [0, 1], "1": [1, 0], "2": [1, 2], "3": [2, 2], "4": [2, 0] },
  ],
]);

const AIRE = 10;

export const lugaresDe =
  (g: Grafo) =>
  (c: Caja): Posiciones => {
    const rejilla = REJILLAS.get(g);
    const base = { ...c, ancho: c.ancho - 2 * AIRE };
    const lugares = rejilla ? colocarRejilla(rejilla, base) : colocar(g, base);
    return Object.fromEntries(
      Object.entries(lugares).map(([v, p]) => [v, { x: p.x + AIRE, y: p.y }]),
    );
  };

export const altoDe = (g: Grafo) => (ancho: number) =>
  REJILLAS.has(g) ? (ancho < 480 ? 268 : 300) : ancho < 480 ? 320 : 340;

export const LIMITES = {
  pesos: "si",
  pesoMin: 1,
  pesoMax: 99,
  maxVertices: 8,
  maxAristas: 14,
} as const;

export function leerGrafo(
  texto: string,
  maxVertices: number = LIMITES.maxVertices,
): LecturaGrafo {
  const l = leerAristas(texto, { ...LIMITES, maxVertices });
  if (!l.ok) return l;
  if (l.grafo.vertices.length < 2)
    return { ok: false, error: "Hacen falta al menos dos vértices." };
  const trozos = grupos(l.grafo.vertices, l.grafo.aristas);
  if (trozos.length > 1)
    return {
      ok: false,
      error: `Quedan ${trozos.length} trozos sin conexión: ${trozos.map(llaves).join(" y ")}. Ningún árbol los une.`,
    };
  const conocido = [...REJILLAS.keys()].find(
    (k) => aTexto(k) === aTexto(l.grafo),
  );
  return conocido ? { ok: true, grafo: conocido } : l;
}

export const clave = (x: Arista) => `${x.a}|${x.b}`;
export const tramo = (x: Arista) => `${x.a}–${x.b}`;
export const llaves = (vs: readonly string[]) => `{${vs.join(", ")}}`;
export const pesoDe = (aristas: readonly Arista[]) =>
  aristas.reduce((n, x) => n + (x.peso ?? 0), 0);

const conPeso = (x: Arista) => `${tramo(x)}, peso ${x.peso}`;

const tiene = (lista: readonly Arista[], x: Arista) =>
  lista.some((y) => clave(y) === clave(x));

export const ordenar = (g: Grafo) =>
  [...g.aristas].sort(
    (x, y) =>
      (x.peso ?? 0) - (y.peso ?? 0) || comparar(x.a, y.a) || comparar(x.b, y.b),
  );

export function grupos(
  vertices: readonly string[],
  aristas: readonly Arista[],
): string[][] {
  const de = new Map(vertices.map((v) => [v, v]));
  const raiz = (v: string): string => {
    const p = de.get(v)!;
    return p === v ? v : raiz(p);
  };
  for (const x of aristas) de.set(raiz(x.a), raiz(x.b));
  const juntos = new Map<string, string[]>();
  for (const v of vertices) {
    const r = raiz(v);
    juntos.set(r, [...(juntos.get(r) ?? []), v]);
  }
  return [...juntos.values()];
}

export function caminoEntre(
  aristas: readonly Arista[],
  u: string,
  v: string,
): Arista[] | null {
  const pila: { en: string; ruta: Arista[] }[] = [{ en: u, ruta: [] }];
  const vistos = new Set([u]);
  while (pila.length) {
    const { en, ruta } = pila.pop()!;
    if (en === v) return ruta;
    for (const x of aristas) {
      const otro = x.a === en ? x.b : x.b === en ? x.a : undefined;
      if (otro === undefined || vistos.has(otro)) continue;
      vistos.add(otro);
      pila.push({ en: otro, ruta: [...ruta, x] });
    }
  }
  return null;
}

const rutaEscrita = (u: string, ruta: readonly Arista[]) => {
  const paradas = [u];
  for (const x of ruta) paradas.push(x.a === paradas.at(-1) ? x.b : x.a);
  return paradas.join("–");
};

export function arbolMinimo(g: Grafo): Arista[] {
  const arbol: Arista[] = [];
  for (const x of ordenar(g)) if (!caminoEntre(arbol, x.a, x.b)) arbol.push(x);
  return arbol;
}

export function arbolesDeExpansion(g: Grafo): Arista[][] {
  const faltan = g.vertices.length - 1;
  const salida: Arista[][] = [];
  const elegir = (desde: number, actual: Arista[]) => {
    if (actual.length === faltan) {
      salida.push([...actual]);
      return;
    }
    for (let k = desde; k < g.aristas.length; k += 1) {
      const x = g.aristas[k]!;
      if (caminoEntre(actual, x.a, x.b)) continue;
      actual.push(x);
      elegir(k + 1, actual);
      actual.pop();
    }
  };
  elegir(0, []);
  return salida;
}

export const arbolesCompleto = (n: number) => BigInt(n) ** BigInt(n - 2);

export interface Tendido {
  trozos: string[][];
  peso: number;
  ciclo: readonly Arista[];
  masCara?: Arista | undefined;
  esArbol: boolean;
}

export function leerTendido(g: Grafo, elegidas: readonly Arista[]): Tendido {
  const usadas: Arista[] = [];
  let ciclo: Arista[] = [];
  for (const x of elegidas) {
    const ruta = caminoEntre(usadas, x.a, x.b);
    if (ruta && !ciclo.length) ciclo = [...ruta, x];
    if (!ruta) usadas.push(x);
  }
  const trozos = grupos(g.vertices, elegidas);
  return {
    trozos,
    peso: pesoDe(elegidas),
    ciclo,
    masCara: ciclo.length
      ? ciclo.reduce((m, x) => ((x.peso ?? 0) > (m.peso ?? 0) ? x : m))
      : undefined,
    esArbol: trozos.length === 1 && elegidas.length === g.vertices.length - 1,
  };
}

export interface PasoMano {
  fase: "libre" | "guion";
  elegidas?: readonly Arista[] | undefined;
  texto: string;
  pregunta?: Pregunta | undefined;
}

export function trazarMano(g: Grafo): PasoMano[] {
  const V = g.vertices.length;
  const arbol = arbolMinimo(g);
  const sobra = ordenar(g).find((x) => !tiene(arbol, x));
  const ciclo = sobra ? [...caminoEntre(arbol, sobra.a, sobra.b)!, sobra] : [];
  const cara = ciclo.length ? leerTendido(g, ciclo).masCara : undefined;
  const total = arbolesDeExpansion(g).length;
  const pasos: PasoMano[] = [
    {
      fase: "libre",
      texto: `Cada círculo es una ciudad y cada línea, un tramo de fibra que se puede tender. El número es lo que cuesta. Toca tramos para construirlos: los trozos conectados se sombrean.`,
    },
    {
      fase: "libre",
      texto: "Prueba cuántos tramos necesitas.",
      pregunta: {
        texto: `Con ${V} ciudades, ¿cuántos tramos hacen falta como mínimo para que todas queden conectadas?`,
        opciones: [V - 2, V - 1, V].map(String),
        respuesta: String(V - 1),
        pista: `Cada tramo útil junta dos trozos, y empiezas con ${V} trozos.`,
      },
    },
    {
      fase: "libre",
      texto: `Hay que pasar de ${V} trozos a uno, y cada tramo útil junta exactamente dos: son ${V - 1} tramos, ni uno menos.`,
    },
  ];
  if (ciclo.length && cara) {
    pasos.push(
      {
        fase: "guion",
        elegidas: ciclo,
        texto: `Estos ${ciclo.length} tramos forman un ciclo: una vuelta cerrada. Cuestan ${pesoDe(ciclo)}, y el más caro es ${conPeso(cara)}.`,
      },
      {
        fase: "guion",
        elegidas: ciclo.filter((x) => x !== cara),
        texto: `Sin ${tramo(cara)} se sigue llegando a todas, dando la vuelta por el otro lado, y gastas ${cara.peso} menos. Por eso la respuesta nunca tiene ciclos.`,
      },
    );
  }
  pasos.push(
    {
      fase: "libre",
      texto: `Tu turno: conecta las ${V} gastando lo menos que puedas. Tocar un tramo otra vez lo quita.`,
    },
    {
      fase: "guion",
      elegidas: arbol,
      texto: `Lo que conecta todo sin ciclos es un árbol, y como toca todos los vértices se llama árbol de expansión. Este grafo tiene ${miles(total)}. Uno de 30 vértices con todas sus aristas tiene más de 10⁴⁰: probarlos no es opción.`,
    },
  );
  return pasos;
}

export const cruzan = (g: Grafo, lado: ReadonlySet<string>) =>
  ordenar(g).filter((x) => lado.has(x.a) !== lado.has(x.b));

export function enAlgunMinimo(g: Grafo, e: Arista) {
  const minimo = pesoDe(arbolMinimo(g));
  return arbolesDeExpansion(g).some((t) => pesoDe(t) === minimo && tiene(t, e));
}

const ROTULO_CORTE = 30;
const CARRILES = [0, 0.35, 0, 0.95, 0.2, 0.75, 0.15];

export function colocarCorte(
  g: Grafo,
  lado: ReadonlySet<string>,
  caja: Caja,
): Posiciones {
  const { ancho, alto, radio } = caja;
  const borde = radio + 12;
  const linea = radio + 16;
  const salida: Posiciones = {};
  const poner = (vs: string[], fuera: number, dentro: number) => {
    const arriba = ROTULO_CORTE + radio + 4;
    const util = alto - arriba - radio - 8;
    const paso = util / Math.max(1, vs.length - 1);
    vs.forEach((v, i) => {
      salida[v] = {
        x: Math.round(fuera + (dentro - fuera) * CARRILES[i]!),
        y: Math.round(vs.length === 1 ? arriba + util / 2 : arriba + i * paso),
      };
    });
  };
  const izquierda = g.vertices.filter((v) => lado.has(v));
  const derecha = g.vertices.filter((v) => !lado.has(v));
  poner(izquierda, borde, ancho / 2 - linea);
  poner(derecha, ancho - borde, ancho / 2 + linea);
  return salida;
}

export interface PasoCorte {
  fase: "parte" | "cruzan" | "barata" | "tuyo";
  lado: readonly string[];
  cruzan: readonly Arista[];
  e?: Arista | undefined;
  enMinimo?: boolean | undefined;
  texto: string;
  pregunta?: Pregunta | undefined;
}

export const ladoInicial = (g: Grafo) =>
  new Set(g.vertices.slice(0, Math.ceil(g.vertices.length / 2)));

export function trazarCorte(
  g: Grafo,
  lado: ReadonlySet<string>,
  preguntar = true,
): PasoCorte[] {
  const izquierda = g.vertices.filter((v) => lado.has(v));
  const derecha = g.vertices.filter((v) => !lado.has(v));
  const lista = cruzan(g, lado);
  const e = lista[0]!;
  const enMinimo = enAlgunMinimo(g, e);
  const comun = { lado: [...lado], cruzan: lista };
  const pasos: PasoCorte[] = [
    {
      ...comun,
      fase: "parte",
      texto: `Parte los vértices en dos grupos, como quieras: ${llaves(izquierda)} a un lado de la línea y ${llaves(derecha)} al otro. Esa partición se llama corte.`,
    },
    {
      ...comun,
      fase: "cruzan",
      texto: `${lista.length === 1 ? "Una arista tiene" : `${lista.length} aristas tienen`} un extremo en cada grupo: se dice que cruzan el corte. Cualquier árbol de expansión necesita al menos una; sin ella, los dos grupos quedan desconectados.`,
    },
  ];
  if (preguntar && lista.length > 1)
    pasos.push({
      ...comun,
      fase: "cruzan",
      texto: "Una de ellas es la más barata.",
      pregunta: {
        texto: "¿Cuál es la arista más barata que cruza este corte?",
        opciones: lista.slice(0, 4).map(tramo),
        respuesta: tramo(e),
        pista: "Compara solo los pesos de las aristas que cruzan la línea.",
      },
    });
  pasos.push(
    {
      ...comun,
      fase: "barata",
      e,
      enMinimo,
      texto: `${conPeso(e)}, es la más barata que cruza. La propiedad del corte dice que esa arista pertenece a algún árbol de expansión mínima, el de menor peso total entre todos.`,
    },
    {
      ...comun,
      fase: "tuyo",
      e,
      enMinimo,
      texto: `Con el corte ${llaves(izquierda)} y ${llaves(derecha)} la más barata es ${conPeso(e)}. ${enMinimo ? "Listados todos los árboles de este grafo, sí está en uno mínimo." : "No está en ninguno mínimo."} Toca un vértice para cambiarlo de grupo.`,
    },
  );
  return pasos;
}

export interface PasoCanje {
  fase: "inicio" | "agrega" | "ciclo" | "quita" | "fin" | "puente";
  lado: readonly string[];
  e: Arista;
  arbol: readonly Arista[];
  ciclo: readonly Arista[];
  f?: Arista | undefined;
  pesoAntes: number;
  peso: number;
  texto: string;
  pregunta?: Pregunta | undefined;
}

export type Partida = "ligero" | "pesado";

export function trazarCanje(
  g: Grafo,
  lado: ReadonlySet<string>,
  partida: Partida = "ligero",
): PasoCanje[] {
  const lista = cruzan(g, lado);
  const e = lista[0]!;
  const sinE = arbolesDeExpansion(g)
    .filter((t) => !tiene(t, e))
    .sort((s, t) => pesoDe(s) - pesoDe(t));
  const comun = { lado: [...lado], e };
  const T = partida === "ligero" ? sinE[0] : sinE.at(-1);
  if (!T)
    return [
      {
        ...comun,
        fase: "puente",
        arbol: arbolMinimo(g),
        ciclo: [],
        pesoAntes: pesoDe(arbolMinimo(g)),
        peso: pesoDe(arbolMinimo(g)),
        texto: `${conPeso(e)}, es la única forma de pasar de un grupo al otro: todos los árboles la usan y no hay nada que cambiar. Prueba otro corte.`,
      },
    ];
  const pesoT = pesoDe(T);
  const ruta = caminoEntre(T, e.a, e.b)!;
  const ciclo = [...ruta, e];
  const otras = ruta.filter((x) => lado.has(x.a) !== lado.has(x.b));
  const f = otras.reduce((m, x) => ((x.peso ?? 0) > (m.peso ?? 0) ? x : m));
  const nuevo = [...T.filter((x) => x !== f), e];
  const pesoN = pesoDe(nuevo);
  const pasos: PasoCanje[] = [
    {
      ...comun,
      fase: "inicio",
      arbol: T,
      ciclo: [],
      pesoAntes: pesoT,
      peso: pesoT,
      texto: `La más barata que cruza es e = ${conPeso(e)}. Toma T, un árbol de expansión que no la usa, y su peso es ${pesoT}. Veamos qué pasa si se la damos.`,
    },
    {
      ...comun,
      fase: "agrega",
      arbol: T,
      ciclo: [],
      pesoAntes: pesoT,
      peso: pesoT,
      texto: `T ya conectaba ${e.a} con ${e.b}, y e es otra forma de hacerlo.`,
      pregunta: {
        texto: `Agregas ${tramo(e)} a T. ¿Qué se forma?`,
        opciones: ["Un ciclo", "Sigue siendo un árbol", "Dos trozos sueltos"],
        respuesta: "Un ciclo",
        pista: `T ya tenía un camino entre ${e.a} y ${e.b}.`,
      },
    },
    {
      ...comun,
      fase: "ciclo",
      arbol: [...T, e],
      ciclo,
      pesoAntes: pesoT,
      peso: pesoT + e.peso!,
      texto: `Se forma el ciclo ${rutaEscrita(e.a, ruta)}–${e.a}. Sale de un grupo por e y tiene que volver: otra arista suya cruza la línea.`,
      ...(otras.length === 1
        ? {
            pregunta: {
              texto: "¿Qué otra arista del ciclo cruza la línea?",
              opciones: ruta.map(tramo).sort(),
              respuesta: tramo(f),
              pista: "Busca la que tiene un extremo a cada lado de la línea.",
            },
          }
        : {}),
    },
    {
      ...comun,
      fase: "quita",
      arbol: nuevo,
      ciclo: [],
      f,
      pesoAntes: pesoT,
      peso: pesoN,
      texto: `f = ${conPeso(f)}. Quita f: el ciclo se abre, todo sigue conectado y vuelve a ser un árbol. Como e era la más barata que cruza, ${e.peso} ≤ ${f.peso}: el peso pasa de ${pesoT} a ${pesoN}.`,
    },
    {
      ...comun,
      fase: "fin",
      arbol: nuevo,
      ciclo: [],
      f,
      pesoAntes: pesoT,
      peso: pesoN,
      texto:
        "Este canje vale para cualquier árbol. Si T era mínimo, el nuevo no puede pesar menos: pesa lo mismo, también es mínimo y contiene a e. Toca un vértice para probar otro corte.",
    },
  ];
  return pasos;
}

export type Veredicto = "pendiente" | "acepta" | "rechaza";

export type FaseKruskal =
  "inicio" | "mira" | "acepta" | "rechaza" | "fin" | "juzga";

export interface PasoKruskal {
  fase: FaseKruskal;
  orden: readonly Arista[];
  k: number;
  veredictos: readonly Veredicto[];
  arbol: readonly Arista[];
  trozos: readonly (readonly string[])[];
  ciclo: readonly Arista[];
  corte?: readonly string[] | undefined;
  cruzan: readonly Arista[];
  peso: number;
  minimo: number;
  libre?: boolean | undefined;
  texto: string;
  pregunta?: Pregunta | undefined;
}

export type ModoKruskal = "correcto" | "sin-ordenar" | "sin-ciclo";

export interface OpcionesKruskal {
  modo?: ModoKruskal;
  preguntar?: boolean;
  corte?: boolean;
}

export function trazarKruskal(
  g: Grafo,
  opciones: OpcionesKruskal = {},
): PasoKruskal[] {
  const { modo = "correcto", preguntar = false, corte = false } = opciones;
  const orden = modo === "sin-ordenar" ? [...g.aristas] : ordenar(g);
  const veredictos: Veredicto[] = orden.map(() => "pendiente");
  const arbol: Arista[] = [];
  const minimo = pesoDe(arbolMinimo(g));
  const pasos: PasoKruskal[] = [];
  const foto = (
    fase: FaseKruskal,
    k: number,
    texto: string,
    extra: Partial<PasoKruskal> = {},
  ) =>
    pasos.push({
      fase,
      orden,
      k,
      veredictos: [...veredictos],
      arbol: [...arbol],
      trozos: grupos(g.vertices, arbol),
      ciclo: [],
      cruzan: [],
      peso: pesoDe(arbol),
      minimo,
      texto,
      ...extra,
    });

  foto(
    "inicio",
    -1,
    modo === "sin-ordenar"
      ? "Error provocado: las aristas se revisan en el orden en que vienen, sin ordenar."
      : modo === "sin-ciclo"
        ? "Error provocado: se revisan en orden, pero se aceptan sin mirar si cierran un ciclo."
        : `Las aristas, de menor a mayor peso; si hay empate, por sus extremos. Todos los vértices empiezan solos, cada uno en su grupo.`,
  );

  const decisiones: Veredicto[] = [];
  const prueba: Arista[] = [];
  for (const x of orden) {
    const cierra = Boolean(caminoEntre(prueba, x.a, x.b));
    decisiones.push(cierra ? "rechaza" : "acepta");
    if (!cierra) prueba.push(x);
  }
  const primerRechazo = decisiones.indexOf("rechaza");

  orden.forEach((x, k) => {
    const ruta = caminoEntre(arbol, x.a, x.b);
    if (preguntar && (k === primerRechazo || k === primerRechazo + 1))
      foto("mira", k, `Mira ${conPeso(x)}.`, {
        pregunta: {
          texto: `¿Kruskal acepta o rechaza ${tramo(x)}?`,
          opciones: ["Acepta", "Rechaza"],
          respuesta: ruta ? "Rechaza" : "Acepta",
          pista:
            "Mira si sus dos extremos ya están en el mismo grupo sombreado.",
        },
      });
    if (ruta && modo !== "sin-ciclo") {
      veredictos[k] = "rechaza";
      foto(
        "rechaza",
        k,
        `${x.a} y ${x.b} ya están juntos por ${rutaEscrita(x.a, ruta)}: ${tramo(x)} cerraría un ciclo. ${corte ? "Esas aristas son más baratas o iguales, así que no hace falta." : "Rechaza."}`,
        { ciclo: ruta },
      );
      return;
    }
    const antes = grupos(g.vertices, arbol).find((t) => t.includes(x.a))!;
    const lado = new Set(antes);
    const lista = corte ? cruzan(g, lado) : [];
    veredictos[k] = "acepta";
    arbol.push(x);
    foto(
      "acepta",
      k,
      ruta
        ? `${tramo(x)} cierra un ciclo con ${rutaEscrita(x.a, ruta)}, y aun así se acepta.`
        : corte
          ? `Corte: ${llaves(antes)} contra el resto. Cruzan ${lista.length} aristas, y ${conPeso(x)}, es la más barata de ellas: las menores ya se revisaron. Aceptarla es seguro.`
          : `${x.a} y ${x.b} están en grupos distintos. Acepta ${tramo(x)} y junta los dos grupos.`,
      corte ? { corte: antes, cruzan: lista } : {},
    );
  });

  const peso = pesoDe(arbol);
  const V = g.vertices.length;
  foto(
    "fin",
    -1,
    modo === "sin-ciclo"
      ? `Aceptó ${arbol.length} aristas y ${V - 1} bastan: tiene ciclos, así que no es un árbol. Pesa ${peso} y el mínimo es ${minimo}.`
      : modo === "sin-ordenar"
        ? peso === minimo
          ? `Este orden tuvo suerte: pesa ${peso}, el mínimo. Sin ordenar nada lo garantiza.`
          : `Es un árbol, pero pesa ${peso} y el mínimo es ${minimo}: aceptó aristas caras antes de ver las baratas.`
        : `Aceptó ${arbol.length} aristas, que son V − 1, y pesa ${peso}. Podría haberse detenido al llegar a ${V - 1}.`,
  );
  return pasos;
}

export interface Juicio {
  cuantas: number;
  conecta: boolean;
  esArbol: boolean;
  peso: number;
  minimo: number;
  esMinimo: boolean;
}

export function juzgarArbol(g: Grafo, elegidas: readonly Arista[]): Juicio {
  const conecta = grupos(g.vertices, elegidas).length === 1;
  const esArbol = conecta && elegidas.length === g.vertices.length - 1;
  const peso = pesoDe(elegidas);
  const minimo = pesoDe(arbolMinimo(g));
  return {
    cuantas: elegidas.length,
    conecta,
    esArbol,
    peso,
    minimo,
    esMinimo: esArbol && peso === minimo,
  };
}

export function arbolDeCaminos(g: Grafo, s: string): Arista[] {
  const { padre } = finalDe(g, s);
  return g.aristas.filter((x) => padre[x.a] === x.b || padre[x.b] === x.a);
}

export function trazarJuzgar(g: Grafo): PasoKruskal[] {
  const arbol = arbolMinimo(g);
  const minimo = pesoDe(arbol);
  const comun = {
    fase: "juzga" as const,
    orden: [],
    k: -1,
    veredictos: [],
    ciclo: [],
    cruzan: [],
    minimo,
  };
  const de = (t: readonly Arista[]) => ({
    arbol: t,
    trozos: grupos(g.vertices, t),
    peso: pesoDe(t),
  });
  const pasos: PasoKruskal[] = [
    {
      ...comun,
      ...de(arbol),
      texto: `Kruskal da este árbol: ${arbol.length} aristas y peso ${minimo}. Con frecuencia te dan otro árbol y hay que juzgarlo.`,
    },
  ];
  const otro = arbolesDeExpansion(g).find(
    (t) => pesoDe(t) === minimo && t.some((x) => !tiene(arbol, x)),
  );
  if (otro) {
    const sale = arbol.find((x) => !tiene(otro, x))!;
    const entra = otro.find((x) => !tiene(arbol, x))!;
    pasos.push(
      {
        ...comun,
        ...de(otro),
        texto: `Este cambia ${tramo(sale)} por ${tramo(entra)}.`,
        pregunta: {
          texto: "No es el árbol de Kruskal. ¿Es un árbol de expansión mínima?",
          opciones: ["Sí", "No"],
          respuesta: "Sí",
          pista: "No compares las aristas: compara el peso.",
        },
      },
      {
        ...comun,
        ...de(otro),
        texto: `Pesa ${minimo}, lo mismo. Hay varios árboles mínimos si hay pesos empatados, así que no sirve exigir que sea idéntico al de Kruskal. Lo único que es único es el peso mínimo.`,
      },
    );
  }
  const s = g.vertices[0]!;
  const cortos = arbolDeCaminos(g, s);
  if (pesoDe(cortos) > minimo)
    pasos.push(
      {
        ...comun,
        ...de(cortos),
        texto: `Este llega desde ${s} a cada vértice por el camino más corto posible.`,
        pregunta: {
          texto:
            "Llega a todos por caminos cortos. ¿Es un árbol de expansión mínima?",
          opciones: ["Sí", "No"],
          respuesta: "No",
          pista: `Compara su peso con ${minimo}.`,
        },
      },
      {
        ...comun,
        ...de(cortos),
        texto: `Pesa ${pesoDe(cortos)}, y el mínimo es ${minimo}. Llegar por caminos cortos es otra propiedad; el final del tema las separa.`,
      },
    );
  pasos.push({
    ...comun,
    ...de(arbol),
    libre: true,
    texto:
      "Tu turno. Toca aristas para armar otro árbol y juzgarlo: las tres comprobaciones se hacen con lo que marques.",
  });
  return pasos;
}

export type FaseUF =
  | "inicio"
  | "arista"
  | "sube"
  | "raiz"
  | "comprime"
  | "une"
  | "empate"
  | "rechaza"
  | "fila"
  | "fin";

export interface PasoUF {
  fase: FaseUF;
  padre: readonly number[];
  rango: readonly number[];
  x?: number | undefined;
  camino: readonly number[];
  escritas: readonly number[];
  k: number;
  raices?: readonly [number, number] | undefined;
  saltosFind: number;
  saltos: number;
  uniones: number;
  texto: string;
  pregunta?: Pregunta | undefined;
}

export interface OpcionesUF {
  rango?: boolean;
  compresion?: boolean;
  detalle?: "find" | "arista";
  preguntar?: boolean;
}

const lista = (a: readonly (string | number)[]) => `[${a.join(", ")}]`;

export function altura(padre: readonly number[]) {
  const hondo = (x: number): number =>
    padre[x] === x ? 0 : 1 + hondo(padre[x]!);
  return Math.max(0, ...padre.map((_, x) => hondo(x)));
}

export const alturaMayor = (pasos: readonly PasoUF[]) =>
  Math.max(0, ...pasos.map((p) => altura(p.padre)));

interface MaquinaUF {
  padre: number[];
  rango: number[];
  saltos: number;
  uniones: number;
}

function buscar(
  m: MaquinaUF,
  inicio: number,
  nombres: readonly string[],
  compresion: boolean,
  foto: (fase: FaseUF, texto: string, extra: Partial<PasoUF>) => void,
) {
  const nom = (i: number) => nombres[i]!;
  const camino = [inicio];
  let raiz = inicio;
  let saltosFind = 0;
  while (m.padre[raiz] !== raiz) {
    const antes = raiz;
    raiz = m.padre[raiz]!;
    saltosFind += 1;
    m.saltos += 1;
    camino.push(raiz);
    foto("sube", `padre[${nom(antes)}] = ${nom(raiz)}: sube un nivel.`, {
      x: raiz,
      camino: [...camino],
      saltosFind,
    });
  }
  if (saltosFind)
    foto(
      "raiz",
      `padre[${nom(raiz)}] = ${nom(raiz)}: es su propio padre, así que ${nom(raiz)} es la raíz y representa al grupo.`,
      { x: raiz, camino: [...camino], saltosFind },
    );
  if (!compresion) return { raiz, camino, saltosFind };
  const altos = camino.slice(0, -2);
  for (const v of altos) {
    m.padre[v] = raiz;
    foto(
      "comprime",
      `padre[${nom(v)}] ← ${nom(raiz)}: ahora cuelga directo de la raíz.`,
      { x: v, camino: [...camino], escritas: [v], saltosFind },
    );
  }
  return { raiz, camino, saltosFind };
}

const nuevaMaquina = (V: number): MaquinaUF => ({
  padre: Array.from({ length: V }, (_, i) => i),
  rango: new Array<number>(V).fill(0),
  saltos: 0,
  uniones: 0,
});

export function trazarUF(
  nombres: readonly string[],
  pares: readonly (readonly [number, number])[],
  opciones: OpcionesUF = {},
): PasoUF[] {
  const {
    rango: conRango = true,
    compresion = true,
    detalle = "find",
    preguntar = false,
  } = opciones;
  const fino = detalle === "find";
  const m = nuevaMaquina(nombres.length);
  const nom = (i: number) => nombres[i]!;
  const pasos: PasoUF[] = [];
  let actual = -1;
  const foto = (fase: FaseUF, texto: string, extra: Partial<PasoUF> = {}) =>
    pasos.push({
      fase,
      padre: [...m.padre],
      rango: [...m.rango],
      camino: [],
      escritas: [],
      k: actual,
      saltosFind: 0,
      saltos: m.saltos,
      uniones: m.uniones,
      texto,
      ...extra,
    });
  const enFind: Parameters<typeof buscar>[4] = (f, t, e) => {
    if (fino) foto(f, t, e);
  };

  foto(
    "inicio",
    "Cada vértice es su propio padre: un bosque de árboles de un solo nodo. padre[x] = x marca una raíz.",
  );
  let empates = 0;
  let preguntoRechazo = false;
  pares.forEach(([a, b], k) => {
    actual = k;
    const previo = [...m.padre];
    const na = nom(a);
    const nb = nom(b);
    if (fino) foto("arista", `union(${na}, ${nb}): primero, find de cada uno.`);
    const ra = buscar(m, a, nombres, compresion, enFind).raiz;
    const rb = buscar(m, b, nombres, compresion, enFind).raiz;
    const cambiaron = m.padre.flatMap((p, i) => (p !== previo[i] ? [i] : []));
    if (ra === rb) {
      if (preguntar && !fino && cambiaron.length && !preguntoRechazo) {
        preguntoRechazo = true;
        foto("arista", `(${na}, ${nb}): las dos raíces son ${nom(ra)}.`, {
          padre: previo,
          pregunta: {
            texto:
              "Esta arista se rechaza: no se une nada. ¿Cambia el array padre?",
            opciones: ["Sí", "No"],
            respuesta: "Sí",
            pista: "find corre aunque la arista se rechace, y find comprime.",
          },
        });
      }
      const texto = `${na} y ${nb} tienen la misma raíz, ${nom(ra)}: ya estaban juntos, no se une nada.`;
      if (fino) foto("rechaza", texto, { x: ra });
      else
        foto(
          "fila",
          `(${na}, ${nb}) se rechaza: las dos raíces son ${nom(ra)}. ${
            cambiaron.length
              ? `Aun así, al buscar, ${cambiaron.map(nom).join(" y ")} se comprimió: el array cambió sin unir nada.`
              : "Nada que comprimir."
          }`,
          { escritas: cambiaron, raices: [ra, rb] },
        );
      return;
    }
    if (!conRango) {
      m.padre[ra] = rb;
      m.uniones += 1;
      foto(
        fino ? "une" : "fila",
        `Sin mirar nada más, la raíz ${nom(ra)} cuelga de ${nom(rb)}.`,
        { escritas: [ra], x: ra, raices: [ra, rb] },
      );
      return;
    }
    const [rRa, rRb] = [m.rango[ra]!, m.rango[rb]!];
    const pregunta: Pregunta | undefined =
      preguntar && rRa === rRb && empates++ === 1
        ? {
            texto: `Las dos raíces, ${nom(ra)} y ${nom(rb)}, tienen rango ${rRa}. ¿Cuál queda como raíz?`,
            opciones: [nom(ra), nom(rb)],
            respuesta: nom(ra),
            pista:
              "En un empate queda la raíz de a, el primero de union(a, b).",
          }
        : undefined;
    if (pregunta)
      foto("arista", `Raíces ${nom(ra)} y ${nom(rb)}.`, {
        pregunta,
        raices: [ra, rb],
      });
    const hijo = rRa < rRb ? ra : rb;
    const raiz = rRa < rRb ? rb : ra;
    m.padre[hijo] = raiz;
    m.uniones += 1;
    if (rRa === rRb) {
      m.rango[raiz] = rRa + 1;
      foto(
        fino ? "empate" : "fila",
        `Empate de rangos ${rRa}: queda ${nom(raiz)}, y su rango sube a ${rRa + 1}.`,
        {
          escritas: [...new Set([...cambiaron, hijo])],
          x: hijo,
          raices: [ra, rb],
        },
      );
    } else
      foto(
        fino ? "une" : "fila",
        `Rango ${m.rango[hijo]} frente a ${m.rango[raiz]}: ${nom(hijo)} cuelga de ${nom(raiz)}, y la altura no crece.`,
        {
          escritas: [...new Set([...cambiaron, hijo])],
          x: hijo,
          raices: [ra, rb],
        },
      );
  });
  actual = -1;
  foto(
    "fin",
    `Listo: ${m.uniones} uniones, ${m.saltos} saltos a un padre y altura ${altura(m.padre)}. padre = ${lista(m.padre.map(nom))}.`,
  );
  return pasos;
}

export function trazarFind(
  nombres: readonly string[],
  padre: readonly number[],
  rango: readonly number[],
  x: number,
  compresion: boolean,
  preguntar = false,
): PasoUF[] {
  const m: MaquinaUF = {
    padre: [...padre],
    rango: [...rango],
    saltos: 0,
    uniones: 0,
  };
  const nom = (i: number) => nombres[i]!;
  const pasos: PasoUF[] = [];
  const foto = (fase: FaseUF, texto: string, extra: Partial<PasoUF> = {}) =>
    pasos.push({
      fase,
      padre: [...m.padre],
      rango: [...m.rango],
      camino: [],
      escritas: [],
      k: -1,
      saltosFind: 0,
      saltos: m.saltos,
      uniones: 0,
      texto,
      ...extra,
    });
  foto("arista", `find(${nom(x)}): sube hasta la raíz.`, {
    x,
    camino: [x],
  });
  const { raiz, camino, saltosFind } = buscar(m, x, nombres, compresion, foto);
  const movidos = camino.slice(0, -2);
  if (preguntar && movidos.length) {
    const i = pasos.findIndex((p) => p.fase === "comprime");
    const v = movidos[0]!;
    pasos.splice(i, 0, {
      ...pasos[i - 1]!,
      fase: "raiz",
      pregunta: {
        texto: `Ya se conoce la raíz, ${nom(raiz)}. Al comprimir, ¿de quién colgará ${nom(v)}?`,
        opciones: [...new Set([nom(padre[v]!), nom(raiz)])].sort(),
        respuesta: nom(raiz),
        pista:
          "Comprimir deja cada nodo del camino colgando directo de la raíz.",
      },
    });
  }
  foto(
    "fin",
    movidos.length
      ? `find subió ${saltosFind} niveles y dejó ${movidos.length === 1 ? `a ${nom(movidos[0]!)}` : `a ${movidos.map(nom).join(", ")}`} colgando de la raíz. Vuelve a buscarlo: la próxima vez basta un salto.`
      : saltosFind > 1 && !compresion
        ? `find subió ${saltosFind} niveles y el árbol quedó igual: el próximo find pagará lo mismo.`
        : `find subió ${saltosFind === 1 ? "1 nivel" : `${saltosFind} niveles`}. No había nada que aplanar.`,
    { saltosFind },
  );
  return pasos;
}

const RADIO_ARRIBA = 14;
const NIVEL = 64;

export const altoBosque = (prof: number, radio: number) =>
  2 * (radio + RADIO_ARRIBA) + prof * NIVEL;

export function colocarBosque(
  padre: readonly number[],
  nombres: readonly string[],
  caja: Caja,
): Posiciones {
  const { ancho, radio } = caja;
  const hijos = padre.map((_, x) =>
    padre.flatMap((p, h) => (p === x && h !== x ? [h] : [])),
  );
  const hojas = (x: number): number =>
    hijos[x]!.length ? hijos[x]!.reduce((n, h) => n + hojas(h), 0) : 1;
  const raices = padre.flatMap((p, x) => (p === x ? [x] : []));
  const total = raices.reduce((n, r) => n + hojas(r), 0);
  const margen = radio + 4;
  const hueco = (ancho - 2 * margen) / Math.max(1, total);
  const salida: Posiciones = {};
  const poner = (x: number, desde: number, nivel: number) => {
    const cabe = hojas(x) * hueco;
    let puesto = desde;
    for (const h of hijos[x]!) {
      poner(h, puesto, nivel + 1);
      puesto += hojas(h) * hueco;
    }
    salida[nombres[x]!] = {
      x: Math.round(desde + cabe / 2),
      y: radio + RADIO_ARRIBA + nivel * NIVEL,
    };
  };
  let puesto = margen;
  for (const r of raices) {
    poner(r, puesto, 0);
    puesto += hojas(r) * hueco;
  }
  return salida;
}

export function leerPares(texto: string) {
  const l = leerAristas(texto, {
    pesos: "no",
    maxVertices: 6,
    maxAristas: 10,
  });
  if (!l.ok) return l;
  return { ok: true as const, ...paresDe(l.grafo) };
}

export const paresDe = (g: Grafo, aristas = g.aristas) => {
  const indice = new Map(g.vertices.map((v, i) => [v, i]));
  return {
    nombres: g.vertices,
    pares: aristas.map((x) => [indice.get(x.a)!, indice.get(x.b)!] as const),
  };
};

export type ReglaLista = "primera" | "menor";

export interface PasoLista {
  fase: "inicio" | "lee" | "reetiqueta" | "juntos" | "fin";
  grupo: readonly number[];
  cambios: readonly number[];
  movidos: readonly number[];
  par?: readonly [number, number] | undefined;
  lecturas: number;
  escrituras: number;
  texto: string;
  pregunta?: Pregunta | undefined;
}

export function trazarLista(
  nombres: readonly string[],
  pares: readonly (readonly [number, number])[],
  regla: ReglaLista,
  preguntar = false,
): PasoLista[] {
  const grupo = nombres.map((_, i) => i);
  const cambios = nombres.map(() => 0);
  const nom = (i: number) => nombres[i]!;
  const pasos: PasoLista[] = [];
  let lecturas = 0;
  let escrituras = 0;
  const foto = (
    fase: PasoLista["fase"],
    texto: string,
    extra: Partial<PasoLista> = {},
  ) =>
    pasos.push({
      fase,
      grupo: [...grupo],
      cambios: [...cambios],
      movidos: [],
      lecturas,
      escrituras,
      texto,
      ...extra,
    });
  foto(
    "inicio",
    "Primera idea: un array con la etiqueta del grupo de cada vértice. Preguntar en qué grupo está x es leer una casilla: find cuesta O(1).",
  );
  const miembros = (g: number) => grupo.flatMap((e, i) => (e === g ? [i] : []));
  pares.forEach(([a, b], k) => {
    lecturas += 2;
    const [ga, gb] = [grupo[a]!, grupo[b]!];
    const par = [a, b] as const;
    if (ga === gb) {
      foto(
        "juntos",
        `grupo[${nom(a)}] = grupo[${nom(b)}]: ya están juntos. Dos lecturas y nada más.`,
        { par },
      );
      return;
    }
    const [de, a_] = [miembros(ga), miembros(gb)];
    const cambia = regla === "primera" || de.length <= a_.length ? ga : gb;
    const destino = cambia === ga ? gb : ga;
    const movidos = miembros(cambia);
    foto(
      "lee",
      `(${nom(a)}, ${nom(b)}): dos lecturas, y las etiquetas son distintas. Hay que unir.`,
      {
        par,
        ...(preguntar && k === 2
          ? {
              pregunta: {
                texto: `El grupo de ${nom(a)} tiene ${de.length} y el de ${nom(b)}, ${a_.length}. ${regla === "primera" ? "Se reetiqueta el grupo de la primera punta" : "Se reetiqueta el grupo menor"}. ¿Cuántas casillas se escriben?`,
                opciones: [
                  ...new Set([de.length, a_.length, de.length + a_.length]),
                ]
                  .sort((x, y) => x - y)
                  .map(String),
                respuesta: String(movidos.length),
                pista:
                  "union escribe una casilla por cada miembro del grupo que cambia.",
              },
            }
          : {}),
      },
    );
    for (const v of movidos) {
      grupo[v] = destino;
      cambios[v]! += 1;
      escrituras += 1;
    }
    foto(
      "reetiqueta",
      `Cambian ${movidos.length === 1 ? "1 etiqueta" : `${movidos.length} etiquetas`}: ${movidos.map(nom).join(", ")} ${movidos.length === 1 ? "pasa" : "pasan"} al grupo ${nom(destino)}.`,
      { par, movidos },
    );
  });
  const mas = Math.max(...cambios);
  foto(
    "fin",
    `${escrituras} escrituras en total. El vértice que más cambió lo hizo ${mas === 1 ? "1 vez" : `${mas} veces`}: union puede costar O(V), y encadenadas llegan a V²/2 si siempre reetiquetas el grupo que crece.`,
  );
  return pasos;
}

export function peorPrimera(V: number) {
  const grupo = Array.from({ length: V }, (_, i) => i);
  let escrituras = 0;
  for (let k = 0; k + 1 < V; k += 1) {
    const [ga, gb] = [grupo[k]!, grupo[k + 1]!];
    for (let i = 0; i <= k; i += 1)
      if (grupo[i] === ga) {
        grupo[i] = gb;
        escrituras += 1;
      }
  }
  return escrituras;
}

export function peorMenor(V: number) {
  const grupo = Array.from({ length: V }, (_, i) => i);
  let escrituras = 0;
  const unir = (lo: number, hi: number) => {
    if (hi - lo < 2) return;
    const mitad = lo + Math.floor((hi - lo) / 2);
    unir(lo, mitad);
    unir(mitad, hi);
    const [ga, gb] = [grupo[lo]!, grupo[mitad]!];
    for (let i = lo; i < mitad; i += 1)
      if (grupo[i] === ga) {
        grupo[i] = gb;
        escrituras += 1;
      }
  };
  unir(0, V);
  return escrituras;
}

function azar(semilla: number) {
  let x = semilla >>> 0;
  return (n: number) => {
    x = (x + 0x6d2b79f5) >>> 0;
    let t = Math.imul(x ^ (x >>> 15), 1 | x);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) % n;
  };
}

export function medirUF(V: number, E: number, compresion: boolean) {
  const padre = Array.from({ length: V }, (_, i) => i);
  const rango = new Array<number>(V).fill(0);
  let lecturas = 0;
  const find = (inicio: number) => {
    let r = inicio;
    lecturas += 1;
    while (padre[r] !== r) {
      r = padre[r]!;
      lecturas += 1;
    }
    if (compresion) {
      let x = inicio;
      while (x !== r) {
        const sigue = padre[x]!;
        padre[x] = r;
        x = sigue;
      }
    }
    return r;
  };
  const unir = (a: number, b: number) => {
    const [ra, rb] = [find(a), find(b)];
    if (ra === rb) return;
    const [rRa, rRb] = [rango[ra]!, rango[rb]!];
    if (rRa < rRb) padre[ra] = rb;
    else {
      padre[rb] = ra;
      if (rRa === rRb) rango[ra] = rRa + 1;
    }
  };
  let hechas = 0;
  for (let t = 1; t < V; t *= 2)
    for (let i = 0; i + t < V && hechas < E; i += 2 * t) {
      unir(i, i + t);
      hechas += 1;
    }
  const r = azar(V * 31 + E);
  while (hechas < E) {
    unir(r(V), r(V));
    hechas += 1;
  }
  return lecturas;
}

export interface CostoFusion {
  V: number;
  E: number;
  consultas: number;
  primera: number;
  menor: number;
  cota: number;
  medido: number;
}

export function medirFusion(V: number, E: number): CostoFusion {
  const consultas = 2 * E;
  return {
    V,
    E,
    consultas,
    primera: consultas + peorPrimera(V),
    menor: consultas + peorMenor(V),
    cota: consultas * Math.floor(Math.log2(V)),
    medido: medirUF(V, E, true),
  };
}

export interface PasoFusion {
  costo: CostoFusion;
  hasta: number;
  texto: string;
  pregunta?: Pregunta | undefined;
}

export function trazarFusion(V: number, E: number): PasoFusion[] {
  const c = medirFusion(V, E);
  const { consultas, primera, menor, cota, medido } = c;
  const nivel = Math.floor(Math.log2(V));
  const gana = cota < menor ? "Union-find" : "La lista";
  return [
    {
      costo: c,
      hasta: 1,
      texto: `V = ${miles(V)} y E = ${miles(E)}. Un paso es leer o escribir una casilla. La lista hace 2 lecturas por arista, ${miles(consultas)}. Reetiquetando siempre el grupo de la primera punta, las uniones suman ${miles(primera - consultas)} escrituras: ${miles(primera)} en total.`,
    },
    {
      costo: c,
      hasta: 2,
      texto: `Reetiquetando el grupo menor, un vértice cambia solo cuando su grupo al menos se duplica: como mucho ${nivel} veces. Ejecutado en su peor caso son ${miles(menor - consultas)} escrituras: ${miles(menor)} en total.`,
    },
    {
      costo: c,
      hasta: 2,
      texto: `Union-find con rango hace 2 find por arista, de hasta ${nivel} lecturas cada uno.`,
      pregunta: {
        texto: `Contando ${nivel} lecturas por find, sin la compresión, ¿quién da menos pasos?`,
        opciones: ["La lista que reetiqueta el menor", "Union-find con rango"],
        respuesta:
          cota < menor
            ? "Union-find con rango"
            : "La lista que reetiqueta el menor",
        pista: `Multiplica ${miles(consultas)} find por ${nivel} y compáralo con ${miles(menor)}.`,
      },
    },
    {
      costo: c,
      hasta: 3,
      texto: `La cota de union-find es ${miles(cota)}. ${gana} gana en este recuento: reetiquetar siempre el menor es una mejora notable.`,
    },
    {
      costo: c,
      hasta: 4,
      texto: `Ejecutado con compresión sobre aristas al azar, union-find hizo ${miles(medido)} lecturas: la cota era muy pesimista. No hay un ganador por el nombre: compara siempre los casos concretos.`,
    },
  ];
}

export interface EntradaPrim {
  n: number;
  p: number;
  v: string;
  u: string;
}

export const verEntrada = (e: { p: number; v: string }) => `(${e.p}, ${e.v})`;

const menorPrim = (a: EntradaPrim, b: EntradaPrim) =>
  a.p - b.p || comparar(a.v, b.v) || a.n - b.n;

export type FasePrim =
  | "inicio"
  | "elige"
  | "entra"
  | "mete"
  | "descarta"
  | "fuera"
  | "fin"
  | "compara";

export interface PasoPrim {
  fase: FasePrim;
  origen: string;
  dentro: readonly string[];
  arbol: readonly Arista[];
  cola: readonly EntradaPrim[];
  sale?: EntradaPrim | undefined;
  foco?: Arista | undefined;
  vuelta: number;
  descartadas: number;
  maxCola: number;
  trozos: readonly (readonly string[])[];
  notas?: Readonly<Record<string, string>> | undefined;
  roto: boolean;
  libre?: boolean | undefined;
  texto: string;
  pregunta?: Pregunta | undefined;
}

export type ModoCola = "perezoso" | "indice" | "sin-comprobar";

export interface OpcionesPrim {
  modo?: ModoCola;
  preguntar?: boolean;
}

export function trazarPrim(
  g: Grafo,
  s: string,
  opciones: OpcionesPrim = {},
): PasoPrim[] {
  const { modo = "perezoso", preguntar = false } = opciones;
  const dentro = new Set([s]);
  const arbol: Arista[] = [];
  const cola: EntradaPrim[] = [];
  const pasos: PasoPrim[] = [];
  let n = 0;
  let vuelta = 0;
  let descartadas = 0;
  let maxCola = 0;
  let roto = false;
  const foto = (fase: FasePrim, texto: string, extra: Partial<PasoPrim> = {}) =>
    pasos.push({
      fase,
      origen: s,
      dentro: [...dentro],
      arbol: [...arbol],
      cola: [...cola],
      vuelta,
      descartadas,
      maxCola,
      trozos: grupos(g.vertices, arbol),
      roto,
      texto,
      ...extra,
    });
  const salen = (v: string) =>
    g.aristas.flatMap((x) => {
      const otro = x.a === v ? x.b : x.b === v ? x.a : undefined;
      return otro === undefined || dentro.has(otro)
        ? []
        : [{ x, otro, p: x.peso ?? 0 }];
    });
  const meter = (v: string) => {
    const nuevas: string[] = [];
    for (const { otro, p } of salen(v)) {
      const hay = cola.find((e) => e.v === otro);
      if (modo === "indice" && hay) {
        if (p < hay.p) {
          nuevas.push(`baja ${otro} a ${p}`);
          hay.p = p;
          hay.u = v;
        }
      } else {
        const e = { n, p, v: otro, u: v };
        n += 1;
        cola.push(e);
        nuevas.push(verEntrada(e));
      }
    }
    cola.sort(menorPrim);
    maxCola = Math.max(maxCola, cola.length);
    return nuevas;
  };
  meter(s);
  foto(
    "inicio",
    `El árbol empieza con solo ${s}. Lo sombreado es lo que ya está dentro, y el corte separa eso del resto. En la cola, como (peso, vértice), está cada arista que sale del ${s}.`,
  );
  const V = g.vertices.length;
  let preguntadas = 0;
  while (cola.length) {
    vuelta += 1;
    if (preguntar && preguntadas < 2 && cola.length > 1 && dentro.size < V) {
      preguntadas += 1;
      foto("elige", "Sale la entrada menor.", {
        pregunta: {
          texto: "¿Qué entrada sale ahora de la cola?",
          opciones: [...new Set(cola.slice(0, 4).map(verEntrada))].sort(
            (a, b) => a.localeCompare(b, "es", { numeric: true }),
          ),
          respuesta: verEntrada(cola[0]!),
          pista: "Sale la de menor peso; si empatan, la del vértice menor.",
        },
      });
    }
    const e = cola.shift()!;
    const x = g.aristas.find(
      (y) => (y.a === e.u && y.b === e.v) || (y.a === e.v && y.b === e.u),
    )!;
    if (dentro.has(e.v) && modo !== "sin-comprobar") {
      descartadas += 1;
      foto(
        "descarta",
        `Sale ${verEntrada(e)}, pero ${e.v} ya está dentro: la entrada es vieja y se descarta. Sin esa comprobación se colaría una arista de más.`,
        { sale: e, foco: x },
      );
      continue;
    }
    const repetido = dentro.has(e.v);
    if (repetido) roto = true;
    dentro.add(e.v);
    arbol.push(x);
    foto(
      "entra",
      repetido
        ? `Sale ${verEntrada(e)} y nadie comprueba: ${e.v} ya estaba dentro y ${tramo(x)} se agrega igual. Ahora hay ${arbol.length} aristas y un ciclo: dejó de ser un árbol.`
        : `Sale ${verEntrada(e)}: entra ${e.v} por ${tramo(x)}. Es la más barata que cruza el corte.`,
      { sale: e, foco: x },
    );
    const nuevas = meter(e.v);
    if (nuevas.length)
      foto("mete", `Desde ${e.v} salen aristas nuevas: ${nuevas.join(", ")}.`, {
        foco: x,
      });
  }
  const peso = pesoDe(arbol);
  foto(
    "fin",
    roto
      ? `Terminó con ${arbol.length} aristas: ${arbol.length - (V - 1)} de más. Sin la comprobación no es un árbol, y pesa ${peso}.`
      : modo === "indice"
        ? `El mismo árbol, de peso ${peso}. La cola nunca pasó de ${maxCola} entradas, una por vértice, pero hubo que guardar dónde está cada una.`
        : `La cola se vació. ${V - 1} aristas y peso ${peso}, en ${vuelta} vueltas, de las que ${descartadas} solo descartaron. La cola llegó a tener ${maxCola} entradas.`,
  );
  return pasos;
}

export function trazarMezcla(g: Grafo, s: string): PasoPrim[] {
  const arbol: Arista[] = [];
  const tocados = new Set([s]);
  const pasos: PasoPrim[] = [];
  let vuelta = 0;
  const foto = (
    fase: FasePrim,
    texto: string,
    extra: Partial<PasoPrim> = {},
  ) => {
    const trozos = grupos(g.vertices, arbol).filter(
      (t) => t.length > 1 || t[0] === s,
    );
    pasos.push({
      fase,
      origen: s,
      dentro: [...tocados],
      arbol: [...arbol],
      cola: [],
      vuelta,
      descartadas: 0,
      maxCola: 0,
      trozos: grupos(g.vertices, arbol),
      roto: trozos.length > 1,
      texto,
      ...extra,
    });
  };
  foto(
    "inicio",
    `Error provocado: en vez de mirar lo que sale del árbol, toma la arista más barata de todo el grafo que llegue a un vértice nuevo.`,
  );
  for (;;) {
    const x = ordenar(g).find((y) => !tocados.has(y.a) || !tocados.has(y.b));
    if (!x) break;
    vuelta += 1;
    const toca = tocados.has(x.a) || tocados.has(x.b);
    tocados.add(x.a).add(x.b);
    arbol.push(x);
    foto(
      toca ? "entra" : "fuera",
      toca
        ? `Toma ${conPeso(x)}.`
        : `Toma ${conPeso(x)}, que no toca nada de lo que ya tiene: una arista barata en la otra punta del mapa, que en Prim tendría que esperar.`,
      { foco: x },
    );
  }
  const piezas = grupos(g.vertices, arbol);
  foto(
    "fin",
    piezas.length > 1
      ? `Ya tocó todos los vértices y quedaron ${piezas.length} trozos sueltos, ${piezas.map(llaves).join(" y ")}: no conecta. Prim tiene un solo trozo desde el principio.`
      : `Esta vez acabó conectado, en el orden ${arbol.map(tramo).join(", ")}, que no es el de Prim.`,
  );
  return pasos;
}

export function distanciasPorArbol(
  g: Grafo,
  arbol: readonly Arista[],
  s: string,
): Record<string, number> {
  return Object.fromEntries(
    g.vertices.map((v) => [v, pesoDe(caminoEntre(arbol, s, v) ?? [])]),
  );
}

export const distanciasReales = (g: Grafo, s: string) =>
  Object.fromEntries(g.vertices.map((v) => [v, finalDe(g, s).d[v] ?? 0]));

export function trazarCaminos(
  g: Grafo,
  s: string,
  preguntar = true,
): PasoPrim[] {
  const minimo = arbolMinimo(g);
  const cortos = arbolDeCaminos(g, s);
  const por = distanciasPorArbol(g, minimo, s);
  const reales = distanciasReales(g, s);
  const peor = g.vertices.reduce((m, v) =>
    por[v]! - reales[v]! > por[m]! - reales[m]! ? v : m,
  );
  const notas = (d: Record<string, number>) =>
    Object.fromEntries(g.vertices.map((v) => [v, String(d[v])]));
  const comun = {
    fase: "compara" as const,
    origen: s,
    dentro: g.vertices,
    cola: [],
    vuelta: 0,
    descartadas: 0,
    maxCola: 0,
    trozos: [g.vertices],
    roto: false,
  };
  const iguales = g.vertices.every((v) => por[v] === reales[v]);
  const listaD = (d: Record<string, number>) =>
    g.vertices.map((v) => d[v]).join(", ");
  const pasos: PasoPrim[] = [
    {
      ...comun,
      arbol: minimo,
      texto: `Prim y Dijkstra se parecen en el código. Este es el árbol de expansión mínima: pesa ${pesoDe(minimo)}. Prim ordena la cola por el peso de la arista.`,
    },
  ];
  if (preguntar && peor !== s)
    pasos.push({
      ...comun,
      arbol: minimo,
      texto: "Viaja por el árbol, sumando aristas.",
      pregunta: {
        texto: `Por este árbol, ¿cuánto cuesta ir de ${s} a ${peor}?`,
        opciones: [...new Set([por[peor]!, reales[peor]!, pesoDe(minimo)])]
          .sort((a, b) => a - b)
          .map(String),
        respuesta: String(por[peor]),
        pista: "Suma solo las aristas del árbol que hay en el camino.",
      },
    });
  pasos.push(
    {
      ...comun,
      arbol: minimo,
      notas: notas(por),
      texto: iguales
        ? `Desde ${s}, por el árbol las distancias son ${listaD(por)}, y son las mínimas.`
        : `Desde ${s}, por el árbol las distancias son ${listaD(por)}. Dijkstra da ${listaD(reales)}: el árbol más barato no da el viaje más corto.`,
    },
    {
      ...comun,
      arbol: cortos,
      notas: notas(reales),
      texto: `Este es el árbol de caminos mínimos desde ${s}: Dijkstra ordena por la distancia acumulada desde el origen. Pesa ${pesoDe(cortos)}${pesoDe(cortos) > pesoDe(minimo) ? `, más que ${pesoDe(minimo)}, pero cada viaje desde ${s} es el más corto` : ", lo mismo que el mínimo"}.`,
    },
    {
      ...comun,
      arbol: minimo,
      notas: notas(por),
      libre: true,
      texto: `${iguales ? "Coinciden" : "No coinciden"} desde ${s}: el mismo árbol puede dar los caminos mínimos desde un origen y no desde otro. Toca un vértice para usarlo de origen.`,
    },
  );
  return pasos;
}
