import type { FilaBarra } from "./crecimiento-guiones";
import {
  opciones,
  type Dato,
  type Linea,
  type Medida,
  type Pregunta,
} from "./crecimiento-tipos";
import {
  Red,
  crearRed,
  claveArista,
  lecturasDe,
  luzDeArista,
  luzDeVertice,
  maxAristas,
  memoriaLista,
  sumaDeGrados,
  type Cuenta,
  type Foto,
  type Luz,
  type Par,
} from "./grafos";

export type Vista = "lista" | "inversa" | "matriz" | "cuadrado" | "csr";

export interface CeldaBanda {
  id: string;
  valor: string;
  tono?: "foco" | "rastro" | "mal" | "tenue" | undefined;
}

export interface Banda {
  nombre: string;
  celdas: readonly (CeldaBanda | null)[];
  indices?: boolean;
}

export interface Bandas {
  filas: readonly Banda[];
  rango?: { banda: number; desde: number; hasta: number; texto: string };
}

export interface Rejilla {
  titulo: string;
  detalle: string;
  m: readonly (readonly number[])[];
}

export interface Bitacora {
  columnas: readonly string[];
  filas: readonly (readonly string[])[];
}

export interface PasoGrafo {
  texto: string;
  predice?: Pregunta | undefined;
  foto?: Foto | undefined;
  rotulos?: readonly string[] | undefined;
  vistas?: readonly Vista[] | undefined;
  enfoque?: Vista | undefined;
  luz?: Luz | undefined;
  rastro?: Luz | undefined;
  datos?: readonly Dato[] | undefined;
  codigo?: readonly Linea[] | undefined;
  tabla?: Bitacora | undefined;
  medida?: Medida | undefined;
  filas?: readonly FilaBarra[] | undefined;
  titulo?: string | undefined;
  rejillas?: readonly Rejilla[] | undefined;
  bandas?: Bandas | undefined;
  toca?: "vertice" | "matriz" | "destinos" | undefined;
  verCsr?: boolean | undefined;
  cuenta?: Cuenta | undefined;
}

export type Guion = (error: boolean) => PasoGrafo[];

export const CIUDADES = ["Bogotá", "Lima", "Quito", "Cali"];

export const CARRETERAS: readonly Par[] = [
  [0, 1],
  [0, 2],
  [1, 2],
  [2, 3],
];
export const VUELOS: readonly Par[] = [
  [0, 1],
  [0, 2],
  [2, 0],
  [2, 3],
];
const ENTRADAS: readonly Par[] = [
  [0, 1],
  [1, 2],
  [2, 0],
  [0, 2],
];

export const marcar = (
  bloque: readonly string[],
  ...activas: number[]
): Linea[] =>
  bloque.map((texto, k) => ({ texto, activa: activas.includes(k) }));

export const lineasDe = (p: PasoGrafo, parado: boolean): Linea[] =>
  (p.codigo ?? []).map((l) => ({ ...l, activa: Boolean(l.activa) && !parado }));

const CREAR = [
  "función crear(V):",
  "    g ← array de V listas vacías",
  "",
  "función añadir_arista(g, u, v):",
  "    agregar v a g[u]",
  "    agregar u a g[v]  # no dirigido",
  "",
  "función vecinos(g, u):",
  "    devolver g[u]",
];
const HAY_ARISTA = [
  "función hay_arista(g, u, v):",
  "    para cada w en g[u]:",
  "        si w = v: devolver sí",
  "    devolver no",
];
const QUITAR = [
  "función quitar_arista(g, u, v):",
  "    buscar v en g[u] y quitarlo",
  "    buscar u en g[v] y quitarlo",
];
const ENTRANTES = [
  "función quién_me_apunta(g, v):",
  "    para cada u de 0 a V − 1:",
  "        para cada w en g[u]:",
  "            si w = v: anotar u",
];

const basicos = (f: Foto): Dato[] => [
  { nombre: "V, vértices", valor: String(f.V) },
  { nombre: "E, aristas", valor: String(f.aristas.length) },
  { nombre: "¿dirigido?", valor: f.dirigido ? "sí" : "no" },
];

