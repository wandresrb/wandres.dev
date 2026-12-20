import { Grabador, type PasoTraza } from "./cpp-traza";

export type Tipo = (typeof TIPOS)[number] | "auto";
export const TIPOS = [
  "int",
  "std::vector<int>",
  "Punto",
  "Config",
  "std::string",
  "Caja",
] as const;

export const FORMAS: Record<Tipo, readonly string[]> = {
  int: [";", "{};", "();", " = 3.5;", "(3.5);", "{3.5};", "{3};"],
  "std::vector<int>": [
    ";",
    "{};",
    "();",
    "(3, 5);",
    "{3, 5};",
    "(3);",
    "{3};",
    "{3.5};",
  ],
  Punto: [";", "{};", "();", "{1, 2};", "{.x = 1};", "{1.5, 2};"],
  Config: [";", "{};", "();", "{.puerto = 443};", "{.reintentos = 5};"],
  "std::string": [";", "{};", "();"],
  Caja: [";", "{};", "();"],
  auto: [" = 5;", "{5};", " = {5};"],
};

const NOMBRE: Record<Tipo, string> = {
  int: "x",
  "std::vector<int>": "v",
  Punto: "p",
  Config: "c",
  "std::string": "s",
  Caja: "t",
  auto: "x",
};

export interface Campo {
  nombre: string;
  valor: string | undefined;
}

export type Resultado =
  | { clase: "objeto"; campos: readonly Campo[] }
  | { clase: "vector"; elementos: readonly string[] }
  | { clase: "funcion" }
  | { clase: "error"; mensaje: string };

export interface Tarjeta {
  codigo: string;
  forma: string;
  resultado: Resultado;
}

const ESTRECHA: Resultado = {
  clase: "error",
  mensaje: "type 'double' cannot be narrowed to 'int' in initializer list",
};

const esDecimal = (s: string) => s.includes(".") && !s.startsWith(".");
const entero = (s: string) => String(Math.trunc(Number(s)));
const campo = (nombre: string, valor: string | undefined): Campo => ({
  nombre,
  valor,
});

function agregado(
  campos: readonly (readonly [string, string | undefined, string])[],
  ini: string | undefined,
): Resultado {
  if (ini === undefined)
    return {
      clase: "objeto",
      campos: campos.map(([n, porDefecto]) => campo(n, porDefecto)),
    };
  const dados = new Map<string, string>();
  ini
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .forEach((arg, k) => {
      const [, nombre, valor] = /^\.(\w+) = (.+)$/.exec(arg) ?? [];
      dados.set(nombre ?? campos[k]![0], valor ?? arg);
    });
  for (const v of dados.values()) if (esDecimal(v)) return ESTRECHA;
  return {
    clase: "objeto",
    campos: campos.map(([n, porDefecto, cero]) =>
      campo(n, dados.get(n) ?? porDefecto ?? cero),
    ),
  };
}

function resultado(tipo: Tipo, sufijo: string): Resultado {
  const [, abre, dentro = ""] =
    /^(?:(\(|\{| = )(.*?)[)}]?)?;$/.exec(sufijo) ?? [];
  if (abre === "(" && dentro === "") return { clase: "funcion" };
  const llaves = abre === "{";
  switch (tipo) {
    case "int":
      if (abre === undefined)
        return { clase: "objeto", campos: [campo("x", undefined)] };
      if (llaves && esDecimal(dentro)) return ESTRECHA;
      return {
        clase: "objeto",
        campos: [campo("x", dentro ? entero(dentro) : "0")],
      };
    case "std::vector<int>": {
      const args = dentro
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      if (args.some(esDecimal)) return ESTRECHA;
      if (llaves || abre === undefined)
        return { clase: "vector", elementos: args };
      return {
        clase: "vector",
        elementos: Array<string>(Number(args[0])).fill(args[1] ?? "0"),
      };
    }
    case "Punto":
      return agregado(
        [
          ["x", undefined, "0"],
          ["y", undefined, "0"],
        ],
        llaves ? dentro : undefined,
      );
    case "Config":
      return agregado(
        [
          ["puerto", "8080", "0"],
          ["reintentos", "3", "0"],
          ["tls", "false", "false"],
        ],
        llaves ? dentro : undefined,
      );
    case "std::string":
      return { clase: "objeto", campos: [campo("s", '""')] };
    case "Caja":
      return { clase: "objeto", campos: [campo("constructor", "corrió")] };
    case "auto":
      return sufijo === " = {5};"
        ? {
            clase: "objeto",
            campos: [campo("std::initializer_list<int>", "{5}")],
          }
        : { clase: "objeto", campos: [campo("int", "5")] };
  }
}

function forma(sufijo: string) {
  if (sufijo === ";") return "por defecto";
  if (sufijo === "{};") return "por valor";
  if (sufijo === "();") return "declaración de función";
  if (sufijo.startsWith(" =")) return "de copia";
  if (sufijo.startsWith("(")) return "directa";
  return "de lista";
}

export function declarar(tipo: Tipo, sufijo: string): Tarjeta {
  return {
    codigo: `${tipo} ${NOMBRE[tipo]}${sufijo}`,
    forma: forma(sufijo),
    resultado: resultado(tipo, sufijo),
  };
}

