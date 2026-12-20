import { Mesa, opciones, type Capitulo } from "./cpp-mesa";

export interface Campo {
  nombre: string;
  tipo: string;
  privado?: boolean;
}

export interface Clase {
  nombre: string;
  campos: readonly Campo[];
}

export interface Enumeracion {
  nombre: string;
  enumeradores: readonly string[];
}

export const PUNTO: Clase = {
  nombre: "Punto",
  campos: [
    { nombre: "x", tipo: "int" },
    { nombre: "y", tipo: "int" },
  ],
};

export const LINEA: Clase = {
  nombre: "Linea",
  campos: [
    { nombre: "a", tipo: "Punto" },
    { nombre: "b", tipo: "Punto" },
    { nombre: "nombre", tipo: "std::string" },
  ],
};

export const COLOR: Enumeracion = {
  nombre: "Color",
  enumeradores: ["rojo", "verde", "azul"],
};

export const TALLA: Enumeracion = { nombre: "Talla", enumeradores: ["s", "m"] };

export type Info =
  | { es: "tipo"; nombre: string }
  | { es: "clase"; clase: Clase }
  | { es: "enum"; enumeracion: Enumeracion }
  | { es: "campo"; clase: string; campo: Campo }
  | { es: "enumerador"; enumeracion: string; nombre: string };

export const reflejaTipo = (nombre: string): Info => ({ es: "tipo", nombre });
export const reflejaClase = (clase: Clase): Info => ({ es: "clase", clase });
export const reflejaEnum = (enumeracion: Enumeracion): Info => ({
  es: "enum",
  enumeracion,
});
export const reflejaCampo = (clase: Clase, nombre: string): Info => ({
  es: "campo",
  clase: clase.nombre,
  campo: clase.campos.find((c) => c.nombre === nombre)!,
});

export function texto(i: Info) {
  switch (i.es) {
    case "tipo":
      return i.nombre;
    case "clase":
      return i.clase.nombre;
    case "enum":
      return i.enumeracion.nombre;
    case "campo":
      return `${i.clase}::${i.campo.nombre}`;
    case "enumerador":
      return `${i.enumeracion}::${i.nombre}`;
  }
}

export function identifierOf(i: Info) {
  if (i.es === "campo") return i.campo.nombre;
  if (i.es === "enumerador") return i.nombre;
  if (i.es === "clase") return i.clase.nombre;
  if (i.es === "enum") return i.enumeracion.nombre;
  return undefined;
}

export function typeOf(i: Info): Info | undefined {
  if (i.es === "campo") return reflejaTipo(i.campo.tipo);
  if (i.es === "enumerador") return reflejaTipo(i.enumeracion);
  return undefined;
}

export function enumeratorsOf(i: Info): Info[] | undefined {
  if (i.es !== "enum") return undefined;
  return i.enumeracion.enumeradores.map((nombre) => ({
    es: "enumerador",
    enumeracion: i.enumeracion.nombre,
    nombre,
  }));
}

export type Contexto = "current" | "unprivileged" | "unchecked";

export function miembrosDe(i: Info, ctx: Contexto, dentro = false) {
  if (i.es !== "clase") return undefined;
  const ve = (c: Campo) =>
    !c.privado || ctx === "unchecked" || (ctx === "current" && dentro);
  return i.clase.campos
    .filter(ve)
    .map((campo): Info => ({ es: "campo", clase: i.clase.nombre, campo }));
}

export const expandir = <T, R>(lista: readonly T[], cuerpo: (x: T) => R) =>
  lista.map(cuerpo);

export function enumATexto(e: Enumeracion) {
  return [
    `constexpr std::string_view enum_a_texto(${e.nombre} valor) {`,
    ...expandir(
      e.enumeradores,
      (n) => `    if (valor == ${e.nombre}::${n}) return "${n}";`,
    ),
    '    return "<sin nombre>";',
    "}",
  ];
}

export function correrEnum(
  e: Enumeracion,
  valores: readonly number[],
  v: number,
) {
  const comparaciones: string[] = [];
  for (const [k, n] of e.enumeradores.entries()) {
    comparaciones.push(n);
    if (valores[k] === v) return { texto: n, comparaciones };
  }
  return { texto: "<sin nombre>", comparaciones };
}

export const lineaTexto = (c: Campo) =>
  `s += std::format("{}={} ", "${c.nombre}", t.${c.nombre});`;

export type Valores = Record<string, string | number>;