const siNo = opciones(["Sí", "No"]);

function guionProblema(): PasoGrafo[] {
  const r = new Red(4, false);
  const base = { rotulos: CIUDADES, codigo: marcar(CREAR, 1) };
  const pasos: PasoGrafo[] = [
    {
      ...base,
      foto: r.foto(),
      datos: basicos(r.foto()),
      texto:
        "Cuatro ciudades, y nada dice todavía cuáles se conectan con cuáles.",
    },
  ];
  r.agregar(0, 1);
  pasos.push({
    ...base,
    foto: r.foto(),
    datos: basicos(r.foto()),
    luz: luzDeArista(r.foto(), 0, 1),
    texto:
      "Una carretera une Bogotá y Lima. Cada ciudad es un vértice, y cada conexión, una arista.",
  });
  r.agregar(0, 2);
  r.agregar(1, 2);
  r.agregar(2, 3);
  const vias = r.foto();
  pasos.push({
    ...base,
    foto: vias,
    datos: basicos(vias),
    texto:
      "Con tres carreteras más tienes un grafo: vértices unidos por aristas. Escribimos V para los vértices y E para las aristas.",
  });
  pasos.push({
    ...base,
    foto: vias,
    toca: "vertice",
    luz: luzDeVertice(vias, 2),
    datos: [
      ...basicos(vias).slice(0, 2),
      { nombre: "grado de Quito", valor: "3", activa: true },
    ],
    predice: {
      enunciado: "¿Qué ciudad tiene más carreteras? Tócala.",
      respuesta: 2,
      pista: "Cuenta las líneas que salen de cada punto.",
    },
    texto:
      "Quito tiene 3. Ese número es su grado: cuántas aristas tiene un vértice.",
  });
  const vuelos = crearRed(4, true, VUELOS).foto();
  pasos.push({
    ...base,
    foto: vuelos,
    datos: basicos(vuelos),
    predice: {
      enunciado:
        "Ahora las conexiones son vuelos. Si hay vuelo de Bogotá a Lima, ¿eso asegura el de regreso?",
      respuesta: "No",
      opciones: siNo,
      pista: "Una aerolínea puede volar solo en un sentido.",
    },
    texto:
      "No. Una arista con sentido se dibuja con flecha, y el grafo se llama dirigido. La carretera iba en los dos sentidos: era no dirigido.",
  });
  pasos.push({
    ...base,
    foto: vuelos,
    datos: basicos(vuelos),
    luz: { aristas: [claveArista(0, 2), claveArista(2, 0)], vertices: [0, 2] },
    texto:
      "Bogotá → Quito y Quito → Bogotá son dos aristas distintas. Lima no tiene ningún vuelo de salida.",
  });
  return pasos;
}

const SITUACIONES = [
  {
    nombre: "amigos",
    v: "personas",
    a: "amistad",
    dirigido: false,
    rotulos: ["Ana", "Beto", "Cris", "Dani"],
    pregunta: "Amigos en una red: si Ana es amiga de Beto, ¿Beto lo es de Ana?",
    pista: "La amistad se acepta entre los dos.",
    fin: "Sí: la amistad va en los dos sentidos, así que no es dirigido.",
  },
  {
    nombre: "seguidores",
    v: "personas",
    a: "sigue a",
    dirigido: true,
    rotulos: ["Ana", "Beto", "Cris", "Dani"],
    pregunta: "Seguidores: si Ana sigue a Beto, ¿Beto sigue a Ana?",
    pista: "Puedes seguir a alguien que no sabe quién eres.",
    fin: "No siempre: «sigue a» tiene sentido. Mismos vértices, otro grafo.",
  },
  {
    nombre: "calles",
    v: "cruces",
    a: "tramos de calle",
    dirigido: true,
    rotulos: ["cruce A", "cruce B", "cruce C", "cruce D"],
    pregunta:
      "Un mapa de calles: ¿todo tramo se puede andar en los dos sentidos?",
    pista: "Piensa en una calle de sentido único.",
    fin: "No: por los sentidos únicos, el mapa es dirigido. Aquí el vértice es el cruce, no la calle.",
  },
  {
    nombre: "dependencias",
    v: "módulos",
    a: "usa a",
    dirigido: true,
    rotulos: ["app", "red", "datos", "base"],
    pregunta:
      "Módulos de un proyecto: si `app` usa a `red`, ¿`red` usa a `app`?",
    pista: "Lo normal es que la dependencia vaya en una sola dirección.",
    fin: "No: la dependencia tiene sentido. Por eso un compilador puede ordenar qué construir primero.",
  },
  {
    nombre: "páginas",
    v: "páginas",
    a: "enlaces",
    dirigido: true,
    rotulos: ["inicio", "blog", "ayuda", "precios"],
    pregunta:
      "Páginas web: si una página enlaza a otra, ¿la otra la enlaza a ella?",
    pista: "Enlazar a una página no le pide permiso a nadie.",
    fin: "No siempre: un enlace va de una página a otra. También es dirigido.",
  },
];