export function clave(r: Resultado) {
  if (r.clase === "objeto")
    return r.campos.map((c) => c.valor ?? "?").join(" ");
  if (r.clase === "vector") return `[${r.elementos.join(" ")}]`;
  return r.clase;
}

export interface FotoInicio {
  tarjetas: readonly Tarjeta[];
  pendiente?: string;
}

export type PasoInicio = PasoTraza<FotoInicio>;
export type Capitulo =
  | "sin-valor"
  | "formas"
  | "estrechar"
  | "trampas"
  | "auto"
  | "agregados"
  | "libre";

const opcionesDe = (preguntar: Record<string, string>) =>
  Object.entries(preguntar).map(([id, texto]) => ({ id, texto }));

const GUIONES: Record<
  Exclude<Capitulo, "libre">,
  {
    apertura: string;
    lineas: readonly (readonly [
      Tipo,
      string,
      string,
      {
        pregunta: string;
        opciones: Record<string, string>;
        pista: string;
        acierto: string;
      }?,
    ])[];
  }
> = {
  "sin-valor": {
    apertura:
      "Cada declaración deja una tarjeta con lo que queda en memoria. `T x;` significa cosas distintas según el tipo.",
    lineas: [
      [
        "int",
        ";",
        "Un `int` no tiene constructor: nadie escribe nada. Queda lo que hubiera en esos bytes.",
        {
          pregunta: "`int x;` dentro de una función. ¿Qué vale `x`?",
          opciones: { "0": "0", "?": "No tiene un valor definido" },
          pista: "Un `int` no tiene constructor que le dé valor.",
          acierto:
            "No tiene un valor definido. Hasta C++23, leerlo es comportamiento indefinido.",
        },
      ],
      ["int", "{};", "Unas llaves vacías dan el valor cero del tipo."],
      [
        "std::string",
        ";",
        "Con una clase es distinto: `std::string s;` llama a un constructor y deja una cadena vacía.",
      ],
    ],
  },
  formas: {
    apertura:
      "C++ acumuló varias sintaxis para dar un valor inicial, y el código real las usa todas. Cada tarjeta dice su nombre.",
    lineas: [
      ["int", ";", "Por defecto: un `int` queda sin valor definido."],
      ["int", "{};", "Por valor: el cero del tipo."],
      ["int", " = 3.5;", "De copia: toma el valor, y aquí pierde el decimal."],
      ["int", "(3.5);", "Directa: también toma el valor."],
      ["int", "{3};", "De lista: toma el valor, sin perder datos."],
      [
        "Caja",
        ";",
        "Con una clase, por defecto llama al constructor sin argumentos.",
        {
          pregunta: "`Caja t;` no lleva valor. ¿Corre un constructor?",
          opciones: { corrió: "Sí, el de sin argumentos", "?": "No, nada" },
          pista: "Mira qué pasó con `std::string s;`.",
          acierto:
            "Sí. Solo los tipos sin constructor, como `int`, se quedan sin valor.",
        },
      ],
      [
        "Caja",
        "{};",
        "Por valor, lo mismo. Con argumentos, `T x = v;` necesita un constructor no `explicit`; `T x(v);` usa cualquiera; `T x{v};` usa cualquiera y prefiere las listas.",
      ],
    ],
  },
  estrechar: {
    apertura:
      "`3.5` no cabe en un `int`. Mira qué hace cada escritura con el decimal.",
    lineas: [
      [
        "int",
        " = 3.5;",
        "Con `=` compila y se pierde el decimal sin decir nada.",
      ],
      ["int", "(3.5);", "Con paréntesis, lo mismo."],
      [
        "int",
        "{3.5};",
        "Entre llaves no compila: esta es la frase de clang.",
        {
          pregunta: "`int x{3.5};`. ¿Qué pasa?",
          opciones: {
            "3": "`x` vale 3",
            error: "No compila",
            "4": "`x` vale 4",
          },
          pista: "Las llaves llegaron con una protección contra perder datos.",
          acierto:
            "No compila. Perder información en una conversión se llama **estrechamiento**.",
        },
      ],
      ["int", "{3};", "Un 3 sí cabe, y las llaves lo aceptan."],
    ],
  },
  trampas: {
    apertura:
      "Dos trampas, una de cada lado: los paréntesis vacíos y las llaves con contenedores. `Caja` es una clase con constructor sin argumentos.",
    lineas: [
      [
        "Caja",
        "();",
        "Parece un objeto. Es una función llamada `t`, que no recibe nada y devuelve una `Caja`.",
        {
          pregunta: "`Caja t();`. ¿Qué crea?",
          opciones: {
            corrió: "Una `Caja`",
            funcion: "Nada: declara una función",
          },
          pista:
            "Lo que se puede leer como declaración de función, se lee así.",
          acierto:
            "Nada. Lo que se puede leer como declaración de función se lee así: *most vexing parse*.",
        },
      ],
      ["Caja", "{};", "Con llaves no hay ambigüedad: se crea el objeto."],
      [
        "std::vector<int>",
        "(3, 5);",
        "Paréntesis: el constructor (cantidad, valor). Tres cincos.",
      ],
      [
        "std::vector<int>",
        "{3, 5};",
        "Llaves: una lista con dos elementos.",
        {
          pregunta: "`std::vector<int> v{3, 5};`. ¿Qué queda?",
          opciones: { "[5 5 5]": "5, 5, 5", "[3 5]": "3, 5" },
          pista:
            "Con llaves, una clase con constructor de lista lo prefiere a los demás.",
          acierto:
            "3 y 5. Las llaves prefieren el constructor de lista por encima de los demás.",
        },
      ],
      [
        "std::vector<int>",
        "(3);",
        "Una cantidad: tres elementos con el cero del tipo.",
      ],
      [
        "std::vector<int>",
        "{3};",
        "Un elemento: el 3. La regla de las guías: llaves por defecto, y paréntesis cuando quieras un constructor concreto de un contenedor. `n` lecturas iguales son `std::vector<int>(n, valor)`: con llaves saldrían dos elementos.",
      ],
    ],
  },
  auto: {
    apertura:
      "`auto` deduce el tipo a partir del valor inicial. Cada tarjeta muestra el tipo que deduce.",
    lineas: [
      ["auto", " = 5;", "Un valor entero: `int`."],
      ["auto", "{5};", "Con llaves y un valor: `int`, desde C++17."],
      [
        "auto",
        " = {5};",
        "Con `=` y llaves: una lista con un elemento.",
        {
          pregunta: "`auto x = {5};`. ¿Qué es `x`?",
          opciones: {
            "5": "Un `int`",
            "{5}": "Una `std::initializer_list<int>`",
          },
          pista: "El `=` cambia lo que significan las llaves.",
          acierto: "Una lista, y probablemente no sea lo que buscabas.",
        },
      ],
    ],
  },
  agregados: {
    apertura:
      "Un `struct` que solo tiene campos públicos, sin constructores propios, se llama **agregado**. `Punto` tiene `x` e `y`; `Config` trae valores en sus campos.",
    lineas: [
      ["Punto", "{1, 2};", "Campo a campo, como en C."],
      [
        "Punto",
        "{.x = 1};",
        "Nombrar un campo es un **inicializador designado**.",
        {
          pregunta: "`Punto p{.x = 1};`. ¿Qué vale `y`?",
          opciones: { "1 0": "0", "1 ?": "No tiene un valor definido" },
          pista:
            "Los campos que no se mencionan se inicializan como si tuvieran `{}`.",
          acierto:
            "0. Un campo no nombrado se inicializa como si tuviera `{}`.",
        },
      ],
      ["Punto", "{};", "Los dos en cero."],
      [
        "Punto",
        ";",
        "Sin llaves no hay nada: los dos quedan sin valor definido.",
      ],
      [
        "Config",
        "{.puerto = 443};",
        "`reintentos` y `tls` usan el valor escrito en su declaración.",
      ],
      [
        "Config",
        ";",
        "Sin llaves, los campos con valor en su declaración también lo usan. Es la forma más simple de que un tipo no pueda nacer a medias, y la primera defensa contra los campos olvidados.",
        {
          pregunta: "`Config c;`, sin llaves. ¿Qué vale `reintentos`?",
          opciones: {
            "8080 3 false": "3",
            "8080 ? false": "No tiene un valor definido",
          },
          pista: "Mira la declaración del campo: trae su propio valor.",
          acierto: "3. Por eso un tipo así no puede nacer a medias.",
        },
      ],
    ],
  },
};

