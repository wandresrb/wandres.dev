import {
  dato,
  lineas,
  num,
  textoBits,
  tira,
  tonoRank,
  type PasoS,
  type VectorF,
} from "./sucintas-foto";
import { ArrayDisperso, MANO, Rank } from "./sucintas";

export const OCHO = textoBits("1 0 1 1 0 0 1 0");

const CONTAR = [
  "función rank(i):",
  "    cuenta ← 0",
  "    para k en [0, i):",
  "        cuenta ← cuenta + bits[k]",
  "    devolver cuenta",
] as const;

const BUSCAR = [
  "función select(j):",
  "    vistos ← 0",
  "    para k en [0, n):",
  "        si bits[k] = 1:",
  "            si vistos = j: devolver k",
  "            vistos ← vistos + 1",
] as const;

export function guionPreguntas(): PasoS[] {
  const r = new Rank(OCHO, MANO);
  const tocar = (i: number): Partial<PasoS> => ({
    tira: tira(OCHO, { cursor: i, tono: tonoRank(i), ordinales: true }),
    datos: [dato(`rank(${i})`, r.rank(i), true), dato("unos en total", r.unos)],
    codigo: lineas(CONTAR, 4),
  });
  return [
    {
      texto:
        "Ocho sillas en fila, numeradas desde 0. Un 1 es una silla ocupada y un 0, una vacía. La fila entera cabe en 8 bits.",
      tira: tira(OCHO),
      codigo: lineas(CONTAR),
      datos: [dato("sillas", 8), dato("ocupadas", r.unos)],
    },
    {
      texto:
        "Primera pregunta: ¿cuántas personas están sentadas antes de la silla 4? La línea marca dónde paras. Miras las sillas 0, 1, 2 y 3, y la 4 no cuenta.",
      tira: tira(OCHO, { cursor: 4, tono: tonoRank(4) }),
      codigo: lineas(CONTAR, [2, 3]),
      datos: [dato("antes de la 4", r.rank(4), true)],
    },
    {
      texto: "Ahora la misma pregunta, con la línea un poco más allá.",
      tira: tira(OCHO, { cursor: 7 }),
      codigo: lineas(CONTAR, 2),
      predice: {
        enunciado: "¿cuántas personas hay antes de la silla 7?",
        respuesta: r.rank(7),
        opciones: [
          { valor: 3, etiqueta: "3" },
          { valor: 4, etiqueta: "4" },
          { valor: 5, etiqueta: "5" },
        ],
        pista: "Cuenta los unos de las sillas 0 a 6. La silla 7 no cuenta.",
      },
    },
    {
      texto:
        "Son 4. Esa pregunta tiene nombre: rank(i) cuenta los unos de las posiciones [0, i), desde la 0 hasta justo antes de la i. Así, rank(4) = 3 y rank(7) = 4.",
      tira: tira(OCHO, { cursor: 7, tono: tonoRank(7) }),
      codigo: lineas(CONTAR, 4),
      datos: [dato("rank(4)", 3), dato("rank(7)", 4, true)],
    },
    {
      texto:
        "Segunda pregunta, al revés: ¿en qué silla está sentada la tercera persona? Numera a las personas desde 0, igual que las sillas: 0, 1, 2. La tercera es la número 2.",
      tira: tira(OCHO, {
        tono: (_, valor) => (valor ? "normal" : "tenue"),
        ordinales: true,
      }),
      codigo: lineas(BUSCAR),
      datos: [dato("personas", r.unos)],
      predice: {
        enunciado: "toca la silla de la persona número 2.",
        respuesta: r.select(2)!.posicion,
        pista: "Mira los números bajo cada 1: busca n.º 2.",
      },
    },
    {
      texto:
        "En la silla 3. Esta pregunta se llama select(j): la posición del uno número j, contando desde 0. Así, select(2) = 3.",
      tira: tira(OCHO, {
        tono: (i, valor) => (i === 3 ? "foco" : valor ? "normal" : "tenue"),
        ordinales: true,
      }),
      codigo: lineas(BUSCAR, 4),
      datos: [dato("select(2)", 3, true)],
    },
    {
      texto:
        "Rank va de una posición a un conteo, y select de un conteo a una posición. Toca una casilla y mira el rank de ahí.",
      etiqueta: "Seguir",
      toque: { inicial: 5, aplicar: tocar },
      codigo: lineas(CONTAR, 4),
    },
  ];
}

