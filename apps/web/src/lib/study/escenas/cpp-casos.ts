import { Mesa, opciones, type Capitulo } from "./cpp-mesa";
import { Cinta, type PasoCeldas, type FotoCeldas } from "./cpp-celdas";
import { Grabador } from "./cpp-traza";

export const INFORMES = [
  {
    id: "desborda",
    titulo: "Desbordar",
    codigo: "m + uno",
    informe:
      "signed integer overflow: 2147483647 + 1 cannot be represented in type 'int'",
    lugar: "casos.cpp:16:48",
  },
  {
    id: "desplaza",
    titulo: "Desplazar de más",
    codigo: "1 << n",
    informe: "shift exponent 40 is too large for 32-bit type 'int'",
    lugar: "casos.cpp:17:48",
  },
  {
    id: "divide",
    titulo: "Dividir mal",
    codigo: "z / u",
    informe:
      "division of -2147483648 by -1 cannot be represented in type 'int'",
    lugar: "casos.cpp:18:46",
  },
  {
    id: "sinretorno",
    titulo: "Sin retorno",
    codigo: "sinretorno(1)",
    informe:
      "execution reached the end of a value-returning function without returning a value",
    lugar: "casos.cpp:10:5",
  },
] as const;

export const CONSTEXPR =
  "note: value 2147483648 is outside the range of representable values of type 'int'";

function junto(): Capitulo {
  const m = new Mesa([
    ["vida", "Memoria y vida"],
    ["otros", "Hilos y enlace"],
    ["aqui", "De este tema"],
  ]);
  const tanda = (
    zona: string,
    casos: readonly (readonly [string, string])[],
    dice: string,
  ) =>
    m.g.paso(
      [],
      () => {
        for (const [titulo, de] of casos)
          m.poner(zona, { id: titulo, titulo, lineas: [de] });
      },
      dice,
    );
  tanda(
    "vida",
    [
      ["Usar un objeto muerto", "objetos y vida"],
      ["Doble liberación", "RAII"],
      ["Iterador inválido", "contenedores"],
      ["Vista colgante", "propiedad y vistas"],
      ["Fuera de los límites", "arrays"],
    ],
    "Ya viste muchos casos, cada uno en su tema: todos son la misma falta. Un objeto muerto, dos dueños del mismo puntero, un iterador tras un `push_back` que realojó, un `string_view` de un temporal, `a[n]`.",
  );
  tanda(
    "otros",
    [
      ["Carrera de datos", "hilos y cerrojos"],
      ["Definiciones distintas", "compilar por partes"],
      ["Corrutina terminada", "corrutinas"],
    ],
    "Dos hilos sobre un `int` sin sincronizar, la regla de una definición rota, `resume` tras `done()`.",
  );
  m.g.pregunta([], {
    pregunta:
      "Quedan seis, de aritmética y de tipos. ¿`1 << 40` en un `int` de 32 bits es indefinido?",
    opciones: opciones([
      ["si", "Sí"],
      ["no", "No: da 0"],
    ]),
    respuesta: () => "si",
    pista:
      "Un desplazamiento mayor o igual que los bits del tipo no tiene resultado.",
    acierto: "Son los de este tema.",
  });
  tanda(
    "aqui",
    [
      ["Desbordar", "int que pasa de INT_MAX"],
      ["Desplazar de más", "1 << 40"],
      ["Dividir mal", "INT_MIN / -1, o entre 0"],
      ["Alias incorrecto", "float leído como int"],
      ["Puntero desalineado", "uint32_t en dirección impar"],
      ["Sin retorno", "no void, sin return"],
    ],
    "Seis más. Los verás en los próximos pasos.",
  );
  return m.capitulo(["// un fallo por caso"]);
}

