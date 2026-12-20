import { Mesa, opciones, type Capitulo } from "./cpp-mesa";

export interface Declaracion {
  nombre: string;
  texto: string;
  exportada: boolean;
  macro?: boolean;
}

export function ve(d: Declaracion) {
  return d.exportada && !d.macro;
}

export const DUPLICADO = "duplicate symbol 'cuadrado(int)'";

export const MATES_CPPM = [
  "// mates.cppm",
  "module;                 // fragmento global",
  "#include <cmath>",
  "export module mates;    // interfaz del módulo",
  "",
  "namespace detalle {",
  "double cuadrado(double x) { return x * x; }",
  "}",
  "",
  "export double hipotenusa(double a, double b) {",
  "    return std::sqrt(detalle::cuadrado(a) + detalle::cuadrado(b));",
  "}",
  "",
  "export class Punto {",
  "public:",
  "    double x, y;",
  "};",
  "",
  "#define SOLO_AQUI 1",
];

export const DECLARACIONES: readonly (Declaracion & { linea: number })[] = [
  {
    nombre: "detalle::cuadrado",
    texto: "double cuadrado(double)",
    exportada: false,
    linea: 6,
  },
  {
    nombre: "hipotenusa",
    texto: "double hipotenusa(double, double)",
    exportada: true,
    linea: 9,
  },
  { nombre: "Punto", texto: "class Punto", exportada: true, linea: 13 },
  {
    nombre: "SOLO_AQUI",
    texto: "#define SOLO_AQUI 1",
    exportada: false,
    macro: true,
    linea: 18,
  },
];

function resumen(): Capitulo {
  const m = new Mesa([
    ["fuente", "Fuente"],
    ["compilado", "Sale al compilar"],
    ["usa", "Quienes lo usan"],
  ]);
  m.g.paso(
    0,
    () => {
      m.poner("fuente", {
        id: "cppm",
        titulo: "mates.cppm",
        lineas: ["export module mates;"],
      });
    },
    "Un **módulo** es código que declara su propio nombre: esta línea dice que el archivo es el módulo `mates`.",
  );
  m.g.pregunta(0, {
    pregunta:
      "Al compilarlo una vez, ¿qué necesitan guardar los demás para usarlo?",
    opciones: opciones([
      ["texto", "Una copia del texto para pegarla"],
      ["resumen", "Un resumen ya analizado: tipos, firmas y plantillas"],
    ]),
    respuesta: () => "resumen",
    pista: "Pegar texto es justo lo que costaba 40.000 líneas por archivo.",
    acierto: "Lee un resumen: no hay nada que volver a analizar.",
  });
  m.g.paso(
    0,
    () => {
      m.poner(
        "compilado",
        {
          id: "bmi",
          titulo: "mates.pcm",
          lineas: ["el resumen, o BMI"],
          estado: "nueva",
        },
        {
          id: "obj",
          titulo: "mates.o",
          lineas: ["código objeto"],
          estado: "nueva",
        },
      );
      m.enlazar("cppm", "bmi");
    },
    "Salen dos cosas. El **BMI**, interfaz binaria del módulo, es el resumen; en Clang es `.pcm`, en GCC `.gcm` y en MSVC `.ifc`. El `.o` es el código de siempre.",
  );
  for (const a of ["a.cpp", "b.cpp", "c.cpp"])
    m.g.paso(
      1,
      () => {
        m.poner("usa", {
          id: a,
          titulo: a,
          lineas: ["import mates;"],
          estado: "nueva",
        });
        m.enlazar(a, "bmi");
      },
      a === "a.cpp"
        ? "`import mates;` le pide al compilador leer el BMI en vez de analizar texto."
        : a === "b.cpp"
          ? "Otro archivo, el mismo resumen."
          : "Tres archivos, una sola compilación de `mates`.",
    );
  return m.capitulo(["export module mates;", "import mates;"]);
}

