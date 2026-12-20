import { Cinta, type FotoCeldas, type PasoCeldas } from "./cpp-celdas";
import { Mesa, opciones, type Capitulo } from "./cpp-mesa";
import { Grabador } from "./cpp-traza";

export type Modo = "NONE" | "FAST" | "DEBUG";

export const CORRIDAS: Record<Modo, { sale?: string; codigo: number }> = {
  NONE: { sale: "0", codigo: 0 },
  FAST: { codigo: 133 },
  DEBUG: {
    sale: "libc++ Hardening assertion __n < size() failed: vector[] index out of bounds",
    codigo: 134,
  },
};

export const MEDIDA = { sin: 32.0, fast: 38.3 };

export const MEDIDA_ANTERIOR = { sin: 24, fast: 33 };

export const GOOGLE = "0,30 %";

export const aumento = (a: number, b: number) =>
  Math.round(((b - a) / a) * 100);

const LEER = [
  "int main(int argc, char**) {",
  "    std::vector<int> v{1, 2, 3};",
  '    std::println("{}", v[argc + 9]);',
  "}",
];

const NOMBRE: Record<Modo, string> = {
  NONE: "sin endurecer",
  FAST: "modo fast",
  DEBUG: "modo debug",
};

function pinta(c: Cinta, m: Modo) {
  c.tira("v", "v", [1, 2, 3], true);
  c.marca("v", "v[10]", 3, true);
  c.salida = CORRIDAS[m].sale ? [CORRIDAS[m].sale] : [];
  c.cuenta("compilado", NOMBRE[m]);
  c.cuenta("código de salida", CORRIDAS[m].codigo);
}

function leer(): PasoCeldas[] {
  const c = new Cinta();
  const g = new Grabador<FotoCeldas>(() => c.foto());
  g.paso(
    2,
    () => pinta(c, "NONE"),
    "Esto sí corrió, en esta Mac. El programa lee fuera del vector, y dice `0`: un número que parece razonable. Termina con código 0.",
  );
  g.pregunta(2, {
    pregunta:
      "Lo compilas con `-D_LIBCPP_HARDENING_MODE=_LIBCPP_HARDENING_MODE_FAST`, sin cambiar el código. ¿Qué pasa?",
    opciones: opciones([
      ["para", "Se detiene antes de leer"],
      ["igual", "Imprime 0 otra vez"],
    ]),
    respuesta: () => (CORRIDAS.FAST.sale ? "igual" : "para"),
    pista: "`vector::operator[]` tiene una comprobación escondida en ese modo.",
    acierto: "Esto no espera a ninguna norma: las bibliotecas ya lo traen.",
  });
  g.paso(2, () => pinta(c, "FAST"), "Código 133, y sin leer nada.");
  g.paso(
    2,
    () => pinta(c, "DEBUG"),
    "El modo de depuración de libc++ además explica por qué. En libstdc++, la biblioteca de GCC, el equivalente es `_GLIBCXX_ASSERTIONS`.",
  );
  return g.pasos.map((p) => ({ ...p, codigo: LEER }));
}

function costo(): PasoCeldas[] {
  const c = new Cinta();
  const g = new Grabador<FotoCeldas>(() => c.foto());
  const codigo = [
    "for (std::size_t i = 0; i < n; i++)",
    "    t += a[i & 1023] + b[(i * 7) & 1023];",
  ];
  g.paso(
    0,
    () => {
      c.cuenta("repeticiones", "100 millones");
    },
    "Si cada `v[i]` lleva una comprobación, ¿no es caro? Un bucle que no hace otra cosa que indexar dos vectores es el peor caso posible.",
  );
  g.pregunta(1, {
    pregunta: "Con `-O2`, ¿cuánto sube este bucle?",
    opciones: opciones([
      ["20", "Alrededor de un 20 %"],
      ["300", "Unas cuatro veces"],
      ["0", "Nada"],
    ]),
    respuesta: () => String(aumento(MEDIDA.sin, MEDIDA.fast)),
    pista: "Una comparación por acceso, en un bucle pequeño.",
    acierto: "Son milisegundos de esta Mac, en esta corrida.",
  });
  g.paso(
    1,
    () => {
      c.barras = [
        {
          nombre: "sin endurecer",
          valor: MEDIDA.sin,
          texto: `${MEDIDA.sin} ms`,
        },
        { nombre: "modo fast", valor: MEDIDA.fast, texto: `${MEDIDA.fast} ms` },
      ];
      c.cuenta("aumento", `${aumento(MEDIDA.sin, MEDIDA.fast)} %`);
    },
    "Mediana de 7 corridas de `medir.cpp`. Con otro bucle, esta clase midió de 24 a 33 ms, casi un 40 %. El número depende del bucle: ninguno es universal.",
  );
  g.pregunta(0, {
    pregunta: `Google endureció libc++ en sus servicios y midió un ${GOOGLE} de media. ¿Se contradicen las cifras?`,
    opciones: opciones([
      ["no", "No: un servicio hace muchas otras cosas"],
      ["si", "Sí: una está mal medida"],
    ]),
    respuesta: () => "no",
    pista: "Una es el peor caso; la otra, sistemas reales.",
    acierto:
      "Además, el compilador elimina comprobaciones que puede demostrar innecesarias.",
  });
  g.paso(
    0,
    () => {
      c.cuenta("Google, de media", GOOGLE);
    },
    "Si un bucle concreto sale caro en tu perfilador, ese bucle se trata aparte. Lo que no tiene sentido es decidir sin medir.",
  );
  return g.pasos.map((p) => ({ ...p, codigo }));
}