function aritmetica(): Capitulo {
  const m = new Mesa([
    ["caso", "Lo que corre"],
    ["dice", "Lo que informa UBSan"],
  ]);
  m.salida = [];
  const codigo = [
    "// clang++ -std=c++23 -O0 -g -fsanitize=undefined casos.cpp",
    "int sinretorno(int x) { if (x > 5) return 1; }",
    "m + uno       // m es INT_MAX",
    "1 << n        // n es 40",
    "z / u         // z es INT_MIN, u es -1",
  ];
  m.g.paso(
    0,
    () => {},
    "`-fsanitize=undefined`, **UBSan**, añade comprobaciones al código. Lo verás a fondo en el tema de diagnóstico. Estos son sus informes reales.",
  );
  INFORMES.forEach((c, k) => {
    const linea = [2, 3, 4, 1][k]!;
    if (c.id === "divide")
      m.g.pregunta(linea, {
        pregunta:
          "`INT_MIN / -1`. El rango de `int` va de -2147483648 a 2147483647. ¿Qué pasa?",
        opciones: opciones([
          ["ub", "Es indefinido: el resultado no cabe"],
          ["bien", "Da 2147483648"],
        ]),
        respuesta: () =>
          c.informe.includes("cannot be represented") ? "ub" : "bien",
        pista: "El resultado sería 2147483648. ¿Cabe?",
        acierto: "El resultado no cabe en un `int`.",
      });
    m.g.paso(
      linea,
      () => {
        if (k) m.quitar("informe");
        if (k) m.quitar("codigo");
        m.poner("caso", {
          id: "codigo",
          titulo: c.titulo,
          lineas: [c.codigo],
          estado: "nueva",
        });
        m.poner("dice", {
          id: "informe",
          titulo: "runtime error",
          lineas: [c.lugar],
          estado: "error",
        });
        m.salida = [`${c.lugar}: runtime error: ${c.informe}`];
      },
      c.id === "sinretorno"
        ? "Una función que no es `void` debe devolver algo en todo camino."
        : `Es ${c.titulo.toLowerCase()}: el informe dice qué valores y en qué línea.`,
    );
  });
  return m.capitulo(codigo);
}

function formas(): Capitulo {
  const m = new Mesa([
    ["mal", "Mal"],
    ["bien", "Bien"],
  ]);
  const codigo = [
    "(a + b) / 2                       // mal",
    "std::midpoint(a, b)               // bien, C++20",
    "a < 0 ? -a : a                    // mal con INT_MIN",
    "0u - static_cast<unsigned>(a)     // bien",
    "v << n                            // mal sin revisar",
    "if (n >= 0 && n < 32) v << n      // bien",
  ];
  m.g.paso(
    [0, 1],
    () => {
      m.poner("mal", {
        id: "m1",
        titulo: "(a + b) / 2",
        lineas: ["a + b puede desbordar"],
      });
      m.poner("bien", {
        id: "b1",
        titulo: "std::midpoint(a, b)",
        lineas: ["midpoint(INT_MAX, INT_MAX - 2)", "da 2147483646"],
        estado: "nueva",
      });
    },
    "`std::midpoint` calcula la media sin desbordar.",
  );
  m.g.pregunta(1, {
    pregunta:
      "`midpoint(1, 2)` no es exacto. Redondea hacia el primer argumento. ¿Cuánto da `midpoint(2, 1)`?",
    opciones: opciones([
      ["1", "1"],
      ["2", "2"],
    ]),
    respuesta: () => "2",
    pista: "El primer argumento es 2.",
    acierto: "`midpoint(1, 2)` da 1 y `midpoint(2, 1)` da 2.",
  });
  m.g.paso(
    [2, 3],
    () => {
      m.poner("mal", {
        id: "m2",
        titulo: "a < 0 ? -a : a",
        lineas: ["-INT_MIN no cabe en int"],
      });
      m.poner("bien", {
        id: "b2",
        titulo: "0u - unsigned(a)",
        lineas: ["con INT_MIN da 2147483648"],
        estado: "nueva",
      });
    },
    "El rango va de -2147483648 a 2147483647. Pasar a `unsigned` antes de negar es válido: esa aritmética da la vuelta de forma definida.",
  );
  m.g.paso(
    [4, 5],
    () => {
      m.poner("mal", { id: "m3", titulo: "v << n", lineas: ["n sin revisar"] });
      m.poner("bien", {
        id: "b3",
        titulo: "if (n >= 0 && n < 32) v << n",
        estado: "nueva",
      });
    },
    "Y lo mismo: se comprueba antes de operar.",
  );
  return m.capitulo(codigo);
}

