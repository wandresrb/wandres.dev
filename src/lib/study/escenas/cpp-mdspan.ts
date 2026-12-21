import { Cinta, type FotoCeldas, type PasoCeldas } from "./cpp-celdas";
import { opciones } from "./cpp-mesa";
import { Grabador } from "./cpp-traza";

export type Disposicion = "right" | "left";

export const posicion = (
  f: number,
  c: number,
  filas: number,
  cols: number,
  d: Disposicion,
) => (d === "right" ? f * cols + c : c * filas + f);

export const cuenta = (
  f: number,
  c: number,
  filas: number,
  cols: number,
  d: Disposicion,
) =>
  d === "right"
    ? `${f} × ${cols} + ${c} = ${posicion(f, c, filas, cols, d)}`
    : `${c} × ${filas} + ${f} = ${posicion(f, c, filas, cols, d)}`;

const FILAS = 2;
const COLS = 3;

function dibujar(c: Cinta, datos: readonly number[], d: Disposicion) {
  c.tira(
    "m",
    `la memoria: un std::vector de ${datos.length} int`,
    datos,
    false,
  );
  for (let f = 0; f < FILAS; f++)
    c.tira(
      `f${f}`,
      `fila ${f}`,
      Array.from(
        { length: COLS },
        (_, k) => datos[posicion(f, k, FILAS, COLS, d)]!,
      ),
      false,
    );
}

function mirar(c: Cinta, f: number, k: number, d: Disposicion) {
  const p = posicion(f, k, FILAS, COLS, d);
  c.enfocar("m", p);
  c.enfocar(`f${f}`, k);
  c.sinMarcas("m");
  c.marca("m", `posición ${p}`, p);
  c.cuenta("cuenta", cuenta(f, k, FILAS, COLS, d));
}

const BASE = [1, 2, 3, 4, 5, 6];

const INDICE = [
  "std::vector<int> datos{1, 2, 3, 4, 5, 6};",
  "std::mdspan mat(datos.data(), 2, 3);   // 2 filas, 3 columnas",
  "mat[1, 1] = 50;                        // escribe en datos[4]",
];

function indice(): PasoCeldas[] {
  const c = new Cinta();
  const g = new Grabador<FotoCeldas>(() => c.foto());
  const datos = [...BASE];
  g.paso(
    0,
    () => dibujar(c, datos, "right"),
    "Una matriz de 2 filas y 3 columnas guardada en un `vector` se lee con una cuenta: `d[f * 3 + c]`. Esa cuenta aparece por todo el código, y equivocarse es fácil.",
  );
  g.paso(
    1,
    () => {},
    "`std::mdspan` es una **vista**: no es dueña de nada, como `std::span`, pero entiende de varias dimensiones. Nació del proyecto Kokkos, de computación de alto rendimiento.",
  );
  g.pregunta(2, {
    pregunta: "`mat[1, 1] = 50`. ¿En qué posición de `datos` escribe?",
    opciones: opciones([
      ["4", "En la 4"],
      ["2", "En la 2"],
      ["3", "En la 3"],
    ]),
    respuesta: () => String(posicion(1, 1, FILAS, COLS, "right")),
    pista: "Fila por columnas más columna: `1 × 3 + 1`.",
    acierto: "Es la misma cuenta, escrita una vez.",
  });
  g.paso(
    2,
    () => {
      datos[posicion(1, 1, FILAS, COLS, "right")] = 50;
      dibujar(c, datos, "right");
      mirar(c, 1, 1, "right");
      c.salida.push(`[${datos.join(", ")}]`);
    },
    "Salida real. La coma dentro de los corchetes es otra novedad de C++23: `operator[]` ya puede recibir varios argumentos. Antes, `mat[1, 1]` significaba `mat[1]`, porque la coma era el operador coma.",
  );
  g.paso(
    2,
    () => {},
    "Como es una vista, las reglas de `span` siguen valiendo: la memoria debe seguir viva y nada comprueba los límites.",
  );
  return g.pasos.map((p) => ({ ...p, codigo: INDICE }));
}

function capLayout(): PasoCeldas[] {
  const c = new Cinta();
  const g = new Grabador<FotoCeldas>(() => c.foto());
  const datos = [1, 2, 3, 4, 50, 6];
  const codigo = [
    "std::mdspan<int, std::dextents<std::size_t, 2>, std::layout_left>",
    "    izq(d.data(), 2, 3);",
    'std::println("{} {}", izq[1, 0], izq[0, 1]);',
  ];
  g.paso(
    0,
    () => {
      dibujar(c, datos, "right");
      mirar(c, 0, 1, "right");
    },
    "Por defecto se lee por filas: `layout_right`, porque el último índice es el que cambia más rápido.",
  );
  g.pregunta(1, {
    pregunta:
      "`layout_left` es el orden de Fortran: por columnas. Con estos datos, ¿qué es `izq[1, 0]`?",
    opciones: opciones([
      ["2", "2"],
      ["4", "4"],
    ]),
    respuesta: () => String(datos[posicion(1, 0, FILAS, COLS, "left")]),
    pista: "Ahora la posición es `c × filas + f`.",
    acierto: "La misma memoria, otra lectura.",
  });
  g.paso(
    2,
    () => {
      dibujar(c, datos, "left");
      mirar(c, 1, 0, "left");
      c.salida.push(
        `${datos[posicion(1, 0, FILAS, COLS, "left")]} ${datos[posicion(0, 1, FILAS, COLS, "left")]}`,
      );
    },
    "Mira cómo cambian las filas y no la memoria. Es el orden de muchas bibliotecas numéricas. Y el orden importa por lo que viste en localidad: recorrer en el orden en que están los datos es mucho más rápido.",
  );
  return g.pasos.map((p) => ({ ...p, codigo }));
}

export const CAPITULOS_MDSPAN = { indice, layout: capLayout } as const;
export type CapituloMdspan = keyof typeof CAPITULOS_MDSPAN;

export function probarCelda(f: number, k: number, d: Disposicion) {
  const c = new Cinta();
  const g = new Grabador<FotoCeldas>(() => c.foto());
  g.paso(
    0,
    () => {
      dibujar(c, BASE, d);
      mirar(c, f, k, d);
    },
    `\`mat[${f}, ${k}]\` con \`layout_${d}\` lee la posición ${posicion(f, k, FILAS, COLS, d)}.`,
  );
  const codigo = [`mat[${f}, ${k}];   // layout_${d}`];
  const logros = new Set<string>();
  if (
    posicion(f, k, FILAS, COLS, "left") !== posicion(f, k, FILAS, COLS, "right")
  )
    logros.add("distinta");
  if (
    posicion(f, k, FILAS, COLS, "left") === posicion(f, k, FILAS, COLS, "right")
  )
    logros.add("igual");
  return { pasos: g.pasos.map((p) => ({ ...p, codigo })), logros };
}
