import { Mesa, opciones, type Capitulo } from "./cpp-mesa";

export const INT_MAX = 2147483647;
export const INT_MIN = -2147483648;

const i32 = (x: number) => x | 0;

export function sumaSegura(a: number, b: number): number | undefined {
  if (b > 0 && a > INT_MAX - b) return undefined;
  if (b < 0 && a < INT_MIN - b) return undefined;
  return a + b;
}

export const CAP = 200;
export type Version = "vieja" | "nueva";

export function copia(n: number, cap: number, v: Version) {
  if (v === "nueva") {
    const r = n < 0 || cap < 16 || n > cap - 16 ? -1 : n + 16;
    return { r, desborda: false, sinSigno: false, destroza: false };
  }
  const suma = i32(n + 16);
  const desborda = n + 16 > INT_MAX;
  if (suma > cap) return { r: -1, desborda, sinSigno: false, destroza: false };
  const sinSigno = n < 0;
  return { r: suma, desborda, sinSigno, destroza: desborda || sinSigno };
}

const miles = (n: number) => n.toString();

const SUMA = [
  "std::optional<int> suma_segura(int a, int b) {",
  "    if (b > 0 && a > INT_MAX - b) return std::nullopt;",
  "    if (b < 0 && a < INT_MIN - b) return std::nullopt;",
  "    return a + b;",
  "}",
];

const ZONAS_SUMA = [
  ["entra", "Valores"],
  ["cuenta", "La cuenta que no se desborda"],
] as const;

function suma(): Capitulo {
  const m = new Mesa(ZONAS_SUMA);
  m.poner("entra", { id: "e", titulo: "a = INT_MAX, b = 1" });
  m.g.paso(
    0,
    () => {},
    "No se comprueba **después** de sumar, porque la suma ya es la falta. Se comprueba **antes**, con valores que no se desbordan.",
  );
  m.g.pregunta(1, {
    pregunta: "`INT_MAX - b`, con `b` positivo, ¿puede desbordarse?",
    opciones: opciones([
      ["no", "No: se aleja del máximo"],
      ["si", "Sí"],
    ]),
    respuesta: () => "no",
    pista: "Restar un positivo baja el número, y estás lejos del mínimo.",
    acierto: "La cuenta pasó al lado seguro.",
  });
  m.g.paso(
    1,
    () => {
      m.poner("cuenta", {
        id: "c",
        titulo: "a > INT_MAX - 1",
        lineas: [`${INT_MAX} > ${INT_MAX - 1}`],
        etiqueta: "cierto",
        estado: "nueva",
      });
    },
    "`a` es mayor, así que devuelve vacío sin haber sumado.",
  );
  m.g.paso(
    3,
    () => {
      m.marcar("e", { titulo: "a = -5, b = 3" });
      m.marcar("c", {
        titulo: "a > INT_MAX - 3",
        lineas: [`-5 > ${INT_MAX - 3}`],
        etiqueta: "falso",
      });
      m.salida = [`suma ${sumaSegura(-5, 3)}`];
    },
    "Con -5 y 3, la primera condición es falsa, la segunda no aplica y se suma.",
  );
  m.g.paso(
    3,
    () => {
      m.marcar("c", {
        titulo: "dos ayudas más",
        lineas: ["__builtin_add_overflow", "std::add_sat, en C++26"],
        etiqueta: undefined,
        estado: undefined,
      });
    },
    "GCC y Clang ofrecen `__builtin_add_overflow(a, b, &r)`, que hace la operación y devuelve si se desbordó: es una extensión. El borrador de C++26 incorpora `<stdckdint.h>` de C23 y `std::add_sat`, la suma saturada; no se compilaron aquí.",
  );
  return m.capitulo(SUMA);
}

export const codigoCopia = (v: Version) => [
  "int copia(char* dst, const char* src, int n, int cap) {",
  v === "vieja"
    ? "    if (n + 16 > cap) return -1;"
    : "    if (n < 0 || cap < 16 || n > cap - 16) return -1;",
  "    std::memcpy(dst + 16, src, n);",
  "    return n + 16;",
  "}",
];

const ZONAS_COPIA = [
  ["entra", "Un atacante manda"],
  ["pasa", "Lo que pasa"],
] as const;

