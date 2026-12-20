import { opciones } from "./crecimiento-tipos";
import {
  ArrayConHuecos,
  IndiceRecta,
  IndiceTramos,
  ajustarMinimos,
  consultar,
  insertar,
  medir,
  predecir,
  type Tramo,
} from "./indices-aprendidos";
import {
  BUSCAR,
  ENTRENAR,
  bytes,
  cuenta,
  dato,
  plano,
  rayoDe,
  type ArbolF,
  type FotoR,
  type PasoR,
} from "./indices-aprendidos-foto";
import { envejecer, type Forma } from "./indices-aprendidos-medidas";
import { conCodigo, lineas } from "./persistente-foto";

const ATIPICA = [1, 2, 3, 4, 5, 6, 7, 1000];
const DOS_TRAMOS = [1, 2, 3, 4, 5, 6, 7, 1000, 1001, 1002];

export function guionRompe(): PasoR[] {
  const sin = ATIPICA.slice(0, 7);
  const rSin = ajustarMinimos(sin);
  const r = ajustarMinimos(ATIPICA);
  const { e, difs } = medir(ATIPICA, r);
  const n = ATIPICA.length;
  const tam = Math.min(n, 2 * e + 1);
  const dominio = plano(ATIPICA).dominio;
  const base = (extra: Partial<FotoR>) => plano(ATIPICA, { dominio, ...extra });
  return conCodigo<PasoR>(
    [
      {
        texto:
          "La ventaja depende de que los datos sigan la recta. Con 1, 2, 3, 4, 5, 6 y 7 la sigue exacta: error 0.",
        foto: plano(sin, { dominio, alto: n, recta: rSin, franja: 0 }),
        datos: [dato("claves", "7"), dato("e", "0", true)],
      },
      {
        texto: `Añade una sola clave más, el 1000. La recta se inclina para acercarse a ella y se aleja de todas las demás. Error ${e}.`,
        predice: {
          enunciado:
            "añades solo el 1000 y reentrenas. ¿Qué pasa con el error?",
          respuesta: "todo",
          opciones: [
            { valor: "igual", etiqueta: "Sigue en 0" },
            { valor: "poco", etiqueta: "Sube a 1" },
            { valor: "todo", etiqueta: "Se dispara" },
          ],
          pista:
            "Mira cuánto tiene que estirarse la recta para llegar al 1000.",
        },
        foto: base({
          recta: r,
          vieja: rSin,
          franja: e,
          residuos: ATIPICA.map((_, i) => i),
          tonos: { [difs.findIndex((d) => Math.abs(d) === e)]: "foco" },
        }),
        datos: [dato("claves", String(n)), dato("e", String(e), true)],
        codigo: lineas(ENTRENAR, 5),
      },
      {
        texto: `La ventana mide ${tam} de ${n} casillas: casi el array entero. Y la cuenta de la recta no te la ahorras. En el peor caso consultas más lento que con un B-tree.`,
        foto: base({
          recta: r,
          franja: e,
          ventana: [0, Math.min(n - 1, tam - 1)],
        }),
        datos: [dato("ventana", `${tam} de ${n}`, true), dato("e", String(e))],
      },
    ],
    ENTRENAR,
  );
}

export const CORTAS: Record<Forma, readonly number[]> = {
  uniforme: Array.from(
    { length: 24 },
    (_, i) => 12 + i * 38 + ((i * 11) % 7) * 6,
  ),
  escalones: [
    10, 12, 14, 15, 17, 19, 200, 202, 203, 205, 207, 208, 420, 421, 423, 425,
    426, 428, 640, 642, 643, 645, 647, 648,
  ],
  exponencial: Array.from(
    { length: 24 },
    (_, i) => Math.round(1.32 ** i) + i * 2 + 3,
  ),
  hueco: [
    10, 18, 25, 31, 40, 48, 55, 63, 70, 77, 85, 92, 780, 788, 795, 803, 810,
    818, 825, 833, 840, 848, 855, 862,
  ],
};