function frontera(): Capitulo {
  const m = new Mesa([
    ["modulo", "mates.cppm"],
    ["main", "Quien hace import mates;"],
  ]);
  for (const d of DECLARACIONES)
    m.poner("modulo", {
      id: d.nombre,
      titulo: d.nombre,
      lineas: [d.macro ? "macro" : d.exportada ? "con export" : "sin export"],
    });
  m.g.paso(
    3,
    () => {},
    "`export` delante de una declaración la hace visible a quien importe. Sin `export`, se queda dentro.",
  );
  for (const d of DECLARACIONES) {
    const v = ve(d);
    if (d.nombre !== "Punto")
      m.g.pregunta(d.linea, {
        pregunta: `¿Puede \`main.cpp\` usar \`${d.nombre}\`?`,
        opciones: opciones([
          ["si", "Sí"],
          ["no", "No"],
        ]),
        respuesta: () => (v ? "si" : "no"),
        pista: d.macro
          ? "Una macro es del preprocesador, y un `import` no pega texto."
          : "Mira si la declaración lleva `export`.",
        acierto: v
          ? "Lleva `export`."
          : d.macro
            ? "Las macros no cruzan, en ninguna dirección."
            : "El nombre no existe para quien importa.",
      });
    m.g.paso(
      d.linea,
      () => {
        if (v)
          m.mover(d.nombre, "main", { estado: "nueva", etiqueta: "cruza" });
        else
          m.marcar(d.nombre, {
            estado: "apagada",
            etiqueta: "se queda dentro",
          });
      },
      v
        ? `\`${d.nombre}\` cruza.`
        : d.macro
          ? "`SOLO_AQUI` vale hasta el final de este archivo. Tampoco entran aquí las macros de quien importa: por eso el orden de los `import` deja de importar."
          : "`detalle::cuadrado` se queda dentro. No es una convención: el compilador no encuentra ese nombre.",
    );
  }
  return m.capitulo(MATES_CPPM);
}

function ayudante(): Capitulo {
  const m = new Mesa([
    ["cabecera", "Con archivos sueltos: clang"],
    ["modulos", "Con módulos: la norma"],
  ]);
  m.g.paso(
    0,
    () => {
      m.poner(
        "cabecera",
        { id: "uno", titulo: "uno.cpp", lineas: ["int cuadrado(int)"] },
        { id: "dos", titulo: "dos.cpp", lineas: ["int cuadrado(int)"] },
      );
    },
    "Dos archivos tienen un ayudante con el mismo nombre. Es la **regla de una definición** del tema anterior.",
  );
  m.g.pregunta(0, {
    pregunta: "¿Qué dice el enlazador?",
    opciones: opciones([
      ["duplicado", "Símbolo duplicado"],
      ["bien", "Nada: son privados de cada archivo"],
    ]),
    respuesta: () => "duplicado",
    pista:
      "Una función normal es visible para el enlazador en todo el programa.",
    acierto: "Dos definiciones del mismo nombre.",
  });
  m.g.paso(
    0,
    () => {
      m.marcar("uno", { estado: "error" });
      m.marcar("dos", { estado: "error" });
      m.enlazar("uno", "dos", true);
      m.fallo = {
        id: "duplicado",
        titulo: DUPLICADO,
        norma: "clang++ -std=c++23 uno.cpp dos.cpp",
      };
    },
    "Es la salida real de clang.",
  );
  m.g.paso(
    1,
    () => {
      m.fallo = undefined;
      m.poner(
        "modulos",
        {
          id: "m1",
          titulo: "módulo mates",
          lineas: ["cuadrado, sin export"],
          estado: "nueva",
        },
        {
          id: "m2",
          titulo: "módulo fisica",
          lineas: ["cuadrado, sin export"],
          estado: "nueva",
        },
      );
    },
    "Lo que un módulo no exporta tiene **enlace de módulo**: pertenece a ese módulo.",
  );
  m.g.pregunta(1, {
    pregunta:
      "`mates` y `fisica` tienen cada uno su `cuadrado` sin `export`. ¿Chocan?",
    opciones: opciones([
      ["no", "No: son dos funciones distintas"],
      ["si", "Sí: mismo nombre, símbolo duplicado"],
    ]),
    respuesta: () => "no",
    pista: "Cada declaración es dueña de su módulo.",
    acierto: "Son entidades distintas.",
  });
  m.g.paso(
    1,
    () => {
      m.marcar("m1", { estado: "gana", etiqueta: "cuadrado de mates" });
      m.marcar("m2", { estado: "gana", etiqueta: "cuadrado de fisica" });
    },
    "Lo dice la norma en [basic.link]. Esta mitad no se compiló: Apple clang 21 no acepta módulos.",
  );
  return m.capitulo([
    "int cuadrado(int x) { return x * x; }",
    "// en cada módulo, sin export",
  ]);
}

