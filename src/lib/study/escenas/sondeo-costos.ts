import type { FilaBarra } from "./crecimiento-guiones";
import { opciones, type Linea, type Medida } from "./crecimiento-tipos";
import { sondeos } from "./sondeo";
import {
  llenar,
  nuevaTabla,
  type PasoSondeo,
  type TiraMemoria,
} from "./sondeo-guiones";
import {
  formulaConExito,
  formulaSinExito,
  medirCarga,
  medirComparar,
  medirSecuencias,
} from "./sondeo-medidas";

const coma = (v: number, d = 1) => v.toFixed(d).replace(".", ",");

let cargas: ReturnType<typeof medirCarga> | undefined;
const ALFAS = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9];
const COLUMNAS = [0.5, 0.7, 0.9, 0.99];

function medidasDeCarga() {
  cargas ??= medirCarga([...new Set([...ALFAS, ...COLUMNAS])]);
  return cargas;
}

const codigoMedida: Linea[] = [
  { texto: "para cada carga α:" },
  { texto: "    llenar una tabla real hasta α" },
  { texto: "    medir buscar con éxito y sin éxito", activa: true },
  { texto: "    # α = claves / cubetas" },
];

export function guionCarga(): PasoSondeo[] {
  const todas = medidasDeCarga();
  const en = (a: number) => todas.find((p) => p.alfa === a)!;
  const serie = (f: (a: number) => number) =>
    ALFAS.map((a) => Number(f(a).toFixed(2)));
  const medida = (hasta: number): Medida => ({
    forma: "linea",
    eje: ALFAS.map((a) => coma(a)),
    ejeNombre: "carga α",
    hasta,
    series: [
      {
        nombre: "búsqueda sin éxito",
        foco: true,
        valores: serie((a) => en(a).sinExito),
      },
      { nombre: "búsqueda con éxito", valores: serie((a) => en(a).conExito) },
      { nombre: "fórmula, sin éxito", valores: serie(formulaSinExito) },
    ],
  });
  const fallo = Math.round(en(0.9).sinExito);
  const filas = COLUMNAS.map((a) => [
    coma(a, a === 0.99 ? 2 : 1),
    `${coma(en(a).conExito)} (${coma(formulaConExito(a))})`,
    `${coma(en(a).sinExito)} (${coma(formulaSinExito(a))})`,
  ]);
  return [
    {
      codigo: codigoMedida,
      medida: medida(5),
      texto: `Una tabla real de 5.003 cubetas, llena al azar. Hasta la mitad casi no cuesta: ${coma(en(0.5).sinExito)} sondeos para decir que una clave no está.`,
    },
    {
      codigo: codigoMedida,
      medida: medida(7),
      texto: `A 0,7 ya son ${coma(en(0.7).sinExito)}. La curva empieza a doblarse.`,
    },
    {
      codigo: codigoMedida,
      medida: medida(9),
      texto: `Sumar un 20 % más de claves multiplicó el costo: a 0,9 son ${coma(en(0.9).sinExito)} sondeos.`,
      predice: {
        enunciado:
          "a carga 0,9, ¿cuántos sondeos cuesta decir que una clave no está?",
        respuesta: fallo,
        opciones: opciones([9, 18, fallo]),
        pista:
          "La curva no sube en línea recta: los racimos crecen y se juntan.",
      },
    },
    {
      codigo: codigoMedida,
      medida: medida(9),
      tabla: {
        columnas: ["Carga α", "Con éxito", "Sin éxito"],
        filas,
      },
      texto:
        "Medido en la tabla, y entre paréntesis las fórmulas clásicas de Knuth. Cerca del lleno las fórmulas suponen una tabla enorme, por eso esta, más pequeña, queda por debajo.",
    },
    {
      codigo: [
        { texto: "con éxito: ½ · (1 + 1 / (1 − α))" },
        { texto: "sin éxito: ½ · (1 + 1 / (1 − α)²)", activa: true },
      ],
      medida: medida(9),
      texto:
        "Por eso una tabla abierta se mantiene con carga 0,7 como mucho, y crece antes de llegar al 90 %.",
    },
  ];
}

const NOMBRE_SONDEO = {
  lineal: "Lineal: + 1, + 2, + 3",
  cuadratico: "Cuadrático: + 1, + 4, + 9",
  doble: "Doble hash: otro salto",
} as const;