const LEE: Record<Forma, string> = {
  uniforme: "Las claves se reparten parejo: la recta casi las toca a todas.",
  escalones:
    "Grupos apretados y saltos largos: cada escalón se aparta de la recta por los dos lados.",
  exponencial:
    "Cada salto es mayor que el anterior: la curva se dobla y ninguna recta la sigue.",
  hueco:
    "Dos grupos parejos y nada en medio: la recta los une, pero no toca ninguno.",
};

export const ePorForma = (f: Forma) => new IndiceRecta(CORTAS[f]).e;

export function pasoForma(f: Forma): PasoR {
  const c = CORTAS[f];
  const i = new IndiceRecta(c);
  const tam = Math.min(c.length, 2 * i.e + 1);
  return {
    texto: `${LEE[f]} Ventana de ${tam} casillas de ${c.length}.`,
    foto: plano(c, {
      recta: i.recta,
      franja: i.e,
      residuos: [i.medicion.peor],
      tonos: { [i.medicion.peor]: "foco" },
    }),
    datos: [
      dato("e", String(i.e), true),
      dato("ventana", `${tam} de ${c.length}`),
      dato("pasos máx.", String(Math.floor(Math.log2(tam)) + 1)),
    ],
    codigo: lineas(ENTRENAR, [4, 5]),
  };
}

export function guionFormas(): PasoR[] {
  const peor = (["escalones", "exponencial", "hueco"] as const).reduce(
    (x, y) => (ePorForma(y) > ePorForma(x) ? y : x),
  );
  return [
    {
      ...pasoForma("uniforme"),
      texto:
        "Estas son 24 claves repartidas parejo. Abajo eliges otras formas con las mismas 24 claves: la recta se reajusta y se vuelve a medir.",
    },
    {
      ...pasoForma(peor),
      predice: {
        enunciado: "¿con qué forma crees que la franja saldrá más ancha?",
        respuesta: peor,
        opciones: [
          { valor: "escalones", etiqueta: "Escalones" },
          { valor: "exponencial", etiqueta: "Exponencial" },
          { valor: "hueco", etiqueta: "Con hueco" },
        ],
        pista: "Mira cuál se parece menos a una recta en toda su longitud.",
      },
    },
  ];
}

const arbolDe = (
  inicios: readonly number[],
  tramos: readonly Tramo[],
  foco?: number,
  mirada?: number,
): ArbolF => ({
  inicios,
  rectas: tramos.map((t, k) => ({
    a: t.recta.a,
    n: t.hasta - t.desde + 1,
    foco: k === foco,
  })),
  mirada,
});

const TRAMOS = [
  "función buscar(x):",
  "    t ← binaria(inicios, x)",
  "    p ← redondear(t.a × x + t.b)",
  "    binaria(p - e, p + e, x)",
];