export const CAPITULOS_ENDURECIDO = { leer, costo } as const;
export type CapituloEndurecido = keyof typeof CAPITULOS_ENDURECIDO;

export type Defensa = "endurecer" | "asan" | "ubsan" | "tsan" | "iniciar";

export const DEFENSAS: readonly { id: Defensa; texto: string }[] = [
  { id: "endurecer", texto: "Biblioteca endurecida" },
  { id: "asan", texto: "ASan, en las pruebas" },
  { id: "ubsan", texto: "UBSan, en las pruebas" },
  { id: "tsan", texto: "TSan, en las pruebas" },
  { id: "iniciar", texto: "-ftrivial-auto-var-init=zero" },
];

export interface Caso {
  id: string;
  nombre: string;
  cubre: boolean;
  caso?: number;
  codigo?: number;
  defensa: Defensa;
}

export const CASOS: readonly Caso[] = [
  {
    id: "vector",
    nombre: "v[i] fuera de rango",
    cubre: true,
    caso: 0,
    codigo: 133,
    defensa: "endurecer",
  },
  {
    id: "span",
    nombre: "span[i] fuera de rango",
    cubre: true,
    caso: 1,
    codigo: 133,
    defensa: "endurecer",
  },
  {
    id: "vista",
    nombre: "string_view[i] fuera de rango",
    cubre: true,
    caso: 2,
    codigo: 133,
    defensa: "endurecer",
  },
  {
    id: "front",
    nombre: "front() de un vector vacío",
    cubre: true,
    caso: 8,
    codigo: 133,
    defensa: "endurecer",
  },
  {
    id: "optional",
    nombre: "*opt sin valor",
    cubre: true,
    caso: 9,
    codigo: 133,
    defensa: "endurecer",
  },
  {
    id: "array",
    nombre: "array de C fuera de rango",
    cubre: false,
    caso: 3,
    codigo: 0,
    defensa: "asan",
  },
  {
    id: "puntero",
    nombre: "p[i] con un puntero",
    cubre: false,
    caso: 4,
    codigo: 0,
    defensa: "asan",
  },
  {
    id: "colgante",
    nombre: "vista colgante",
    cubre: false,
    caso: 5,
    codigo: 0,
    defensa: "asan",
  },
  {
    id: "iterador",
    nombre: "iterador invalidado",
    cubre: false,
    caso: 6,
    codigo: 0,
    defensa: "asan",
  },
  {
    id: "entero",
    nombre: "desborde de int",
    cubre: false,
    caso: 7,
    codigo: 0,
    defensa: "ubsan",
  },
  { id: "carrera", nombre: "carrera de datos", cubre: false, defensa: "tsan" },
  {
    id: "sin-valor",
    nombre: "leer sin inicializar",
    cubre: true,
    defensa: "iniciar",
  },
];