const PRESENTE = textoBits("0100 1100 0000 1000");
const VALORES = [40, 70, 10, 90];

const LEER = [
  "función leer(i):",
  "    si presente[i] = 0: devolver nada",
  "    devolver valores[rank(i)]",
] as const;

const vector = (foco?: number, desde?: number): VectorF => ({
  rotulo: "valores",
  valores: VALORES,
  foco,
  desde,
});

export function guionDisperso(): PasoS[] {
  const d = new ArrayDisperso(PRESENTE, VALORES);
  const r = d.presente;
  const leerEn = (i: number): Partial<PasoS> => {
    const h = d.leer(i);
    return {
      tira: tira(PRESENTE, {
        cursor: i,
        tono: (k, v) => (k === i ? "normal" : tonoRank(i)(k, v)),
        vector: vector(h.indice, h.indice === undefined ? undefined : i),
      }),
      datos: [
        dato(`presente[${i}]`, r.leer(i)),
        dato(`rank(${i})`, h.indice ?? "—"),
        dato("valor", h.valor ?? "nada", true),
      ],
      codigo: lineas(LEER, h.indice === undefined ? 1 : 2),
    };
  };
  return [
    {
      texto:
        "Un array de 16 posiciones con valor en solo cuatro: la 1 vale 40, la 4 vale 70, la 5 vale 10 y la 12 vale 90. Guardarlo entero son 16 enteros, casi todos vacíos.",
      tira: {
        bits: PRESENTE.map((b, i) => ({
          valor: b ? VALORES[r.rank(i)]! : 0,
          tono: b ? "foco" : "tenue",
        })),
      },
      codigo: lineas(LEER),
      datos: [dato("posiciones", 16), dato("con valor", 4)],
    },
    {
      texto:
        "Parte el array en dos piezas. Un bit por posición dice si hay valor, y los valores van seguidos, sin huecos. El primer 1 de la tira va con el primer valor, el segundo 1 con el segundo.",
      tira: tira(PRESENTE, { vector: vector() }),
      codigo: lineas(LEER),
      datos: [dato("bits", 16), dato("valores", 4)],
    },
    {
      texto:
        "¿Cuánto vale la posición 5? Su bit es 1, así que hay valor. ¿Cuál de los cuatro? Tantos como unos hay antes de la 5.",
      tira: tira(PRESENTE, {
        cursor: 5,
        tono: (i) => (i === 5 ? "foco" : "normal"),
        vector: vector(),
      }),
      codigo: lineas(LEER, 1),
      predice: {
        enunciado: "¿qué casilla de valores le toca a la posición 5?",
        respuesta: 2,
        opciones: [
          { valor: 1, etiqueta: "valores[1]" },
          { valor: 2, etiqueta: "valores[2]" },
          { valor: 5, etiqueta: "valores[5]" },
        ],
        pista: "Cuenta los unos de las posiciones 0 a 4.",
      },
    },
    {
      texto:
        "rank(5) = 2, así que es valores[2], que vale 10. El conteo traduce una posición grande a un índice pequeño.",
      ...leerEn(5),
    },
    {
      texto:
        "¿Y la posición 7? Su bit es 0: no hay nada, y no hizo falta contar.",
      ...leerEn(7),
    },
    {
      texto:
        "Y al revés: ¿en qué posición está el tercer valor, j = 2? select(2) = 5. Rank y select son inversas sobre los unos: rank(select(j)) = j.",
      tira: tira(PRESENTE, {
        cursor: 5,
        tono: (i) => (i === 5 ? "foco" : "normal"),
        vector: vector(2, 5),
      }),
      codigo: lineas(["función posición(j):", "    devolver select(j)"], 1),
      datos: [dato("select(2)", 5, true), dato("rank(5)", 2, true)],
    },
    {
      texto:
        "Toca cualquier posición de la tira y sigue el hilo hasta su valor.",
      etiqueta: "Seguir",
      toque: { inicial: 12, aplicar: leerEn },
      codigo: lineas(LEER, 2),
    },
    {
      texto:
        "Con 16 posiciones no se gana nada. Con mil millones de posiciones y un millón de valores, pasas de 8 GB a 125 MB de bits más 8 MB de valores.",
      filas: [
        { nombre: "Array entero", valor: 8000, rotulo: "8 GB" },
        { nombre: "Bits y valores", valor: 133, rotulo: "133 MB", foco: true },
      ],
      titulo: "Mil millones de posiciones, un millón de valores",
      codigo: lineas(LEER, 2),
    },
  ];
}