export const FORMAS_INICIO = {
  A: ["#include <cmath>", "export module mates;"],
  B: ["export module mates;", "#include <cmath>"],
  C: ["module;", "#include <cmath>", "export module mates;"],
} as const;

export type Forma = keyof typeof FORMAS_INICIO;

export function juzgarInicio(l: readonly string[]) {
  const inc = l.findIndex((x) => x.startsWith("#include"));
  const mod = l.findIndex((x) => x.startsWith("export module"));
  if (l[0] === "module;" && inc < mod) return "fragmento";
  return inc < mod ? "invalida" : "unida";
}

function fragmento(): Capitulo {
  const veredicto = {
    invalida: [
      "no es válida: antes de declarar el módulo solo cabe el fragmento global",
      "error",
    ],
    unida: ["compila distinto: lo incluido queda unido al módulo", "error"],
    fragmento: [
      "fragmento global: lo incluido no pasa a ser del módulo",
      "gana",
    ],
  } as const;
  const m = new Mesa([["formas", "Tres maneras de empezar el archivo"]]);
  const formas = Object.keys(FORMAS_INICIO) as Forma[];
  for (const f of formas)
    m.poner("formas", {
      id: f,
      titulo: `Forma ${f}`,
      lineas: FORMAS_INICIO[f],
    });
  m.g.paso(
    0,
    () => {},
    "`<cmath>` es texto viejo, sin módulo. La interfaz de `mates` lo necesita.",
  );
  m.g.pregunta(0, {
    pregunta: "¿Qué forma es la correcta?",
    opciones: opciones(formas.map((f) => [f, `Forma ${f}`])),
    respuesta: () =>
      formas.find((f) => juzgarInicio(FORMAS_INICIO[f]) === "fragmento")!,
    pista: "`module;` abre una zona de tránsito antes de declarar el módulo.",
    acierto: "`module;` abre el **fragmento global**.",
  });
  for (const f of formas)
    m.g.paso(
      0,
      () => {
        const [dice, estado] = veredicto[juzgarInicio(FORMAS_INICIO[f])];
        m.marcar(f, { estado, etiqueta: dice.split(":")[0]! });
      },
      `Forma ${f}: ${veredicto[juzgarInicio(FORMAS_INICIO[f])][0]}.`,
    );
  m.g.paso(
    0,
    () => {},
    "`export module` debe ser la primera declaración, salvo ese fragmento. Ahí, y solo ahí, van los `#include`.",
  );
  return m.capitulo(["module;", "#include <cmath>", "export module mates;"]);
}

export const UNIDADES = [
  {
    id: "interfaz",
    titulo: "red.cppm",
    linea: "export module red;",
    dice: "**Interfaz primaria**: lo que ven quienes importan. Hay exactamente una.",
  },
  {
    id: "impl",
    titulo: "red.cpp",
    linea: "module red;",
    dice: "**Implementación**: cuerpos de funciones. No exporta nada, y ve la interfaz de su módulo sin pedirlo.",
  },
  {
    id: "proto",
    titulo: "red-protocolo.cppm",
    linea: "export module red:protocolo;",
    dice: "**Partición de interfaz**: un trozo de la interfaz, para que un módulo grande quepa en varios archivos.",
  },
  {
    id: "util",
    titulo: "red-util.cpp",
    linea: "module red:util;",
    dice: "**Partición de implementación**: código interno compartido dentro del módulo.",
  },
] as const;

export const puedeImportar = (desde: string, objetivo: string) =>
  !objetivo.includes(":") || desde === objetivo.split(":")[0];