function precondiciones(): Capitulo {
  const m = new Mesa([
    ["op", "Operación"],
    ["pre", "Precondición endurecida"],
  ]);
  const codigo = ["a[n]", "a.front(), a.back(), a.pop_back()", "*opt, opt->x"];
  const fila = (k: number, op: string, pre: string) => {
    m.poner("op", { id: `o${k}`, titulo: op });
    m.poner("pre", { id: `p${k}`, titulo: pre });
  };
  m.g.paso(
    0,
    () => fila(0, "a[n], de una secuencia", "n < a.size()"),
    "`v[i]`, `v.front()` o `*opt` tienen precondiciones que la biblioteca no comprueba. El borrador añade una categoría: las **precondiciones endurecidas**. Es texto del borrador, no algo que se ejecutó aquí.",
  );
  m.g.paso(
    1,
    () => {
      fila(1, "front, back, pop_back", "a.empty() es falso");
      fila(2, "*opt, opt->x", "has_value() es verdadero");
    },
    "Están escritas así en el propio borrador.",
  );
  m.g.pregunta(0, {
    pregunta: "En una implementación **no** endurecida, ¿qué es incumplirlas?",
    opciones: opciones([
      ["ub", "Comportamiento indefinido, como siempre"],
      ["fin", "El programa termina"],
    ]),
    respuesta: () => "ub",
    pista: "Lo que cambia depende de la implementación.",
    acierto:
      "En una **implementación endurecida**, se comprueban antes que cualquier otro efecto, con una semántica terminal: el programa termina.",
  });
  m.g.paso(0, () => {}, "Cómo se activa queda fuera de la norma.");
  return m.capitulo(codigo);
}

function sinValor(): Capitulo {
  const m = new Mesa([
    ["antes", "Hasta C++23"],
    ["despues", "Borrador, y GCC 16"],
  ]);
  const codigo = ["int x;", "usar(x);"];
  m.g.paso(
    1,
    () => {
      m.poner("antes", {
        id: "a",
        titulo: "leer x",
        lineas: [
          "el compilador puede",
          "borrar código alrededor",
          "la pila filtra datos",
        ],
        estado: "error",
      });
    },
    "Ya viste el comportamiento **erróneo**. Aquí importa el efecto práctico, en dos cosas. Modelo del borrador (P2795): Clang no lo tiene en su tabla.",
  );
  m.g.pregunta(1, {
    pregunta: "En el borrador, ¿leer `x` sin valor es correcto?",
    opciones: opciones([
      ["no", "No: sigue mal, con un valor concreto"],
      ["si", "Sí: vale siempre 0"],
    ]),
    respuesta: () => "no",
    pista: "Erróneo no es correcto.",
    acierto:
      "Se recomienda avisar, y ya no hay licencia para optimizar a partir de ese error.",
  });
  m.g.paso(
    1,
    () => {
      m.poner("despues", {
        id: "b",
        titulo: "leer x",
        lineas: ["sin borrar código", "la pila no filtra"],
        estado: "gana",
      });
      m.poner("despues", {
        id: "c",
        titulo: "[[indeterminate]]",
        lineas: ["quien lo evita", "lo pide por escrito"],
      });
    },
    "GCC 16 lo implementa, y su documentación indica que en C++26 pone a cero las variables automáticas por defecto. Quien necesita evitar el costo lo pide con `[[indeterminate]]`.",
  );
  m.g.paso(
    1,
    () => {
      m.salida = ["zero 0x0"];
    },
    "Hoy ya puedes acercarte: GCC y Clang tienen `-ftrivial-auto-var-init=zero`. Salida real, en `lo-nuevo-de-cpp26/erroneo.cpp`.",
  );
  return m.capitulo(codigo);
}

function noArregla(): Capitulo {
  const m = new Mesa([
    ["si", "Lo detuvo"],
    ["no", "No lo detuvo"],
  ]);
  const codigo = [
    "// clang++ -std=c++23 -O0",
    "//   -D_LIBCPP_HARDENING_MODE=_LIBCPP_HARDENING_MODE_FAST -DCASO=n cubre.cpp",
  ];
  const medidos = CASOS.filter((c) => c.caso !== undefined);
  m.g.paso(
    1,
    () => {
      for (const c of medidos.filter((x) => x.codigo === 133))
        m.poner("si", { id: c.id, titulo: c.nombre, estado: "gana" });
    },
    "Diez errores a propósito, compilados y ejecutados aquí con el modo `fast`. Estos cinco pasan por la biblioteca, y el programa se detuvo.",
  );
  m.g.pregunta(1, {
    pregunta: "`p[i]` con un puntero crudo, ¿se detiene?",
    opciones: opciones([
      ["no", "No: no pasa por la biblioteca"],
      ["si", "Sí: recompilar lo cubre todo"],
    ]),
    respuesta: () =>
      CASOS.find((c) => c.id === "puntero")!.codigo === 133 ? "si" : "no",
    pista: "¿Hay alguna función de biblioteca en `p[i]`?",
    acierto: "Lo mismo con un array de C.",
  });
  m.g.paso(
    1,
    () => {
      for (const c of medidos.filter((x) => x.codigo === 0))
        m.poner("no", { id: c.id, titulo: c.nombre, estado: "error" });
    },
    "Compilaron, corrieron y salieron con código 0, sin aviso. Recompilar no convierte C++ en un lenguaje seguro en memoria.",
  );
  m.g.paso(
    0,
    () => {
      m.poner("no", {
        id: "carrera",
        titulo: "carrera de datos",
        lineas: ["no se probó aquí"],
        estado: "apagada",
      });
    },
    "Son los errores de tiempo de vida y de concurrencia que recorrieron esta ruta. Para esos siguen las herramientas de **diagnóstico y rendimiento** y la disciplina de **propiedad y vistas**. Los perfiles de seguridad de Stroustrup, según Sutter, se dirigen a C++29, no a este borrador.",
  );
  m.g.paso(
    0,
    () => {},
    "Compara con **Rust**: allí el compilador rechaza la vista colgante y la carrera antes de correr. Este borrador eleva el suelo del código que ya existe, miles de millones de líneas, sin reescribirlas. Son respuestas a preguntas distintas.",
  );
  return m.capitulo(codigo);
}

