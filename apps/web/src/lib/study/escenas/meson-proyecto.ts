export const FUENTES = ["main.cpp", "saludo.cpp"] as const;

export type PiezaId =
  | "nombre"
  | "lenguaje"
  | "version"
  | "meson-version"
  | "default-options"
  | "executable"
  | "objetivo"
  | "fuentes";

export interface Pieza {
  id: PiezaId;
  nombre: string;
  explica: string;
}

export const PIEZAS: readonly Pieza[] = [
  {
    id: "nombre",
    nombre: "El nombre",
    explica: "El nombre del proyecto. Meson lo repite al configurar.",
  },
  {
    id: "lenguaje",
    nombre: "Los lenguajes",
    explica:
      "'cpp' es C++ y 'c' es C. Con cada lenguaje, Meson busca su compilador.",
  },
  {
    id: "version",
    nombre: "La versión",
    explica: "La versión de tu proyecto, no la de Meson.",
  },
  {
    id: "meson-version",
    nombre: "La versión mínima de Meson",
    explica:
      "La mínima que acepta este archivo. Si tu Meson es más viejo, el error es claro.",
  },
  {
    id: "default-options",
    nombre: "Los valores iniciales",
    explica:
      "Dan valor a las opciones al crear el directorio. cpp_std=c++23 llega al compilador como -std=c++23.",
  },
  {
    id: "executable",
    nombre: "Un objetivo",
    explica:
      "Declara algo que se va a construir. Por cada fuente hay un comando de compilar, y uno más de enlazar.",
  },
  {
    id: "objetivo",
    nombre: "El nombre del programa",
    explica: "El primer argumento de executable es el nombre del programa.",
  },
  {
    id: "fuentes",
    nombre: "Las fuentes",
    explica:
      "La lista de lo que entra. saludo.hpp no aparece, y no es un olvido: el compilador informa de las cabeceras que abre.",
  },
];

export interface Trozo {
  texto: string;
  pieza?: PiezaId;
}

export const ARCHIVO: readonly (readonly Trozo[])[] = [
  [
    { texto: "project(" },
    { texto: "'saludo'", pieza: "nombre" },
    { texto: ", " },
    { texto: "'cpp'", pieza: "lenguaje" },
    { texto: "," },
  ],
  [
    { texto: "  " },
    { texto: "version: '0.1.0'", pieza: "version" },
    { texto: "," },
  ],
  [
    { texto: "  " },
    { texto: "meson_version: '>=1.3'", pieza: "meson-version" },
    { texto: "," },
  ],
  [
    { texto: "  " },
    { texto: "default_options: ['cpp_std=c++23']", pieza: "default-options" },
    { texto: ")" },
  ],
  [],
  [
    { texto: "executable", pieza: "executable" },
    { texto: "(" },
    { texto: "'saludo'", pieza: "objetivo" },
    { texto: ", " },
    { texto: "['main.cpp', 'saludo.cpp']", pieza: "fuentes" },
    { texto: ")" },
  ],
];

export const banderas = (std?: string) =>
  ["-Wall", "-Winvalid-pch", ...(std ? [`-std=${std}`] : []), "-O0", "-g"].join(
    " ",
  );

export const estandarDe = (b: string) => /-std=(\S+)/.exec(b)?.[1] ?? "propio";

export function comandosDe(fuentes: readonly string[]) {
  const total = fuentes.length + 1;
  return [
    ...fuentes.map(
      (f, i) => `[${i + 1}/${total}] Compiling C++ object saludo.p/${f}.o`,
    ),
    `[${total}/${total}] Linking target saludo`,
  ];
}

export interface Produce {
  rotulo: string;
  lineas: readonly string[];
}