export const correrTexto = (c: Clase, v: Valores) =>
  c.campos.map((f) => `${f.nombre}=${v[f.nombre]} `).join("");

export type ValorJson = number | string | { [campo: string]: ValorJson };

const CLASES: Record<string, Clase> = { Punto: PUNTO, Linea: LINEA };

export function aJson(
  tipo: string,
  v: ValorJson,
  vistas: string[] = [],
): { json: string; vistas: string[] } {
  if (!vistas.includes(tipo)) vistas.push(tipo);
  if (typeof v === "number") return { json: String(v), vistas };
  if (typeof v === "string") return { json: `"${v}"`, vistas };
  const trozos = CLASES[tipo]!.campos.map(
    (c) => `"${c.nombre}":${aJson(c.tipo, v[c.nombre]!, vistas).json}`,
  );
  return { json: `{${trozos.join(",")}}`, vistas };
}

export const LINEA_VALOR: ValorJson = {
  a: { x: 1, y: 2 },
  b: { x: 3, y: 4 },
  nombre: "eje",
};

export function definirAgregado(
  nombre: string,
  specs: readonly Campo[],
  completas: readonly string[],
) {
  if (completas.includes(nombre))
    return { error: "la clase ya está definida" as const };
  const falta = specs.find((s) => !completas.includes(s.tipo));
  if (falta) return { error: "un campo tiene un tipo incompleto" as const };
  return {
    clase: { nombre, campos: specs },
    texto: `struct ${nombre} { ${specs.map((s) => `${s.tipo} ${s.nombre};`).join(" ")} };`,
  };
}

export function aSoa(c: Clase, n: number, nombre: string) {
  return definirAgregado(
    nombre,
    c.campos.map((f) => ({ ...f, tipo: `std::array<${f.tipo}, ${n}>` })),
    [`std::array<int, ${n}>`],
  );
}

export const enMemoria = (ps: readonly (readonly [number, number])[]) => ({
  estructuras: ps.flat(),
  arrays: [...ps.map((p) => p[0]), ...ps.map((p) => p[1])],
});

const AVISO =
  "**Esto es un modelo de P2996, no se ejecutó en ningún compilador**: Apple clang 21 no tiene reflexión.";

const zonas = [
  ["codigo", "Tu código"],
  ["compila", "Al compilar"],
  ["corre", "Al ejecutar"],
] as const;

function problema(): Capitulo {
  const m = new Mesa([
    ["decl", "La declaración"],
    ["mano", "a_texto, a mano"],
  ]);
  const codigo = [
    "struct Punto { int x; int y; };",
    "",
    "std::string a_texto(const Punto& p) {",
    '    return std::format("x={} y={}", p.x, p.y);',
    "}",
  ];
  m.g.paso(
    0,
    () => {
      m.poner("decl", { id: "d", titulo: "Punto", lineas: ["int x", "int y"] });
      m.poner("mano", { id: "m", titulo: "a_texto", lineas: ["x, y"] });
      m.salida = ["x=3 y=4"];
    },
    "Quieres imprimir `Punto` para depurar. Escribes la función a mano. La información ya está en la declaración, y la copias.",
  );
  m.g.pregunta(0, {
    pregunta: "Mañana alguien añade `int z`. ¿Qué pasa con `a_texto`?",
    opciones: opciones([
      ["sigue", "Sigue compilando, sin imprimir `z`"],
      ["falla", "Deja de compilar"],
    ]),
    respuesta: () => "sigue",
    pista: "La función nunca dijo cuántos campos hay.",
    acierto:
      "Multiplica eso por cien tipos: miles de líneas que repiten lo que el compilador ya sabe.",
  });
  m.g.paso(
    0,
    () => {
      m.marcar("d", { lineas: ["int x", "int y", "int z"], estado: "nueva" });
      m.marcar("m", {
        estado: "error",
        etiqueta: "se quedó vieja",
      });
    },
    "Por eso llevamos décadas de rodeos. **X-macros**: una lista de campos en una macro. **Generadores externos**: `protoc` en Protobuf, `moc` en Qt, Unreal Header Tool. Trucos: `magic_enum` lee nombres de `__PRETTY_FUNCTION__`, y Boost.PFR adivina campos con enlaces estructurados.",
  );
  m.g.paso(
    0,
    () => {},
    "El compilador ya sabe cuántos campos hay, sus nombres y sus tipos. Solo faltaba poder preguntárselo. **Reflexión** es la capacidad de un programa de examinar su propia estructura. El borrador de C++26 la añade con la propuesta P2996, y según Herb Sutter es el mayor cambio de esta versión.",
  );
  return m.capitulo(codigo);
}

