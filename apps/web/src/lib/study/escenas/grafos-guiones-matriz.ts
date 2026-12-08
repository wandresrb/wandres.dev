import { mil, opciones } from "./crecimiento-tipos";
import {
  Red,
  crearRed,
  claveArista,
  luzDeArista,
  memoriaLista,
  memoriaMatriz,
  type Foto,
} from "./grafos";
import { grafoAlAzar } from "./grafos-medidas";
import {
  CARRETERAS,
  CIUDADES,
  VUELOS,
  marcar,
  type Guion,
  type PasoGrafo,
  type Vista,
} from "./grafos-guiones";

const PRODUCTO = [
  "para cada pareja u, v:",
  "    c[u][v] ← 0",
  "    para cada parada k:",
  "        c[u][v] ← c[u][v] + m[u][k] × m[k][v]",
];

const CASILLA = [
  "función hay_arista(m, u, v):",
  "    devolver m[u][v] = 1",
  "",
  "función vecinos(m, u):",
  "    para cada v de 0 a V − 1:",
  "        si m[u][v] = 1: anotar v",
];

function guionMatriz(): PasoGrafo[] {
  const r = crearRed(4, false, CARRETERAS);
  const f = r.foto();
  const vistas: Vista[] = ["matriz", "lista"];
  const pasos: PasoGrafo[] = [
    {
      foto: f,
      vistas,
      codigo: marcar(CASILLA, 1),
      datos: [
        { nombre: "filas", valor: "4" },
        { nombre: "columnas", valor: "4" },
        { nombre: "celdas", valor: "16" },
      ],
      texto:
        "Otra forma de guardar lo mismo: una tabla de V × V, la matriz de adyacencia. La celda m[u][v] vale 1 si hay arista de u a v.",
    },
  ];
  pasos.push({
    foto: f,
    vistas,
    toca: "matriz",
    luz: { matriz: [[2, 3]], vertices: [2, 3], aristas: [claveArista(2, 3)] },
    codigo: marcar(CASILLA, 1),
    datos: [
      { nombre: "celdas miradas", valor: "1", activa: true },
      { nombre: "respuesta", valor: "sí" },
    ],
    predice: {
      enunciado: "¿Qué celda dice si hay arista de 2 a 3? Tócala.",
      respuesta: "2,3",
      pista: "Fila del origen, columna del destino.",
    },
    texto:
      "Fila 2, columna 3: vale 1. Una sola lectura, O(1), sin buscar en nada.",
  });
  pasos.push({
    foto: f,
    vistas,
    luz: { matriz: [[3, 0]], vertices: [3, 0] },
    codigo: marcar(CASILLA, 1),
    datos: [
      { nombre: "celdas miradas", valor: "1", activa: true },
      { nombre: "respuesta", valor: "no" },
    ],
    texto: "¿Y de 3 a 0? Fila 3, columna 0: vale 0. También una lectura.",
  });
  pasos.push({
    foto: f,
    vistas,
    luz: luzDeArista(f, 0, 1),
    codigo: marcar(CASILLA, 1),
    texto:
      "En un no dirigido, la arista 0—1 enciende m[0][1] y m[1][0]. La matriz es simétrica: se ve igual doblada por la diagonal.",
  });
  const d = crearRed(4, true, VUELOS).foto();
  pasos.push({
    foto: d,
    vistas,
    rotulos: CIUDADES,
    toca: "matriz",
    luz: { matriz: [[2, 0]], vertices: [2, 0], aristas: [claveArista(2, 0)] },
    codigo: marcar(CASILLA, 1),
    predice: {
      enunciado:
        "Ahora son vuelos. ¿Qué celda dice si hay vuelo de Quito (2) a Bogotá (0)? Tócala.",
      respuesta: "2,0",
      pista: "Fila 2 por el origen, columna 0 por el destino.",
    },
    texto:
      "m[2][0] = 1. Leer fila por columna donde tocaba columna por fila invierte el sentido.",
  });
  pasos.push({
    foto: d,
    vistas,
    rotulos: CIUDADES,
    luz: { matriz: [[0, 1]], vertices: [0, 1] },
    rastro: { matriz: [[1, 0]] },
    codigo: marcar(CASILLA, 1),
    texto:
      "Con sentido ya no es simétrica: m[0][1] = 1 es Bogotá → Lima, y m[1][0] = 0 dice que no hay regreso.",
  });
  const fila = r.matriz.fila(2);
  fila.forEach((celda, k) => {
    pasos.push({
      foto: f,
      vistas,
      luz: { matriz: [celda], vertices: f.matriz[2]![k] ? [2, k] : [2] },
      rastro: { matriz: fila.slice(0, k) },
      codigo: marcar(CASILLA, f.matriz[2]![k] ? 5 : 4),
      datos: [{ nombre: "celdas miradas", valor: String(k + 1), activa: true }],
      ...(k === 0
        ? {
            predice: {
              enunciado:
                "El vértice 2 tiene 3 vecinos. ¿Cuántas celdas hay que mirar para listarlos?",
              respuesta: 4,
              opciones: opciones([3, 4, 8]),
              pista:
                "La fila no dice dónde están los unos: toca mirarla entera.",
            },
          }
        : {}),
      texto:
        k === 0
          ? "Las 4 de la fila: los unos no se pueden saltar a la primera."
          : k === 3
            ? "Vecinos cuesta O(V): la fila entera, aunque tenga pocos unos. En la lista eran solo 3 pasos."
            : `Celda ${k}: ${f.matriz[2]![k] ? "un vecino" : "vacía, pero igual la miraste"}.`,
    });
  });
  return pasos;
}