export function produce(
  id: PiezaId,
  fuentes: readonly string[] = FUENTES,
  std: string | null = "c++23",
): Produce {
  switch (id) {
    case "nombre":
      return {
        rotulo: "Salida real de Meson 1.12.1",
        lineas: ["Project name: saludo"],
      };
    case "lenguaje":
      return {
        rotulo: "Salida real de Meson 1.12.1 en un Mac: en tu máquina cambia",
        lineas: [
          'C++ compiler for the host machine: c++ (clang 21.0.0 "Apple clang version 21.0.0 (clang-2100.4.1.1)")',
        ],
      };
    case "version":
      return {
        rotulo: "Salida real de Meson 1.12.1",
        lineas: ["Project version: 0.1.0"],
      };
    case "meson-version":
      return {
        rotulo: "Salida real de Meson 1.12.1 si el archivo pidiera '>=99.0'",
        lineas: [
          "meson.build:3:17: ERROR: Meson version is 1.12.1 but project requires >=99.0",
        ],
      };
    case "default-options":
      return {
        rotulo: "Banderas del compilador, de compile_commands.json real",
        lineas: [banderas(std ?? undefined)],
      };
    case "executable":
      return {
        rotulo: "Salida real de Ninja 1.13.2",
        lineas: comandosDe(fuentes),
      };
    case "objetivo":
      return {
        rotulo: "Salida real de Ninja 1.13.2",
        lineas: [
          comandosDe(fuentes).at(-1)!,
          "El programa queda en build/saludo",
        ],
      };
    case "fuentes":
      return {
        rotulo:
          "Salida real de Ninja 1.13.2: ninguna línea habla de saludo.hpp",
        lineas: comandosDe(fuentes),
      };
  }
}

export interface Entrada {
  nombre: string;
  explica: string;
  nace: "configurar" | "compilar";
}

export const ENTRADAS: readonly Entrada[] = [
  {
    nombre: ".gitignore",
    explica:
      "Lo escribe Meson con un * dentro: tu control de versiones no ve nada de build/.",
    nace: "configurar",
  },
  {
    nombre: "CACHEDIR.TAG",
    explica: "Una marca para que las copias de seguridad se salten la carpeta.",
    nace: "configurar",
  },
  {
    nombre: "build.ninja",
    explica: "Las reglas finales: el archivo que lee Ninja.",
    nace: "configurar",
  },
  {
    nombre: "compile_commands.json",
    explica: "El comando exacto de cada archivo, para los editores.",
    nace: "configurar",
  },
  {
    nombre: "meson-info/",
    explica: "Lo que Meson sabe de tu proyecto, en JSON.",
    nace: "configurar",
  },
  {
    nombre: "meson-logs/",
    explica: "Qué pasó al configurar y al probar.",
    nace: "configurar",
  },
  {
    nombre: "meson-private/",
    explica: "Su estado interno. No lo toques.",
    nace: "configurar",
  },
  {
    nombre: "saludo.p/",
    explica:
      "La carpeta de los objetos de saludo. Se crea al configurar y está vacía hasta compilar.",
    nace: "configurar",
  },
  {
    nombre: ".ninja_log",
    explica: "La memoria de Ninja: con qué comando hizo cada archivo.",
    nace: "compilar",
  },
  {
    nombre: ".ninja_deps",
    explica: "Las cabeceras que vio el compilador en cada objeto.",
    nace: "compilar",
  },
  {
    nombre: "saludo",
    explica: "Tu programa, el único archivo de aquí que ejecutas.",
    nace: "compilar",
  },
];

export const OBJETOS = FUENTES.map((f) => `${f}.o`);

export const alConfigurar = () =>
  ENTRADAS.filter((e) => e.nace === "configurar");
export const alCompilar = () => ENTRADAS.filter((e) => e.nace === "compilar");

export interface FilaArbol {
  texto: string;
  nueva?: boolean;
  apagada?: boolean;
  generada?: boolean;
}

export interface Panel {
  titulo: string;
  nota?: string;
  filas: readonly FilaArbol[];
  vacio?: string;
}

export interface Predice {
  opciones: readonly { id: string; etiqueta: string }[];
  respuesta: string;
  pista: string;
}

interface Base {
  texto: string;
  codigo: readonly string[];
  lineas: readonly number[];
  predice?: Predice;
  salida?: readonly string[];
  real?: boolean;
}

