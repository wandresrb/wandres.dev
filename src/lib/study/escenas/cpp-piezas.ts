import { Mesa, opciones, type Capitulo } from "./cpp-mesa";

export interface Especificacion {
  id: string;
  texto: string;
  dice: string;
}

export const ESPECIFICACIONES: readonly Especificacion[] = [
  { id: ">6", texto: "{:>6}", dice: "a la derecha, en 6 columnas" },
  { id: "<6", texto: "{:<6}", dice: "a la izquierda, en 6 columnas" },
  { id: "^6", texto: "{:^6}", dice: "al centro, en 6 columnas" },
  { id: "06.2f", texto: "{:06.2f}", dice: "rellena con ceros, 2 decimales" },
  { id: "x", texto: "{:x}", dice: "hexadecimal" },
];

export function formatear(spec: string, v: number) {
  if (spec === "x") return v.toString(16);
  if (spec === "06.2f") return v.toFixed(2).padStart(6, "0");
  const t = String(v);
  if (spec === ">6") return t.padStart(6);
  if (spec === "<6") return t.padEnd(6);
  const falta = 6 - t.length;
  const izq = Math.floor(falta / 2);
  return " ".repeat(izq) + t + " ".repeat(falta - izq);
}

export const LINEA_PRINT = [
  formatear(">6", 1),
  formatear("<6", 2),
  formatear("^6", 3),
  formatear("06.2f", 3.14159),
  formatear("x", 255),
].join("|");

function print(): Capitulo {
  const m = new Mesa([
    ["hueco", "La cadena de formato"],
    ["sale", "Lo que sale"],
  ]);
  const codigo = [
    'std::println("{:>6}|{:<6}|{:^6}|{:06.2f}|{:x}", 1, 2, 3, 3.14159, 255);',
  ];
  m.salida = [];
  m.g.paso(
    0,
    () => {
      m.poner("hueco", {
        id: "viejo",
        titulo: "printf y cout",
        lineas: ["%d con un double: indefinido", "cout: verboso"],
      });
    },
    "`printf` no comprueba tipos. `std::cout` sí, pero separa el formato del texto. C++20 añadió `std::format`, que devuelve un `std::string`. C++23 añade `std::print` y `std::println`, en `<print>`, que escriben directo a la salida. Vienen de `{fmt}`, de Victor Zverovich.",
  );
  m.g.pregunta(0, {
    pregunta: "`{:>6}` con el valor 1. ¿Dónde queda el 1?",
    opciones: opciones([
      ["derecha", "A la derecha de 6 columnas"],
      ["izquierda", "A la izquierda"],
    ]),
    respuesta: () =>
      formatear(">6", 1).endsWith("1") ? "derecha" : "izquierda",
    pista: "`>` apunta hacia el lado de la alineación.",
    acierto: "Cada `{}` es un hueco, y tras los dos puntos dice cómo llenarlo.",
  });
  m.g.paso(
    0,
    () => {
      m.quitar("viejo");
      for (const e of ESPECIFICACIONES)
        m.poner("hueco", { id: e.id, titulo: e.texto, lineas: [e.dice] });
      m.salida = [LINEA_PRINT];
    },
    "Salida real de `biblioteca.cpp`.",
  );
  m.g.pregunta(0, {
    pregunta: "Pides `{:x}` con un `std::string`. ¿Qué pasa?",
    opciones: opciones([
      ["nocompila", "No compila"],
      ["ejecuta", "Falla al ejecutar"],
    ]),
    respuesta: () => "nocompila",
    pista: "La cadena se comprueba al compilar.",
    acierto:
      "Si faltan argumentos, o si el tipo no admite el formato, el programa no compila.",
  });
  m.g.paso(0, () => {}, "Es una red que `printf` nunca tuvo.");
  return m.capitulo(codigo);
}