function partes(): Capitulo {
  const m = new Mesa([
    ["modulo", "Módulo red"],
    ["fuera", "Fuera"],
  ]);
  const codigo = [
    ...UNIDADES.map((u) => u.linea),
    "",
    "// en red.cppm",
    "export import :protocolo;",
  ];
  UNIDADES.forEach((u, k) =>
    m.g.paso(
      k,
      () => {
        m.poner("modulo", {
          id: u.id,
          titulo: u.titulo,
          lineas: [u.linea],
          estado: "nueva",
        });
      },
      u.dice,
    ),
  );
  m.g.paso(
    3,
    () => {
      m.poner("fuera", {
        id: "app",
        titulo: "app.cpp",
        lineas: ["import red:protocolo;"],
      });
    },
    "Un archivo de fuera intenta entrar a una partición.",
  );
  m.g.pregunta(3, {
    pregunta: "¿Puede `app.cpp` importar `red:protocolo`?",
    opciones: opciones([
      ["si", "Sí"],
      ["no", "No"],
    ]),
    respuesta: () => (puedeImportar("app", "red:protocolo") ? "si" : "no"),
    pista: "Una partición existe solo dentro de su módulo.",
    acierto: "Desde fuera solo existe `red`.",
  });
  m.g.paso(
    3,
    () => {
      m.marcar("app", { estado: "error", etiqueta: "no compila" });
      m.enlazar("app", "proto", true);
    },
    "Una partición solo existe dentro del módulo.",
  );
  m.g.paso(
    6,
    () => {
      m.enlaces = [];
      m.marcar("app", {
        lineas: ["import red;"],
        estado: "gana",
        etiqueta: undefined,
      });
      m.marcar("interfaz", {
        lineas: ["export module red;", "export import :protocolo;"],
      });
      m.enlazar("app", "interfaz");
      m.enlazar("interfaz", "proto");
    },
    "`export import` **reexporta**: quien importe `red` recibe también lo de `:protocolo`. También vale con módulos enteros.",
  );
  return m.capitulo(codigo);
}

export const TEXTO_NUEVO = [
  "// texto.cppm",
  "module;",
  "#include <string>",
  "export module texto;",
  "export namespace texto {",
  "std::string mayusculas(std::string s);",
  "}",
  "",
  "// texto.cpp",
  "module;",
  "#include <cctype>",
  "#include <string>",
  "module texto;",
  "namespace texto {",
  "char sube(char c) { return std::toupper(c); }",
  "std::string mayusculas(std::string s) {",
  "    for (char& c : s) c = sube(c);",
  "    return s;",
  "}",
  "}",
];

function migrar(): Capitulo {
  const m = new Mesa([
    ["antes", "texto.hpp y texto.cpp"],
    ["interfaz", "texto.cppm: interfaz"],
    ["impl", "texto.cpp: implementación"],
  ]);
  m.poner(
    "antes",
    { id: "mayus", titulo: "mayusculas", lineas: ["pública"] },
    {
      id: "sube",
      titulo: "detalle::sube",
      lineas: ["privada, por convención"],
    },
    { id: "string", titulo: "<string>" },
    { id: "cctype", titulo: "<cctype>" },
  );
  m.g.paso(
    [],
    () => {},
    "Esta biblioteca pequeña tiene `detalle::sube`, que es privada solo porque todos fingen no verla. Pasarla a módulo son cuatro decisiones.",
  );
  m.g.paso(
    [3, 4, 5],
    () => {
      m.mover("mayus", "interfaz", { lineas: ["export"], estado: "nueva" });
    },
    "**Primero, qué es público.** Solo `mayusculas`: lleva `export`.",
  );
  m.g.pregunta(10, {
    pregunta: "`<cctype>` solo lo usa el cuerpo de `sube`. ¿Dónde va?",
    opciones: opciones([
      ["interfaz", "En el fragmento global de la interfaz"],
      ["impl", "En el fragmento global de la implementación"],
    ]),
    respuesta: () => (m.zonaDe("cctype") === "impl" ? "impl" : "interfaz"),
    pista: "Quien importa no necesita lo que solo usa un cuerpo.",
    acierto: "Lo que solo pide un cuerpo no sale de la implementación.",
  });
  m.g.paso(
    [2, 10],
    () => {
      m.mover("string", "interfaz", {
        estado: "nueva",
        lineas: ["fragmento global"],
      });
      m.mover("cctype", "impl", {
        estado: "nueva",
        lineas: ["fragmento global"],
      });
    },
    "**Segundo, los `#include`.** Lo que la firma necesita va a la interfaz. Quien importe ya no arrastra `<cctype>`.",
  );
  m.g.paso(
    [3, 12],
    () => {},
    "**Tercero, qué archivo es qué.** La implementación escribe `module texto;`, sin `export` y sin `import`.",
  );
  m.g.paso(
    14,
    () => {
      m.mover("sube", "impl", {
        titulo: "sube",
        lineas: ["enlace de módulo"],
        estado: "gana",
      });
    },
    '**Cuarto, los ayudantes.** Pasan a la implementación. Quien antes hacía `#include "texto.hpp"` ahora hace `import texto;`, y cambiar `sube` no recompila a nadie más.',
  );
  return m.capitulo(TEXTO_NUEVO);
}