export type PasoProyecto = Base &
  (
    | {
        tipo: "piezas";
        foco?: PiezaId;
        fuentes: readonly string[];
        estandar: string | null;
      }
    | { tipo: "carpeta"; fase: "configurar" | "compilar" }
    | { tipo: "arbol"; paneles: readonly Panel[] }
  );

export type Capitulo = "piezas" | "carpeta" | "aparte" | "comodines";

const CODIGO_ARCHIVO = [
  "project('saludo', 'cpp',",
  "  version: '0.1.0',",
  "  meson_version: '>=1.3',",
  "  default_options: ['cpp_std=c++23'])",
  "",
  "executable('saludo', ['main.cpp', 'saludo.cpp'])",
];

const lineasDe = (id: PiezaId) =>
  ARCHIVO.flatMap((l, i) => (l.some((t) => t.pieza === id) ? [i] : []));

function guionPiezas(): PasoProyecto[] {
  const base = {
    tipo: "piezas",
    codigo: CODIGO_ARCHIVO,
    fuentes: FUENTES,
    estandar: "c++23",
  } as const;
  const dice = (id: PiezaId) => PIEZAS.find((p) => p.id === id)!.explica;
  return [
    {
      ...base,
      texto:
        "Este es todo el meson.build de un programa con dos fuentes. Señala una pieza y mira qué produce Meson con ella.",
      lineas: [0, 5],
    },
    {
      ...base,
      foco: "lenguaje",
      texto: `project va primero. Recibe el nombre y los lenguajes. ${dice("lenguaje")}`,
      lineas: lineasDe("lenguaje"),
    },
    {
      ...base,
      foco: "meson-version",
      texto: `Lo que lleva dos puntos es un argumento con nombre. ${dice("meson-version")}`,
      lineas: lineasDe("meson-version"),
    },
    {
      ...base,
      foco: "default-options",
      texto:
        "Sin default_options, el compilador no recibe ninguna bandera de estándar. ¿Qué estándar usa entonces?",
      lineas: lineasDe("default-options"),
      estandar: null,
      predice: {
        opciones: [
          { id: "propio", etiqueta: "El que traiga el compilador" },
          { id: "c++23", etiqueta: "C++23, el último" },
          { id: "error", etiqueta: "Ninguno: no compila" },
        ],
        respuesta: estandarDe(banderas()),
        pista: "Mira qué bandera falta en el comando.",
      },
    },
    {
      ...base,
      foco: "default-options",
      texto:
        "Con cpp_std=c++23 la bandera -std=c++23 aparece en el comando. Sin ella, el estándar cambia de un compilador a otro.",
      lineas: lineasDe("default-options"),
    },
    {
      ...base,
      foco: "executable",
      texto: `${dice("executable")} Aquí hay dos fuentes. ¿Cuántos comandos produce?`,
      lineas: lineasDe("executable"),
      predice: {
        opciones: ["2", "3", "4"].map((id) => ({ id, etiqueta: id })),
        respuesta: String(comandosDe(FUENTES).length),
        pista: "Cada fuente se compila. Después, hay que unirlas.",
      },
    },
    {
      ...base,
      foco: "fuentes",
      texto: `${dice("fuentes")} El nombre del programa es el primer argumento.`,
      lineas: lineasDe("fuentes"),
    },
  ];
}

function guionCarpeta(): PasoProyecto[] {
  const codigo = ["meson setup build", "meson compile -C build", "ls -A build"];
  const opciones = ["build.ninja", "compile_commands.json", "saludo"];
  return [
    {
      tipo: "carpeta",
      fase: "configurar",
      texto:
        "Esto deja meson setup dentro de build/. Todavía no hay programa. Toca un nombre para ver para qué sirve.",
      codigo,
      lineas: [0],
    },
    {
      tipo: "carpeta",
      fase: "configurar",
      texto:
        "Ahora compilas con meson compile -C build. ¿Cuál de estos nombres solo existe después de compilar?",
      codigo,
      lineas: [1],
      predice: {
        opciones: opciones.map((id) => ({ id, etiqueta: id })),
        respuesta: opciones.find(
          (o) => ENTRADAS.find((e) => e.nombre === o)!.nace === "compilar",
        )!,
        pista: "Una regla no es el programa.",
      },
    },
    {
      tipo: "carpeta",
      fase: "compilar",
      texto:
        "Aparece el programa, y con él la memoria de Ninja. Los objetos viven en saludo.p/. Lo demás ya estaba.",
      codigo,
      lineas: [1, 2],
    },
  ];
}