function guionModelar(): PasoGrafo[] {
  const columnas = ["situación", "vértices", "aristas", "sentido"];
  const inicial = crearRed(4, false, CARRETERAS).foto();
  const pasos: PasoGrafo[] = [
    {
      foto: inicial,
      rotulos: ["?", "?", "?", "?"],
      tabla: { columnas, filas: [] },
      texto:
        "Antes de guardar nada hay que decidir qué es vértice y qué es arista. Eso no viene dado: lo decides tú.",
    },
  ];
  const filas: string[][] = [];
  for (const s of SITUACIONES) {
    filas.push([s.nombre, s.v, s.a, s.dirigido ? "sí" : "no"]);
    pasos.push({
      foto: crearRed(4, s.dirigido, CARRETERAS).foto(),
      rotulos: s.rotulos,
      tabla: { columnas, filas: [...filas] },
      predice: {
        enunciado: s.pregunta,
        respuesta: s.dirigido ? "No siempre" : "Sí, siempre",
        opciones: opciones(["Sí, siempre", "No siempre"]),
        pista: s.pista,
      },
      texto: s.fin,
    });
  }
  pasos.push({
    foto: pasos.at(-1)!.foto,
    rotulos: pasos.at(-1)!.rotulos,
    tabla: { columnas, filas: [...filas] },
    texto:
      "Dos preguntas deciden lo que sigue: ¿quiénes son los vecinos de v? y ¿hay una arista entre u y v? Un vecino es el vértice al que llega una arista.",
  });
  return pasos.map((p) => ({
    ...p,
    codigo: marcar(
      [
        "# vértices: ¿qué cosas hay?",
        "# aristas: ¿qué las conecta?",
        "# ¿la conexión tiene sentido?",
      ],
      0,
      1,
      2,
    ),
  }));
}

const ANILLO: readonly Par[] = Array.from(
  { length: 8 },
  (_, u) => [u, (u + 1) % 8] as const,
);