export function guionTramos(): PasoR[] {
  const c = DOS_TRAMOS;
  const unica = new IndiceRecta(c);
  const dos = new IndiceTramos(c, 0);
  const qDos = dos.buscar(1001);
  const cortas = CORTAS.exponencial;
  const cortasUna = new IndiceRecta(cortas);
  const eps = 1;
  const trozos = new IndiceTramos(cortas, eps);
  const total = trozos.tramos.length;
  const x = cortas[17]!;
  const q = trozos.buscar(x);
  const parciales = (hasta: number, foco = hasta - 1) =>
    trozos.tramos.slice(0, hasta).map((t, k) => ({
      ...t,
      tono: k === foco ? ("foco" as const) : undefined,
    }));
  const inicios = trozos.tramos.map((t) => t.inicio);
  const fotoTramos = (extra: Partial<FotoR>) =>
    plano(cortas, { tramos: parciales(total, q.tramo), ...extra });
  return conCodigo<PasoR>(
    [
      {
        texto: `Una sola recta rara vez ajusta unos datos reales. Con 1 a 7 y 1000 a 1002, una recta para todo tiene error ${unica.e}.`,
        foto: plano(c, { recta: unica.recta, franja: unica.e }),
        datos: [dato("rectas", "1"), dato("e", String(unica.e), true)],
      },
      {
        texto:
          "Pero hay dos grupos clarísimos. Parte las claves en dos tramos y ajusta una recta a cada uno: las dos exactas, error 0.",
        foto: plano(c, { tramos: dos.tramos }),
        datos: [dato("rectas", "2"), dato("e", "0", true)],
      },
      {
        texto: `Para consultar hay que saber en qué tramo estás. Esa es otra búsqueda, sobre los inicios de tramo: mucho más pequeña que el array. El 1001 cae en el segundo, en ${qDos.pasosTramo} comparaciones.`,
        foto: plano(c, {
          tramos: dos.tramos.map((t, k) => ({
            ...t,
            tono: k === qDos.tramo ? ("foco" as const) : undefined,
          })),
          rayo: { clave: 1001, altura: qDos.exacta, p: qDos.p },
          ventana: [qDos.lo, qDos.hi],
          tonos: { [qDos.pos!]: "hallado" },
        }),
        datos: [
          dato("buscar el tramo", String(qDos.pasosTramo)),
          dato("mirar en el array", String(qDos.miradas.length), true),
        ],
        codigo: lineas(TRAMOS, [1, 2]),
      },
      {
        texto: `Ahora una curva de verdad. Una recta sola aquí tiene error ${cortasUna.e}. Fija de antemano el error que aceptas, ${eps}, y parte: cada tramo crece hasta que una clave ya no cabe.`,
        foto: plano(cortas, { recta: cortasUna.recta, franja: cortasUna.e }),
        datos: [dato("rectas", "1"), dato("e", String(cortasUna.e), true)],
      },
      {
        texto: `El primer tramo cubre las claves de la posición ${trozos.tramos[0]!.desde} a la ${trozos.tramos[0]!.hasta}. La siguiente ya se saldría de ±${eps}.`,
        foto: plano(cortas, { tramos: parciales(1) }),
        datos: [dato("tramos", "1", true), dato("error fijado", String(eps))],
      },
      {
        texto: `Con error ${eps} salen ${total} tramos, y ninguna clave se pasa de esa distancia. Más cerca de los datos, a cambio de más modelos.`,
        predice: {
          enunciado: `el primer tramo llegó hasta la posición ${trozos.tramos[0]!.hasta} de 24, y la curva se dobla cada vez más. ¿Cuántos tramos harán falta en total?`,
          respuesta: total,
          opciones: opciones(
            [1, total, 12, 24].filter((v, k, a) => a.indexOf(v) === k),
          ),
          pista:
            "Los tramos del final son más cortos, porque ahí la curva se dobla más.",
        },
        foto: plano(cortas, { tramos: parciales(total, -1) }),
        datos: [
          dato("tramos", String(total), true),
          dato("error fijado", String(eps)),
        ],
      },
      {
        texto: `Busca el ${x}: entre los ${total} inicios, ${q.pasosTramo} comparaciones llevan al tramo ${q.tramo + 1}. Su recta dice ${q.p}, y la ventana es de la ${q.lo} a la ${q.hi}.`,
        foto: fotoTramos({
          rayo: { clave: x, altura: q.exacta, p: q.p },
          ventana: [q.lo, q.hi],
          tonos: { [q.pos!]: "hallado" },
        }),
        datos: [
          dato("buscar el tramo", String(q.pasosTramo)),
          dato("mirar en el array", String(q.miradas.length), true),
        ],
        codigo: lineas(TRAMOS, [1, 2, 3]),
      },
      {
        texto:
          "Fíjate en lo que has conseguido: has vuelto a un árbol. Tiene pocos niveles, y sus nodos, en lugar de claves, llevan rectas.",
        arbol: arbolDe(inicios, trozos.tramos, q.tramo),
        datos: [
          dato("niveles", "2"),
          dato("índice", bytes(trozos.bytes), true),
        ],
      },
      {
        texto:
          "De ahí salen las estructuras reales. El RMI apila modelos en niveles: uno arriba predice qué modelo de abajo usar. El PGM-index construye rectas con un error garantizado, tramo sobre tramo. Un índice aprendido es un árbol que guarda modelos en vez de copias de claves.",
        arbol: arbolDe(inicios, trozos.tramos),
        datos: [
          dato("el mismo error", `±${eps}`),
          dato("tramos", String(total), true),
        ],
      },
    ],
    TRAMOS,
  );
}

const INSERTAR = [
  "función insertar(x):",
  "    correr lo que va después",
  "    poner x",
  "    # a, b, e: los de antes",
];