const CODIGO_SONDEO = {
  lineal: "c ← (hash(clave) + k) mod t.m",
  cuadratico: "c ← (hash(clave) + k × k) mod t.m",
  doble: "c ← (hash(clave) + k × salto(clave)) mod t.m",
} as const;

export function guionSecuencias(): PasoSondeo[] {
  const claves = [13, 1, 2, 3, 4, 5, 6, 7, 8];
  const medidas = medirSecuencias();
  const pasos: PasoSondeo[] = (["lineal", "cuadratico", "doble"] as const).map(
    (sondeo) => {
      const t = nuevaTabla(13, { sondeo, umbral: 1 });
      llenar(t, claves);
      const q = t.ejecutar("buscar", 26).at(-1)!;
      return {
        ...q,
        codigo: [{ texto: CODIGO_SONDEO[sondeo], activa: true }],
        texto:
          sondeo === "lineal"
            ? `Buscar 26, que empieza en la 0. El sondeo lineal avanza de una en una por todo el racimo: ${sondeos(t.ultimos)}.`
            : sondeo === "cuadratico"
              ? `El sondeo cuadrático salta + 1, + 4, + 9 y sale antes del racimo: ${sondeos(t.ultimos)}.`
              : `El doble hash usa otra cuenta para el tamaño del salto. Cada clave sigue su propio camino: ${sondeos(t.ultimos)}.`,
      };
    },
  );
  const lineal = medidas[0]!;
  const barras = (campo: "sondeos" | "lineas", foco: "lineal" | "otros") =>
    medidas.map((p) => ({
      nombre: NOMBRE_SONDEO[p.sondeo],
      valor: p[campo],
      rotulo: coma(p[campo]),
      foco: foco === "lineal" ? p.sondeo === "lineal" : p.sondeo !== "lineal",
    }));
  const codigo = medidas.map((p) => ({ texto: CODIGO_SONDEO[p.sondeo] }));
  pasos.push(
    {
      codigo,
      titulo: "Sondeos por búsqueda fallida, carga 0,7",
      filas: barras("sondeos", "otros"),
      texto: `Medido en tablas de 2.003 cubetas: saltar evita el agrupamiento y mira menos cubetas que el lineal, que hace ${coma(lineal.sondeos)}.`,
    },
    {
      codigo,
      titulo: "Líneas de caché tocadas por búsqueda",
      filas: barras("lineas", "lineal"),
      texto: `Pero esas cubetas caen lejos unas de otras. Cada lectura trae 64 bytes contiguos, una línea de caché, así que el lineal toca ${coma(lineal.lineas)} líneas y gana con más sondeos.`,
    },
  );
  return pasos;
}

const CODIGO_COMPARAR: Linea[] = [
  { texto: "abierta: leer t[c], t[c + 1], t[c + 2]…", activa: true },
  { texto: "cadena: leer cubeta, nodo, nodo.siguiente…" },
];

export function guionProblema(): PasoSondeo[] {
  const claves = [23, 9, 10, 16];
  const nodos = [14, 3, 21, 9];
  const memoria = (): string[] => Array.from({ length: 24 }, () => "");
  const cadena = memoria();
  cadena[2] = "→";
  nodos.forEach((d, i) => (cadena[d] = String(claves[i])));
  const contigua = memoria();
  claves.forEach((k, i) => (contigua[2 + i] = String(k)));
  const lineas = (orden: readonly number[]) =>
    new Set(orden.map((d) => Math.floor(d / 8))).size;
  const ordenCadena = [2, ...nodos];
  const ordenAbierta = [2, 3, 4, 5];
  const tiras = (hasta: number, abierta: boolean): TiraMemoria[] => [
    {
      titulo: "Con cadenas: cada clave en su nodo",
      celdas: cadena,
      orden: ordenCadena.slice(0, abierta ? 5 : hasta),
      porLinea: 8,
    },
    ...(abierta
      ? [
          {
            titulo: "En el propio array",
            celdas: contigua,
            orden: ordenAbierta.slice(0, hasta),
            porLinea: 8,
          },
        ]
      : []),
  ];
  const codigo = CODIGO_COMPARAR;
  return [
    {
      codigo,
      tiras: tiras(0, false),
      texto:
        "Esta es la memoria, y cada banda es una línea de caché: lo que el procesador trae de una vez. Las cuatro claves de una cadena quedan donde hubo sitio.",
    },
    {
      codigo,
      tiras: tiras(2, false),
      texto: "Buscar 16 lee la cubeta y salta al primer nodo. Otra banda.",
    },
    {
      codigo,
      tiras: tiras(5, false),
      texto: `Hasta el 16 son ${ordenCadena.length} lecturas en ${lineas(ordenCadena)} líneas. Cada nodo es un salto de memoria, como en cualquier lista.`,
      predice: {
        enunciado:
          "si las cuatro claves vivieran contiguas, ¿cuántas líneas tocaría?",
        respuesta: lineas(ordenAbierta),
        opciones: opciones([1, 2, 3]),
        pista: "Mira cuántas bandas ocupan cuatro cubetas seguidas.",
      },
    },
    {
      codigo,
      tiras: tiras(4, true),
      datos: [
        { nombre: "cadena, líneas", valor: String(lineas(ordenCadena)) },
        {
          nombre: "contiguas, líneas",
          valor: String(lineas(ordenAbierta)),
          activa: true,
        },
      ],
      texto:
        "Mismas claves, misma búsqueda, una sola línea. ¿Y si las claves vivieran en el propio array de cubetas?",
    },
  ];
}

