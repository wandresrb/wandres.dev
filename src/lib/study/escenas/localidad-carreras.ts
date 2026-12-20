import {
  BYTES_LINEA,
  Cache,
  barajar,
  fallosDeMatrizGrande,
  fallosRecorriendo,
  tiempoNs,
  type Config,
} from "./localidad";
import { aTiempo, tablaRegistros } from "./localidad-medidas";
import { mil, opciones } from "./crecimiento-tipos";
import type { Base, Linea, Pregunta } from "./crecimiento-tipos";

export interface Corredor {
  leidas: number;
  celda?: number;
  acierto?: boolean;
  aciertos: number;
  fallos: number;
  ns: number;
  huecos: readonly (number | null)[];
}

export interface PasoMatriz extends Base {
  filas: Corredor;
  columnas: Corredor;
  codigo: readonly Linea[];
}

export const LADO = 8;
const BYTES_CELDA = 8;
const CACHE_MATRIZ: Config = { bytesLinea: BYTES_LINEA, lineas: 4 };

function corredores(orden: (k: number) => number) {
  const cache = new Cache(CACHE_MATRIZ);
  const fotos: Corredor[] = [
    { leidas: 0, aciertos: 0, fallos: 0, ns: 0, huecos: cache.foto().huecos },
  ];
  for (let k = 0; k < LADO * LADO; k++) {
    const celda = orden(k);
    const l = cache.leer(celda * BYTES_CELDA);
    fotos.push({
      leidas: k + 1,
      celda,
      acierto: l.acierto,
      aciertos: cache.aciertos,
      fallos: cache.fallos,
      ns: tiempoNs(cache.aciertos, cache.fallos),
      huecos: cache.foto().huecos,
    });
  }
  return fotos;
}

const CODIGO_MATRIZ: readonly Linea[] = [
  { texto: "# por filas: memoria seguida" },
  { texto: "para f de 0 a n: para c de 0 a n:" },
  { texto: "    s ← s + m[f][c]", activa: true },
  { texto: "# por columnas: salta n posiciones" },
  { texto: "para c de 0 a n: para f de 0 a n:" },
  { texto: "    s ← s + m[f][c]", activa: true },
];

export function carreraMatriz(): PasoMatriz[] {
  const f = corredores((k) => k);
  const c = corredores((k) => (k % LADO) * LADO + Math.floor(k / LADO));
  const paso = (k: number, texto: string, predice?: Pregunta): PasoMatriz => ({
    filas: f[k]!,
    columnas: c[k]!,
    codigo: CODIGO_MATRIZ,
    texto,
    ...(predice ? { predice } : {}),
  });
  const grande = fallosDeMatrizGrande();
  return [
    paso(
      0,
      "La misma matriz de 8 × 8, con valores de 8 bytes. Arriba la ves como rejilla. Abajo, como está en memoria: fila tras fila, en un solo bloque partido en líneas.",
    ),
    paso(1, "Las dos empiezan igual: m[0][0], fallo."),
    paso(
      2,
      "Por filas, el siguiente está al lado y acierta. Por columnas, m[1][0] está 8 posiciones más allá, en otra línea: fallo.",
    ),
    paso(3, "Por columnas, cada lectura salta a otra línea."),
    paso(
      8,
      "Primera fila y primera columna leídas. Filas: 1 fallo. Columnas: 8.",
    ),
    paso(
      9,
      "La caché tiene cuatro sitios y la matriz ocupa ocho líneas. Por columnas, cuando vuelvas a una línea ya la habrá soltado.",
    ),
    paso(32, "Hacen exactamente las mismas sumas, con el mismo O(n²).", {
      enunciado: "de las 64 lecturas, ¿cuántas fallarán por columnas?",
      respuesta: 64,
      opciones: opciones([8, 32, 64]),
      pista:
        "Con solo 4 sitios, ¿sigue arriba una línea cuando vuelves a ella 8 lecturas después?",
    }),
    paso(
      64,
      "Filas: 8 fallos, 1 de cada 8. Columnas: 64, todos. Solo cambió el orden de dos líneas de código.",
    ),
    paso(
      64,
      `Con 1000 × 1000 y una caché que no la abarca: ${mil(grande.filas)} fallos por filas y ${mil(grande.columnas)} por columnas. En tiempo estimado, ${aTiempo(tiempoNs(grande.lecturas - grande.filas, grande.filas))} contra ${aTiempo(tiempoNs(0, grande.columnas))}.`,
    ),
  ];
}

export interface Mapa {
  titulo: string;
  ruta: readonly number[];
  visitados: number;
  aciertos: number;
  fallos: number;
  ns: number;
  acierto?: boolean;
}