function idaYVuelta(): Capitulo {
  const m = new Mesa(zonas);
  const t = reflejaTipo("int");
  const f = reflejaCampo(PUNTO, "x");
  const codigo = [
    "constexpr std::meta::info t = ^^int;       // ida",
    "constexpr std::meta::info f = ^^Punto::x;",
    "",
    "typename [: t :] n = 42;   // vuelta: int n = 42;",
    "Punto p{3, 4};",
    "int a = p.[: f :];         // int a = p.x;",
  ];
  m.g.paso(
    0,
    () => {
      m.poner("codigo", { id: "int", titulo: "int", lineas: ["un tipo"] });
    },
    `${AVISO} Todo se apoya en dos operaciones. La ida: \`^^\`, llamado reflect, convierte código en un valor.`,
  );
  m.g.paso(
    0,
    () => {
      m.poner("compila", {
        id: "t",
        titulo: "t",
        lineas: ["std::meta::info", `representa ${texto(t)}`],
        estado: "nueva",
      });
    },
    "`std::meta::info`, de `<meta>`, es un tipo opaco: un valor que representa «la entidad `int`» o «el campo `x` de `Punto`». Hay un solo tipo para todas esas cosas.",
  );
  m.g.paso(
    1,
    () => {
      m.poner("compila", {
        id: "f",
        titulo: "f",
        lineas: ["std::meta::info", `representa ${texto(f)}`],
        estado: "nueva",
      });
    },
    "Un tipo, un campo: el mismo `info`.",
  );
  m.g.pregunta(5, {
    pregunta:
      "`p.[: f :]`, con `f` reflejando `Punto::x`. ¿En qué se convierte?",
    opciones: opciones([
      ["campo", "En `p.x`"],
      ["info", "En un `info`"],
    ]),
    respuesta: () => (identifierOf(f) === "x" ? "campo" : "info"),
    pista: "`[: :]` hace el camino de vuelta.",
    acierto:
      "La vuelta: `[: :]`, llamado splice, empalmar, convierte el valor en código.",
  });
  m.g.paso(
    5,
    () => {
      m.poner("corre", {
        id: "a",
        titulo: "int a = p.x;",
        lineas: ["a vale 3"],
        estado: "gana",
      });
    },
    "`typename` delante de un empalme dice que lo que sale es un tipo: la misma necesidad que tenía un nombre dependiente en plantillas.",
  );
  m.g.paso(
    3,
    () => {
      m.poner("corre", {
        id: "n",
        titulo: "int n = 42;",
        estado: "gana",
      });
    },
    "Entre medio cambian las reglas. `info` es un valor: se guarda, se pasa a una función, se mete en un `vector`. Hasta ahora esto se hacía con plantillas, casi un lenguaje aparte. Aquí se programa con funciones normales que corren al compilar.",
  );
  return m.capitulo(codigo);
}

function cuando(): Capitulo {
  const m = new Mesa(zonas);
  const codigo = [
    "auto v = std::meta::enumerators_of(^^Color);   // consteval",
    "",
    "Field[] f = obj.getClass().getFields();        // Java",
  ];
  m.g.paso(
    0,
    () => {
      m.poner("corre", {
        id: "java",
        titulo: "Java, Python",
        lineas: ["el programa en marcha", "pregunta a un objeto"],
      });
    },
    `${AVISO} En Java o Python, un programa en marcha le pregunta a un objeto qué campos tiene.`,
  );
  m.g.pregunta(0, {
    pregunta: "`enumerators_of(^^Color)`. ¿Cuándo corre?",
    opciones: opciones([
      ["compilar", "Al compilar"],
      ["arrancar", "Al arrancar, una vez"],
      ["llamar", "En cada llamada"],
    ]),
    respuesta: () => "compilar",
    pista:
      "Las funciones que manejan un `info` son `consteval`, como viste en cálculo en compilación.",
    acierto:
      "Un `info` que refleja algo no puede llegar a ejecución: por eso esas funciones son `consteval`.",
  });
  m.g.paso(
    0,
    () => {
      m.poner("compila", {
        id: "cpp",
        titulo: "C++ con reflexión",
        lineas: ["un cálculo que", "produce código normal"],
        estado: "nueva",
      });
      m.poner("corre", {
        id: "queda",
        titulo: "lo generado",
        lineas: ["sin rastro de info"],
        estado: "gana",
      });
    },
    "En ejecución no queda nada de la reflexión. Por eso su costo en ejecución es cero.",
  );
  m.g.paso(
    0,
    () => {
      m.poner("corre", {
        id: "rtti",
        titulo: "RTTI: typeid, dynamic_cast",
        lineas: ["solo el tipo real", "de un objeto polimórfico"],
        estado: "apagada",
      });
      m.poner("codigo", {
        id: "macro",
        titulo: "Una macro",
        lineas: ["trabaja con texto", "antes de los tipos"],
        estado: "apagada",
      });
    },
    "No la confundas. **RTTI** funciona en ejecución y no sabe qué campos hay. Una **macro** no sabe qué es un campo. La reflexión trabaja con entidades ya analizadas, respeta los tipos y da errores en su sitio.",
  );
  return m.capitulo(codigo);
}