function guionDisperso(): PasoGrafo[] {
  const V = 8;
  const codigo = marcar(
    [
      "máximo ← V × (V − 1) / 2",
      "disperso: E parecido a V",
      "denso: E cerca de V²",
    ],
    0,
  );
  const datos = (f: Foto, activa = false): Dato[] => [
    { nombre: "V", valor: String(f.V) },
    { nombre: "E", valor: String(f.aristas.length), activa },
    { nombre: "máximo", valor: activa ? String(maxAristas(V)) : "?" },
  ];
  const ralo = crearRed(V, false, ANILLO).foto();
  const pasos: PasoGrafo[] = [
    {
      foto: ralo,
      datos: datos(ralo),
      codigo,
      texto:
        "Ocho cruces, cada uno unido a dos vecinos: E = 8, igual que V. En un mapa de calles, cada cruce toca unas cuatro calles, tenga la ciudad mil cruces o un millón.",
    },
  ];
  const conCero = new Red(V, false);
  for (let v = 1; v < V; v++) conCero.agregar(0, v);
  const f0 = conCero.foto();
  pasos.push({
    foto: f0,
    datos: datos(f0),
    luz: luzDeVertice(f0, 0),
    codigo,
    texto:
      "Otro extremo: conecta todo con todo. El vértice 0 toca a los otros 7.",
  });
  for (let u = 1; u < V; u++)
    for (let v = u + 1; v < V; v++) conCero.agregar(u, v);
  const lleno = conCero.foto();
  pasos.push({
    foto: lleno,
    datos: datos(lleno, true),
    codigo,
    predice: {
      enunciado:
        "Con 8 vértices, todos conectados con todos, ¿cuántas aristas hay?",
      respuesta: 28,
      opciones: opciones([8, 28, 56, 64]),
      pista:
        "Cada vértice toca a 7, pero cada arista tiene dos extremos: 8 × 7 cuenta dos veces.",
    },
    texto: `Son ${maxAristas(V)}: V(V − 1)/2. Crece como V², mientras el mapa de calles crece como V.`,
  });
  pasos.push({
    foto: lleno,
    datos: datos(lleno, true),
    codigo: marcar(
      codigo.map((l) => l.texto),
      1,
      2,
    ),
    texto:
      "Un grafo es disperso si E se parece a V, y denso si E se acerca a V². Esa diferencia va a decidir cómo guardarlo.",
  });
  return pasos;
}

function guionLista(error: boolean): PasoGrafo[] {
  const r = new Red(4, false, { unaEntrada: error });
  const vistas: Vista[] = ["lista"];
  const pasos: PasoGrafo[] = [
    {
      foto: r.foto(),
      vistas,
      codigo: marcar(CREAR, 0, 1),
      datos: basicos(r.foto()),
      texto:
        "Un array con una lista vacía por vértice. Ahí irán sus vecinos: esta es la lista de adyacencia.",
    },
  ];
  for (const [n, [u, v]] of CARRETERAS.entries()) {
    const antes = r.foto();
    const conUna: Foto = {
      ...antes,
      aristas: [...antes.aristas, { u, v }],
      lista: antes.lista.map((l, k) => (k === u ? [...l, v] : l)),
    };
    r.agregar(u, v);
    const despues = r.foto();
    const pregunta = n === 2 && !error;
    pasos.push({
      foto: conUna,
      vistas,
      codigo: marcar(CREAR, 4),
      datos: basicos(conUna),
      luz: {
        aristas: [claveArista(u, v)],
        vertices: [u, v],
        lista: [[u, conUna.lista[u]!.length - 1]],
      },
      texto: `Arista ${u}—${v}: anota ${v} en la lista de ${u}.`,
    });
    if (error) continue;
    pasos.push({
      foto: despues,
      vistas,
      codigo: marcar(CREAR, 5),
      datos: basicos(despues),
      luz: {
        aristas: [claveArista(u, v)],
        vertices: [u, v],
        lista: [[v, despues.lista[v]!.length - 1]],
      },
      ...(pregunta
        ? {
            predice: {
              enunciado: `Después de anotar ${v} en la lista de ${u}, ¿queda algo por hacer?`,
              respuesta: `Anotar ${u} en la de ${v}`,
              opciones: opciones([`Nada`, `Anotar ${u} en la de ${v}`]),
              pista:
                "La carretera también se puede andar desde el otro extremo.",
            },
          }
        : {}),
      texto: `Y también ${u} en la lista de ${v}: en un no dirigido, cada arista aparece dos veces.`,
    });
  }
  const f = r.foto();
  if (error) {
    pasos.push({
      foto: f,
      vistas,
      codigo: marcar(CREAR, 8),
      luz: luzDeVertice(f, 3),
      datos: [{ nombre: "vecinos(3)", valor: "nada", activa: true }],
      texto:
        "La carretera 2—3 está en el dibujo, pero vecinos(3) no devuelve nada: desde el 3, la conexión no existe.",
    });
    return pasos;
  }
  const grados = f.lista.map((l) => l.length);
  pasos.push({
    foto: f,
    vistas,
    codigo: marcar(CREAR, 8),
    datos: [
      { nombre: "listas", valor: String(grados.length) },
      { nombre: "suma", valor: String(sumaDeGrados(f)), activa: true },
      { nombre: "2 × E", valor: String(2 * f.aristas.length) },
    ],
    predice: {
      enunciado: "Los largos de las listas son 2, 2, 3 y 1. ¿Cuánto suman?",
      respuesta: 8,
      opciones: opciones([4, 6, 8, 12]),
      pista: "Suma los cuatro números: son los grados.",
    },
    texto:
      "8, el doble de E, porque cada arista cuenta en sus dos extremos. Es una comprobación rápida de que construiste bien las listas.",
  });
  return pasos;
}