function precondicion(): Capitulo {
  const m = new Mesa([
    ["sin", "No comprueba: te toca a ti"],
    ["con", "Comprueba y lanza"],
  ]);
  const codigo = [
    "std::vector<int> v{1, 2, 3};",
    "v[9];        // indefinido",
    "v.at(9);     // lanza out_of_range",
    "std::optional<int> o;",
    "*o;          // indefinido",
    "o.value();   // lanza bad_optional_access",
  ];
  m.g.paso(
    1,
    () => {
      m.poner(
        "sin",
        { id: "i", titulo: "v[9]" },
        { id: "f", titulo: "v.front(), vacío" },
        { id: "e", titulo: "*it, en el final" },
        { id: "o", titulo: "*o, vacío" },
      );
    },
    "Las funciones de la biblioteca tienen **precondiciones**: cosas que debes garantizar antes de llamarlas. Si no se cumplen, es indefinido.",
  );
  m.g.pregunta(2, {
    pregunta: "¿Por qué `v[i]` no comprueba el rango?",
    opciones: opciones([
      ["costo", "Para no cobrarte esa comprobación en cada acceso"],
      ["olvido", "Porque el rango no se conoce"],
    ]),
    respuesta: () => "costo",
    pista:
      "El vector conoce su tamaño. Comprobar costaría una comparación por acceso.",
    acierto: "A veces hay otra función que sí comprueba.",
  });
  m.g.paso(
    [2, 5],
    () => {
      m.poner(
        "con",
        {
          id: "at",
          titulo: "v.at(9)",
          lineas: ["lanza out_of_range"],
          estado: "gana",
        },
        {
          id: "value",
          titulo: "o.value()",
          lineas: ["lanza bad_optional_access"],
          estado: "gana",
        },
      );
    },
    "Es la salida real de `formas.cpp`. En la documentación, busca la sección de precondiciones: es la parte del contrato que te toca a ti. El borrador de C++26 añade la **biblioteca endurecida**, que las comprueba y termina; lo verás en contratos.",
  );
  return m.capitulo(codigo);
}

function herramientas(): Capitulo {
  const m = new Mesa([
    ["compila", "Al compilar"],
    ["corre", "Al ejecutar"],
  ]);
  const codigo = [
    "constexpr int suma(int a, int b) { return a + b; }",
    "constexpr int mal = suma(INT_MAX, 1);",
    "",
    "int r = suma(INT_MAX, uno);   // uno vale 1 al ejecutar",
  ];
  m.g.paso(
    0,
    () => {
      m.poner("compila", {
        id: "ce",
        titulo: "constexpr int mal",
        lineas: ["suma(INT_MAX, 1)"],
      });
    },
    "El compilador tiene un modo donde sí comprueba: la **evaluación constante**.",
  );
  m.g.pregunta(1, {
    pregunta: "Un cálculo en `constexpr` cae en algo indefinido. ¿Qué pasa?",
    opciones: opciones([
      ["error", "Error de compilación"],
      ["asume", "El compilador asume que no ocurre"],
    ]),
    respuesta: () =>
      CONSTEXPR.includes("outside the range") ? "error" : "asume",
    pista: "Aquí el compilador calcula de verdad cada operación.",
    acierto: "Lo que puedas evaluar en compilación se comprueba.",
  });
  m.g.paso(
    1,
    () => {
      m.marcar("ce", { estado: "error", etiqueta: "no compila" });
      m.salida = [
        "error: constexpr variable 'mal' must be initialized by a constant expression",
        CONSTEXPR,
      ];
    },
    "Salida real de clang. Es una forma barata de obtener una prueba.",
  );
  m.g.paso(
    3,
    () => {
      m.poner("corre", {
        id: "ub",
        titulo: "-fsanitize=undefined",
        lineas: ["informa y sigue"],
        estado: "nueva",
      });
      m.salida = [`casos.cpp:16:48: runtime error: ${INFORMES[0].informe}`];
    },
    "La misma suma en ejecución, con UBSan. Por defecto informa y sigue.",
  );
  m.g.paso(
    3,
    () => {
      m.marcar("ub", {
        lineas: ["termina"],
        etiqueta: "-fno-sanitize-recover",
      });
    },
    "Con `-fno-sanitize-recover` o con `UBSAN_OPTIONS=halt_on_error=1`, termina. Los ejercicios de la app de esta ruta corren así, y por eso un fallo de estos no pasa desapercibido.",
  );
  return m.capitulo(codigo);
}