function correr(m: Mesa, n: number, v: Version) {
  const r = copia(n, CAP, v);
  m.mover("n", "entra", {
    titulo: `n = ${miles(n)}`,
    lineas: [`cap = ${CAP}`],
  });
  m.marcar("efecto", {
    titulo: r.destroza
      ? "escribe fuera del destino"
      : r.r < 0
        ? "rechazado"
        : "copia válida",
    lineas: [`devuelve ${r.r}`],
    estado: r.destroza ? "error" : "gana",
    etiqueta: r.desborda
      ? "n + 16 ya se desbordó"
      : r.sinSigno
        ? "memcpy recibe n sin signo"
        : undefined,
  });
  m.fallo = r.destroza
    ? {
        id: "copia",
        titulo: r.desborda
          ? "n + 16 es indefinido: con -O0 dio negativo y pasó"
          : "-1 se volvió un tamaño enorme",
        norma: "formas.cpp, clang -O0",
      }
    : undefined;
  m.salida = [`copia n=${n} cap=${CAP} ${v}=${r.r}`];
}

function capCopia(): Capitulo {
  const m = new Mesa(ZONAS_COPIA);
  m.poner("entra", { id: "n", titulo: "n = 100" });
  m.poner("pasa", { id: "efecto", titulo: "¿?" });
  m.g.paso(
    1,
    () => correr(m, 100, "vieja"),
    "Copia un mensaje de red tras una cabecera de 16 bytes. `n` viene del paquete, y `cap` es el tamaño del destino. Con un mensaje normal, todo bien.",
  );
  m.g.pregunta(1, {
    pregunta:
      "Revísala como un atacante. Con `n = 2147483640`, ¿qué pasa en `n + 16`?",
    opciones: opciones([
      ["desborda", "Se pasa de `INT_MAX`"],
      ["rechaza", "Da más que `cap` y se rechaza"],
    ]),
    respuesta: () =>
      copia(2147483640, CAP, "vieja").desborda ? "desborda" : "rechaza",
    pista: "Suma 16 y compáralo con 2147483647.",
    acierto: "Eso ya es indefinido.",
  });
  m.g.paso(
    1,
    () => correr(m, 2147483640, "vieja"),
    "En una máquina corriente, sin optimizar, da un número negativo, la comparación da falso y la comprobación deja pasar el mensaje.",
  );
  m.g.pregunta(2, {
    pregunta: "Ahora `n = -1`. `n + 16` da 15 y pasa. ¿Qué recibe `memcpy`?",
    opciones: opciones([
      ["enorme", "Un tamaño enorme"],
      ["nada", "-1, y no copia nada"],
    ]),
    respuesta: () => (copia(-1, CAP, "vieja").sinSigno ? "enorme" : "nada"),
    pista: "`memcpy` recibe un `std::size_t`, un tipo sin signo.",
    acierto: "-1 se convierte en un número enorme.",
  });
  m.g.paso(2, () => correr(m, -1, "vieja"), "Se escribe más allá del destino.");
  const nuevo = codigoCopia("nueva");
  m.g.paso(
    1,
    () => {
      correr(m, -1, "nueva");
    },
    "Se valida `n` antes de operar. `cap - 16` no se desborda, porque ya se comprobó que `cap` es al menos 16. La técnica se repite: si `a + b` puede salirse, compara `a` con `límite - b`.",
  );
  const pasos = m.g.pasos;
  pasos.at(-1)!.codigo = nuevo;
  return m.capitulo(codigoCopia("vieja"));
}

export const CAPITULOS_REVISAR = { suma, copia: capCopia } as const;
export type CapituloRevisar = keyof typeof CAPITULOS_REVISAR;

export const VALORES_N = [100, 300, -1, 2147483640] as const;

export function probarCopia(n: number, v: Version) {
  const m = new Mesa(ZONAS_COPIA);
  m.poner("entra", { id: "n", titulo: `n = ${n}` });
  m.poner("pasa", { id: "efecto", titulo: "¿?" });
  m.g.paso(
    1,
    () => correr(m, n, v),
    v === "vieja" ? "La función original." : "La función arreglada.",
  );
  const r = copia(n, CAP, v);
  const logros = new Set<string>();
  if (r.desborda) logros.add("desborda");
  if (r.sinSigno) logros.add("signo");
  if (v === "nueva" && r.r < 0 && copia(n, CAP, "vieja").destroza)
    logros.add("para");
  return { ...m.capitulo(codigoCopia(v)), logros };
}