function guionListaCosto(): PasoGrafo[] {
  const r = crearRed(4, false, CARRETERAS);
  const f = r.foto();
  const vistas: Vista[] = ["lista"];
  const pasos: PasoGrafo[] = [];
  const cuenta = (n: number, activa = true): Dato[] => [
    { nombre: "casillas miradas", valor: String(n), activa },
    { nombre: "memoria", valor: `${f.V} + ${sumaDeGrados(f)} números` },
  ];
  pasos.push({
    foto: f,
    vistas,
    luz: { filas: [2], vertices: [2] },
    codigo: marcar(CREAR, 7, 8),
    datos: cuenta(0, false),
    texto: "vecinos(2): saltas directo a la lista del 2. No miras a nadie más.",
  });
  pasos.push({
    foto: f,
    vistas,
    luz: {
      lista: [
        [2, 0],
        [2, 1],
        [2, 2],
      ],
      vertices: [2, 0, 1, 3],
    },
    codigo: marcar(CREAR, 8),
    datos: cuenta(3),
    texto:
      "Un paso por vecino: 3, su grado. Listar vecinos cuesta O(grado de v), sin mirar a nadie más.",
  });
  const b = lecturasDe(r, { tipo: "existe", u: 2, v: 3 });
  b.lista.forEach((celda, k) => {
    const w = f.lista[2]![k]!;
    pasos.push({
      foto: f,
      vistas,
      luz: { lista: [celda], vertices: [2, 3] },
      rastro: { lista: b.lista.slice(0, k) },
      codigo: marcar(HAY_ARISTA, w === 3 ? 2 : 1),
      datos: cuenta(k + 1),
      ...(k === 0
        ? {
            predice: {
              enunciado:
                "¿Hay arista 2—3? ¿Cuántas casillas de la lista del 2 miras?",
              respuesta: 3,
              opciones: opciones([1, 2, 3, 4]),
              pista:
                "La lista del 2 es 0, 1, 3. Busca el 3 desde el principio.",
            },
          }
        : {}),
      texto:
        k === 0
          ? `Son 3. Primero miras el ${w}: no es.`
          : w === 3
            ? "El 3 estaba al final: 3 casillas. «¿Hay arista?» cuesta O(grado de u), porque hay que buscar."
            : `Luego el ${w}: tampoco.`,
    });
  });
  pasos.push({
    foto: f,
    vistas,
    rastro: { filas: [0, 1, 2, 3] },
    codigo: marcar(CREAR, 1),
    datos: [
      { nombre: "vértices", valor: String(f.V) },
      { nombre: "entradas", valor: String(sumaDeGrados(f)) },
      { nombre: "números", valor: String(memoriaLista(f)), activa: true },
    ],
    texto:
      "Memoria: 4 listas y 8 entradas, 12 números. En general, O(V + E): crece con lo que el grafo tiene de verdad.",
  });
  return pasos;
}