const COLUMNAS_COMPARAR = ["", "Encadenamiento", "Sondeo lineal"];

export function guionComparar(): PasoSondeo[] {
  const [cincuenta, setenta] = medirComparar([0.5, 0.7]);
  const p = setenta!;
  const codigo = CODIGO_COMPARAR;
  const fila = (
    nombre: string,
    cadena: number,
    abierta: number,
    d = 1,
    unidad = "",
  ): FilaBarra[] => [
    {
      nombre: `${nombre}, cadena`,
      valor: cadena,
      rotulo: `${coma(cadena, d)}${unidad}`,
    },
    {
      nombre: `${nombre}, abierta`,
      valor: abierta,
      rotulo: `${coma(abierta, d)}${unidad}`,
      foco: true,
    },
  ];
  return [
    {
      codigo,
      titulo: "Memoria por clave, carga 0,7 (modelo de bytes de la clase)",
      filas: fila("bytes", p.bytesCadena, p.bytesAbierta, 0, " B"),
      texto:
        "Las mismas claves en dos tablas reales. La abierta gasta la celda y sus huecos. La encadenada, además, un nodo y un enlace por clave.",
    },
    {
      codigo,
      titulo: "Claves miradas por búsqueda con éxito",
      filas: [
        ...fila(
          "carga 0,5",
          cincuenta!.sondeosCadena,
          cincuenta!.sondeosAbierta,
          2,
        ),
        ...fila("carga 0,7", p.sondeosCadena, p.sondeosAbierta, 2),
      ],
      texto: "Mirando claves gana la cadena, porque no sufre racimos.",
    },
    {
      codigo,
      titulo: "Fallos de caché por búsqueda, carga 0,7",
      filas: fila("fallos", p.fallosCadena, p.fallosAbierta, 2),
      texto: `Pero el reloj cuenta otra cosa: la cadena falla ${coma(p.fallosCadena)} veces por búsqueda en la caché de la clase de localidad, y la abierta ${coma(p.fallosAbierta)}.`,
      predice: {
        enunciado: "mirando la memoria, ¿quién falla más en la caché?",
        respuesta: "cadena",
        opciones: [
          { valor: "cadena", etiqueta: "La cadena" },
          { valor: "abierta", etiqueta: "La abierta" },
          { valor: "igual", etiqueta: "Empatan" },
        ],
        pista: "Una lee celdas contiguas y la otra salta de nodo en nodo.",
      },
    },
    {
      codigo,
      tabla: {
        columnas: COLUMNAS_COMPARAR,
        filas: [
          ["memoria por clave", "nodo y enlace", "solo la celda, con huecos"],
          ["carga máxima", "puede pasar de 1", "debe quedar por debajo de 1"],
          ["caché", "un salto por nodo", "celdas contiguas"],
          ["borrar", "quitar de la cadena", "lápida"],
          [
            "referencias a los valores",
            "estables, en nodos",
            "se mueven al crecer",
          ],
        ],
      },
      texto:
        "Las tablas modernas de alto rendimiento son abiertas. Las encadenadas siguen en uso con valores grandes o cuando hacen falta referencias estables: un nodo no se mueve al crecer.",
    },
  ];
}