export type Banderas = "c++20" | "c++23";

export const aceptaBmi = (bmi: Banderas, usa: Banderas) => bmi === usa;

function publicar(): Capitulo {
  const m = new Mesa([
    ["biblioteca", "Quien publica"],
    ["proyecto", "Tu proyecto"],
  ]);
  const codigo = [
    "clang++ -std=c++20 ... mates.cppm     # quien publica",
    "clang++ -std=c++23 ... main.cpp       # tú",
    "",
    "# lo que se publica de verdad",
    "mates.cppm + objetos",
  ];
  m.g.paso(
    0,
    () => {
      m.poner("biblioteca", {
        id: "bmi",
        titulo: "mates.pcm",
        lineas: ["con -std=c++20"],
      });
      m.poner("proyecto", {
        id: "main",
        titulo: "main.cpp",
        lineas: ["con -std=c++23"],
      });
    },
    "Una biblioteca podría publicar su BMI ya compilado, para ahorrarte el trabajo.",
  );
  m.g.pregunta(1, {
    pregunta: "¿Puede tu proyecto usar ese BMI?",
    opciones: opciones([
      ["no", "No: el BMI depende del compilador y de sus banderas"],
      ["si", "Sí: un BMI es como una biblioteca"],
    ]),
    respuesta: () => (aceptaBmi("c++20", "c++23") ? "si" : "no"),
    pista:
      "Un BMI es el estado interno de un compilador guardado en disco, con sus banderas.",
    acierto:
      "Clang rechaza modos `-std` distintos, y Microsoft pide las mismas opciones.",
  });
  m.g.paso(
    1,
    () => {
      m.marcar("bmi", {
        estado: "error",
        etiqueta: "no es un formato estable",
      });
      m.enlazar("main", "bmi", true);
    },
    "Un BMI no es un formato para publicar.",
  );
  m.g.paso(
    4,
    () => {
      m.enlaces = [];
      m.mover("bmi", "proyecto", {
        titulo: "mates.pcm propio",
        lineas: ["con -std=c++23"],
        estado: "gana",
        etiqueta: undefined,
      });
      m.poner("biblioteca", {
        id: "fuente",
        titulo: "mates.cppm + objetos",
        lineas: ["fuente de la interfaz"],
        estado: "nueva",
      });
      m.enlazar("fuente", "bmi");
      m.enlazar("main", "bmi");
    },
    "Una biblioteca publica el **código fuente de su interfaz**, y cada proyecto compila su BMI con sus banderas.",
  );
  m.g.paso(
    4,
    () => {},
    "El `.o` también cuenta: si olvidas enlazarlo, verás el `Undefined symbols` de siempre.",
  );
  return m.capitulo(codigo);
}