function generador(): Capitulo {
  const m = new Mesa([
    ["corrutina", "pares(10), suspendida"],
    ["for", "El for"],
  ]);
  const codigo = [
    "std::generator<int> pares(int hasta) {",
    "    for (int i = 0; i < hasta; i += 2)",
    "        co_yield i;",
    "}",
    "",
    'for (int x : pares(10)) std::print("{} ", x);',
  ];
  const vals = function* () {
    for (let i = 0; i < 10; i += 2) yield i;
  };
  m.poner("corrutina", { id: "i", titulo: "i", lineas: ["sin empezar"] });
  m.g.paso(
    5,
    () => {},
    "En corrutinas armaste un generador a mano, con su `promise_type`. C++23 trae uno hecho, en `<generator>`. **Este ejemplo no compila con Apple clang 21**: libc++ no tiene `generator`. Se lee aquí, y funciona con GCC desde la versión 14.",
  );
  m.g.pregunta(2, {
    pregunta: "¿Cuántos pares calcula antes de la primera vuelta del `for`?",
    opciones: opciones([
      ["uno", "Solo uno"],
      ["todos", "Los cinco"],
    ]),
    respuesta: () => "uno",
    pista: "Es una vista perezosa, como las de rangos.",
    acierto: "Cada vuelta reanuda la corrutina hasta el siguiente `co_yield`.",
  });
  m.salida = [];
  const g = vals();
  for (let k = 0; k < 2; k++) {
    const x = g.next().value as number;
    m.g.paso(
      2,
      () => {
        m.marcar("i", { lineas: [`i = ${x}`] });
        m.salida = [...m.salida!, String(x)];
      },
      k
        ? "Otra vuelta, otro `co_yield`."
        : "Compone con `views::filter` y compañía.",
    );
  }
  m.g.paso(
    2,
    () => {
      m.poner("for", {
        id: "st",
        titulo: "std::stacktrace",
        lineas: ["la pila, como un valor"],
        estado: "apagada",
        etiqueta: "tampoco está en libc++",
      });
    },
    "`std::stacktrace::current()`, de `<stacktrace>`, captura la pila de llamadas como un objeto que se puede imprimir o guardar. Tampoco está en libc++, así que aquí no se puede probar.",
  );
  return m.capitulo(codigo);
}

function consteval_(): Capitulo {
  const m = new Mesa([
    ["compila", "Al compilar"],
    ["corre", "Al ejecutar"],
  ]);
  const codigo = [
    "constexpr int cuadrado(int x) {",
    "    if consteval {",
    "        return x * x;",
    "    } else {",
    '        std::println("en ejecución");',
    "        return x * x;",
    "    }",
    "}",
    "constexpr int a = cuadrado(4);",
    "int v = 5;",
    "int b = cuadrado(v);",
  ];
  m.g.paso(
    1,
    () => {},
    "`if consteval` pregunta si el código corre durante la compilación.",
  );
  m.g.pregunta(8, {
    pregunta: "`constexpr int a = cuadrado(4);`. ¿Imprime algo?",
    opciones: opciones([
      ["no", "No: se calcula al compilar"],
      ["si", "Sí: «en ejecución»"],
    ]),
    respuesta: () => "no",
    pista: "`constexpr` obliga a calcularlo al compilar.",
    acierto: "Va por la primera rama.",
  });
  m.g.paso(
    8,
    () => {
      m.poner("compila", {
        id: "a",
        titulo: "cuadrado(4)",
        lineas: ["16"],
        estado: "nueva",
      });
    },
    "No imprime nada.",
  );
  m.g.paso(
    10,
    () => {
      m.poner("corre", {
        id: "b",
        titulo: "cuadrado(v)",
        lineas: ["25"],
        estado: "nueva",
      });
      m.salida = ["en ejecución", "16 25"];
    },
    "`v` no es constante, y va por la segunda. Salida real.",
  );
  m.g.paso(
    1,
    () => {},
    "No lo confundas con `if constexpr`, del tema de cálculo en compilación: elige una rama según una **condición** constante, y la rama descartada ni se instancia. `if consteval` no tiene condición: pregunta **cuándo** se evalúa. Sirve para usar una versión lenta pero evaluable al compilar, y otra rápida al ejecutar.",
  );
  return m.capitulo(codigo);
}

export const ASM_MITAD = ["add  w8, w0, w0, lsr #31", "asr  w0, w8, #1", "ret"];
export const ASM_ASUME = ["lsr  w0, w0, #1", "ret"];