const FIRMAS = [
  "consteval string_view identifier_of(info r);",
  "consteval string_view display_string_of(info r);",
  "consteval info type_of(info r);",
  "consteval bool is_public(info r);",
  "consteval bool is_enumerable_type(info r);",
  "consteval vector<info> enumerators_of(info type_enum);",
  "consteval vector<info> members_of(info r, access_context ctx);",
  "consteval vector<info> nonstatic_data_members_of(info type, access_context ctx);",
];

function preguntar(): Capitulo {
  const m = new Mesa([
    ["pregunta", "La pregunta"],
    ["respuesta", "La respuesta, al compilar"],
  ]);
  const f = reflejaCampo(PUNTO, "x");
  const carta = (id: string, p: string, r: string) => {
    m.poner("pregunta", { id: `p-${id}`, titulo: p });
    m.poner("respuesta", { id: `r-${id}`, titulo: r, estado: "gana" });
  };
  m.g.paso(
    0,
    () => {},
    `Estas funciones reciben un \`info\`, y son \`consteval\`. Las firmas están copiadas del borrador. ${AVISO}`,
  );
  m.g.paso(
    0,
    () => {
      carta("id", "identifier_of(^^Punto::x)", `"${identifierOf(f)}"`);
    },
    "El nombre, como texto.",
  );
  m.g.pregunta(2, {
    pregunta: "`type_of(^^Punto::x)`. ¿Qué da?",
    opciones: opciones([
      ["int", "Lo mismo que `^^int`"],
      ["texto", 'El texto `"int"`'],
    ]),
    respuesta: () => (texto(typeOf(f)!) === "int" ? "int" : "texto"),
    pista: "Devuelve `info`.",
    acierto: "Otro valor, con el que seguir calculando.",
  });
  m.g.paso(
    2,
    () => {
      carta("ty", "type_of(^^Punto::x)", `^^${texto(typeOf(f)!)}`);
    },
    "Un `info` que representa `int`.",
  );
  m.g.paso(
    5,
    () => {
      carta(
        "en",
        "enumerators_of(^^Color)",
        `${enumeratorsOf(reflejaEnum(COLOR))!.length} info`,
      );
    },
    "Tres `info`, uno por enumerador, en un `std::vector`.",
  );
  m.g.pregunta(0, {
    pregunta: "¿Se puede escribir `^^(a + b)`?",
    opciones: opciones([
      ["no", "No: una expresión cualquiera no se refleja"],
      ["si", "Sí: todo se refleja"],
    ]),
    respuesta: () => "no",
    pista: "Se reflejan cosas con nombre.",
    acierto:
      "El operando es un tipo, un espacio de nombres, una plantilla o el nombre de una entidad: variable, función, campo o enumerador.",
  });
  m.g.paso(
    0,
    () => {},
    "Para un valor constante existe `std::meta::reflect_constant`, que da un `info` que representa ese valor.",
  );
  return m.capitulo(FIRMAS);
}

const CUENTA: Clase = {
  nombre: "Cuenta",
  campos: [
    { nombre: "id", tipo: "int" },
    { nombre: "saldo", tipo: "int", privado: true },
  ],
};