function std(): Capitulo {
  const m = new Mesa([
    ["trae", "import std; trae"],
    ["no", "No trae"],
  ]);
  const codigo = [
    "import std;",
    "",
    "int main() {",
    "    std::vector<int> v{3, 1, 2};",
    "    std::ranges::sort(v);",
    '    std::println("{}", v);',
    "    assert(v[0] == 1);",
    "}",
  ];
  m.g.paso(
    0,
    () => {},
    "C++23 añadió dos módulos: `std`, con todo lo del espacio `std`, y `std.compat`, que además trae los nombres globales de C, como `printf`.",
  );
  m.g.paso(
    3,
    () => {
      m.poner("trae", { id: "vector", titulo: "std::vector", estado: "nueva" });
    },
    "Una línea, sin pensar qué cabecera trae qué.",
  );
  m.g.paso(
    5,
    () => {
      m.poner("trae", {
        id: "println",
        titulo: "std::println",
        estado: "nueva",
      });
    },
    "Tampoco hay decenas de miles de líneas que reanalizar.",
  );
  m.g.pregunta(6, {
    pregunta: "`assert` es una macro. ¿Llega con `import std`?",
    opciones: opciones([
      ["no", "No: hace falta `#include <cassert>`"],
      ["si", "Sí: es parte de la biblioteca estándar"],
    ]),
    respuesta: () =>
      ve({ nombre: "assert", texto: "", exportada: true, macro: true })
        ? "si"
        : "no",
    pista: "Ya viste qué pasa con una macro en la frontera de un módulo.",
    acierto: "Ni `assert` ni `errno`.",
  });
  m.g.paso(
    6,
    () => {
      m.poner("no", {
        id: "assert",
        titulo: "assert, errno",
        lineas: ["#include <cassert>"],
        estado: "apagada",
      });
    },
    "El BMI de `std` tampoco viene hecho: alguien debe compilarlo con tus banderas.",
  );
  return m.capitulo(codigo);
}

export const HERRAMIENTAS = [
  {
    id: "cmake",
    nombre: "CMake",
    zona: "si",
    dice: "Módulos desde 3.28, con Ninja 1.11 o Visual Studio, GCC 14, Clang 16 o MSVC 14.34. `import std` desde 4.5, solo con Ninja. Sin unidades de cabecera.",
  },
  {
    id: "clang",
    nombre: "Clang",
    zona: "si",
    dice: "Archivos `.cppm`, con `--precompile` o `-fmodule-output`. `import std` con libc++, que lo llama experimental, compilando `std.cppm` a mano.",
  },
  {
    id: "gcc",
    nombre: "GCC",
    zona: "medias",
    dice: "Con `-fmodules`, y su manual dice que el soporte no está completo. Módulos `std` desde libstdc++ 15.1, con `--compile-std-module`.",
  },
  {
    id: "msvc",
    nombre: "MSVC",
    zona: "medias",
    dice: "Archivos `.ixx`. Para `import std`, las páginas de Microsoft se contradicen: sin confirmar.",
  },
  {
    id: "meson",
    nombre: "Meson",
    zona: "medias",
    dice: "Sin documentación oficial encontrada. `import std` falla con clang en macOS, según la issue 15722, abierta.",
  },
  {
    id: "apple",
    nombre: "Apple clang 21",
    zona: "no",
    dice: "Rechaza `export module`: comprobado en esta máquina.",
  },
] as const;