function guionMemoria(): PasoGrafo[] {
  const rejilla = (V: number) => {
    const m = new Red(V, false).cargar(
      grafoAlAzar(V, Math.round(1.5 * V), 3, false),
    );
    const unos = m.matriz.m.flat().filter(Boolean).length;
    return {
      titulo: `V = ${V}`,
      detalle: `${unos} unos de ${mil(V * V)} celdas`,
      m: m.matriz.m,
    };
  };
  const f = crearRed(4, false, CARRETERAS).foto();
  const codigo = marcar(
    ["celdas ← V × V", "# no depende de cuántas aristas haya"],
    0,
  );
  const escala = [
    ["1.000", "1.000.000", "cabe de sobra"],
    ["1.000.000", "un billón", "no cabe en un portátil"],
    ["1.000.000.000", "un trillón", "no cabe en ninguna máquina"],
  ];
  return [
    {
      foto: f,
      vistas: ["matriz", "lista"],
      codigo,
      rastro: {
        matriz: f.matriz.flatMap((l, u) => l.map((_, v) => [u, v] as const)),
      },
      datos: [
        { nombre: "lista", valor: `${memoriaLista(f)} números` },
        { nombre: "matriz", valor: `${memoriaMatriz(f)} celdas`, activa: true },
      ],
      texto:
        "En este grafo la lista guarda 12 números y la matriz 16 celdas. Aquí no pierde: si cada celda es 1 bit, guardarla es muy barato.",
    },
    {
      rejillas: [rejilla(16)],
      codigo,
      texto:
        "Este es un grafo disperso de verdad: 16 vértices, cada uno con unos 3 vecinos. Cada cuadro es una celda; los llenos son unos.",
    },
    {
      rejillas: [rejilla(16), rejilla(32)],
      codigo,
      predice: {
        enunciado:
          "Duplicas los vértices de 16 a 32. ¿Cuántas celdas tiene la matriz?",
        respuesta: "cuatro veces más",
        opciones: opciones(["el doble", "cuatro veces más"]),
        pista: "Se duplican las filas y también las columnas.",
      },
      texto:
        "Cuatro veces más: V² celdas, siempre. Los unos solo se duplicaron; lo demás es espacio vacío.",
    },
    {
      tabla: {
        columnas: ["vértices", "celdas", "¿y entonces?"],
        filas: escala,
      },
      codigo: marcar(
        codigo.map((l) => l.texto),
        1,
      ),
      texto:
        "La mayoría de los grafos reales son dispersos. Si cada usuario sigue a 200, solo una fracción minúscula de la matriz son unos.",
    },
  ];
}

function guionCaminos(): PasoGrafo[] {
  const r = crearRed(4, true, VUELOS);
  const cuadrado = r.matriz.cuadrado();
  const f: Foto = { ...r.foto(), cuadrado };
  const vistas: Vista[] = ["matriz", "cuadrado"];
  const paradas = [0, 1, 2, 3].map(
    (k) => r.matriz.m[0]![k]! * r.matriz.m[k]![3]!,
  );
  return [
    {
      foto: f,
      rotulos: CIUDADES,
      vistas,
      codigo: marcar(PRODUCTO, 0),
      texto:
        "La matriz da algo que una lista no da. Multiplicada por sí misma, M × M dice cuántos caminos de 2 pasos hay entre cada pareja.",
    },
    {
      foto: f,
      rotulos: CIUDADES,
      vistas,
      luz: { matriz: r.matriz.fila(0), vertices: [0] },
      codigo: marcar(PRODUCTO, 2, 3),
      datos: paradas.map((p, k) => ({
        nombre: `por ${k}`,
        valor: String(p),
        activa: p > 0,
      })),
      texto:
        "De Bogotá (0) a Cali (3) con una escala: prueba cada parada k. m[0][k] dice si llegas a k, y m[k][3] si de k llegas a Cali.",
    },
    {
      foto: f,
      rotulos: CIUDADES,
      vistas,
      enfoque: "cuadrado",
      luz: {
        cuadrado: [[0, 3]],
        aristas: [claveArista(0, 2), claveArista(2, 3)],
        vertices: [0, 2, 3],
      },
      codigo: marcar(PRODUCTO, 3),
      texto: "Solo Quito funciona: 0 → 2 → 3. Por eso la celda vale 1.",
    },
    {
      foto: f,
      rotulos: CIUDADES,
      vistas,
      enfoque: "cuadrado",
      luz: {
        cuadrado: [[2, 2]],
        aristas: [claveArista(2, 0), claveArista(0, 2)],
        vertices: [2, 0],
      },
      codigo: marcar(PRODUCTO, 3),
      predice: {
        enunciado:
          "¿Cuántos caminos de 2 pasos salen de Quito (2) y vuelven a Quito?",
        respuesta: 1,
        opciones: opciones([0, 1, 2]),
        pista: "Sigue las flechas que salen del 2 y mira cuáles regresan.",
      },
      texto:
        "Uno: 2 → 0 → 2. Esto enlaza los grafos con el álgebra lineal, y es la base de varios algoritmos.",
    },
  ];
}

export const GUIONES_MATRIZ = {
  matriz: guionMatriz,
  "matriz-memoria": guionMemoria,
  caminos: guionCaminos,
} satisfies Record<string, Guion>;