export function guionInsercion(): PasoR[] {
  const antes = [10, 20, 30, 40];
  const indice = new IndiceRecta(antes);
  const r = indice.recta;
  const { claves, movidas, pos } = insertar(antes, 15);
  const fin = medir(claves, r);
  const dominio = plano(claves).dominio;
  const real20 = claves.indexOf(20);
  const dice20 = predecir(r, 20, claves.length);
  const nueva = new IndiceRecta(claves);
  const q = consultar(claves, r, 0, 20);
  const puntos = envejecer(1000, [0, 25, 50, 100, 200, 400]);
  const movida = { 2: "foco", 3: "foco", 4: "foco" } as const;
  const base = (c: readonly number[], extra: Partial<FotoR>) =>
    plano(c, { dominio, alto: 5, porClave: true, ...extra });
  return conCodigo<PasoR>(
    [
      {
        texto:
          "Y hay otro problema: escribir. Con las claves 10, 20, 30 y 40 la recta es perfecta, error 0.",
        foto: base(antes, { recta: r, franja: 0 }),
        datos: [dato("e guardado", "0"), dato("e real", "0", true)],
      },
      {
        texto: `Insertas 15. Cae en la posición ${pos} y empuja a las ${movidas} que van después: el 20, el 30 y el 40 cambian de sitio.`,
        predice: {
          enunciado: "insertas 15. ¿Cuántas claves cambian de posición?",
          respuesta: movidas,
          opciones: opciones([0, 1, movidas, 5]),
          pista:
            "El array sigue ordenado: todo lo mayor que 15 se corre un lugar.",
        },
        foto: base(claves, { recta: r, franja: 0, tonos: movida }),
        datos: [dato("claves movidas", String(movidas), true)],
        codigo: lineas(INSERTAR, [1, 2]),
      },
      {
        texto: `El modelo no se enteró. Sigue diciendo que el 20 está en la ${dice20}, y ahí está el 15. Con e = 0 la ventana es esa casilla, y la respuesta sería «no está». El 20 está en la ${real20}.`,
        foto: base(claves, {
          recta: r,
          franja: 0,
          rayo: { clave: 20, altura: q.exacta, p: q.p },
          ventana: [q.lo, q.hi],
          tonos: { [q.p]: "mal", [real20]: "hallado" },
        }),
        datos: [
          dato("dice", String(dice20)),
          dato("está en", String(real20), true),
        ],
        calculo: cuenta(r, 20),
        codigo: lineas(BUSCAR, 1),
      },
      {
        texto: `Vuelve a medir la recta vieja: su error real ya es ${fin.e}, pero sigue guardado 0. La garantía se ha roto, sin ningún aviso.`,
        foto: base(claves, {
          recta: r,
          franja: fin.e,
          residuos: claves.map((_, i) => i),
          tonos: { [fin.peor]: "foco" },
        }),
        datos: [dato("e guardado", "0"), dato("e real", String(fin.e), true)],
      },
      {
        texto: `Así envejece con más claves: un array de 1000 con error ${puntos[0]!.e}, y las claves nuevas cayendo en una misma zona. Medido sin reentrenar, cada clave insertada aleja la recta.`,
        titulo: "Error real de la recta vieja según las claves insertadas",
        medida: {
          forma: "linea",
          eje: puntos.map((p) => p.insertadas),
          ejeNombre: "claves insertadas sin reentrenar",
          series: [
            {
              nombre: "error real",
              valores: puntos.map((p) => p.e),
              foco: true,
            },
            {
              nombre: "error guardado",
              valores: puntos.map((p) => p.guardado),
            },
          ],
        },
        datos: [dato("al final", `e = ${puntos.at(-1)!.e}`, true)],
      },
      {
        texto: `Reentrenar lo arregla: la recta nueva vuelve a medirse y su error, ${nueva.e}, vuelve a ser cierto. Pero hay que recorrer todas las claves otra vez.`,
        foto: base(claves, { recta: nueva.recta, vieja: r, franja: nueva.e }),
        datos: [
          dato("e", String(nueva.e), true),
          dato("claves recorridas", "5"),
        ],
        codigo: lineas(ENTRENAR, [1, 3]),
      },
    ],
    INSERTAR,
  );
}