function guionBorrar(): PasoGrafo[] {
  const r = crearRed(4, false, CARRETERAS);
  const f = r.foto();
  const vistas: Vista[] = ["lista"];
  const pasos: PasoGrafo[] = [
    {
      foto: f,
      vistas,
      luz: luzDeArista(f, 0, 2),
      codigo: marcar(QUITAR, 0),
      texto: "Quitar la carretera 0—2. Toca borrarla en los dos lados.",
      datos: [{ nombre: "casillas miradas", valor: "0" }],
    },
  ];
  const lado1 = new Red(4, false);
  for (const [u, v] of CARRETERAS) lado1.agregar(u, v);
  const b0 = lado1.lista.quitar(0, 2);
  const b2 = lado1.lista.quitar(2, 0);
  pasos.push({
    foto: f,
    vistas,
    luz: { lista: b0.leidas.slice(-1) },
    rastro: { lista: b0.leidas.slice(0, -1) },
    codigo: marcar(QUITAR, 1),
    datos: [
      {
        nombre: "casillas miradas",
        valor: String(b0.leidas.length),
        activa: true,
      },
    ],
    predice: {
      enunciado: "¿En cuántas listas hay que buscar la arista 0—2?",
      respuesta: 2,
      opciones: opciones([1, 2, 4]),
      pista: "Está anotada una vez por cada extremo.",
    },
    texto: "En 2. En la lista del 0 la encuentras recorriéndola.",
  });
  r.quitar(0, 2);
  const g = r.foto();
  pasos.push({
    foto: { ...g, aristas: f.aristas },
    vistas,
    rastro: { vertices: [0, 2] },
    codigo: marcar(QUITAR, 2),
    datos: [
      {
        nombre: "casillas miradas",
        valor: String(b0.leidas.length + b2.leidas.length),
        activa: true,
      },
    ],
    texto: "Luego la buscas en la lista del 2. Cada lado cuesta O(grado).",
  });
  pasos.push({
    foto: g,
    vistas,
    codigo: marcar(QUITAR),
    datos: basicos(g),
    texto:
      "Ya no queda rastro: el dibujo y las listas vuelven a estar de acuerdo.",
  });
  const mapa = new Map<string, Set<string>>();
  const nombres = ["ana", "beto", "cris", "dani"];
  for (const [u, v] of CARRETERAS) {
    const a = nombres[u]!;
    const b = nombres[v]!;
    (mapa.get(a) ?? mapa.set(a, new Set()).get(a)!).add(b);
    (mapa.get(b) ?? mapa.set(b, new Set()).get(b)!).add(a);
  }
  const codigoMapa = marcar(
    [
      "mapa[usuario] ← conjunto de vecinos",
      "",
      "función hay_arista(u, v):",
      "    devolver v está en mapa[u]",
    ],
    0,
  );
  pasos.push({
    foto: crearRed(4, false, CARRETERAS).foto(),
    rotulos: nombres,
    tabla: {
      columnas: ["usuario", "conjunto de vecinos"],
      filas: [...mapa].map(([k, s]) => [k, [...s].join(", ")]),
    },
    codigo: codigoMapa,
    texto:
      "Con nombres en vez de números, una tabla hash lleva de nombre a número. O guarda la lista misma en tablas: mapa[usuario] = conjunto de vecinos.",
  });
  pasos.push({
    foto: crearRed(4, false, CARRETERAS).foto(),
    rotulos: nombres,
    luz: { aristas: [claveArista(2, 3)], vertices: [2, 3] },
    tabla: {
      columnas: ["pregunta", "respuesta", "mira"],
      filas: [
        [
          "¿cris y dani?",
          mapa.get("cris")!.has("dani") ? "sí" : "no",
          "1 conjunto",
        ],
      ],
    },
    codigo: marcar(
      codigoMapa.map((l) => l.texto),
      2,
      3,
    ),
    texto:
      "«¿Hay arista?» pasa a O(1) esperado, a cambio de más memoria. Es lo práctico cuando el grafo cambia mucho y haces los dos tipos de pregunta.",
  });
  return pasos;
}