export const LEER_ASM = ["ldr w0, [x0]", "ret"];
export const LEER_DEFINIDO_ASM = ["cbz x0, LBB1_2", "ldr w0, [x0]", "ret"];

function contrato(): Capitulo {
  const m = new Mesa([
    ["hoy", "Con el contrato"],
    ["def", "Si leer de nullptr diera 0"],
  ]);
  const codigo = [
    "int leer(const int* p) { return *p; }",
    "int leer_definido(const int* p) {",
    "    if (p == nullptr) return 0;",
    "    return *p;",
    "}",
  ];
  const extra = LEER_DEFINIDO_ASM.length - LEER_ASM.length;
  m.g.paso(
    0,
    () =>
      m.poner("hoy", {
        id: "hoy",
        titulo: "leer",
        lineas: LEER_ASM,
        etiqueta: `${LEER_ASM.length} instrucciones`,
      }),
    "**Portabilidad:** C nació para máquinas muy distintas. Unas fallaban al leer la dirección 0 y otras leían ahí sin problema. Con el contrato, una lectura es una instrucción.",
  );
  m.g.pregunta(2, {
    pregunta: "Si la norma exigiera un resultado para `nullptr`, ¿qué cambia?",
    opciones: opciones([
      ["mas", "Hay que comprobar el puntero en cada lectura"],
      ["nada", "Nada: la máquina ya lo resuelve"],
    ]),
    respuesta: () => (extra > 0 ? "mas" : "nada"),
    pista: "Una de esas máquinas leería la dirección 0 sin quejarse.",
    acierto: "Compila.",
  });
  m.g.paso(
    2,
    () =>
      m.poner("def", {
        id: "def",
        titulo: "leer_definido",
        lineas: LEER_DEFINIDO_ASM,
        etiqueta: `${LEER_DEFINIDO_ASM.length} instrucciones`,
        estado: "error",
      }),
    "Salida real de clang: una comprobación más, en **cada** acceso del programa.",
  );
  m.g.paso(
    2,
    () => {},
    "Por eso el contrato existe: tú prometes no hacerlo, y nadie paga por comprobarlo. Además, el compilador aprovecha esa promesa para optimizar, como vas a ver.",
  );
  return m.capitulo(codigo);
}

export const CAPITULOS_CASOS = {
  contrato,
  junto,
  aritmetica,
  formas,
  precondicion,
  herramientas,
} as const;
export type CapituloCasos = keyof typeof CAPITULOS_CASOS;

export const leer32 = (b: readonly number[], desde: number) =>
  (b[desde]! |
    (b[desde + 1]! << 8) |
    (b[desde + 2]! << 16) |
    (b[desde + 3]! << 24)) >>>
  0;

const hex = (b: number) => b.toString(16).padStart(2, "0");

export const BYTES_FLOAT = [0x00, 0x00, 0x80, 0x3f];
export const BUFER = [1, 2, 3, 4, 5, 6, 7, 8];
export const INFORME_DESALINEADO =
  "load of misaligned address for type 'std::uint32_t' (aka 'unsigned int'), which requires 4 byte alignment";

interface Traza {
  pasos: PasoCeldas[];
  codigo: readonly string[];
}