export const CODIGO_TIPOS: Record<string, readonly string[]> = {
  agregados: [
    "struct Punto { int x; int y; };",
    "struct Config {",
    "    int puerto = 8080;",
    "    int reintentos = 3;",
    "    bool tls = false;",
    "};",
    "",
  ],
};

export function pasosDe(capitulo: Exclude<Capitulo, "libre">) {
  const g0 = GUIONES[capitulo];
  const antes = CODIGO_TIPOS[capitulo] ?? [];
  const tarjetas: Tarjeta[] = [];
  let pendiente: string | undefined;
  const g = new Grabador<FotoInicio>(() => ({
    tarjetas: [...tarjetas],
    ...(pendiente && { pendiente }),
  }));
  g.paso([], () => g0.apertura);
  g0.lineas.forEach(([tipo, sufijo, nota, p], k) => {
    const linea = antes.length + k;
    const t = declarar(tipo, sufijo);
    if (p) {
      pendiente = t.codigo;
      g.pregunta(linea, {
        pregunta: p.pregunta,
        opciones: opcionesDe(p.opciones),
        pista: p.pista,
        acierto: p.acierto,
        respuesta: () => clave(t.resultado),
      });
    }
    g.paso(
      linea,
      () => {
        pendiente = undefined;
        tarjetas.push(t);
      },
      nota,
    );
  });
  const codigo = [
    ...antes,
    ...g0.lineas.map(([t, s]) => declarar(t, s).codigo),
  ];
  return { pasos: g.pasos, codigo };
}
