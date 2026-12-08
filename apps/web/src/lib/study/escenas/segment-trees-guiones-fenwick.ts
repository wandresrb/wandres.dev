import { opciones } from "./crecimiento-tipos";
import { ArbolSegmentos, Fenwick, VENTAS } from "./segment-trees";
import {
  fotoArbol,
  fotoTira,
  lineas,
  num,
  tramo,
  type Barra,
  type Foto,
  type PasoSegmento,
  type Tono,
} from "./segment-trees-foto";

const FENWICK = [
  "# bit[i] guarda la suma de un tramo que acaba en i",
  "función prefijo(i):",
  "    s ← 0",
  "    mientras i > 0: s ← s + bit[i]; i ← i − (i & −i)",
  "    devolver s",
  "",
  "función sumar(i, d):",
  "    mientras i ≤ n: bit[i] ← bit[i] + d; i ← i + (i & −i)",
];

const binario = (i: number) => i.toString(2).padStart(4, "0");

function barrasFenwick(
  f: Fenwick,
  tonos: ReadonlyMap<number, Tono> = new Map(),
  actual?: number,
): Barra[] {
  const barras: Barra[] = [];
  for (let i = 1; i <= f.n; i++) {
    const [l, r] = f.tramo(i);
    const fila = Math.log2(f.n) - Math.log2(r - l);
    barras.push({
      id: `f${i}`,
      l,
      r,
      fila,
      valor: num(f.bit[i]!),
      nota: `bit[${i}]`,
      tono: tonos.get(i) ?? "normal",
      actual: i === actual,
    });
  }
  return barras;
}

export function fotoFenwick(
  f: Fenwick,
  valores: readonly number[],
  o: {
    tonos?: ReadonlyMap<number, Tono>;
    actual?: number;
    pie?: string;
    rango?: readonly [number, number];
    vuelos?: Foto["vuelos"];
  } = {},
): Foto {
  return fotoTira(valores, {
    fila: Math.log2(f.n) + 1,
    resto: "tenue",
    extra: barrasFenwick(f, o.tonos, o.actual),
    pie: o.pie,
    rango: o.rango,
    vuelos: o.vuelos,
  });
}

export function guionFenwick(): PasoSegmento[] {
  const v: number[] = [...VENTAS];
  const f = new Fenwick(v);
  const a = new ArbolSegmentos(v);
  const pasos: PasoSegmento[] = [
    {
      texto:
        "Mira el árbol de siempre. Para sumar desde el inicio, nunca necesitas un hijo derecho: su hermano y su padre ya saben su suma. ¿Y si los borras?",
      foto: fotoArbol(a, {
        tonos: new Map(
          Array.from({ length: 7 }, (_, k) => [2 * k + 3, "fuera"] as const),
        ),
      }),
      codigo: lineas(FENWICK, 0),
    },
    {
      texto:
        "Quedan exactamente n números, en un array bit que se cuenta desde 1. Esto es un árbol de Fenwick. Cada celda resume un tramo que acaba en su propio índice.",
      foto: fotoFenwick(f, v),
      codigo: lineas(FENWICK, 0),
      datos: [{ nombre: "celdas", valor: "8, no 16", activa: true }],
    },
    {
      texto:
        "El tamaño del tramo de i se lee en binario: es su último 1. 6 es 0110, y su último 1 vale 2.",
      foto: fotoFenwick(f, v, { tonos: new Map([[6, "foco"]]), actual: 6 }),
      codigo: lineas(FENWICK, 0),
      datos: [
        { nombre: "i", valor: "6" },
        { nombre: "en binario", valor: binario(6), activa: true },
        { nombre: "último 1", valor: "2" },
      ],
    },
    {
      texto: "Prueba con el 7.",
      foto: fotoFenwick(f, v),
      predice: {
        enunciado: `7 es ${binario(7)}. ¿Cuántas casillas resume bit[7]?`,
        respuesta: 1,
        opciones: opciones([1, 2, 4, 7]),
        pista: "Su último 1 está en la posición de las unidades.",
      },
      codigo: lineas(FENWICK, 0),
      datos: [{ nombre: "en binario", valor: binario(7) }],
    },
  ];
  const prefijo = f.prefijo(7);
  const tonos = new Map<number, Tono>();
  const sumandos: string[] = [];
  prefijo.forEach((p, k) => {
    tonos.set(p.i, "foco");
    sumandos.push(num(f.bit[p.i]!));
    const [l, r] = f.tramo(p.i);
    const ultimo = k === prefijo.length - 1;
    pasos.push({
      texto: `${k === 0 ? "Suma las 7 primeras. " : ""}bit[${p.i}] cubre ${tramo(l, r)}. ${ultimo ? `Queda i = ${l}: terminaste. Prefijo de 7: ${p.s}.` : `Quita el último 1: i pasa a ${l}.`}`,
      foto: fotoFenwick(f, v, {
        tonos: new Map(tonos),
        actual: p.i,
        rango: [0, 7],
        pie: `${sumandos.join(" + ")}${ultimo ? ` = ${p.s}` : ""}`,
        vuelos: [{ de: `f${p.i}`, a: "pie", texto: num(f.bit[p.i]!) }],
      }),
      codigo: lineas(FENWICK, 3),
      datos: [
        { nombre: "i", valor: `${p.i} = ${binario(p.i)}`, activa: true },
        { nombre: "s", valor: num(p.s) },
      ],
    });
  });
  const de6 = f.prefijo(6).at(-1)!.s;
  const de2 = f.prefijo(2).at(-1)!.s;
  pasos.push({
    texto: `Un rango cualquiera es la resta de dos prefijos, como en las sumas acumuladas: [2, 6) = prefijo(6) − prefijo(2) = ${de6} − ${de2} = ${de6 - de2}. Por eso solo sirve si la operación se puede deshacer: la resta deshace la suma. El mínimo no tiene deshacer.`,
    foto: fotoFenwick(f, v, {
      rango: [2, 6],
      pie: `${de6} − ${de2} = ${de6 - de2}`,
    }),
    codigo: lineas(FENWICK, 4),
  });
  const cambio = new Fenwick(v);
  const subidas = cambio.actualizar(2, -6);
  const tocadas = new Map<number, Tono>();
  subidas.forEach((s) => tocadas.set(s.i, "foco"));
  pasos.push({
    texto: `Cambiar va al revés: en vez de quitar el último 1, se suma. La posición 2 baja 6, y se corrigen las celdas ${subidas.map((s) => s.i).join(", ")}: las que contienen esa casilla. Son las mismas cotas, O(log n), con la mitad de memoria y dos bucles de una línea.`,
    foto: fotoFenwick(cambio, v, { tonos: tocadas, rango: [2, 3] }),
    codigo: lineas(FENWICK, 7),
    datos: [
      { nombre: "celdas tocadas", valor: String(subidas.length), activa: true },
    ],
  });
  pasos.push({
    texto:
      "Toca un índice y mira su tramo. Si tu problema cabe aquí, es la opción más simple: solo sumas, y cambios de un valor.",
    foto: fotoFenwick(f, v),
    codigo: lineas(FENWICK),
    tabla: {
      columnas: ["", "Segment tree", "Fenwick"],
      filas: [
        ["memoria", "2n", "n"],
        ["consulta y cambio", "O(log n)", "O(log n)"],
        ["mínimo o máximo", "sí", "no"],
        ["cambiar un rango", "con marcas", "no directamente"],
      ],
    },
  });
  return pasos;
}