const FUENTES_SALUDO: FilaArbol[] = [
  { texto: "main.cpp" },
  { texto: "saludo.cpp" },
  { texto: "saludo.hpp" },
  { texto: "meson.build" },
];

function guionAparte(): PasoProyecto[] {
  const codigo = [
    "meson setup build",
    "meson compile -C build",
    "git status --short",
    "rm -rf build",
  ];
  const origen = (extra: readonly FilaArbol[] = []): Panel => ({
    titulo: "saludo/",
    nota: "tu código",
    filas: [...FUENTES_SALUDO, ...extra],
  });
  const generado: FilaArbol[] = [
    { texto: "build.ninja", generada: true },
    { texto: "saludo.p/", generada: true },
    { texto: "saludo", generada: true },
  ];
  const sinBuild: Panel = {
    titulo: "build/",
    vacio: "todavía no existe",
    filas: [],
  };
  return [
    {
      tipo: "arbol",
      texto: "El árbol de fuentes: cuatro archivos y nada más.",
      codigo,
      lineas: [],
      paneles: [origen(), sinBuild],
    },
    {
      tipo: "arbol",
      texto:
        "Configuras y compilas. Todo lo que se genera cae en build/. saludo/ solo ganó esa carpeta, y git no la ve.",
      codigo,
      lineas: [0, 1, 2],
      paneles: [
        origen([{ texto: "build/", nueva: true }]),
        { titulo: "build/", nota: "generado", filas: generado },
      ],
      salida: ["$ git status --short", "(sin salida)"],
      real: true,
    },
    {
      tipo: "arbol",
      texto:
        "Quieres empezar de cero y corres rm -rf build. ¿Qué queda en saludo/?",
      codigo,
      lineas: [3],
      paneles: [
        origen([{ texto: "build/", nueva: true }]),
        { titulo: "build/", nota: "generado", filas: generado },
      ],
      predice: {
        opciones: [
          { id: "cuatro", etiqueta: "Los cuatro archivos, y nada más" },
          { id: "objetos", etiqueta: "Hay que borrar los .o a mano" },
          { id: "nada", etiqueta: "Nada: se borró el proyecto" },
        ],
        respuesta: "cuatro",
        pista: "¿Dónde escribió Meson todo lo generado?",
      },
    },
    {
      tipo: "arbol",
      texto:
        "Borrar es seguro: build/ era todo lo generado. No hay regla de limpiar que pueda fallar.",
      codigo,
      lineas: [3],
      paneles: [origen(), sinBuild],
    },
    {
      tipo: "arbol",
      texto:
        "Con el Makefile de antes, los objetos caen junto al código. Hace falta una regla de limpiar, y que git los ignore a mano.",
      codigo: ["make", "git status --short"],
      lineas: [1],
      paneles: [
        {
          titulo: "saludo/",
          nota: "con un Makefile",
          filas: [
            { texto: "main.cpp" },
            { texto: "saludo.cpp" },
            { texto: "saludo.hpp" },
            { texto: "Makefile" },
            { texto: "main.o", generada: true, nueva: true },
            { texto: "saludo.o", generada: true, nueva: true },
            { texto: "app", generada: true, nueva: true },
          ],
        },
      ],
      salida: ["?? main.o", "?? saludo.o", "?? app"],
    },
  ];
}

export function ejecutar(fuentes: readonly string[]) {
  const comodin = fuentes.find((f) => f.includes("*"));
  if (comodin)
    return {
      error: `meson.build:6:0: ERROR: File ${comodin} does not exist.`,
    };
  return { comandos: comandosDe(fuentes) };
}