function alias(): Traza {
  const c = new Cinta();
  const g = new Grabador<FotoCeldas>(() => c.foto());
  const codigo = [
    "float f = 1.0f;",
    "auto mal = *reinterpret_cast<std::uint32_t*>(&f);  // indefinido",
    "",
    "auto bien = std::bit_cast<std::uint32_t>(f);",
    "std::uint32_t tambien;",
    "std::memcpy(&tambien, &f, sizeof tambien);",
  ];
  g.paso(
    0,
    () => {
      c.tira(
        "f",
        "los 4 bytes de f, de la dirección menor a la mayor",
        BYTES_FLOAT.map(hex),
        false,
      );
      c.marca("f", "float*", 0);
    },
    "Salen de `formas.cpp`, en esta Mac. Esos bytes son el `float` 1.0.",
  );
  g.pregunta(1, {
    pregunta: "¿Se puede leer ese objeto a través de un `uint32_t*`?",
    opciones: opciones([
      ["no", "No: es un tipo sin relación con `float`"],
      ["si", "Sí: los bytes son los mismos"],
    ]),
    respuesta: () => "no",
    pista:
      "Hay una regla sobre qué punteros pueden leer un objeto, y suele parecer que funciona.",
    acierto: "Es la regla de **alias estrictos** (*strict aliasing*).",
  });
  g.paso(
    1,
    () => {
      c.marca("f", "uint32_t*", 0, true);
    },
    "La regla le permite al compilador asumir que escribir en un `float*` no cambia lo que hay en un `int*`, y reordenar.",
  );
  g.paso(
    [3, 4, 5],
    () => {
      c.sinMarca("f", "uint32_t*");
      c.tira("u", "bien: una copia de esos bytes", BYTES_FLOAT.map(hex), false);
      c.salida.push(
        `bit_cast ${leer32(BYTES_FLOAT, 0).toString(16)}`,
        `memcpy ${leer32(BYTES_FLOAT, 0).toString(16)}`,
      );
    },
    "Lo correcto es copiar los bytes: `std::memcpy` siempre ha valido, y C++20 añadió `std::bit_cast`. El compilador los reduce a un movimiento entre registros, sin coste.",
  );
  return { pasos: g.pasos, codigo };
}

function desalineado(): Traza {
  const c = new Cinta();
  const g = new Grabador<FotoCeldas>(() => c.foto());
  const codigo = [
    "unsigned char p[8] = {1, 2, 3, 4, 5, 6, 7, 8};",
    "auto mal = *reinterpret_cast<const std::uint32_t*>(p + 1);",
    "",
    "std::uint32_t v;",
    "std::memcpy(&v, p + 1, 4);",
  ];
  g.paso(
    0,
    () => {
      c.tira("p", "un búfer de red", BUFER.map(String), false);
    },
    "Lo mismo pasa al leer números de un búfer de red.",
  );
  g.pregunta(1, {
    pregunta:
      "Un `uint32_t` pide una dirección múltiplo de 4. `p + 1`, ¿lo es?",
    opciones: opciones([
      ["no", "No, si `p` lo es"],
      ["si", "Sí, siempre"],
    ]),
    respuesta: () => "no",
    pista: "Súmale 1 a un múltiplo de 4.",
    acierto: "Es un **puntero desalineado**.",
  });
  g.paso(
    1,
    () => {
      c.marca("p", "uint32_t*", 1, true);
      c.fallo = {
        id: "desalineado",
        titulo: INFORME_DESALINEADO,
        norma: "UBSan, casos.cpp:19:47",
      };
    },
    "Es el informe real de UBSan, sin la dirección, que cambia en cada ejecución.",
  );
  g.paso(
    4,
    () => {
      c.fallo = undefined;
      c.sinMarcas("p");
      c.salida.push(String(leer32(BUFER, 1)));
    },
    "`std::memcpy` funciona con cualquier dirección. Aquí esos cuatro bytes dan ese número.",
  );
  return { pasos: g.pasos, codigo };
}

export const CAPITULOS_BYTES = { alias, desalineado } as const;
export type CapituloBytes = keyof typeof CAPITULOS_BYTES;
