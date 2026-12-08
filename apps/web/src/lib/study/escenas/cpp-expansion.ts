import { Mesa, opciones, type Capitulo } from "./cpp-mesa";
import {
  COLOR,
  LINEA_VALOR,
  PUNTO,
  aJson,
  correrEnum,
  correrTexto,
  enumATexto,
  lineaTexto,
  type Campo,
  type Clase,
  type Valores,
} from "./cpp-reflexion";

const AVISO =
  "**Es un modelo del borrador, sin compilar**: Apple clang 21 no tiene `template for`.";

function bucle(): Capitulo {
  const m = new Mesa([
    ["lista", "La lista"],
    ["copias", "Lo que se compila"],
  ]);
  const codigo = [
    'template for (auto x : {1, "dos", 3.0}) {',
    '    std::println("{}", x);',
    "}",
  ];
  m.g.paso(
    0,
    () => {
      for (const [id, v] of [
        ["a", "1"],
        ["b", '"dos"'],
        ["c", "3.0"],
      ] as const)
        m.poner("lista", { id, titulo: v });
    },
    `Quieres un bucle sobre los campos. Un \`for\` tiene un solo cuerpo, compilado una vez, y una variable con un solo tipo. Pero el primer campo puede ser \`std::string\` y el segundo \`int\`. ${AVISO}`,
  );
  m.g.pregunta(0, {
    pregunta:
      "Con tres elementos de tipos distintos, ¿cómo lo resuelve el compilador?",
    opciones: opciones([
      ["copias", "Compila tres copias del cuerpo"],
      ["uno", "Un cuerpo, con la variable convertida"],
    ]),
    respuesta: () => "copias",
    pista: "Un cuerpo no puede tener tres tipos.",
    acierto:
      "La **sentencia de expansión**, `template for`, repite el cuerpo como un paquete expandido.",
  });
  m.g.paso(
    0,
    () => {
      for (const [id, v, t] of [
        ["ca", "auto x = 1;", "int"],
        ["cb", 'auto x = "dos";', "const char*"],
        ["cc", "auto x = 3.0;", "double"],
      ] as const)
        m.poner("copias", { id, titulo: v, lineas: [t], estado: "nueva" });
    },
    "Se compila como si hubieras escrito tres bloques. Tras los dos puntos puede ir una lista entre llaves, un rango con tamaño conocido al compilar, o un objeto que se descompone con enlaces estructurados, como una tupla.",
  );
  return m.capitulo(codigo);
}

const ENUM = [
  "template <typename E>",
  "    requires std::is_enum_v<E>",
  "constexpr std::string_view enum_a_texto(E valor) {",
  "    template for (constexpr auto e :",
  "                  std::define_static_array(std::meta::enumerators_of(^^E))) {",
  "        if (valor == [: e :])",
  "            return std::meta::identifier_of(e);",
  "    }",
  '    return "<sin nombre>";',
  "}",
];