export const EN_LA_CARPETA = [
  "main.cpp",
  "saludo.cpp",
  "nuevo.cpp",
  "antiguo/formato.cpp",
] as const;

function guionComodines(): PasoProyecto[] {
  const codigo = [
    "executable('saludo', ['main.cpp', 'saludo.cpp'])",
    "",
    "# y si escribieras",
    "executable('saludo', '*.cpp')",
  ];
  const listadas = ["main.cpp", "saludo.cpp"];
  const carpeta = (): Panel => ({
    titulo: "saludo/",
    nota: "lo que hay en disco",
    filas: EN_LA_CARPETA.map((f) => ({
      texto: f,
      ...(listadas.includes(f) ? {} : { apagada: true }),
    })),
  });
  const lista = (): Panel => ({
    titulo: "meson.build",
    nota: "lo que escribiste",
    filas: listadas.map((texto) => ({ texto })),
  });
  const antes = ejecutar(listadas);
  const conComodin = ejecutar(["*.cpp"]);
  return [
    {
      tipo: "arbol",
      texto:
        "En la carpeta hay cuatro .cpp. Dos están en meson.build. nuevo.cpp lo creaste hoy, y antiguo/formato.cpp lo dejó un compañero.",
      codigo,
      lineas: [0],
      paneles: [carpeta(), lista()],
    },
    {
      tipo: "arbol",
      texto: "Configuras y compilas. ¿Qué archivos se compilan?",
      codigo,
      lineas: [0],
      paneles: [carpeta(), lista()],
      predice: {
        opciones: [
          { id: "lista", etiqueta: "Los dos de la lista" },
          { id: "todos", etiqueta: "Los cuatro de la carpeta" },
          { id: "nuevos", etiqueta: "Solo los que no están en la lista" },
        ],
        respuesta:
          antes.comandos!.length - 1 === listadas.length ? "lista" : "todos",
        pista: "Meson lee tu lista. ¿Mira la carpeta?",
      },
    },
    {
      tipo: "arbol",
      texto:
        "Solo los dos de la lista. Meson no mira la carpeta, y nuevo.cpp o antiguo/formato.cpp no entran por accidente.",
      codigo,
      lineas: [0],
      paneles: [carpeta(), lista()],
      salida: antes.comandos!,
      real: true,
    },
    {
      tipo: "arbol",
      texto:
        "Para no listar nada escribes *.cpp y que entren todos. ¿Qué responde Meson al configurar?",
      codigo,
      lineas: [3],
      paneles: [
        carpeta(),
        {
          titulo: "meson.build",
          nota: "lo que escribiste",
          filas: [{ texto: "*.cpp" }],
        },
      ],
      predice: {
        opciones: [
          { id: "todos", etiqueta: "Compila los cuatro" },
          { id: "raiz", etiqueta: "Compila los de la raíz" },
          { id: "error", etiqueta: "Se detiene con un error" },
        ],
        respuesta: conComodin.error ? "error" : "todos",
        pista: "En meson.build, cada fuente es un nombre de archivo.",
      },
    },
    {
      tipo: "arbol",
      texto:
        "Se detiene: no existe un archivo llamado *.cpp. Su lista de preguntas frecuentes lo explica: un comodín no puede ser fiable y rápido a la vez. Escribir cada fuente cuesta una línea, y deja dicho qué entra.",
      codigo,
      lineas: [3],
      paneles: [
        carpeta(),
        {
          titulo: "meson.build",
          nota: "lo que escribiste",
          filas: [{ texto: "*.cpp" }],
        },
      ],
      salida: [conComodin.error!],
      real: true,
    },
  ];
}

export function guion(capitulo: Capitulo): PasoProyecto[] {
  switch (capitulo) {
    case "piezas":
      return guionPiezas();
    case "carpeta":
      return guionCarpeta();
    case "aparte":
      return guionAparte();
    case "comodines":
      return guionComodines();
  }
}