const SALIDAS = [
  "función buscar(x):",
  "    si está en el búfer: devolver",
  "    buscar con la recta en el array",
  "cuando el búfer se llena:",
  "    fusionar y reentrenar",
];

export function guionSalidas(): PasoR[] {
  const antes = [10, 20, 30, 40];
  const indice = new IndiceRecta(antes);
  const dominio = plano([10, 15, 20, 30, 40]).dominio;
  const q = consultar(antes, indice.recta, 0, 15);
  const fusion = [10, 15, 20, 30, 40];
  const nueva = new IndiceRecta(fusion);
  const larga = [10, 20, 30, 40, 50, 60, 70, 80];
  const huecos = new ArrayConHuecos(larga, 2);
  const fotoAntes = huecos.foto;
  const con = huecos.insertar(15);
  const sin = insertar(larga, 15).movidas;
  const clavesFin = huecos.foto.flatMap((v) => (v === null ? [] : [v]));
  return conCodigo<PasoR>(
    [
      {
        texto:
          "Hay tres salidas habituales. La primera, un búfer: las claves nuevas van a una estructura pequeña, aparte, y el array no se toca. La recta sigue siendo cierta.",
        foto: plano(antes, {
          dominio,
          alto: 5,
          recta: indice.recta,
          franja: 0,
          bufer: [15],
        }),
        datos: [dato("en el búfer", "1", true), dato("e", "0")],
      },
      {
        texto: `Cada consulta mira las dos cosas. El 15 no aparece en la ventana del array, pero sí en el búfer. Cuesta ${q.miradas.length} mirada más.`,
        foto: plano(antes, {
          dominio,
          alto: 5,
          recta: indice.recta,
          franja: 0,
          bufer: [15],
          rayo: rayoDe(q),
          ventana: [q.lo, q.hi],
        }),
        datos: [dato("array", "no está"), dato("búfer", "está", true)],
        codigo: lineas(SALIDAS, [1, 2]),
      },
      {
        texto: `Cuando el búfer crece, se fusiona con el array y se reentrena: error ${nueva.e} otra vez. Es la misma idea del LSM, que junta lo nuevo en memoria antes de escribirlo.`,
        foto: plano(fusion, {
          dominio,
          alto: 5,
          recta: nueva.recta,
          franja: nueva.e,
        }),
        datos: [dato("en el búfer", "0"), dato("e", String(nueva.e), true)],
        codigo: lineas(SALIDAS, [3, 4]),
      },
      {
        texto:
          "La segunda, huecos en el array: se dejan posiciones libres, para que insertar mueva poco.",
        foto: plano(larga, {
          sinGrafica: true,
          celdas: fotoAntes,
          porClave: true,
        }),
        datos: [dato("casillas", String(fotoAntes.length))],
      },
      {
        texto: `Insertar 15 solo empuja hasta el hueco más cercano: mueve ${con}. Sin huecos habría movido ${sin}. La posición de casi todas no cambia, y la recta casi no envejece.`,
        predice: {
          enunciado: "con huecos, ¿cuántas claves mueve insertar 15?",
          respuesta: con,
          opciones: opciones(
            [0, con, sin].filter((v, k, a) => a.indexOf(v) === k),
          ),
          pista: "Busca el hueco más cercano a la derecha de donde va el 15.",
        },
        foto: plano(clavesFin, {
          sinGrafica: true,
          celdas: huecos.foto,
          porClave: true,
          tonos: { 1: "hallado" },
        }),
        datos: [
          dato("con huecos", String(con), true),
          dato("sin huecos", String(sin)),
        ],
      },
      {
        texto:
          "La tercera, datos que no cambian. En un LSM cada SSTable, el archivo ordenado que escribe en disco, es inmutable: se entrena una vez y nunca se invalida. Por eso brillan en bloques de solo lectura.",
        foto: plano(fusion, {
          dominio,
          alto: 5,
          recta: nueva.recta,
          franja: nueva.e,
        }),
        datos: [dato("escrituras", "0"), dato("reentrenos", "0", true)],
      },
    ],
    SALIDAS,
  );
}