const RANGO = ["función activos(a, b):", "    devolver rank(b) − rank(a)"];
const SIGUIENTE = ["función siguiente(i):", "    devolver select(rank(i + 1))"];
const CEROS = ["función ceros_antes(i):", "    devolver i − rank(i)"];

export function guionConsultas(): PasoS[] {
  const r = new Rank(OCHO, MANO);
  const a = 2;
  const b = 7;
  const i = 3;
  const sig = r.select(r.rank(i + 1))!.posicion;
  const tocar = (p: number): Partial<PasoS> => {
    const j = r.rank(Math.min(8, p + 1));
    const s = r.select(j)?.posicion;
    return {
      tira: tira(OCHO, {
        cursor: p,
        tono: (k, v) => (k === s ? "foco" : k < p && !v ? "normal" : "tenue"),
      }),
      datos: [
        dato("siguiente activo", s ?? "ninguno", true),
        dato("ceros antes", p - r.rank(p)),
      ],
      codigo: lineas(SIGUIENTE, 1),
    };
  };
  return [
    {
      texto:
        "Un bit por usuario: 1 si está activo. ¿Cuántos activos hay entre las posiciones 2 y 7? Podrías recorrerlos. O pensar: los que hay antes de 7, menos los que hay antes de 2.",
      tira: tira(OCHO, {
        cursor: a,
        cursor2: b,
        tono: (k) => (k >= a && k < b ? "normal" : "tenue"),
      }),
      codigo: lineas(RANGO, 1),
      predice: {
        enunciado: "¿cuánto da rank(7) − rank(2)?",
        respuesta: r.rank(b) - r.rank(a),
        opciones: [
          { valor: 2, etiqueta: "2" },
          { valor: 3, etiqueta: "3" },
          { valor: 4, etiqueta: "4" },
        ],
        pista:
          "rank(7) = 4. Cuenta tú rank(2): los unos de las posiciones 0 y 1.",
      },
    },
    {
      texto: `4 − 1 = 3. Son los mismos 3 que verías contando, sin recorrer nada. Es la idea de las sumas acumuladas de un rango, aplicada a bits.`,
      tira: tira(OCHO, {
        cursor: a,
        cursor2: b,
        tono: (k, v) => (k >= a && k < b ? (v ? "foco" : "normal") : "tenue"),
      }),
      codigo: lineas(RANGO, 1),
      datos: [
        dato("rank(7)", r.rank(b)),
        dato("rank(2)", r.rank(a)),
        dato("entre ambos", r.rank(b) - r.rank(a), true),
      ],
    },
    {
      texto: `¿Cuál es el siguiente activo tras la posición ${i}? Cuenta los unos hasta la ${i} incluida, y ese número es el del siguiente: rank(${i + 1}) = ${r.rank(i + 1)}, y select(${r.rank(i + 1)}) = ${sig}.`,
      tira: tira(OCHO, {
        cursor: i + 1,
        tono: (k, v) => (k === sig ? "foco" : k <= i && v ? "normal" : "tenue"),
      }),
      codigo: lineas(SIGUIENTE, 1),
      datos: [dato("siguiente", sig, true)],
    },
    {
      texto: `¿Cuántos ceros hay antes de la posición 6? Antes de ella hay 6 casillas, y rank(6) = ${r.rank(6)} son unos. El resto son ceros: 6 − ${r.rank(6)} = ${6 - r.rank(6)}.`,
      tira: tira(OCHO, {
        cursor: 6,
        tono: (k, v) => (k >= 6 ? "tenue" : v ? "normal" : "foco"),
      }),
      codigo: lineas(CEROS, 1),
      datos: [dato("ceros antes de 6", 6 - r.rank(6), true)],
    },
    {
      texto:
        "Toca una casilla: el siguiente activo y los ceros de antes salen de rank y select.",
      etiqueta: "Seguir",
      toque: { inicial: 3, aplicar: tocar },
      codigo: lineas(SIGUIENTE, 1),
    },
    {
      texto: `Cuando veas muchos sí y no, piensa si caben en un array de bits: un millón de valores ocupan ${num(125)} KB.`,
      filas: [
        {
          nombre: "Un bit por valor",
          valor: 125,
          rotulo: "125 KB",
          foco: true,
        },
        { nombre: "Un byte por valor", valor: 1000, rotulo: "1 MB" },
      ],
      titulo: "Un millón de sí o no",
      codigo: lineas(RANGO, 1),
    },
  ];
}