function porEnum(): Capitulo {
  const m = new Mesa([
    ["pasos", "De dentro hacia fuera"],
    ["gen", "Lo que queda, para Color"],
  ]);
  const generado = enumATexto(COLOR);
  const valores = [0, 1, 2];
  m.g.paso(
    4,
    () => {
      m.poner("pasos", {
        id: "e",
        titulo: "^^E",
        lineas: ["refleja Color"],
      });
    },
    `El ejemplo de P2996, adaptado. Léelo de dentro hacia fuera. ${AVISO}`,
  );
  m.g.paso(
    4,
    () => {
      m.poner("pasos", {
        id: "v",
        titulo: "enumerators_of",
        lineas: ["vector de 3 info"],
      });
    },
    "`enumerators_of` da `rojo`, `verde` y `azul`.",
  );
  m.g.paso(
    4,
    () => {
      m.poner("pasos", {
        id: "s",
        titulo: "define_static_array",
        lineas: ["array estático y span"],
      });
    },
    "Un `vector` reservado al compilar no puede sobrevivir a la evaluación constante. Esta función copia a un array estático y devuelve un `span`, que sí puede ser `constexpr`.",
  );
  m.g.pregunta(3, {
    pregunta: "`constexpr auto e`. ¿Por qué `constexpr`?",
    opciones: opciones([
      ["empalme", "Porque `[: e :]` necesita una constante"],
      ["velocidad", "Para que corra más rápido"],
    ]),
    respuesta: () => "empalme",
    pista: "Lo viste en el error de `mal(v)`.",
    acierto: "Cada copia tiene su `e` constante.",
  });
  m.g.paso(
    5,
    () => {
      for (const [k, l] of generado.slice(1, 4).entries())
        m.poner("gen", {
          id: `g${k}`,
          titulo: l.trim().replace(" return", ":"),
          estado: "nueva",
        });
    },
    "Un `if` por enumerador: es el `switch` que escribías a mano. Y si añades `amarillo`, se actualiza solo.",
  );
  const r = correrEnum(COLOR, valores, 1);
  m.g.pregunta(5, {
    pregunta: "`enum_a_texto(Color::verde)`. ¿Cuántas comparaciones hace?",
    opciones: opciones([
      ["2", "2"],
      ["3", "3"],
    ]),
    respuesta: () => String(r.comparaciones.length),
    pista: "La primera es falsa, y la segunda no.",
    acierto: "Devuelve `verde`.",
  });
  m.g.paso(
    6,
    () => {
      m.marcar("g1", { estado: "gana", etiqueta: "aquí sale" });
      m.salida = [r.texto];
    },
    "Salida real del código de arriba, escrito a mano en `generado.cpp`, que sí compila.",
  );
  m.g.pregunta(8, {
    pregunta: "`static_cast<Color>(9)`. ¿Qué devuelve?",
    opciones: opciones([
      ["nada", "`<sin nombre>`"],
      ["rojo", "`rojo`"],
    ]),
    respuesta: () =>
      correrEnum(COLOR, valores, 9).texto === "<sin nombre>" ? "nada" : "rojo",
    pista: "Ningún `if` es cierto.",
    acierto:
      "Y si dos enumeradores comparten valor, gana el primero, porque así se recorren.",
  });
  m.g.paso(
    8,
    () => {
      m.salida = [r.texto, correrEnum(COLOR, valores, 9).texto];
    },
    "También salida real.",
  );
  return m.capitulo(ENUM);
}

const TEXTO = [
  "template <class T>",
  "std::string a_texto(const T& t) {",
  "    std::string s;",
  "    constexpr auto ctx = std::meta::access_context::unchecked();",
  "    template for (constexpr auto m : std::define_static_array(",
  "                      std::meta::nonstatic_data_members_of(^^T, ctx))) {",
  '        s += std::format("{}={} ", std::meta::identifier_of(m), t.[: m :]);',
  "    }",
  "    return s;",
  "}",
];

function porCampo(): Capitulo {
  const m = new Mesa([
    ["campos", "Los campos de Punto"],
    ["gen", "Una copia por campo"],
  ]);
  m.g.paso(
    5,
    () => {
      for (const c of PUNTO.campos)
        m.poner("campos", { id: c.nombre, titulo: c.nombre, lineas: [c.tipo] });
    },
    `Ahora, imprimir cualquier estructura. Los miembros llegan en orden de declaración. ${AVISO}`,
  );
  m.g.pregunta(6, {
    pregunta:
      "`struct Punto { int x; double y; }`. `t.[: m :]`, ¿qué tipo tiene?",
    opciones: opciones([
      ["cada", "`int` en una copia y `double` en la otra"],
      ["info", "Siempre `std::meta::info`"],
    ]),
    respuesta: () => "cada",
    pista: "`m` es un `info`, pero `[: m :]` ya no.",
    acierto:
      "Empalmar da el campo, con su tipo. Tipos distintos por copia son la razón de que exista `template for`.",
  });
  m.g.paso(
    6,
    () => {
      PUNTO.campos.forEach((c) =>
        m.poner("gen", {
          id: `g-${c.nombre}`,
          titulo: `"${c.nombre}", t.${c.nombre}`,
          estado: "nueva",
        }),
      );
      m.salida = [`[${correrTexto(PUNTO, { x: 3, y: 4 })}]`];
    },
    "`identifier_of(m)` da el nombre del campo, no el de la variable del bucle. Salida real de lo generado a mano, en `generado.cpp`.",
  );
  m.g.paso(
    8,
    () => {},
    "Una sola función sirve para todos los tipos, sin que el tipo sepa nada de ella: ni heredar de una base, ni escribir una tabla, ni registrar nada.",
  );
  return m.capitulo(TEXTO);
}