function hoy(): Capitulo {
  const m = new Mesa([
    ["si", "Funciona"],
    ["medias", "A medias o sin confirmar"],
    ["no", "No funciona"],
  ]);
  const titulo = (h: (typeof HERRAMIENTAS)[number]) => ({
    id: h.id,
    titulo: h.nombre,
    estado: "nueva" as const,
  });
  const [cmake, clang, gcc, msvc, meson, apple] = HERRAMIENTAS;
  for (const h of [cmake, clang, gcc, msvc, meson]) {
    m.g.paso(
      [],
      () => {
        m.poner(h.zona, titulo(h));
      },
      h.dice,
    );
    m.marcar(h.id, { estado: undefined });
  }
  m.g.pregunta([], {
    pregunta:
      "Compilas con las herramientas de Xcode de esta Mac. ¿Puedes usar módulos?",
    opciones: opciones([
      ["no", "No"],
      ["si", "Sí"],
    ]),
    respuesta: () => (apple.zona === "no" ? "no" : "si"),
    pista: "Al inicio de la clase se probó `export module` con Apple clang 21.",
    acierto: "Apple clang tiene su propia historia, distinta de Clang.",
  });
  m.g.paso(
    [],
    () => {
      m.poner(apple.zona, titulo(apple));
    },
    apple.dice,
  );
  m.g.paso(
    [],
    () => {},
    "Datos a 31 de octubre de 2026, de las fuentes de cada herramienta. Un proyecto nuevo y controlado puede usarlos; una biblioteca portable sigue ofreciendo cabeceras, y se migra por capas, desde las hojas del grafo.",
  );
  return m.capitulo(["export module mates;"]);
}

export const CAPITULOS_MODULOS = {
  resumen,
  frontera,
  ayudante,
  fragmento,
  partes,
  migrar,
  publicar,
  std,
  hoy,
} as const;

export type CapituloModulos = keyof typeof CAPITULOS_MODULOS;

export type Uso = "hipotenusa" | "cuadrado" | "SOLO_AQUI";

export interface Prueba {
  hipotenusa: boolean;
  cuadrado: boolean;
  usa: Uso;
}

export function probarFrontera(p: Prueba) {
  const decl: Record<Uso, Declaracion> = {
    hipotenusa: {
      nombre: "hipotenusa",
      texto: "double hipotenusa(double, double)",
      exportada: p.hipotenusa,
    },
    cuadrado: {
      nombre: "cuadrado",
      texto: "double cuadrado(double)",
      exportada: p.cuadrado,
    },
    SOLO_AQUI: {
      nombre: "SOLO_AQUI",
      texto: "#define SOLO_AQUI 1",
      exportada: false,
      macro: true,
    },
  };
  const m = new Mesa([
    ["modulo", "módulo mates"],
    ["main", "main.cpp"],
  ]);
  const codigo = [
    "export module mates;",
    `${p.cuadrado ? "export " : ""}double cuadrado(double x) { return x * x; }`,
    `${p.hipotenusa ? "export " : ""}double hipotenusa(double a, double b);`,
    "#define SOLO_AQUI 1",
    "",
    "// main.cpp",
    "import mates;",
    `int main() { ${p.usa === "SOLO_AQUI" ? "return SOLO_AQUI;" : `${p.usa}(${p.usa === "cuadrado" ? "2" : "3, 4"});`} }`,
  ];
  for (const d of Object.values(decl))
    m.poner("modulo", {
      id: d.nombre,
      titulo: d.nombre,
      lineas: [d.macro ? "macro" : d.exportada ? "con export" : "sin export"],
    });
  m.poner("main", { id: "uso", titulo: `usa ${p.usa}` });
  m.g.paso(
    7,
    () => {},
    "Según la norma, esto pasa al compilar `main.cpp`. Es un modelo: este compilador no acepta módulos.",
  );
  const d = decl[p.usa];
  const bien = ve(d);
  m.g.paso(
    7,
    () => {
      m.marcar("uso", { estado: bien ? "gana" : "error" });
      m.marcar(d.nombre, { estado: bien ? "gana" : "error" });
      m.enlazar("uso", d.nombre, !bien);
      if (!bien)
        m.fallo = {
          id: "frontera",
          titulo: d.macro
            ? "La macro no cruza la frontera"
            : "El nombre no existe para quien importa",
          norma: d.macro ? "[cpp.import]" : "[module.interface]",
        };
    },
    bien
      ? `\`${d.nombre}\` lleva \`export\`: \`main\` la usa.`
      : d.macro
        ? "Una macro nunca cruza."
        : `\`${d.nombre}\` no lleva \`export\`.`,
  );
  const logros = new Set<string>();
  if (bien && p.usa === "cuadrado") logros.add("abre");
  if (!bien && p.usa === "hipotenusa") logros.add("cierra");
  if (d.macro) logros.add("macro");
  return { ...m.capitulo(codigo), logros };
}