function contexto(): Capitulo {
  const m = new Mesa([
    ["ctx", "Desde dónde se mira"],
    ["ve", "Qué ve, desde fuera de Cuenta"],
  ]);
  const i = reflejaClase(CUENTA);
  const nombres = (c: Contexto) =>
    miembrosDe(i, c)!
      .map((x) => identifierOf(x)!)
      .join(", ");
  const codigo = [
    "class Cuenta { public: int id; private: int saldo; };",
    "",
    "auto c = std::meta::access_context::unprivileged();",
    "std::meta::nonstatic_data_members_of(^^Cuenta, c);",
  ];
  const fila = (k: Contexto, dice: string) => {
    m.poner("ctx", { id: `c-${k}`, titulo: k, lineas: [dice] });
    m.poner("ve", {
      id: `v-${k}`,
      titulo: nombres(k),
      estado: nombres(k).includes("saldo") ? "error" : "base",
    });
  };
  m.g.paso(
    3,
    () => fila("current", "lo accesible aquí"),
    `Las funciones que listan miembros reciben desde dónde se mira, para respetar \`private\`. ${AVISO}`,
  );
  m.g.paso(
    2,
    () => fila("unprivileged", "lo accesible desde fuera"),
    "Sin privilegios, lo mismo que vería cualquiera desde fuera.",
  );
  m.g.pregunta(3, {
    pregunta: "Con `unchecked()`, ¿aparece `saldo`, que es `private`?",
    opciones: opciones([
      ["si", "Sí: lo ve todo, sin comprobar acceso"],
      ["no", "No: `private` manda"],
    ]),
    respuesta: () => (nombres("unchecked").includes("saldo") ? "si" : "no"),
    pista: "Su nombre lo dice.",
    acierto: "Útil para serializar, pero rompe lo que la clase declaró.",
  });
  m.g.paso(
    3,
    () => fila("unchecked", "todo"),
    "Si no hace falta, usa `current()`.",
  );
  return m.capitulo(codigo);
}

function constante(): Capitulo {
  const m = new Mesa([
    ["cuerpo", "El cuerpo, compilado una vez"],
    ["falta", "Lo que necesita [: :]"],
  ]);
  const codigo = [
    "consteval std::meta::info campo(std::meta::info tipo, std::size_t n) {",
    "    auto ctx = std::meta::access_context::unchecked();",
    "    return std::meta::nonstatic_data_members_of(tipo, ctx)[n];",
    "}",
    "int b = p.[: campo(^^Punto, 1) :];   // int b = p.y;",
    "",
    "consteval int mal(std::meta::info v) {",
    "    return [: v :];     // error",
    "}",
  ];
  const i = miembrosDe(reflejaClase(PUNTO), "unchecked")!;
  m.g.paso(
    [0, 1, 2, 3],
    () => {
      m.poner("cuerpo", {
        id: "c",
        titulo: "campo(tipo, n)",
        lineas: ["una función normal", "un vector, un índice"],
      });
    },
    `Nada de esto es sintaxis de plantillas: una función recibe dos valores y devuelve un valor. ${AVISO}`,
  );
  m.g.paso(
    4,
    () => {
      m.poner("falta", {
        id: "ok",
        titulo: `campo(^^Punto, 1) es ${identifierOf(i[1]!)}`,
        lineas: ["argumentos constantes"],
        estado: "gana",
      });
    },
    "El empalme funciona porque sus argumentos son constantes: el compilador corre `campo` en ese punto, y sabe qué código poner.",
  );
  m.g.pregunta(7, {
    pregunta: "`mal` corre al compilar, y tiene `[: v :]`. ¿Compila?",
    opciones: opciones([
      ["no", "No: dentro de la función, `v` no es una constante"],
      ["si", "Sí: todo corre al compilar"],
    ]),
    respuesta: () => "no",
    pista: "El cuerpo se compila una sola vez, sin saber qué `v` llegará.",
    acierto:
      "Es la razón por la que `std::array<int, n>` no compila con `n` parámetro.",
  });
  m.g.paso(
    7,
    () => {
      m.poner("cuerpo", {
        id: "m",
        titulo: "mal(v)",
        lineas: ["v: un parámetro"],
        estado: "error",
      });
      m.poner("falta", {
        id: "no",
        titulo: "saber v",
        lineas: ["para decidir qué código poner"],
        estado: "error",
        etiqueta: "no lo sabe",
      });
    },
    "La salida es pasarlo como parámetro de plantilla, o usar `constexpr auto` en `template for`, que viene ahora.",
  );
  return m.capitulo(codigo);
}