const JSON_ = [
  "template <class T>",
  "std::string a_json(const T& t) {",
  "    if constexpr (std::is_arithmetic_v<T>) {",
  '        return std::format("{}", t);',
  "    } else if constexpr (std::same_as<T, std::string>) {",
  '        return std::format("\\"{}\\"", t);',
  "    } else {",
  "        // template for sobre los campos: a_json(t.[: m :])",
  "    }",
  "}",
];

function porTipo(): Capitulo {
  const m = new Mesa([
    ["inst", "Instanciaciones"],
    ["rama", "La rama que sobrevive"],
  ]);
  const r = aJson("Linea", LINEA_VALOR);
  const RAMAS: Record<string, [string, number]> = {
    Linea: ["template for: 3 copias", 7],
    Punto: ["template for: 2 copias", 7],
    int: ["std::is_arithmetic_v", 3],
    "std::string": ["same_as std::string", 5],
  };
  m.g.paso(
    1,
    () => {
      m.poner("inst", { id: "i", titulo: "a_json<Linea>", estado: "nueva" });
    },
    `Si un campo es otra estructura, la función se llama a sí misma. ${AVISO}`,
  );
  m.g.pregunta(2, {
    pregunta: "`a_json<int>`. ¿Intenta reflejar los campos de un `int`?",
    opciones: opciones([
      ["no", "No: `if constexpr` descarta esa rama"],
      ["si", "Sí, y no compila"],
    ]),
    respuesta: () => "no",
    pista: "Lo viste en cálculo en compilación.",
    acierto: "Todo son instanciaciones de plantilla, como las de ese tema.",
  });
  r.vistas.forEach((t, k) =>
    m.g.paso(
      RAMAS[t]![1],
      () => {
        if (k)
          m.poner("inst", {
            id: `i${k}`,
            titulo: `a_json<${t}>`,
            estado: "nueva",
          });
        m.poner("rama", { id: `r${k}`, titulo: t, lineas: [RAMAS[t]![0]] });
      },
      k === 0
        ? "`Linea` entra en la última rama y genera tres copias."
        : `\`a_json<${t}>\` se instancia una sola vez, aunque se llame varias.`,
    ),
  );
  m.g.paso(
    1,
    () => {
      m.salida = [r.json];
    },
    "Una función por cada tipo, sin rastro de reflexión. Salida real de `generado.cpp`, la versión a mano de lo que queda.",
  );
  return m.capitulo(JSON_);
}

export const CAPITULOS_EXPANSION = {
  bucle,
  enum: porEnum,
  campo: porCampo,
  json: porTipo,
} as const;
export type CapituloExpansion = keyof typeof CAPITULOS_EXPANSION;

export const CAMPOS_LIBRES: readonly Campo[] = [
  { nombre: "z", tipo: "int" },
  { nombre: "peso", tipo: "double" },
  { nombre: "nombre", tipo: "std::string" },
];

const VALORES: Valores = { x: 3, y: 4, z: 5, peso: 1.5, nombre: "eje" };

export function probarCampos(extra: readonly Campo[]) {
  const c: Clase = { nombre: "Punto", campos: [...PUNTO.campos, ...extra] };
  const m = new Mesa([
    ["decl", "La declaración"],
    ["gen", "Lo generado"],
    ["mano", "a_texto, a mano"],
  ]);
  const logros = new Set<string>();
  if (extra.length) logros.add("uno");
  if (new Set(c.campos.map((f) => f.tipo)).size > 1) logros.add("tipos");
  if (extra.length === CAMPOS_LIBRES.length) logros.add("todos");
  m.g.paso(
    0,
    () => {
      m.poner("decl", {
        id: "d",
        titulo: "Punto",
        lineas: c.campos.map((f) => `${f.tipo} ${f.nombre}`),
      });
      m.poner("gen", {
        id: "g",
        titulo: `${c.campos.length} copias`,
        lineas: c.campos.map((f) => `t.${f.nombre}`),
        estado: "gana",
      });
      m.poner("mano", {
        id: "h",
        titulo: "x, y",
        estado: extra.length ? "error" : "base",
        ...(extra.length ? { etiqueta: "se quedó vieja" } : {}),
      });
      m.salida = [
        `modelo: ${correrTexto(c, VALORES)}`,
        `a mano: ${correrTexto(PUNTO, VALORES)}`,
      ];
    },
    extra.length
      ? "El modelo genera una copia más. La función a mano compila igual, y no se entera."
      : "Añade un campo.",
  );
  return { ...m.capitulo(c.campos.map(lineaTexto)), logros };
}
