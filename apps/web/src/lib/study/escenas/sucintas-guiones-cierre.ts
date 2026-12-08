import {
  arbolDe,
  bitsDe,
  dato,
  directorioDe,
  lineas,
  num,
  pct,
  textoBits,
  tira,
  type PasoS,
  type VectorF,
} from "./sucintas-foto";
import { ARBOL } from "./sucintas-guiones";
import {
  DISCO_NS,
  RAM_GB,
  RAM_NS,
  medirDisco,
  medirInsercion,
  medirLecturas,
  medirTres,
  tiraReal,
} from "./sucintas-medidas";
import {
  ArbolParentesis,
  ArrayDisperso,
  MANO,
  Rank,
  insertarBit,
  memoriaDe,
} from "./sucintas";

const DIECISEIS = textoBits("1011 0010 1100 0001");

const INSERTAR = [
  "función insertar(p, bit):",
  "    mover cada bit desde p una casilla",
  "    rehacer el directorio desde p",
] as const;

const RANK = ["rank = 2 tablas + 1 palabra"] as const;

const cuentasDespues = (r: Rank, p: number) => {
  const b = Math.floor(p / r.config.bloque);
  const s = Math.floor(p / r.config.superbloque);
  return r.absolutos.length - 1 - s + (r.relativos.length - 1 - b);
};

function cambiaEn(antes: Rank, despues: Rank) {
  const supers: number[] = [];
  const bloques: number[] = [];
  antes.absolutos.forEach((v, k) => {
    if (despues.absolutos[k] !== v) supers.push(k);
  });
  antes.relativos.forEach((v, k) => {
    if (despues.relativos[k] !== v) bloques.push(k);
  });
  return { supers, bloques };
}

export function guionPrecio(): PasoS[] {
  const l = medirLecturas();
  const r = tiraReal();
  const puntos = medirInsercion();
  const disco = medirDisco();
  const m = new Rank(DIECISEIS, MANO);
  const nuevo = insertarBit(m, 3, 1);
  const cambia = cambiaEn(m, nuevo.tira);
  const bitsNuevos = bitsDe(nuevo.tira).slice(0, 16);
  const nuevoCorto = new Rank(bitsNuevos, MANO);
  return [
    {
      texto: `Nada es gratis. Un puntero se sigue con una lectura. Medido sobre ${num(2000)} consultas reales, rank necesita ${num(l.rank)} y select ${num(l.select)}: varias lecturas y cuentas en vez de una.`,
      medida: {
        forma: "barras",
        eje: ["puntero", "rank", "select"],
        ejeNombre: "operación",
        series: [
          {
            nombre: "lecturas por consulta",
            valores: [l.puntero, l.rank, l.select],
            foco: true,
          },
        ],
      },
      titulo: "Lecturas de memoria por consulta, media medida",
      codigo: lineas(RANK, 0),
      datos: [
        dato("puntero", l.puntero),
        dato("rank", l.rank),
        dato("select", l.select),
      ],
    },
    {
      texto:
        "El otro precio: es una estructura estática, hecha para no cambiar. Vamos a meter un 1 en la posición 3 de nuestra tira de 16 bits.",
      tira: tira(DIECISEIS, {
        cursor: 3,
        directorio: directorioDe(m),
      }),
      codigo: lineas(INSERTAR, 0),
      predice: {
        enunciado: "¿qué hay que rehacer?",
        respuesta: "despues",
        opciones: [
          { valor: "una", etiqueta: "Solo su bloque" },
          { valor: "despues", etiqueta: "Todo lo que viene después" },
          { valor: "ninguna", etiqueta: "Nada" },
        ],
        pista:
          "Los bits de después cambian de casilla, y cada cuenta dice cuántos unos hay antes.",
      },
    },
    {
      texto: `Los 13 bits desde la posición 3 se mueven una casilla, y hay que recalcular las ${cuentasDespues(m, 3)} cuentas de después. En rojo, lo que cambió de valor.`,
      tira: tira(bitsNuevos, {
        cursor: 3,
        tono: (i) => (i >= 3 ? "mal" : "normal"),
        directorio: directorioDe(nuevoCorto, {
          malSupers: cambia.supers,
          malBloques: cambia.bloques,
        }),
      }),
      codigo: lineas(INSERTAR, [1, 2]),
      datos: [
        dato("bits movidos", 13, true),
        dato("cuentas por recalcular", cuentasDespues(m, 3)),
        dato("cambiaron", cambia.supers.length + cambia.bloques.length),
      ],
      pie: "Mostramos los primeros 16 bits: el último se salió por la derecha.",
    },
    {
      texto: `En la tira real, un solo bit nuevo. Cuanto antes cae, más palabras se reescriben: las ${puntos[0]!.palabras} si cae al principio. Modificar es O(n).`,
      medida: {
        forma: "linea",
        eje: puntos.map((p) => num(p.posicion)),
        ejeNombre: "posición del bit nuevo",
        series: [
          {
            nombre: "palabras reescritas",
            valores: puntos.map((p) => p.palabras),
            foco: true,
          },
          {
            nombre: "cuentas reescritas",
            valores: puntos.map((p) => p.directorio),
          },
        ],
      },
      titulo: `Insertar 1 bit en ${num(r.n)}, reconstruido y comparado`,
      codigo: lineas(INSERTAR, [1, 2]),
      datos: [
        dato("al inicio", `${puntos[0]!.palabras} palabras`, true),
        dato("al final", `${puntos.at(-1)!.palabras} palabras`),
      ],
    },
    {
      texto: `Entonces, ¿cuándo compensa? Cuando la alternativa no cabe en memoria. En una máquina de ${RAM_GB} GB, los punteros de dos mil millones de nodos ya no caben, y la mitad de los saltos va al disco. El árbol sucinto sigue en memoria.`,
      medida: {
        forma: "linea",
        eje: disco.map((d) => `${num(d.nodos / 1e9)}`),
        ejeNombre: "miles de millones de nodos",
        series: [
          {
            nombre: "punteros",
            valores: disco.map((d) => Math.round(d.punteroNs / 100) / 10),
          },
          {
            nombre: "sucinta",
            valores: disco.map((d) => Math.round(d.sucintaNs / 100) / 10),
            foco: true,
          },
        ],
      },
      titulo: "Microsegundos por salto en el árbol, arriba con 10 mil millones",
      codigo: lineas(["si no cabe en memoria: leer de disco"], 0),
      datos: [
        dato("punteros", `${num(disco.at(-1)!.punteroNs / 1000)} µs`),
        dato("sucinta", `${num(disco.at(-1)!.sucintaNs / 1000)} µs`, true),
      ],
      pie: `Este es un modelo, no una medición: ${RAM_GB} GB, ${RAM_NS} ns por lectura en memoria y ${num(DISCO_NS / 1000)} µs en disco. Un salto sucinto hace un rank y un select medidos.`,
    },
    {
      texto:
        "Y son difíciles de escribir bien: las constantes y el empaquetado importan. En un proyecto real se usa una biblioteca, como sdsl-lite.",
      tarjetas: [
        {
          titulo: "Son estáticas",
          filas: [["insertar", "reconstruir"]],
          activa: true,
        },
        { titulo: "Más lentas", filas: [["en memoria", "que un puntero"]] },
        { titulo: "Difíciles", filas: [["usa", "sdsl-lite"]] },
      ],
      codigo: lineas(INSERTAR),
    },
  ];
}