function promesas(): Capitulo {
  const m = new Mesa([
    ["sin", "Sin promesa"],
    ["con", "Con [[assume(x >= 0)]]"],
  ]);
  const codigo = [
    "int mitad(int x) { return x / 2; }",
    "int mitad_asume(int x) { [[assume(x >= 0)]]; return x / 2; }",
    "",
    "int peso(Talla t) {",
    "    switch (t) {",
    "        case Talla::s: return 1;",
    "        case Talla::m: return 2;",
    "        case Talla::l: return 3;",
    "    }",
    "    std::unreachable();    // promesa: t solo vale esos tres",
    "}",
  ];
  m.g.paso(
    0,
    () => {
      m.poner("sin", { id: "a", titulo: "clang -O2", lineas: ASM_MITAD });
    },
    "Dividir un entero con signo entre 2 redondea hacia cero: un número negativo pide una corrección.",
  );
  m.g.pregunta(1, {
    pregunta:
      "`[[assume(x >= 0)]]` promete que `x` no es negativo. La expresión, ¿se evalúa?",
    opciones: opciones([
      ["no", "No: no sirve de comprobación"],
      ["si", "Sí: como un `assert`"],
    ]),
    respuesta: () => "no",
    pista: "Es información para el optimizador, no código que corra.",
    acierto: "Si `x` es negativo, es comportamiento indefinido.",
  });
  m.g.paso(
    1,
    () => {
      m.poner("con", {
        id: "b",
        titulo: "clang -O2",
        lineas: ASM_ASUME,
        estado: "gana",
      });
    },
    "Queda un desplazamiento simple, real de `asume.cpp`. No lo confundas con `assert`, que sí comprueba, ni con los contratos, que verás en otro tema de esta unidad.",
  );
  m.g.paso(
    9,
    () => {
      m.poner("con", {
        id: "u",
        titulo: "std::unreachable()",
        lineas: ["promesa: aquí no se llega"],
        estado: "nueva",
      });
    },
    "`std::unreachable()`, en `<utility>`, dice «aquí no se llega nunca». Sirve para optimizar y para callar el aviso de que falta un `return`. Si te equivocas, es indefinido: si el valor viene de fuera del programa, compruébalo de verdad.",
  );
  return m.capitulo(codigo);
}

export function borrar(v: readonly number[], porReferencia: boolean) {
  const r = [...v];
  const valor = () => (porReferencia ? r[0]! : v[0]!);
  const i = r.findIndex((x) => x === valor());
  if (i < 0) return r;
  let j = i;
  for (let k = i + 1; k < r.length; k++) if (r[k] !== valor()) r[j++] = r[k]!;
  return r.slice(0, j);
}

function copia(): Capitulo {
  const m = new Mesa([
    ["antes", "Antes"],
    ["ref", "std::erase(w, w.front())"],
    ["auto", "std::erase(w, auto(w.front()))"],
  ]);
  const w = [1, 2, 1, 3, 1];
  const codigo = [
    "std::vector<int> w{1, 2, 1, 3, 1};",
    "std::erase(w, w.front());          // cuidado",
    "std::erase(w, auto(w.front()));    // bien",
  ];
  m.g.paso(
    0,
    () => {
      m.poner("antes", {
        id: "w",
        titulo: `{${w.join(", ")}}`,
        lineas: ["quieres quitar los 1"],
      });
    },
    "`auto(x)` hace una copia temporal de `x`, sin escribir su tipo. Parece un capricho hasta que ves este fallo.",
  );
  const mal = borrar(w, true);
  m.g.pregunta(1, {
    pregunta:
      "`std::erase` recibe el valor por referencia, y aquí esa referencia apunta dentro del propio vector. ¿Quedan unos?",
    opciones: opciones([
      ["si", "Sí: el valor comparado cambia mientras se borra"],
      ["no", "No: se borran todos"],
    ]),
    respuesta: () => (mal.includes(1) ? "si" : "no"),
    pista: "Al borrar el primer 1, otro elemento pasa a ocupar `w[0]`.",
    acierto:
      "Es la invalidación del tema de contenedores, sin ningún iterador.",
  });
  m.g.paso(
    1,
    () => {
      m.poner("ref", {
        id: "mal",
        titulo: `{${mal.join(", ")}}`,
        estado: "error",
        etiqueta: "quedan unos",
      });
    },
    "Salida real de `biblioteca.cpp`.",
  );
  m.g.paso(
    2,
    () => {
      m.poner("auto", {
        id: "bien",
        titulo: `{${borrar(w, false).join(", ")}}`,
        estado: "gana",
      });
    },
    "`auto(w.front())` pasa una copia que no se mueve de sitio.",
  );
  return m.capitulo(codigo);
}

export const TABLA = [
  {
    id: "deducing",
    nombre: "deducing this",
    gcc: "14",
    clang: "18",
    macro: "__cpp_explicit_this_parameter",
    aqui: true,
  },
  {
    id: "corchetes",
    nombre: "operator[] con varios",
    gcc: "12",
    clang: "15",
    macro: "__cpp_multidimensional_subscript",
    aqui: true,
  },
  {
    id: "consteval",
    nombre: "if consteval",
    gcc: "12",
    clang: "14",
    macro: "__cpp_if_consteval",
    aqui: true,
  },
  {
    id: "print",
    nombre: "std::print",
    gcc: "14",
    clang: "18",
    macro: "__cpp_lib_print",
    aqui: true,
  },
  {
    id: "flat",
    nombre: "std::flat_map",
    gcc: "15",
    clang: "20",
    macro: "__cpp_lib_flat_map",
    aqui: true,
  },
  {
    id: "mdspan",
    nombre: "std::mdspan",
    gcc: "16",
    clang: "18",
    macro: "__cpp_lib_mdspan",
    aqui: true,
  },
  {
    id: "generator",
    nombre: "std::generator",
    gcc: "14",
    clang: "no aparece",
    macro: "__cpp_lib_generator",
    aqui: false,
  },
  {
    id: "stacktrace",
    nombre: "std::stacktrace",
    gcc: "14",
    clang: "no aparece",
    macro: "__cpp_lib_stacktrace",
    aqui: false,
  },
  {
    id: "moveonly",
    nombre: "std::move_only_function",
    gcc: "",
    clang: "",
    macro: "__cpp_lib_move_only_function",
    aqui: false,
  },
] as const;