export const PLAN = [
  ["Avisos", "-Wall -Wextra -Wconversion", "como errores en la integración"],
  ["Endurecer", "activa el modo y mide", ""],
  ["Sanitizadores", "ASan y UBSan, aparte TSan", "en las pruebas"],
  ["Inicializar", "todas las variables", "y -ftrivial-auto-var-init=zero"],
  [
    "Precondiciones",
    "escritas para que luego",
    "se puedan convertir en contratos",
  ],
] as const;

function hoy(): Capitulo {
  const m = new Mesa([["plan", "Con lo que existe a octubre de 2026"]]);
  const codigo = PLAN.map(([t]) => t);
  m.g.paso(
    0,
    () => {
      m.poner("plan", {
        id: "p0",
        titulo: PLAN[0][0],
        lineas: [PLAN[0][1], PLAN[0][2]],
      });
    },
    "Cinco cosas, sin esperar ninguna norma.",
  );
  m.g.pregunta(1, {
    pregunta:
      "Un servicio lee fuera de un vector de vez en cuando. ¿Qué haces primero?",
    opciones: opciones([
      ["ambos", "Endurecer ahora, y buscar el bug con ASan en las pruebas"],
      ["asan", "Dejar ASan puesto en producción"],
      ["esperar", "Esperar a que se publique la norma"],
    ]),
    respuesta: () => "ambos",
    pista: "Detección y defensa son cosas distintas.",
    acierto:
      "El endurecimiento detiene el programa antes de leer. ASan encuentra la causa.",
  });
  m.g.paso(
    4,
    () => {
      for (const [k, [t, a, b]] of PLAN.entries())
        if (k)
          m.poner("plan", {
            id: `p${k}`,
            titulo: t,
            lineas: b ? [a, b] : [a],
          });
    },
    "El último punto vale pase lo que pase con los contratos. Google publicó el costo de endurecer, y **libc++** documenta sus modos, con `fast` como el recomendado para producción. **Android** inicializa a cero la pila de su código de plataforma desde Android 12.",
  );
  return m.capitulo(codigo);
}

export const CAPITULOS_CUBRE = {
  precondiciones,
  sinValor,
  noArregla,
  hoy,
} as const;
export type CapituloCubre = keyof typeof CAPITULOS_CUBRE;

export function probarDefensa(id: string, d: Defensa) {
  const c = CASOS.find((x) => x.id === id)!;
  const m = new Mesa([
    ["caso", "El error"],
    ["sale", "La defensa"],
  ]);
  const bien = c.defensa === d;
  const logros = new Set<string>();
  if (bien) logros.add(c.defensa);
  m.g.paso(
    0,
    () => {
      m.poner("caso", {
        id: "c",
        titulo: c.nombre,
        lineas: [
          c.codigo === undefined
            ? "no se probó aquí"
            : c.codigo === 133
              ? "fast lo detuvo aquí"
              : "fast no lo detuvo aquí",
        ],
      });
      m.poner("sale", {
        id: "d",
        titulo: DEFENSAS.find((x) => x.id === d)!.texto,
        estado: bien ? "gana" : "error",
        etiqueta: bien ? "es la que corresponde" : "no es la que corresponde",
      });
    },
    bien
      ? "Correcto."
      : `Para este error, la que corresponde es: ${DEFENSAS.find((x) => x.id === c.defensa)!.texto}.`,
  );
  return { ...m.capitulo([`// ${c.nombre}`]), logros };
}