export function guionCostos(): PasoS[] {
  return [
    {
      texto:
        "Todo junto, con su condición. Leer y rank no dependen del tamaño. Construir y modificar, sí.",
      tabla: {
        columnas: ["operación", "costo", "condición"],
        filas: [
          ["leer un bit", "O(1)", "siempre"],
          ["rank", "O(1)", "peor caso, con el resumen construido"],
          [
            "select",
            "O(log n)",
            "con búsqueda sobre rank; O(1) con otro resumen",
          ],
          ["construir", "O(n)", "una pasada"],
          [
            "modificar un bit",
            "O(n)",
            "hay que recalcular los resúmenes siguientes",
          ],
        ],
      },
      codigo: lineas(RANK, 0),
    },
    {
      texto:
        "Frente a un array de punteros, la consulta tiene una constante mayor: varias lecturas y cuentas en vez de una. Compensa cuando un acceso de puntero te obligaría a ir al disco.",
      tabla: {
        columnas: ["operación", "punteros", "sucinta"],
        filas: [
          ["seguir un enlace", "1 lectura", "unas pocas lecturas"],
          ["memoria por nodo", "128 bits", "unos 2 bits"],
          ["cambiar el árbol", "barato", "reconstruir"],
        ],
      },
      codigo: lineas(RANK, 0),
    },
  ];
}