function hoy(): Capitulo {
  const m = new Mesa([
    ["si", "Apple clang 21: sí"],
    ["no", "Apple clang 21: no"],
  ]);
  const codigo = [
    "#include <version>",
    "#ifdef __cpp_lib_generator",
    "#include <generator>",
    "#endif",
    "",
    "// clang++ -std=c++23 macros.cpp",
  ];
  const ficha = (t: (typeof TABLA)[number]) => ({
    id: t.id,
    titulo: t.nombre,
    lineas: t.gcc
      ? [`GCC ${t.gcc}, Clang ${t.clang}`]
      : ["su macro no está aquí"],
    estado: "nueva" as const,
  });
  m.g.paso(
    [],
    () => {
      for (const t of TABLA.slice(0, 6)) m.poner("si", ficha(t));
    },
    "Estado a octubre de 2026, según las páginas de GCC, libc++ y libstdc++ y cppreference. Esta columna se comprobó en esta máquina con sus macros y compilando.",
  );
  m.g.pregunta(1, {
    pregunta:
      "`std::generator` es de C++23. ¿Lo trae `-std=c++23` en esta Mac?",
    opciones: opciones([
      ["no", "No: la bandera dice qué norma pides, no qué tiene tu biblioteca"],
      ["si", "Sí"],
    ]),
    respuesta: () =>
      TABLA.find((t) => t.id === "generator")!.aqui ? "si" : "no",
    pista: "Ya lo viste: `fatal error: 'generator' file not found`.",
    acierto:
      "Que algo esté en una norma no significa que tu biblioteca ya lo traiga.",
  });
  m.g.paso(
    1,
    () => {
      for (const t of TABLA.slice(6))
        m.poner("no", { ...ficha(t), estado: "apagada" });
    },
    "Para saberlo en tu compilador no hace falta una tabla. La norma define **macros de prueba de características**, en `<version>`: si `__cpp_lib_print` existe, tienes `std::print`, y su valor dice qué revisión.",
  );
  m.g.paso(
    1,
    () => {
      m.salida = ["__cpp_lib_print 202207", "__cpp_lib_generator no definida"];
    },
    "Dos líneas reales de `macros.cpp`.",
  );
  m.g.pregunta(0, {
    pregunta: "GCC 16, sin bandera `-std`, con `std::println`. ¿Compila?",
    opciones: opciones([
      ["no", "No: su modo por defecto es `gnu++20`"],
      ["si", "Sí: GCC 16 usa C++23"],
    ]),
    respuesta: () => "no",
    pista: "GCC tiene `std::print` desde la 14, pero hay que pedir la norma.",
    acierto: "Hay que pedir `-std=c++23`.",
  });
  m.g.paso(
    0,
    () => {},
    "Además, GCC llama experimental a su soporte de C++23, y no promete que todo se mantenga igual si algo no coincide con la norma. Este dato caduca: míralo con la fecha delante.",
  );
  return m.capitulo(codigo);
}

export const CAPITULOS_PIEZAS = {
  print,
  generador,
  consteval: consteval_,
  promesas,
  copia,
  hoy,
} as const;
export type CapituloPiezas = keyof typeof CAPITULOS_PIEZAS;

export function probarFormato(spec: string, v: number) {
  const e = ESPECIFICACIONES.find((x) => x.id === spec)!;
  const m = new Mesa([
    ["hueco", "El hueco"],
    ["sale", "Lo que sale"],
  ]);
  const sale = formatear(spec, v);
  m.g.paso(
    0,
    () => {
      m.poner("hueco", { id: "h", titulo: e.texto, lineas: [e.dice] });
      m.poner("sale", { id: "s", titulo: `[${sale}]`, estado: "gana" });
      m.salida = [`[${sale}]`];
    },
    `${v} con \`${e.texto}\`.`,
  );
  return {
    ...m.capitulo([`std::println("[${e.texto}]", ${v});`]),
    logros: new Set([spec]),
  };
}