export interface PasoMapa extends Base {
  array: Mapa;
  lista: Mapa;
  codigo: readonly Linea[];
  tabla?: {
    columnas: readonly string[];
    filas: readonly (readonly string[])[];
  };
}

export const LINEAS_MAPA = 64;
const N_MAPA = 32;

function mapa(
  titulo: string,
  direcciones: readonly number[],
  hasta: number,
): Mapa {
  const cache = new Cache({ bytesLinea: BYTES_LINEA, lineas: 4 });
  const ruta = direcciones.map((d) => Math.floor(d / BYTES_LINEA));
  let acierto: boolean | undefined;
  for (const d of direcciones.slice(0, hasta)) acierto = cache.leer(d).acierto;
  return {
    titulo,
    ruta,
    visitados: hasta,
    aciertos: cache.aciertos,
    fallos: cache.fallos,
    ns: tiempoNs(cache.aciertos, cache.fallos),
    ...(acierto === undefined ? {} : { acierto }),
  };
}

const CODIGO_LISTA: readonly Linea[] = [
  { texto: "# array: la siguiente casilla" },
  { texto: "para i de 0 a n: s ← s + a[i]", activa: true },
  { texto: "# lista: seguir el enlace" },
  { texto: "n ← cabeza" },
  { texto: "mientras n ≠ nada:" },
  { texto: "    s ← s + n.valor", activa: true },
  { texto: "    n ← n.siguiente", activa: true },
];

export function carreraMapas(): PasoMapa[] {
  const dirArray = Array.from({ length: N_MAPA }, (_, i) => i * 8);
  const dirLista = barajar(LINEAS_MAPA, 5)
    .slice(0, N_MAPA)
    .map((l) => l * BYTES_LINEA);
  const dirContigua = Array.from({ length: N_MAPA }, (_, i) => i * 16);
  const paso = (
    k: number,
    texto: string,
    extra: {
      predice?: Pregunta;
      contigua?: boolean;
      tabla?: PasoMapa["tabla"];
    } = {},
  ): PasoMapa => ({
    array: mapa("Array", dirArray, k),
    lista: extra.contigua
      ? mapa("Lista recién creada", dirContigua, k)
      : mapa("Lista dispersa", dirLista, k),
    codigo: CODIGO_LISTA,
    texto,
    ...(extra.predice ? { predice: extra.predice } : {}),
    ...(extra.tabla ? { tabla: extra.tabla } : {}),
  });
  const fila = (nombre: string, fallos: number) => [
    nombre,
    mil(1000),
    mil(fallos),
    aTiempo(tiempoNs(1000 - fallos, fallos)),
  ];
  const fallosArray = fallosRecorriendo(1000, 4);
  const millon = fallosRecorriendo(1_000_000, 4);
  return [
    paso(
      0,
      "Cada cuadro es una línea de memoria. El mismo recorrido de 32 valores: a la izquierda en un array, a la derecha en una lista cuyos nodos cayeron donde hubo sitio.",
    ),
    paso(1, "Primer valor: un fallo en cada lado."),
    paso(
      2,
      "El array acierta: el vecino subió con la línea. La lista salta a otro cuadro y falla.",
    ),
    paso(4, "Cada salto de la lista cae en una línea distinta."),
    paso(
      9,
      "El array ya abrió su segunda línea. La lista va por nueve fallos.",
    ),
    paso(
      N_MAPA,
      "Los dos dieron 32 pasos: son O(n). Pero el array falló 4 veces y la lista, 32. Además cada nodo ocupa más: el valor, el enlace y lo que añade el asignador de memoria.",
      {
        predice: {
          enunciado: "tras 32 saltos, ¿cuántos fallos llevará la lista?",
          respuesta: 32,
          opciones: opciones([4, 16, 32]),
          pista: "¿Cuántos nodos comparten línea con el anterior?",
        },
      },
    ),
    paso(
      N_MAPA,
      `Con 1000 enteros, ${(tiempoNs(0, 1000) / tiempoNs(1000 - fallosArray, fallosArray)).toFixed(0)} veces de diferencia con el mismo O(n). La cuenta: cada fallo vale 100 ns y cada acierto 1 ns.`,
      {
        tabla: {
          columnas: ["", "Pasos", "Fallos", "Tiempo estimado"],
          filas: [fila("array", fallosArray), fila("lista dispersa", 1000)],
        },
      },
    ),
    paso(
      N_MAPA,
      `Con un millón: ${mil(millon)} líneas × 100 ns + ${mil(1_000_000 - millon)} × 1 ns ≈ ${aTiempo(tiempoNs(1_000_000 - millon, millon))} el array, y ${aTiempo(tiempoNs(0, 1_000_000))} la lista. Y falta el prelector: la parte del procesador que nota que lees seguido y trae la línea siguiente antes de que la pidas. Con él, el array apenas falla.`,
    ),
    paso(
      N_MAPA,
      "Un matiz: si creas la lista de golpe, sus nodos quedan seguidos y se comporta casi como un array. Por eso una prueba con una lista recién creada puede engañarte.",
      { contigua: true },
    ),
    paso(
      N_MAPA,
      "Tras muchas altas y bajas, los nodos acaban repartidos por toda la memoria y vuelves al mapa disperso. Mide con datos que se parezcan a los reales.",
    ),
  ];
}