export function guionRompe(): PasoS[] {
  const t = medirTres();
  return [
    {
      texto:
        "Datos que cambian. Un bit nuevo desplaza todos los siguientes y con ellos los conteos. Hay versiones dinámicas, más lentas.",
      tarjetas: [
        {
          titulo: "Datos que cambian",
          filas: [["un insert", "O(n)"]],
          mal: true,
          activa: true,
        },
      ],
      codigo: lineas(INSERTAR, 2),
    },
    {
      texto: `Datos pequeños. Unos pocos millones de nodos con punteros son unas decenas de MB: caben de sobra, y los punteros son más simples y más rápidos.`,
      tarjetas: [
        {
          titulo: "Datos que cambian",
          filas: [["un insert", "O(n)"]],
        },
        {
          titulo: "Datos pequeños",
          filas: [["5 millones de nodos", "80 MB"]],
          activa: true,
        },
      ],
      codigo: lineas(["si cabe en memoria: usa punteros"], 0),
    },
    {
      texto: `Datos con patrones. Sobre 4.096 bits con rachas, las rachas ocupan ${num(t.comprimido.bits)} bits y lo sucinto ${num(t.sucinta.bits)}. Existen variantes comprimidas, que aprovechan esos patrones sin perder las consultas.`,
      tarjetas: [
        { titulo: "Datos que cambian", filas: [["un insert", "O(n)"]] },
        { titulo: "Datos pequeños", filas: [["5 millones de nodos", "80 MB"]] },
        {
          titulo: "Datos con patrones",
          filas: [
            ["rachas", `${num(t.comprimido.bits)} bits`],
            ["sucinta", `${num(t.sucinta.bits)} bits`],
          ],
          activa: true,
        },
      ],
      codigo: lineas(["si hay patrones: variante comprimida"], 0),
    },
  ];
}

const COLUMNA = textoBits("1001 0110 0000 1001");
const EDADES = [31, 27, 45, 19, 62, 38];

export function guionUsos(): PasoS[] {
  const d = new ArrayDisperso(COLUMNA, EDADES);
  const i = 6;
  const v = d.leer(i);
  const vector = (foco?: number, desde?: number): VectorF => ({
    rotulo: "edades",
    valores: EDADES,
    foco,
    desde,
  });
  return [
    {
      texto:
        "Una base de datos analítica guarda cada columna por separado. Esta columna, «edad», tiene muchos nulos: un bit dice qué filas tienen valor, y los valores van seguidos.",
      tira: tira(COLUMNA, { vector: vector() }),
      codigo: lineas(["edad(fila) = valores[rank(fila)]"]),
      datos: [dato("filas", 16), dato("con valor", EDADES.length)],
    },
    {
      texto: `La edad de la fila ${i}: rank(${i}) = ${v.indice}, así que es la casilla ${v.indice}. Saltarse los nulos es el array disperso de antes.`,
      tira: tira(COLUMNA, {
        cursor: i,
        tono: (k) => (k === i ? "foco" : "normal"),
        vector: vector(v.indice, i),
      }),
      codigo: lineas(["edad(fila) = valores[rank(fila)]"], 0),
      datos: [dato("edad", v.valor!, true)],
    },
    {
      texto:
        "El FM-index, base de alineadores de ADN como Bowtie y BWA, busca en un genoma humano con unos pocos gigabytes de índice. Los buscadores comprimen sus listas de documentos con ideas parecidas.",
      tarjetas: [
        {
          titulo: "Bioinformática",
          filas: [["FM-index", "Bowtie, BWA"]],
          activa: true,
        },
        { titulo: "Buscadores", filas: [["listas", "de documentos"]] },
        { titulo: "Bases analíticas", filas: [["máscaras", "de nulos"]] },
        { titulo: "Grafos de la web", filas: [["enlaces", "sin punteros"]] },
      ],
      codigo: lineas(["datos enormes, fijos, que no caben"], 0),
    },
  ];
}

export function guionLlevar(): PasoS[] {
  const t = new ArbolParentesis(ARBOL);
  const m = memoriaDe(2048 * 1000);
  return [
    {
      texto:
        "Una estructura sucinta guarda los datos casi en su tamaño mínimo y añade un resumen pequeño.",
      reparto: [
        {
          nombre: "Bits y directorio",
          datos: m.n,
          extra: m.empaquetado,
          rotulo: `+${pct(m.empaquetado / m.n)}`,
          foco: true,
        },
      ],
      codigo: lineas(["bits + resumen pequeño"], 0),
    },
    {
      texto:
        "Rank y select traducen entre una posición y un conteo. Con ellas se navegan arrays dispersos, árboles y más.",
      arbol: arbolDe(ARBOL, t, { conArcos: true }),
      codigo: lineas(
        ["rank: posición → conteo", "select: conteo → posición"],
        [0, 1],
      ),
    },
    {
      texto:
        "El error típico es descomprimir para consultar. La forma compacta ya es la estructura que se consulta. El precio: casi siempre es estática.",
      tarjetas: [
        {
          titulo: "Sirve si",
          filas: [["los datos", "enormes y fijos"]],
          activa: true,
        },
        { titulo: "No sirve si", filas: [["los datos", "cambian o caben"]] },
      ],
      codigo: lineas(["bits + resumen pequeño"], 0),
    },
  ];
}
