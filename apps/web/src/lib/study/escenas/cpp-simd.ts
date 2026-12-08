import { Cinta, type FotoCeldas, type PasoCeldas } from "./cpp-celdas";
import { opciones } from "./cpp-mesa";
import { Grabador } from "./cpp-traza";

export const A = [1, 2, 3, 4, 5, 6, 7, 8];
export const B = [10, 20, 30, 40, 50, 60, 70, 80];

export const sumar = (a: readonly number[], b: readonly number[]) =>
  a.map((x, k) => x + b[k]!);
export const multiplicar = (a: readonly number[], b: readonly number[]) =>
  a.map((x, k) => x * b[k]!);
export const mascara = (a: readonly number[], limite: number) =>
  a.map((x) => x > limite);
export const reducir = (a: readonly number[]) => a.reduce((s, x) => s + x, 0);

const CODIGO = [
  "namespace simd = std::simd;   // borrador de C++26",
  "simd::vec<float, 8> a = ..., b = ...;",
  "auto s = a + b;",
  "auto m = a > 4;",
  "auto t = simd::reduce(s);",
];

function vec(): PasoCeldas[] {
  const c = new Cinta();
  const g = new Grabador<FotoCeldas>(() => c.foto());
  g.paso(
    1,
    () => {
      c.tira("a", "a", A, false);
      c.tira("b", "b", B, false);
      c.cuenta("ancho", 8);
    },
    "Las CPU tienen instrucciones vectoriales, que suman 8 números de una vez. `std::simd::vec<float, 8>`, del borrador de C++26, es un valor con 8 elementos. El **ancho** es ese 8, y se conoce al compilar. **Es un modelo**: `<simd>` no existe aquí.",
  );
  g.pregunta(2, {
    pregunta:
      "`a + b`. ¿Cuántas sumas hace el programa, escritas en el código?",
    opciones: opciones([
      ["una", "Una expresión, y 8 elementos a la vez"],
      ["bucle", "Un bucle de 8 vueltas"],
    ]),
    respuesta: () => "una",
    pista: "La operación se aplica elemento a elemento.",
    acierto:
      "Antes, esto se escribía con funciones específicas de cada procesador.",
  });
  g.paso(
    2,
    () => {
      c.tira("s", "s = a + b", sumar(A, B), false);
      c.pintar("s", "foco");
      c.salida = [sumar(A, B).join(" ")];
    },
    "Los mismos números salieron de `simd.cpp`, escrito con la extensión de vectores de clang, que no es C++ estándar.",
  );
  g.paso(
    3,
    () => {
      const m = mascara(A, 4);
      c.pintar("s", "base");
      c.tira(
        "m",
        "m = a > 4",
        m.map((x) => (x ? "sí" : "no")),
        false,
      );
      c.pintar(
        "m",
        Object.fromEntries(
          m.flatMap((x, k) => (x ? [[k, "foco" as const]] : [])),
        ),
      );
    },
    "Una **máscara**, `std::simd::mask`, dice en qué elementos operar.",
  );
  g.pregunta(4, {
    pregunta: "`reduce` resume el vector en un valor. ¿Cuánto da con `s`?",
    opciones: opciones([
      ["396", "396"],
      ["88", "88"],
    ]),
    respuesta: () => String(reducir(sumar(A, B))),
    pista: "Suma los 8 elementos de `s`.",
    acierto: "Es el `reduce` que imprimió `simd.cpp`.",
  });
  g.paso(
    4,
    () => {
      c.salida = [sumar(A, B).join(" "), `reduce ${reducir(sumar(A, B))}`];
    },
    "396. El vector se resume en un solo valor.",
  );
  g.paso(
    0,
    () => {},
    "`<linalg>`, también del borrador, trae álgebra lineal al estilo BLAS, una biblioteca clásica de cálculo numérico, sobre `mdspan`. Ya no hay que enlazar una biblioteca externa para multiplicar una matriz por un vector, aunque en alto rendimiento convendrán las optimizadas para cada máquina.",
  );
  return g.pasos.map((p) => ({ ...p, codigo: CODIGO }));
}

export const CAPITULOS_SIMD = { vec } as const;
export type CapituloSimd = keyof typeof CAPITULOS_SIMD;