export type Campo = "p" | "v" | "c";

export interface Tira {
  titulo: string;
  celdas: readonly Campo[];
  cursor?: number;
  leidas: number;
  aciertos: number;
  fallos: number;
  huecos: readonly (number | null)[];
}

export interface PasoCampos extends Base {
  aos: Tira;
  soa: Tira;
  codigo: readonly Linea[];
  tabla?: {
    columnas: readonly string[];
    filas: readonly (readonly string[])[];
  };
}

export const REGISTROS = 24;
export const CELDAS_POR_LINEA = 8;

const CELDAS_AOS = Array.from(
  { length: REGISTROS * 3 },
  (_, k) => (["p", "v", "c"] as const)[k % 3]!,
);
const CELDAS_SOA: Campo[] = (["p", "v", "c"] as const).flatMap((c) =>
  Array.from({ length: REGISTROS }, () => c),
);

function tira(
  titulo: string,
  celdas: readonly Campo[],
  zancada: number,
  hasta: number,
): Tira {
  const cache = new Cache({ bytesLinea: BYTES_LINEA, lineas: 4 });
  for (let i = 0; i < hasta; i++) cache.leer(i * zancada * 8);
  return {
    titulo,
    celdas,
    leidas: hasta,
    aciertos: cache.aciertos,
    fallos: cache.fallos,
    huecos: cache.foto().huecos,
    ...(hasta ? { cursor: (hasta - 1) * zancada } : {}),
  };
}

const CODIGO_CAMPOS: readonly Linea[] = [
  { texto: "# partículas juntas: sube de todo" },
  { texto: "[p, v, c, p, v, c, ...]" },
  { texto: "# un array por campo: solo sube p" },
  { texto: "p: [...]  v: [...]  c: [...]" },
  { texto: "para i de 0 a n: s ← s + p[i]", activa: true },
];

export function guionCampos(): PasoCampos[] {
  const paso = (
    k: number,
    texto: string,
    extra: { predice?: Pregunta; tabla?: PasoCampos["tabla"] } = {},
  ): PasoCampos => ({
    aos: tira("Un array de partículas", CELDAS_AOS, 3, k),
    soa: tira("Un array por campo", CELDAS_SOA, 1, k),
    codigo: CODIGO_CAMPOS,
    texto,
    ...(extra.predice ? { predice: extra.predice } : {}),
    ...(extra.tabla ? { tabla: extra.tabla } : {}),
  });
  return [
    paso(
      0,
      "24 partículas con posición p, velocidad v y color c, de 8 bytes cada una. Solo quieres sumar posiciones. A la izquierda, cada partícula junta. A la derecha, un array por campo. Cada fila es una línea.",
    ),
    paso(1, "Primera posición: un fallo en los dos lados."),
    paso(
      3,
      "A la izquierda cada línea sube cargada de v y c que nadie lee. A la derecha solo sube p.",
    ),
    paso(
      REGISTROS,
      "Las mismas 24 lecturas, el mismo O(n): 9 fallos contra 3. La caché no sabe qué te interesa, solo trae lo que está cerca.",
      {
        predice: {
          enunciado:
            "la izquierda termina con 9 fallos. ¿Cuántos tendrá la derecha?",
          respuesta: 3,
          opciones: opciones([3, 9, 24]),
          pista: "24 valores de 8 bytes, seguidos. ¿Cuántas líneas ocupan?",
        },
      },
    ),
    paso(
      REGISTROS,
      "Mide ahora 1000 registros de los que solo miras un campo de 8 bytes. De 8 a 64 bytes los fallos se multiplican por ocho, y con 256 el prelector trae además datos que no usas. Los campos sin usar cuestan tiempo aunque nadie los lea.",
      {
        tabla: {
          columnas: ["Tamaño del registro", "Registros por línea", "Fallos"],
          filas: tablaRegistros().map((f) => [
            `${f.bytes} bytes`,
            f.porLinea,
            mil(f.fallos),
          ]),
        },
      },
    ),
    paso(
      REGISTROS,
      "Un millón de registros de 256 bytes son 256 MB por recorrer. Con ese campo en su propio array son 8 MB, que caben en cachés a las que antes no llegabas. El cálculo no cambió, solo el sitio de los datos. Por eso se separan los campos muy usados de los raros.",
    ),
  ];
}