function guionEntrada(): PasoGrafo[] {
  const r = crearRed(3, true, ENTRADAS);
  const f = r.foto();
  const vistas: Vista[] = ["lista"];
  const pasos: PasoGrafo[] = [
    {
      foto: f,
      vistas,
      codigo: marcar(CREAR, 4),
      datos: basicos(f),
      texto:
        "En un dirigido, cada arista va una sola vez: en la lista de su origen. Por eso 2 → 0 y 0 → 2 son entradas distintas.",
    },
    {
      foto: f,
      vistas,
      luz: luzDeVertice(f, 0),
      codigo: marcar(CREAR, 8),
      datos: [{ nombre: "casillas miradas", valor: "2", activa: true }],
      texto:
        "¿A quién apunta el 0? Basta su lista: 1 y 2. Son sus vecinos de salida.",
    },
  ];
  const { lista: leidas, vecinos } = lecturasDe(r, { tipo: "entrantes", v: 2 });
  leidas.forEach(([u, k], n) => {
    const w = f.lista[u]![k]!;
    pasos.push({
      foto: f,
      vistas,
      luz: { lista: [[u, k]], vertices: w === 2 ? [u, 2] : [u] },
      rastro: { lista: leidas.slice(0, n) },
      codigo: marcar(ENTRANTES, w === 2 ? 3 : 2),
      datos: [
        { nombre: "casillas miradas", valor: String(n + 1), activa: true },
        {
          nombre: "me apuntan",
          valor:
            leidas
              .slice(0, n + 1)
              .filter(([a, b]) => f.lista[a]![b] === 2)
              .map(([a]) => a)
              .join(", ") || "·",
        },
      ],
      ...(n === 0
        ? {
            predice: {
              enunciado:
                "¿Quién apunta al 2? ¿Cuántas casillas hay que mirar para saberlo?",
              respuesta: 4,
              opciones: opciones([1, 2, 4]),
              pista:
                "Ninguna lista dice quién llega al 2: están ordenadas por origen.",
            },
          }
        : {}),
      texto:
        n === 0
          ? "Todas: 4. Las listas guardan a quién apuntas, no quién te apunta."
          : n === leidas.length - 1
            ? `Le apuntan ${vecinos.join(" y ")}, y costó recorrer las 4 entradas.`
            : w === 2
              ? `El ${u} apunta al 2: lo anotas y sigues.`
              : `Esta entrada es ${u} → ${w}: no sirve, y sigues.`,
    });
  });
  const inversas: number[][] = f.lista.map(() => []);
  f.lista.forEach((l, u) => l.forEach((w) => inversas[w]!.push(u)));
  const conInversa: Foto = { ...f, entrantes: inversas };
  pasos.push({
    foto: conInversa,
    vistas: ["lista", "inversa"],
    enfoque: "inversa",
    luz: {
      entrantes: inversas[2]!.map((_, k) => [2, k] as const),
      vertices: [2],
    },
    codigo: marcar(
      [
        "por cada arista u → v:",
        "    agregar v a salida[u]",
        "    agregar u a entrada[v]",
      ],
      2,
    ),
    datos: [{ nombre: "casillas miradas", valor: "2", activa: true }],
    texto:
      "La salida: una segunda estructura con las aristas al revés. Quién apunta al 2 se lee en 2 pasos, a cambio de duplicar la memoria.",
  });
  pasos.push({
    foto: conInversa,
    vistas: ["lista", "inversa"],
    enfoque: "inversa",
    luz: {
      lista: [[0, 1]],
      entrantes: [[2, 1]],
      aristas: [claveArista(0, 2)],
      vertices: [0, 2],
    },
    codigo: marcar(
      [
        "por cada arista u → v:",
        "    agregar v a salida[u]",
        "    agregar u a entrada[v]",
      ],
      1,
      2,
    ),
    texto:
      "Y da una regla nueva que debes mantener: las dos estructuras tienen que estar de acuerdo. Cada arista se escribe en ambas.",
  });
  return pasos;
}

export const GUIONES = {
  problema: guionProblema,
  modelar: guionModelar,
  disperso: guionDisperso,
  lista: guionLista,
  "lista-costo": guionListaCosto,
  borrar: guionBorrar,
  entrada: guionEntrada,
} satisfies Record<string, Guion> as Record<string, Guion> & {
  lista: Guion;
};