function hoy(): Capitulo {
  const m = new Mesa([
    ["si", "Lo tienen, experimental"],
    ["no", "No lo tienen"],
  ]);
  const codigo = ["// A octubre de 2026", "g++ -std=c++26 -freflection"];
  m.g.paso(
    1,
    () => {
      m.poner("si", {
        id: "gcc",
        titulo: "GCC 16",
        lineas: ["-std=c++26 -freflection"],
        estado: "nueva",
      });
      m.poner("si", {
        id: "bb",
        titulo: "clang-p2996",
        lineas: ["de Bloomberg, también", "en Compiler Explorer"],
        estado: "nueva",
        etiqueta: "avisa que no se use en producción",
      });
    },
    "A octubre de 2026. GCC 16 tiene casi toda `<meta>`, pero le faltan rasgos como `is_applicable_type`. Para probarlo, Compiler Explorer con GCC 16 es el camino más corto.",
  );
  m.g.pregunta(0, {
    pregunta:
      "Tu proyecto compila también con Clang. ¿Puedes depender de esto?",
    opciones: opciones([
      ["no", "Todavía no"],
      ["si", "Sí"],
    ]),
    respuesta: () => "no",
    pista: "Mira la tabla oficial de Clang.",
    acierto:
      "Las sentencias de expansión están en GCC 16, y de forma parcial en Clang 23.",
  });
  m.g.paso(
    0,
    () => {
      m.poner("no", {
        id: "clang",
        titulo: "Clang",
        lineas: ["no, según su tabla"],
      });
      m.poner("no", {
        id: "msvc",
        titulo: "MSVC",
        lineas: ["no aparece en su tabla"],
      });
      m.poner("no", {
        id: "apple",
        titulo: "Apple clang 21",
        lineas: ["probado aquí: no compila"],
        estado: "error",
      });
      m.salida = ["fatal error: 'meta' file not found"];
    },
    "Última línea: error real de esta máquina.",
  );
  return m.capitulo(codigo);
}

export const CAPITULOS_REFLEXION = {
  problema,
  ida: idaYVuelta,
  cuando,
  preguntar,
  contexto,
  constante,
  hoy,
} as const;
export type CapituloReflexion = keyof typeof CAPITULOS_REFLEXION;

export const ENTIDADES: readonly { id: string; texto: string; info: Info }[] = [
  { id: "punto", texto: "^^Punto", info: reflejaClase(PUNTO) },
  { id: "x", texto: "^^Punto::x", info: reflejaCampo(PUNTO, "x") },
  { id: "color", texto: "^^Color", info: reflejaEnum(COLOR) },
  {
    id: "verde",
    texto: "^^Color::verde",
    info: { es: "enumerador", enumeracion: "Color", nombre: "verde" },
  },
  { id: "int", texto: "^^int", info: reflejaTipo("int") },
];

export const FUNCIONES = [
  { id: "identifier_of", texto: "identifier_of" },
  { id: "type_of", texto: "type_of" },
  { id: "enumerators_of", texto: "enumerators_of" },
  { id: "nonstatic_data_members_of", texto: "nonstatic_data_members_of" },
] as const;

export type Funcion = (typeof FUNCIONES)[number]["id"];

export function consultarInfo(f: Funcion, i: Info) {
  if (f === "identifier_of") {
    const r = identifierOf(i);
    return r === undefined ? undefined : `"${r}"`;
  }
  if (f === "type_of") {
    const r = typeOf(i);
    return r && `^^${texto(r)}`;
  }
  const r =
    f === "enumerators_of" ? enumeratorsOf(i) : miembrosDe(i, "unchecked");
  return r && `{${r.map((x) => `^^${texto(x)}`).join(", ")}}`;
}

export function probarConsulta(entidad: string, f: Funcion) {
  const e = ENTIDADES.find((x) => x.id === entidad)!;
  const r = consultarInfo(f, e.info);
  const m = new Mesa([
    ["pregunta", "La pregunta"],
    ["respuesta", "La respuesta, al compilar"],
  ]);
  const logros = new Set<string>();
  if (!r) logros.add("error");
  else if (f === "enumerators_of") logros.add("enumeradores");
  else if (f === "nonstatic_data_members_of") logros.add("campos");
  m.g.paso(
    0,
    () => {
      m.poner("pregunta", { id: "p", titulo: `${f}(${e.texto})` });
      m.poner("respuesta", {
        id: "r",
        titulo: r ?? "no es una constante",
        estado: r ? "gana" : "error",
        ...(r ? {} : { etiqueta: "no compilaría" }),
      });
    },
    r
      ? "Según el modelo. No se ejecutó."
      : "Esa entidad no admite esa pregunta. Según P2996, el resultado no es una constante, y el programa no compilaría.",
  );
  return { ...m.capitulo([`${f}(${e.texto})`]), logros };
}
