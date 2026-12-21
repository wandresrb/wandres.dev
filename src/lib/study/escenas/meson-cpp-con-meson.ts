export type Fase = "compilar" | "enlazar";

export type IdFallo =
  | "sin-inicializar"
  | "fuera-de-limites"
  | "tras-liberar"
  | "desborde"
  | "carrera"
  | "odr";

export type IdDefensa =
  | "std"
  | "w1"
  | "w2"
  | "w3"
  | "werror"
  | "asan"
  | "ubsan"
  | "tsan"
  | "lto"
  | "o0"
  | "o3"
  | "debug"
  | "ndebug"
  | "lundef";

export interface Defensa {
  id: IdDefensa;
  opcion: string;
  banderas: readonly string[];
  fases: readonly Fase[];
  da: string;
  caza?: readonly IdFallo[];
}

const COMPILAR: readonly Fase[] = ["compilar"];
const LAS_DOS: readonly Fase[] = ["compilar", "enlazar"];

export const DEFENSAS: readonly Defensa[] = [
  {
    id: "std",
    opcion: "cpp_std=c++23",
    banderas: ["-std=c++23"],
    fases: COMPILAR,
    da: "El código dice para qué estándar está escrito.",
  },
  {
    id: "w1",
    opcion: "warning_level=1",
    banderas: ["-Wall"],
    fases: COMPILAR,
    da: "Avisos.",
    caza: ["sin-inicializar"],
  },
  {
    id: "w2",
    opcion: "warning_level=2",
    banderas: ["-Wall", "-Wextra"],
    fases: COMPILAR,
    da: "Más avisos.",
    caza: ["sin-inicializar"],
  },
  {
    id: "w3",
    opcion: "warning_level=3",
    banderas: ["-Wall", "-Wextra", "-Wpedantic"],
    fases: COMPILAR,
    da: "El nivel de un proyecto serio.",
    caza: ["sin-inicializar"],
  },
  {
    id: "werror",
    opcion: "werror=true",
    banderas: ["-Werror"],
    fases: COMPILAR,
    da: "Un aviso detiene la compilación: no se acumulan.",
  },
  {
    id: "asan",
    opcion: "b_sanitize=address",
    banderas: ["address"],
    fases: LAS_DOS,
    da: "ASan: accesos fuera de límites y uso después de liberar.",
    caza: ["fuera-de-limites", "tras-liberar"],
  },
  {
    id: "ubsan",
    opcion: "b_sanitize=undefined",
    banderas: ["undefined"],
    fases: LAS_DOS,
    da: "UBSan: comportamiento indefinido, como desbordar un int.",
    caza: ["desborde"],
  },
  {
    id: "tsan",
    opcion: "b_sanitize=thread",
    banderas: ["thread"],
    fases: LAS_DOS,
    da: "TSan: carreras de datos.",
    caza: ["carrera"],
  },
  {
    id: "lto",
    opcion: "b_lto=true",
    banderas: ["-flto=auto"],
    fases: LAS_DOS,
    da: "El enlazador optimiza viendo todo el programa.",
  },
  {
    id: "o0",
    opcion: "optimization=0",
    banderas: ["-O0"],
    fases: COMPILAR,
    da: "Sin optimizar, para depurar.",
  },
  {
    id: "o3",
    opcion: "optimization=3",
    banderas: ["-O3"],
    fases: COMPILAR,
    da: "Lo que entregas al usuario.",
  },
  {
    id: "debug",
    opcion: "debug=true",
    banderas: ["-g"],
    fases: COMPILAR,
    da: "Información de depuración.",
  },
  {
    id: "ndebug",
    opcion: "b_ndebug=true",
    banderas: ["-DNDEBUG"],
    fases: COMPILAR,
    da: "Apaga assert. release no lo hace.",
  },
  {
    id: "lundef",
    opcion: "b_lundef=true",
    banderas: ["-Wl,--no-undefined"],
    fases: ["enlazar"],
    da: "Prohíbe símbolos sin definir al enlazar.",
  },
];

const SANITIZADORES: readonly IdDefensa[] = ["asan", "ubsan", "tsan"];
const defensa = (id: IdDefensa) => DEFENSAS.find((d) => d.id === id)!;

export interface Seleccion {
  activas: readonly IdDefensa[];
  cppArgs?: readonly string[];
  arreglados?: readonly IdFallo[];
}

export interface Linea {
  compilar: readonly string[];
  enlazar: readonly string[];
  faltan: readonly string[];
}

function banderas(s: Seleccion, f: Fase) {
  const lista: string[] = [];
  let sanitiza: string[] = [];
  for (const d of DEFENSAS) {
    if (!s.activas.includes(d.id) || !d.fases.includes(f)) continue;
    if (SANITIZADORES.includes(d.id)) sanitiza = [...sanitiza, ...d.banderas];
    else lista.push(...d.banderas);
  }
  if (sanitiza.length) lista.push(`-fsanitize=${sanitiza.join(",")}`);
  return lista;
}

export function linea(s: Seleccion): Linea {
  const args = s.cppArgs ?? [];
  const enlazar = banderas(s, "enlazar");
  return {
    compilar: [
      "c++",
      ...banderas(s, "compilar"),
      ...args,
      "-c",
      "main.cpp",
      "-o",
      "main.o",
    ],
    enlazar: ["c++", "main.o", "-o", "app", ...enlazar],
    faltan: args.filter(
      (a) => a.startsWith("-fsanitize") && !enlazar.includes(a),
    ),
  };
}

export function choque(s: Seleccion): string | undefined {
  return s.activas.includes("asan") && s.activas.includes("tsan")
    ? "ASan y TSan no se pueden combinar en un mismo binario."
    : undefined;
}

export interface FalloDe {
  id: IdFallo;
  nombre: string;
  linea: number;
}

export const PROGRAMA = [
  "int suma(const std::vector<int>& v) {  // v trae 3 valores",
  "  int total;",
  "  total += v[0];",
  "  return total + v[3];",
  "}",
  "",
  "int* p = new int(7);",
  "delete p;",
  "int leido = *p;",
  "",
  "int n = INT_MAX;",
  "n = n + 1;",
  "",
  "std::thread a(subir), b(subir);  // sin candado",
  "",
  "// a.cpp: struct Punto { float x; };",
  "// b.cpp: struct Punto { double x; };",
];

export const FALLOS: readonly FalloDe[] = [
  { id: "sin-inicializar", nombre: "Variable sin inicializar", linea: 2 },
  { id: "fuera-de-limites", nombre: "Acceso fuera del vector", linea: 3 },
  { id: "tras-liberar", nombre: "Uso después de liberar", linea: 8 },
  { id: "desborde", nombre: "int que se desborda", linea: 11 },
  { id: "carrera", nombre: "Carrera de datos", linea: 13 },
  { id: "odr", nombre: "Dos definiciones de Punto", linea: 16 },
];

export type EstadoFallo =
  "calla" | "aviso" | "error" | "cazado" | "quiza" | "arreglado" | "sin correr";

export interface Juicio {
  fallos: Record<IdFallo, EstadoFallo>;
  detenido?: "configurar" | Fase;
  motivo?: string;
}

export function juzgar(s: Seleccion): Juicio {
  const arreglados = s.arreglados ?? [];
  const activo = (f: IdFallo) => !arreglados.includes(f);
  const conAvisos = s.activas.some((a) =>
    defensa(a).caza?.includes("sin-inicializar"),
  );
  const paraEnCompilar =
    conAvisos && s.activas.includes("werror") && activo("sin-inicializar");
  const faltan = linea(s).faltan;
  const motivoChoque = choque(s);
  const detenido = motivoChoque
    ? ("configurar" as const)
    : paraEnCompilar
      ? ("compilar" as const)
      : faltan.length
        ? ("enlazar" as const)
        : undefined;
  const corre = detenido === undefined;
  const cazan = (f: IdFallo) =>
    DEFENSAS.some((d) => s.activas.includes(d.id) && d.caza?.includes(f));
  const alCorrer = (f: IdFallo): EstadoFallo =>
    !activo(f)
      ? "arreglado"
      : detenido
        ? "sin correr"
        : cazan(f)
          ? "cazado"
          : "calla";
  const inicial: EstadoFallo = !activo("sin-inicializar")
    ? "arreglado"
    : detenido === "configurar"
      ? "sin correr"
      : !conAvisos
        ? "calla"
        : paraEnCompilar
          ? "error"
          : "aviso";
  return {
    fallos: {
      "sin-inicializar": inicial,
      "fuera-de-limites": alCorrer("fuera-de-limites"),
      "tras-liberar": alCorrer("tras-liberar"),
      desborde: alCorrer("desborde"),
      carrera: alCorrer("carrera"),
      odr: !corre
        ? "sin correr"
        : s.activas.includes("lto")
          ? "quiza"
          : "calla",
    },
    ...(detenido ? { detenido } : {}),
    ...(motivoChoque
      ? { motivo: motivoChoque }
      : paraEnCompilar
        ? { motivo: "Un aviso es un error: main.o no se escribe." }
        : faltan.length
          ? { motivo: "Faltan las funciones de ASan." }
          : {}),
  };
}

export interface Carpeta {
  id: string;
  para: string;
  seleccion: Seleccion;
}

const ARREGLADA: readonly IdFallo[] = ["sin-inicializar"];

export const CARPETAS: readonly Carpeta[] = [
  {
    id: "build/",
    para: "para trabajar",
    seleccion: { activas: ["std", "w3", "o0", "debug"] },
  },
  {
    id: "build-asan/",
    para: "para las pruebas",
    seleccion: { activas: ["std", "w3", "debug", "asan", "ubsan"] },
  },
  {
    id: "build-rel/",
    para: "para medir y publicar",
    seleccion: { activas: ["std", "w3", "o3", "lto", "ndebug"] },
  },
];

export interface Pregunta {
  pregunta: string;
  opciones: readonly string[];
  respuesta: string;
  pista: string;
}

export interface PasoDefensas {
  texto: string;
  seleccion: Seleccion;
  nuevas: readonly IdDefensa[];
  lineas: readonly number[];
  carpeta?: string;
  codigo?: readonly string[];
  predice?: Pregunta;
}

export function cazador(s: Seleccion, f: IdFallo) {
  const NOMBRES: Partial<Record<IdDefensa, string>> = {
    asan: "ASan",
    ubsan: "UBSan",
    tsan: "TSan",
  };
  return DEFENSAS.flatMap((d) =>
    s.activas.includes(d.id) && d.caza?.includes(f) && NOMBRES[d.id]
      ? [NOMBRES[d.id]!]
      : [],
  )[0];
}

const nombre = (f: IdFallo) => FALLOS.find((x) => x.id === f)!.nombre;
const lineaDe = (f: IdFallo) => FALLOS.find((x) => x.id === f)!.linea;
const LINEAS = (fs: readonly IdFallo[]) => fs.map(lineaDe);

export function guionDefensas(): PasoDefensas[] {
  const fix = { arreglados: ARREGLADA };
  const asan: readonly IdDefensa[] = ["std", "w3", "werror", "asan"];
  const antes = juzgar({ activas: asan, ...fix }).fallos;
  const despues = juzgar({ activas: [...asan, "ubsan"], ...fix }).fallos;
  const ganado = FALLOS.find((f) => antes[f.id] !== despues[f.id])!.id;
  const silenciosos = FALLOS.filter(
    (f) => antes[f.id] === "calla" && f.id !== "odr" && f.id !== "carrera",
  );
  return [
    {
      texto:
        "Este programa tiene seis fallos, y compila sin una queja. Abajo está cada fallo, y arriba las dos líneas que corren: una compila, otra enlaza. Sin defensas, las dos son cortas.",
      seleccion: { activas: [] },
      nuevas: [],
      lineas: [],
    },
    {
      texto:
        "cpp_std=c++23 y warning_level=3. Dos opciones de Meson, cuatro banderas, y todas en la línea de compilar. El compilador sospecha de la variable sin inicializar, pero solo avisa.",
      seleccion: { activas: ["std", "w3"] },
      nuevas: ["std", "w3"],
      lineas: LINEAS(["sin-inicializar"]),
    },
    {
      texto:
        "werror=true convierte el aviso en error. Ya no compila, y por eso los avisos no se acumulan.",
      seleccion: { activas: ["std", "w3", "werror"] },
      nuevas: ["werror"],
      lineas: LINEAS(["sin-inicializar"]),
    },
    {
      texto: "Arreglas la línea: int total = 0. Vuelve a compilar.",
      seleccion: { activas: ["std", "w3", "werror"], ...fix },
      nuevas: [],
      lineas: [1],
    },
    {
      texto:
        "Los otros fallos no se ven al compilar: hay que mirar el programa mientras corre. Un sanitizador es código que el compilador añade para vigilarlo, y necesita su biblioteca al enlazar.",
      seleccion: { activas: ["std", "w3", "werror"], ...fix },
      nuevas: [],
      lineas: [],
      predice: {
        pregunta: "Activas b_sanitize=address. ¿A qué línea llega la bandera?",
        opciones: ["Solo a compilar", "Solo a enlazar", "las dos"],
        respuesta:
          defensa("asan").fases.length === 2
            ? "las dos"
            : defensa("asan").fases[0] === "compilar"
              ? "Solo a compilar"
              : "Solo a enlazar",
        pista: "Los objetos llaman a funciones de ASan. Alguien debe traerlas.",
      },
    },
    {
      texto:
        "A las dos. Corres las pruebas, y ASan caza el acceso fuera del vector y el uso después de liberar.",
      seleccion: { activas: asan, ...fix },
      nuevas: ["asan"],
      lineas: LINEAS(["fuera-de-limites", "tras-liberar"]),
    },
    {
      texto: "ASan no mira la aritmética, y ahí sigue callado otro fallo.",
      seleccion: { activas: asan, ...fix },
      nuevas: [],
      lineas: [],
      predice: {
        pregunta: "Añades undefined a b_sanitize. ¿Qué fallo cae ahora?",
        opciones: [
          ...silenciosos.map((f) => f.nombre),
          nombre("carrera"),
          nombre("odr"),
        ],
        respuesta: nombre(ganado),
        pista: "UBSan vigila el comportamiento indefinido.",
      },
    },
    {
      texto:
        "UBSan caza el int que se desborda. Las dos palabras van en una sola bandera: -fsanitize=address,undefined.",
      seleccion: { activas: [...asan, "ubsan"], ...fix },
      nuevas: ["ubsan"],
      lineas: LINEAS(["desborde"]),
    },
    {
      texto:
        "Dos fallos siguen. Con b_lto=true, el enlazador ve todo el programa, y a veces revela definiciones que no coincidían: eso no es una garantía. -flto=auto llega a las dos líneas. La carrera necesita TSan, y lo verás enseguida.",
      seleccion: { activas: [...asan, "ubsan", "lto"], ...fix },
      nuevas: ["lto"],
      lineas: LINEAS(["odr"]),
    },
  ];
}

export function guionEnlace(): PasoDefensas[] {
  const mal: Seleccion = { activas: [], cppArgs: ["-fsanitize=address"] };
  const faseFallo = juzgar(mal).detenido;
  const pegado = [
    "executable('app', 'main.cpp',",
    "  cpp_args: ['-fsanitize=address'])",
  ];
  const opcion = [
    "executable('app', 'main.cpp')",
    "",
    "# al configurar:",
    "meson setup build-asan -Db_sanitize=address",
  ];
  return [
    {
      texto:
        "Quieres ASan y lo pegas donde parece lógico: executable('app', 'main.cpp', cpp_args: ['-fsanitize=address']). Mira las dos líneas antes de correr.",
      seleccion: { activas: [] },
      nuevas: [],
      lineas: [],
      codigo: pegado,
      predice: {
        pregunta: "¿Cuándo falla este build?",
        opciones: ["Al compilar", "Al enlazar", "Al correr", "No falla"],
        respuesta: faseFallo === "enlazar" ? "Al enlazar" : "Al compilar",
        pista: "cpp_args solo llega al compilador.",
      },
    },
    {
      texto:
        "main.o compila bien, y llama a funciones de ASan. Pero la bandera no llegó al enlazador, que no sabe de dónde sacarlas. El enlace falla.",
      seleccion: mal,
      nuevas: [],
      lineas: [1],
      codigo: pegado,
    },
    {
      texto:
        "b_sanitize pasa la bandera a las dos fases. Es la misma palabra, en un sitio que sabe a quién le toca.",
      seleccion: { activas: ["asan"] },
      nuevas: ["asan"],
      lineas: [3],
      codigo: opcion,
    },
  ];
}

export function guionCarpetas(): PasoDefensas[] {
  const [trabajo, asan, rel] = CARPETAS as [Carpeta, Carpeta, Carpeta];
  const conTsan: Seleccion = {
    activas: [...asan.seleccion.activas, "tsan"],
    arreglados: ARREGLADA,
  };
  const paso = (c: Carpeta, texto: string): PasoDefensas => ({
    texto,
    seleccion: { ...c.seleccion, arreglados: ARREGLADA },
    nuevas: [],
    lineas: [],
    carpeta: c.id,
  });
  return [
    paso(
      trabajo,
      "Una carpeta de build es una configuración entera, con sus objetos y su build.ninja. build/ es para trabajar: sin optimizar, con depuración.",
    ),
    paso(
      asan,
      "build-asan/ lleva los sanitizadores, para las pruebas. Compilar aquí no toca build/.",
    ),
    {
      ...paso(
        asan,
        "Todavía falta la carrera de datos, y TSan la caza. Lo más cómodo sería añadirlo aquí mismo.",
      ),
      predice: {
        pregunta:
          "Pones address, undefined y thread en build-asan/. ¿Qué pasa?",
        opciones: [
          "Caza los tres tipos de fallo",
          "No se puede: ASan y TSan no se combinan",
          "TSan reemplaza a ASan sin avisar",
        ],
        respuesta: choque(conTsan)
          ? "No se puede: ASan y TSan no se combinan"
          : "Caza los tres tipos de fallo",
        pista: "Piensa en un mismo binario vigilado por los dos a la vez.",
      },
    },
    {
      texto:
        "ASan y TSan no se pueden combinar en un mismo binario. Por eso cada uno merece su carpeta: si tu programa usa hilos, TSan va aparte.",
      seleccion: conTsan,
      nuevas: ["tsan"],
      lineas: LINEAS(["carrera"]),
      carpeta: asan.id,
    },
    paso(
      rel,
      "build-rel/ es lo que entregas: -O3, LTO, y assert apagado con b_ndebug. Tres carpetas, un solo código.",
    ),
  ];
}

export type EstadoCaja = "neutro" | "bien" | "aviso" | "mal" | "apagado";

export interface Caja {
  id: string;
  titulo: string;
  valor: string;
  nota?: string;
  estado: EstadoCaja;
  grupo?: number;
}

export interface PasoTablero {
  texto: string;
  cabecera: string;
  cajas: readonly Caja[];
  codigo: readonly string[];
  lineas: readonly number[];
  rotulo: string;
  predice?: Pregunta;
}

const LEIDO = "Valores leídos de Meson 1.12.1 con GCC 13 y Clang 18.";

export const ocultar = (cajas: readonly Caja[], id: string): Caja[] =>
  cajas.map((c) =>
    c.id === id
      ? { id: c.id, titulo: c.titulo, valor: "?", estado: "neutro" }
      : c,
  );

const pregunta = (
  pregunta: string,
  opciones: readonly string[],
  respuesta: string,
  pista: string,
): Pregunta => {
  if (!opciones.includes(respuesta))
    throw new Error(`la respuesta ${respuesta} no está entre las opciones`);
  return { pregunta, opciones, respuesta, pista };
};

export interface Compilador {
  id: string;
  nombre: string;
  familia: "gcc" | "clang" | "msvc";
  estandares: readonly string[];
}

const HASTA_20 = ["c++11", "c++14", "c++17", "c++20"];

export const COMPILADORES: readonly Compilador[] = [
  { id: "gcc10", nombre: "GCC 10", familia: "gcc", estandares: HASTA_20 },
  {
    id: "gcc13",
    nombre: "GCC 13",
    familia: "gcc",
    estandares: [...HASTA_20, "c++23"],
  },
  {
    id: "clang18",
    nombre: "Clang 18",
    familia: "clang",
    estandares: [...HASTA_20, "c++23", "c++26"],
  },
  {
    id: "msvc",
    nombre: "MSVC 19.40",
    familia: "msvc",
    estandares: [
      "c++14",
      "c++17",
      "c++20",
      "c++latest",
      "vc++17",
      "vc++20",
      "vc++latest",
    ],
  },
];

export interface Eleccion {
  valor?: string;
  banderas: readonly string[];
}

const acepta = (c: Compilador, v: string) =>
  c.estandares.includes(v) ||
  (c.familia !== "msvc" &&
    v.startsWith("gnu++") &&
    c.estandares.includes(`c++${v.slice(5)}`));

export function elegirEstandar(c: Compilador, lista: string): Eleccion {
  const valor = lista.split(",").find((v) => acepta(c, v));
  if (!valor) return { banderas: [] };
  if (c.familia !== "msvc") return { valor, banderas: [`-std=${valor}`] };
  const version = valor.replace(/^v?c\+\+/, "");
  return {
    valor,
    banderas: [
      `/std:c++${version}`,
      ...(valor.startsWith("vc++") ? [] : ["/permissive-"]),
    ],
  };
}

function cajasEstandar(lista: string): Caja[] {
  return COMPILADORES.map((c) => {
    const e = elegirEstandar(c, lista);
    return {
      id: c.id,
      titulo: c.nombre,
      valor: e.valor ? e.banderas.join(" ") : "meson setup se detiene",
      nota: e.valor
        ? lista.includes(",") && e.valor !== lista.split(",")[0]
          ? `usa ${e.valor}, el respaldo`
          : `usa ${e.valor}`
        : "no admite ningún valor de la lista",
      estado: e.valor
        ? lista.includes(",") && e.valor !== lista.split(",")[0]
          ? "aviso"
          : "bien"
        : "mal",
    };
  });
}

const codigoEstandar = (lista: string) => [
  "project('texto-util', 'cpp',",
  `  default_options: ['cpp_std=${lista}'],`,
  ")",
];

const resumen = (c: Compilador, lista: string) => {
  const e = elegirEstandar(c, lista);
  return e.valor ? e.banderas.join(" ") : "Se detiene al configurar";
};

export function guionEstandar(): PasoTablero[] {
  const msvc = COMPILADORES[3]!;
  const rotulo = `${LEIDO} MSVC, según el código de Meson: aquí no corre.`;
  const paso = (texto: string, lista: string, predice?: Pregunta) => ({
    texto,
    cabecera: `cpp_std=${lista}`,
    cajas: cajasEstandar(lista),
    codigo: codigoEstandar(lista),
    lineas: [1],
    rotulo,
    ...(predice ? { predice } : {}),
  });
  return [
    {
      ...paso(
        "Cuatro compiladores y una línea. Antes de verlo: Meson guarda, para cada compilador, la lista de valores que entiende.",
        "c++23",
        pregunta(
          "¿Qué hace MSVC con cpp_std=c++23?",
          ["/std:c++23", "/std:c++latest", "Se detiene al configurar"],
          resumen(msvc, "c++23"),
          "Busca c++23 en la lista de MSVC.",
        ),
      ),
      cajas: COMPILADORES.map((c) => ({
        id: c.id,
        titulo: c.nombre,
        valor: "?",
        estado: "neutro" as const,
      })),
    },
    paso(
      "GCC 13 y Clang 18 reciben -std=c++23. GCC 10 no llega a C++23, y en Meson 1.12 MSVC tampoco tiene ese valor: la configuración se detiene en segundos, con el nombre del problema.",
      "c++23",
    ),
    paso(
      "gnu++23 pide además las extensiones de GCC. Solo GCC y Clang las entienden: atan el código a esos compiladores.",
      "gnu++23",
    ),
  ];
}

export function guionRespaldo(): PasoTablero[] {
  const gcc10 = COMPILADORES[0]!;
  const rotulo = `${LEIDO} MSVC, según el código de Meson: aquí no corre.`;
  const lista = "c++23,c++20";
  const paso = (texto: string, l: string, predice?: Pregunta) => ({
    texto,
    cabecera: `cpp_std=${l}`,
    cajas: cajasEstandar(l),
    codigo: codigoEstandar(l),
    lineas: [1],
    rotulo,
    ...(predice ? { predice } : {}),
  });
  return [
    {
      ...paso(
        "Desde Meson 1.3, cpp_std acepta una lista. Prueba de izquierda a derecha y usa el primer valor que el compilador admita.",
        "c++23",
        pregunta(
          `Pides ${lista}. ¿Qué recibe GCC 10?`,
          ["-std=c++23", "-std=c++20", "Se detiene al configurar"],
          resumen(gcc10, lista),
          "c++23 no está en su lista. ¿Y el siguiente?",
        ),
      ),
    },
    paso(
      "GCC 10 y MSVC caen al respaldo. El programa es el mismo, con menos comodidades donde hace falta.",
      lista,
    ),
    paso(
      "Solo es un error si ningún valor sirve. Pide c++26 y nada más, y solo Clang 18 configura.",
      "c++26",
    ),
  ];
}

export interface Objetivo {
  nombre: string;
  estandar?: string;
}

export function estandarDe(global: string, o: Objetivo) {
  return `-std=${o.estandar ?? global}`;
}

export function guionObjetivos(): PasoTablero[] {
  const global = "c++23";
  const antes: Objetivo[] = [
    { nombre: "heredado" },
    { nombre: "texto" },
    { nombre: "app" },
  ];
  const despues: Objetivo[] = [
    { nombre: "heredado", estandar: "c++20" },
    { nombre: "texto" },
    { nombre: "app" },
  ];
  const codigo = (con: boolean) => [
    "project('texto-util', 'cpp',",
    "  default_options: ['cpp_std=c++23', 'werror=true'])",
    "",
    "heredado = static_library('heredado', 'lib/heredado.cpp',",
    ...(con ? ["  override_options: ['cpp_std=c++20'],"] : []),
    ")",
    "texto = static_library('texto', 'lib/texto.cpp')",
    "executable('app', 'main.cpp', link_with: [heredado, texto])",
  ];
  const cajas = (os: Objetivo[], roto: boolean): Caja[] =>
    os.map((o) => ({
      id: o.nombre,
      titulo: o.nombre,
      valor: estandarDe(global, o),
      nota:
        o.nombre === "heredado"
          ? roto
            ? "aviso de obsoleto: con werror, error"
            : "compila"
          : "compila",
      estado:
        o.nombre === "heredado"
          ? roto
            ? "mal"
            : "aviso"
          : ("bien" as EstadoCaja),
    }));
  const objetivo = despues.find((o) => o.estandar)!;
  return [
    {
      texto:
        "heredado.cpp usa std::aligned_storage_t, que C++23 marca como obsoleto. Con avisos como errores, ese archivo ya no compila.",
      cabecera: "cpp_std=c++23",
      cajas: cajas(antes, true),
      codigo: codigo(false),
      lineas: [1, 3],
      rotulo:
        "Banderas leídas de build.ninja con Meson 1.12.1. El aviso es ilustrativo.",
      predice: pregunta(
        "Añades override_options: ['cpp_std=c++20'] a heredado. ¿Quién compila con -std=c++20?",
        ["Todo el proyecto", "Solo heredado", "heredado y app, que lo enlaza"],
        despues.filter((o) => o.estandar).length === 1
          ? `Solo ${objetivo.nombre}`
          : "Todo el proyecto",
        "La opción va dentro de un solo objetivo.",
      ),
    },
    {
      texto:
        "Solo heredado cambia. El resto sigue en C++23, y app los enlaza a los dos. Funciona mientras las cabeceras que comparten signifiquen lo mismo en los dos estándares.",
      cabecera: "override_options: ['cpp_std=c++20']",
      cajas: cajas(despues, false),
      codigo: codigo(true),
      lineas: [4],
      rotulo:
        "Banderas leídas de build.ninja con Meson 1.12.1. El aviso es ilustrativo.",
    },
  ];
}

export const AVISOS: Readonly<Record<string, readonly string[]>> = {
  "0": [],
  "1": ["-Wall", "-Winvalid-pch"],
  "2": ["-Wall", "-Winvalid-pch", "-Wextra"],
  "3": ["-Wall", "-Winvalid-pch", "-Wextra", "-Wpedantic"],
};

export const TODAS_GCC = 93;

export const NIVELES_AVISO = ["0", "1", "2", "3", "everything"] as const;

export function banderasAviso(nivel: string, familia: "gcc" | "clang") {
  if (nivel !== "everything") return AVISOS[nivel]!;
  return familia === "clang" ? ["-Weverything"] : [`${TODAS_GCC} banderas -W`];
}

export function guionAvisos(): PasoTablero[] {
  const nuevas = (n: number) => {
    const a = NIVELES_AVISO[n]!;
    const previo = n > 0 ? banderasAviso(NIVELES_AVISO[n - 1]!, "gcc") : [];
    return banderasAviso(a, "gcc").filter((b) => !previo.includes(b));
  };
  const cajas = (hasta: number): Caja[] =>
    NIVELES_AVISO.map((nivel, k) => ({
      id: nivel,
      titulo: `warning_level=${nivel}`,
      valor:
        k > hasta
          ? "?"
          : banderasAviso(nivel, "gcc").join(" ") || "nada: lo del compilador",
      ...(nivel === "1" ? { nota: "por defecto" } : {}),
      ...(nivel === "everything" && k <= hasta
        ? { nota: "en Clang: -Weverything" }
        : {}),
      estado:
        k > hasta
          ? "apagado"
          : k === hasta
            ? nivel === "everything"
              ? "aviso"
              : "bien"
            : "neutro",
    }));
  const codigo = (nivel: string) => [
    "project('texto-util', 'cpp',",
    `  default_options: ['warning_level=${nivel}'],`,
    ")",
  ];
  const paso = (
    texto: string,
    hasta: number,
    predice?: Pregunta,
  ): PasoTablero => ({
    texto,
    cabecera: `warning_level=${NIVELES_AVISO[hasta]}`,
    cajas: cajas(hasta),
    codigo: codigo(NIVELES_AVISO[hasta]!),
    lineas: [1],
    rotulo: "Banderas leídas de build.ninja con Meson 1.12.1 y GCC 13.",
    ...(predice ? { predice } : {}),
  });
  return [
    paso(
      "Un aviso es una sospecha fundada del compilador. warning_level=0 no añade nada: quedan los avisos que el compilador trae siempre.",
      0,
    ),
    paso(
      "El nivel 1, el de por defecto, añade -Wall. -Winvalid-pch avisa si una cabecera precompilada no sirve.",
      1,
    ),
    paso("El 2 añade -Wextra.", 2, {
      ...pregunta(
        "¿Qué añade el nivel 3 sobre el 2?",
        ["-Wpedantic", "-Weverything", "-Werror"],
        nuevas(3)[0]!,
        "-Werror no es un nivel: es otra opción.",
      ),
    }),
    paso(
      "-Wpedantic: avisa de lo que se aparta del estándar. Es el nivel de un proyecto serio.",
      3,
    ),
    paso(
      `everything enciende ${TODAS_GCC} banderas en GCC 13, algunas contradictorias. Sirve para explorar. Un proyecto se queda en 3: así un compilador nuevo no le rompe el build con una categoría de ayer.`,
      4,
    ),
  ];
}

export interface CasoWerror {
  werror: boolean;
  sistema: boolean;
  arreglado: boolean;
}

export function juzgarWerror(c: CasoWerror): Caja[] {
  const estado = (hay: boolean): EstadoCaja =>
    !hay ? "apagado" : c.werror ? "mal" : "aviso";
  const tuyo = !c.arreglado;
  const ajeno = !c.sistema;
  const para = c.werror && (tuyo || ajeno);
  const cuantos = [tuyo, ajeno].filter(Boolean).length;
  return [
    {
      id: "main",
      titulo: "main.cpp, tu código",
      valor: tuyo ? "variable sin usar" : "arreglado",
      nota: tuyo ? (c.werror ? "error" : "aviso") : "sin aviso",
      estado: tuyo ? estado(true) : "bien",
    },
    {
      id: "viejo",
      titulo: "third_party/viejo.hpp",
      valor: c.sistema ? "-isystem../third_party" : "-I../third_party",
      nota: ajeno
        ? c.werror
          ? "su aviso es error"
          : "aviso"
        : "sus avisos no cuentan",
      estado: ajeno ? estado(true) : "apagado",
    },
    {
      id: "build",
      titulo: "ninja",
      valor: para ? "FAILED: main.cpp.o" : "compila",
      nota: para
        ? "un aviso detuvo el build"
        : cuantos
          ? `${cuantos} aviso${cuantos > 1 ? "s" : ""}, y sigue`
          : "sin avisos",
      estado: para ? "mal" : cuantos ? "aviso" : "bien",
    },
  ];
}

export function guionWerror(): PasoTablero[] {
  const codigo = (c: CasoWerror) => [
    "tercero = include_directories('third_party'" +
      (c.sistema ? ", is_system: true)" : ")"),
    "executable('app', 'main.cpp',",
    "  include_directories: tercero)",
    "",
    `meson setup build${c.werror ? "-ci -Dwerror=true" : " -Dwarning_level=3"}`,
  ];
  const caso = (c: CasoWerror, texto: string, predice?: Pregunta) => ({
    texto,
    cabecera: c.werror ? "werror=true" : "werror=false",
    cajas: juzgarWerror(c),
    codigo: codigo(c),
    lineas: [c.sistema ? 0 : 4],
    rotulo:
      "Comprobado con Meson 1.12.1 y GCC 13: -Werror detiene el objeto, -isystem calla la cabecera.",
    ...(predice ? { predice } : {}),
  });
  const conSistema = juzgarWerror({
    werror: true,
    sistema: true,
    arreglado: false,
  }).find((k) => k.id === "viejo")!;
  return [
    caso(
      { werror: false, sistema: false, arreglado: false },
      "Dos avisos: uno tuyo y otro de una cabecera de terceros. El build sigue, y mañana serán cien. El aviso nuevo que importa se pierde entre ellos.",
    ),
    caso(
      { werror: true, sistema: false, arreglado: false },
      "werror=true: el primer aviso detiene el build. Es la única forma de que no se acumulen.",
      pregunta(
        "Marcas third_party con is_system: true. ¿Qué pasa con su aviso?",
        [
          "Sigue siendo un error",
          "Deja de contar",
          "Meson arregla la cabecera",
        ],
        conSistema.estado === "apagado"
          ? "Deja de contar"
          : "Sigue siendo un error",
        "Mira qué bandera recibe esa carpeta.",
      ),
    ),
    caso(
      { werror: true, sistema: true, arreglado: false },
      "La carpeta llega con -isystem, y el compilador no avisa por cabeceras del sistema. Queda tu aviso, que sí es tuyo.",
    ),
    caso(
      { werror: true, sistema: true, arreglado: true },
      "Lo arreglas, y compila. El costo: una versión nueva del compilador trae avisos nuevos, y quien compila tu biblioteca vería fallar su build por algo que no hizo. Por eso werror suele vivir en la carpeta de CI.",
    ),
  ];
}

export const ENTORNO_TEST: Readonly<Record<string, string>> = {
  ASAN_OPTIONS: "halt_on_error=1:abort_on_error=1:print_summary=1",
  UBSAN_OPTIONS:
    "halt_on_error=1:abort_on_error=1:print_summary=1:print_stacktrace=1",
  MSAN_OPTIONS:
    "halt_on_error=1:abort_on_error=1:print_summary=1:print_stacktrace=1",
};

export interface CasoSanitizar {
  como: "b_sanitize" | "cpp_args";
  via: "directo" | "meson test";
}

export interface Corrida {
  instrumentados: readonly string[];
  imprime: boolean;
  aborta: boolean;
  salida: string;
}

export function correrSanitizado(c: CasoSanitizar): Corrida {
  const instrumentados =
    c.como === "b_sanitize" ? ["main.o", "cola.o"] : ["main.o"];
  const ve = instrumentados.includes("cola.o");
  const entorno = c.via === "meson test" ? ENTORNO_TEST : {};
  const aborta = ve && /halt_on_error=1/.test(entorno.UBSAN_OPTIONS ?? "");
  return {
    instrumentados,
    imprime: ve,
    aborta,
    salida: aborta
      ? "FAIL: SIGABRT"
      : c.via === "directo"
        ? "sale con 0"
        : "OK",
  };
}

function cajasSanitizar(c: CasoSanitizar): Caja[] {
  const r = correrSanitizado(c);
  const objeto = (o: string, titulo: string): Caja => ({
    id: o,
    titulo,
    valor: r.instrumentados.includes(o)
      ? "-fsanitize=undefined"
      : "sin instrumentar",
    estado: r.instrumentados.includes(o) ? "bien" : "apagado",
  });
  return [
    objeto("main.o", "main.o, el programa"),
    objeto("cola.o", "cola.o, la biblioteca"),
    {
      id: "desborde",
      titulo: "desborde en cola.cpp",
      valor: r.imprime
        ? "runtime error: signed integer overflow"
        : "nadie lo ve",
      nota: r.imprime ? (r.aborta ? "y aborta" : "lo imprime y sigue") : "",
      estado: r.imprime ? (r.aborta ? "bien" : "aviso") : "mal",
    },
    {
      id: "salida",
      titulo: c.via === "directo" ? "./app" : "meson test",
      valor: r.salida,
      ...(c.via === "meson test"
        ? { nota: "UBSAN_OPTIONS=halt_on_error=1:…" }
        : {}),
      estado: r.aborta ? "bien" : r.imprime ? "aviso" : "mal",
    },
  ];
}

export function guionSanitizar(): PasoTablero[] {
  const rotulo =
    "Comprobado con Meson 1.12.1 y GCC 13: salidas y entorno leídos de meson test.";
  const pegado = [
    "cola = static_library('cola', 'cola.cpp')",
    "app = executable('app', 'main.cpp', link_with: cola,",
    "  cpp_args: '-fsanitize=undefined',",
    "  link_args: '-fsanitize=undefined')",
    "test('app', app)",
  ];
  const opcion = [
    "cola = static_library('cola', 'cola.cpp')",
    "app = executable('app', 'main.cpp', link_with: cola)",
    "test('app', app)",
    "",
    "meson setup build-asan -Db_sanitize=undefined",
  ];
  const directo = correrSanitizado({ como: "b_sanitize", via: "directo" });
  const conTest = correrSanitizado({ como: "b_sanitize", via: "meson test" });
  return [
    {
      texto:
        "Un int se desborda dentro de la biblioteca. Pegas UBSan solo en el programa, en sus dos líneas. Enlaza bien, y aun así nadie lo ve: cola.o no se compiló vigilado.",
      cabecera: "cpp_args: '-fsanitize=undefined'",
      cajas: cajasSanitizar({ como: "cpp_args", via: "meson test" }),
      codigo: pegado,
      lineas: [2, 3],
      rotulo,
    },
    {
      texto:
        "b_sanitize llega a todos los objetivos. Corres el programa a mano: UBSan imprime el error.",
      cabecera: "b_sanitize=undefined",
      cajas: ocultar(
        cajasSanitizar({ como: "b_sanitize", via: "directo" }),
        "salida",
      ),
      codigo: opcion,
      lineas: [4],
      rotulo,
      predice: pregunta(
        "¿Con qué código sale ./app?",
        ["0", "1", "Lo mata una señal"],
        directo.aborta ? "Lo mata una señal" : "0",
        "Por defecto UBSan informa y deja seguir.",
      ),
    },
    {
      texto: "Sale con 0: una prueba que solo mirara la salida pasaría.",
      cabecera: "b_sanitize=undefined",
      cajas: cajasSanitizar({ como: "b_sanitize", via: "directo" }),
      codigo: opcion,
      lineas: [4],
      rotulo,
      predice: pregunta(
        "Ahora con meson test. ¿Qué resultado da?",
        ["OK", "FAIL"],
        conTest.aborta ? "FAIL" : "OK",
        "meson test prepara el entorno antes de correr la prueba.",
      ),
    },
    {
      texto:
        "FAIL. meson test fija ASAN_OPTIONS, UBSAN_OPTIONS y MSAN_OPTIONS con halt_on_error=1: el primer fallo aborta y la prueba cae.",
      cabecera: "b_sanitize=undefined",
      cajas: cajasSanitizar({ como: "b_sanitize", via: "meson test" }),
      codigo: [...Object.entries(ENTORNO_TEST).map(([k, v]) => `${k}=${v}`)],
      lineas: [1],
      rotulo,
    },
  ];
}

export const TIPOS: readonly {
  id: string;
  debug: boolean;
  optimizacion: string;
}[] = [
  { id: "plain", debug: false, optimizacion: "plain" },
  { id: "debug", debug: true, optimizacion: "0" },
  { id: "debugoptimized", debug: true, optimizacion: "2" },
  { id: "release", debug: false, optimizacion: "3" },
  { id: "minsize", debug: true, optimizacion: "s" },
];

export type Ndebug = "false" | "true" | "if-release";

export function compilarTipo(tipo: string, ndebug: Ndebug) {
  const t = TIPOS.find((x) => x.id === tipo)!;
  const apaga =
    ndebug === "true" || (ndebug === "if-release" && tipo === "release");
  return {
    banderas: [
      apaga ? "-DNDEBUG" : "-D_GLIBCXX_ASSERTIONS=1",
      ...(t.optimizacion === "plain" ? [] : [`-O${t.optimizacion}`]),
      ...(t.debug ? ["-g"] : []),
    ],
    assert: !apaga,
  };
}

function cajasTipos(ndebug: Ndebug, ocultaRelease = false): Caja[] {
  return TIPOS.map((t) => {
    const c = compilarTipo(t.id, ndebug);
    const oculto = ocultaRelease && t.id === "release";
    return {
      id: t.id,
      titulo: t.id,
      valor: oculto ? "?" : c.banderas.join(" "),
      nota: oculto ? "" : c.assert ? "assert activo" : "assert apagado",
      estado: oculto ? "neutro" : c.assert ? "neutro" : "bien",
    };
  });
}

export function guionOptimizar(): PasoTablero[] {
  const rotulo = "Banderas leídas de build.ninja con Meson 1.12.1 y GCC 13.";
  const codigo = (n: Ndebug) => [
    "project('texto-util', 'cpp',",
    `  default_options: ['b_ndebug=${n}'],`,
    ")",
    "",
    "assert(indice < tamano)",
  ];
  const release = compilarTipo("release", "false");
  return [
    {
      texto:
        "Cada buildtype resume debug y optimization. Mira las banderas: -O y -g salen de ahí. b_ndebug vale false por defecto.",
      cabecera: "b_ndebug=false",
      cajas: cajasTipos("false", true),
      codigo: codigo("false"),
      lineas: [1],
      rotulo,
      predice: pregunta(
        "En release, ¿se comprueba el assert?",
        ["Sí, sigue activo", "No, release lo apaga"],
        release.assert ? "Sí, sigue activo" : "No, release lo apaga",
        "release decide -O y -g. ¿Quién define NDEBUG?",
      ),
    },
    {
      texto:
        "Sigue activo: release no define NDEBUG. Poner debug en falso tampoco. Meson incluso añade -D_GLIBCXX_ASSERTIONS=1, que vigila los vectores de la biblioteca estándar.",
      cabecera: "b_ndebug=false",
      cajas: cajasTipos("false"),
      codigo: codigo("false"),
      lineas: [4],
      rotulo,
    },
    {
      texto:
        "b_ndebug=if-release: las aserciones se apagan solo en release. Es lo que casi todo proyecto quiere.",
      cabecera: "b_ndebug=if-release",
      cajas: cajasTipos("if-release"),
      codigo: codigo("if-release"),
      lineas: [1],
      rotulo,
    },
  ];
}

export function banderaLto(
  familia: "gcc" | "clang",
  modo: "default" | "thin" = "default",
  hilos = 0,
) {
  if (familia === "clang") return modo === "thin" ? "-flto=thin" : "-flto";
  return hilos > 0 ? `-flto=${hilos}` : "-flto=auto";
}

function cajasLto(
  lto: boolean,
  familia: "gcc" | "clang",
  modo: "default" | "thin",
): Caja[] {
  const b = banderaLto(familia, modo);
  return [
    {
      id: "a",
      titulo: "a.o",
      valor: lto ? "representación intermedia" : "código máquina",
      nota: lto ? b : "llama a escala() de b.o",
      estado: lto ? "bien" : "neutro",
    },
    {
      id: "b",
      titulo: "b.o",
      valor: lto ? "representación intermedia" : "código máquina",
      nota: lto ? b : "escala() es pequeña",
      estado: lto ? "bien" : "neutro",
    },
    {
      id: "enlace",
      titulo: "enlazador",
      valor: lto ? "optimiza todo el programa" : "solo une los objetos",
      nota: lto ? "puede integrar escala() en a" : "la llamada se queda",
      estado: lto ? "bien" : "aviso",
    },
    {
      id: "bandera",
      titulo: familia === "gcc" ? "GCC 13" : "Clang 18",
      valor: lto ? b : "sin -flto",
      nota: modo === "thin" ? "b_lto_mode=thin" : "b_lto=true",
      estado: lto ? "bien" : "apagado",
    },
  ];
}

export function guionLto(): PasoTablero[] {
  const rotulo =
    "Banderas leídas de build.ninja con Meson 1.12.1. Lo que guarda cada objeto es el modelo.";
  const codigo = (extra: string) => [
    `meson setup build-rel --buildtype=release \\`,
    `  -Db_ndebug=if-release -Db_lto=true${extra}`,
  ];
  return [
    {
      texto:
        "Sin LTO, cada .cpp se compila solo. Cuando el compilador trabaja en a.cpp no ve b.cpp, y no puede integrar una función de un archivo en otro.",
      cabecera: "b_lto=false",
      cajas: cajasLto(false, "gcc", "default"),
      codigo: ["meson setup build"],
      lineas: [0],
      rotulo,
    },
    {
      texto:
        "Con b_lto=true los objetos guardan una representación intermedia, y el enlazador hace la optimización final viendo todo. Cuesta tiempo de enlace y memoria.",
      cabecera: "b_lto=true",
      cajas: cajasLto(true, "gcc", "default"),
      codigo: codigo(""),
      lineas: [1],
      rotulo,
      predice: pregunta(
        "Añades b_lto_mode=thin, la variante ThinLTO. Con GCC 13, ¿qué bandera queda?",
        ["-flto=thin", "-flto=auto", "Error al configurar"],
        banderaLto("gcc", "thin"),
        "ThinLTO es una técnica de Clang.",
      ),
    },
    {
      texto:
        "GCC no tiene ThinLTO: Meson deja -flto=auto. Con Clang 18, la misma opción da -flto=thin, que reparte el trabajo entre hilos.",
      cabecera: "b_lto_mode=thin",
      cajas: cajasLto(true, "clang", "thin"),
      codigo: codigo(" -Db_lto_mode=thin"),
      lineas: [1],
      rotulo,
    },
  ];
}

export interface Entrada {
  archivo: string;
  contenido: string;
  banderas: string;
}

export function conCache(cache: Set<string>, entradas: readonly Entrada[]) {
  return entradas.map((e) => {
    const clave = `${e.archivo}|${e.contenido}|${e.banderas}`;
    const acierta = cache.has(clave);
    cache.add(clave);
    return { archivo: e.archivo, acierta };
  });
}

export function guionCache(): PasoTablero[] {
  const archivos = ["main.cpp", "texto.cpp", "red.cpp"];
  const entradas = (
    cambio: Partial<Record<string, string>>,
    banderas = "-O0 -g",
  ) =>
    archivos.map((archivo) => ({
      archivo,
      contenido: cambio[archivo] ?? "v1",
      banderas,
    }));
  const cache = new Set<string>();
  const ronda = (es: Entrada[]) =>
    conCache(cache, es).map((r): Caja => ({
      id: r.archivo,
      titulo: r.archivo,
      valor: r.acierta ? "de la caché" : "compila",
      estado: r.acierta ? "bien" : "neutro",
    }));
  const primera = ronda(entradas({}));
  const limpia = ronda(entradas({}));
  const editada = ronda(entradas({ "texto.cpp": "v2" }));
  const release = ronda(entradas({ "texto.cpp": "v2" }, "-O3"));
  const aciertos = release.filter((c) => c.estado === "bien").length;
  const rotulo =
    "Ilustrativo: la regla de ccache como modelo. ccache no está instalado aquí.";
  const codigo = ["meson setup build", "ninja -C build"];
  return [
    {
      texto:
        "Si ccache o sccache están instalados, Meson los detecta al configurar. La primera vez, todo se compila, y cada resultado queda guardado.",
      cabecera: "ccache",
      cajas: primera,
      codigo,
      lineas: [1],
      rotulo,
    },
    {
      texto:
        "Borras build/ y configuras otra vez. Las mismas entradas, con las mismas banderas: todo sale de la caché.",
      cabecera: "rm -rf build",
      cajas: limpia,
      codigo,
      lineas: [0],
      rotulo,
    },
    {
      texto: "Editas texto.cpp: solo ese se compila.",
      cabecera: "texto.cpp editado",
      cajas: editada,
      codigo,
      lineas: [1],
      rotulo,
      predice: pregunta(
        "Configuras con --buildtype=release. ¿Cuántos salen de la caché?",
        ["0", "1", "3"],
        String(aciertos),
        "La caché guarda la entrada junto con sus banderas.",
      ),
    },
    {
      texto: `${aciertos === 0 ? "Ninguno" : aciertos}: las banderas cambiaron, y la caché no tiene esas entradas. Es la mejora con menos riesgo: nunca da un objeto distinto al que compilarías.`,
      cabecera: "--buildtype=release",
      cajas: release,
      codigo: [
        "meson setup build-rel --buildtype=release",
        "ninja -C build-rel",
      ],
      lineas: [0],
      rotulo,
    },
  ];
}

export function compilarConPch(pch: boolean, incluyeVector: boolean): Caja[] {
  const compila = pch || incluyeVector;
  return [
    {
      id: "pch",
      titulo: "pch/app_pch.hpp",
      valor: "#include <vector>",
      nota: pch ? "se compila una vez" : "no se usa",
      estado: pch ? "bien" : "apagado",
    },
    {
      id: "main",
      titulo: "main.cpp",
      valor: pch ? "-include app_pch.hpp" : "sin -include",
      nota: incluyeVector
        ? "incluye <vector>"
        : "usa std::vector sin incluirlo",
      estado: compila ? "bien" : "mal",
    },
    {
      id: "ninja",
      titulo: "ninja",
      valor: compila ? "compila" : "FAILED: main.cpp.o",
      estado: compila ? "bien" : "mal",
    },
  ];
}

export function guionPch(): PasoTablero[] {
  const rotulo = "Comprobado con Meson 1.12.1 y GCC 13.";
  const codigo = [
    "executable('app', 'main.cpp',",
    "  cpp_pch: 'pch/app_pch.hpp')",
  ];
  const sin = compilarConPch(false, false);
  return [
    {
      texto:
        "Una cabecera precompilada agrupa los include pesados, y el compilador la procesa una vez. Va sola en su carpeta: en la de las fuentes, meson setup se niega. Meson la mete con -include antes que nada.",
      cabecera: "cpp_pch",
      cajas: compilarConPch(true, false),
      codigo,
      lineas: [1],
      rotulo,
      predice: pregunta(
        "main.cpp usa std::vector y nunca incluyó <vector>. Con -Db_pch=false, ¿compila?",
        ["Sí", "No"],
        sin.find((c) => c.id === "ninja")!.estado === "bien" ? "Sí" : "No",
        "Sin la cabecera precompilada, nadie mete <vector>.",
      ),
    },
    {
      texto:
        "No compila. Por eso b_pch=false es útil: comprueba que cada archivo incluye lo que usa, sin depender de la cabecera precompilada.",
      cabecera: "b_pch=false",
      cajas: sin,
      codigo: [...codigo, "", "meson setup build-sin-pch -Db_pch=false"],
      lineas: [3],
      rotulo,
    },
  ];
}

export function gruposUnity(archivos: readonly string[], tamano: number) {
  const grupos: string[][] = [];
  archivos.forEach((a, k) => {
    if (k % tamano === 0) grupos.push([]);
    grupos.at(-1)!.push(a);
  });
  return grupos;
}

export function recompilaUnity(
  archivos: readonly string[],
  tamano: number,
  tocado: string,
) {
  return gruposUnity(archivos, tamano).find((g) => g.includes(tocado)) ?? [];
}

export const FUENTES_UNITY = [
  "main.cpp",
  "a.cpp",
  "b.cpp",
  "c.cpp",
  "d.cpp",
  "e.cpp",
  "f.cpp",
];

function cajasUnity(
  tamano: number | null,
  tocado?: string,
  chocan: readonly string[] = [],
): Caja[] {
  const grupos = tamano ? gruposUnity(FUENTES_UNITY, tamano) : [];
  const rehace = tocado
    ? tamano
      ? recompilaUnity(FUENTES_UNITY, tamano, tocado)
      : [tocado]
    : [];
  return FUENTES_UNITY.map((a) => {
    const g = grupos.findIndex((x) => x.includes(a));
    return {
      id: a,
      titulo: a,
      valor: tamano ? `app-unity${g}.cpp` : `${a}.o`,
      nota: chocan.includes(a)
        ? "static int ayuda() choca"
        : rehace.includes(a)
          ? "se compila otra vez"
          : "",
      estado: chocan.includes(a)
        ? "mal"
        : rehace.includes(a)
          ? "aviso"
          : "neutro",
      ...(tamano ? { grupo: g } : {}),
    };
  });
}

export function guionUnity(): PasoTablero[] {
  const rotulo =
    "Grupos y nombres leídos de Meson 1.12.1 (unity_size=4 por defecto).";
  const codigo = (t: number) => [
    "executable('app', 'main.cpp', 'a.cpp', 'b.cpp',",
    "  'c.cpp', 'd.cpp', 'e.cpp', 'f.cpp')",
    "",
    `meson setup build-ci -Dunity=on${t === 4 ? "" : ` -Dunity_size=${t}`}`,
  ];
  const rehace = recompilaUnity(FUENTES_UNITY, 4, "c.cpp").length;
  return [
    {
      texto:
        "Siete fuentes, siete unidades: cada .cpp vuelve a leer las mismas cabeceras.",
      cabecera: "unity=off",
      cajas: cajasUnity(null),
      codigo: codigo(4),
      lineas: [0, 1],
      rotulo,
    },
    {
      texto:
        "Con unity=on, Meson genera archivos que incluyen varios .cpp, de cuatro en cuatro, y compila cada uno como una unidad. Las cabeceras se leen una vez por grupo.",
      cabecera: "unity=on",
      cajas: cajasUnity(4),
      codigo: codigo(4),
      lineas: [3],
      rotulo,
      predice: pregunta(
        "Tocas c.cpp. ¿Cuántas fuentes se vuelven a compilar?",
        ["1", "4", "7"],
        String(rehace),
        "Se recompila la unidad entera de c.cpp.",
      ),
    },
    {
      texto: `${rehace}: todo su grupo. Por eso unity va bien en CI y en builds completos, y mal al programar.`,
      cabecera: "c.cpp editado",
      cajas: cajasUnity(4, "c.cpp"),
      codigo: codigo(4),
      lineas: [3],
      rotulo,
    },
    {
      texto:
        "a.cpp y b.cpp tienen cada uno su static int ayuda(). Por separado no se ven. En la misma unidad, son una redefinición, y el build falla.",
      cabecera: "unity=on",
      cajas: cajasUnity(4, undefined, ["a.cpp", "b.cpp"]),
      codigo: codigo(4),
      lineas: [0],
      rotulo,
    },
    {
      texto:
        "unity_size decide cuántos van por grupo. Un objetivo que no lo soporte se excluye con override_options: ['unity=off'].",
      cabecera: "unity_size=2",
      cajas: cajasUnity(2),
      codigo: codigo(2),
      lineas: [3],
      rotulo,
    },
  ];
}

export function buscarCompilacion(
  archivo: string,
  carpetas: readonly string[],
) {
  const partes = archivo.split("/").slice(0, -1);
  const mira: { donde: string; hay: boolean }[] = [];
  for (let k = partes.length; k >= 1; k -= 1) {
    const base = partes.slice(0, k).join("/");
    for (const donde of [base, `${base}/build`]) {
      const hay = carpetas.includes(donde);
      mira.push({ donde: `${donde}/`, hay });
      if (hay) return { mira, encontrado: `${donde}/` };
    }
  }
  return { mira, encontrado: undefined };
}

export function objetivosHerramientas(h: {
  clangFormat: boolean;
  clangTidy: boolean;
}) {
  return [
    ...(h.clangFormat ? ["clang-format", "clang-format-check"] : []),
    ...(h.clangTidy ? ["clang-tidy", "clang-tidy-fix"] : []),
  ];
}

function cajasClangd(carpetas: readonly string[]): Caja[] {
  const r = buscarCompilacion("proyecto/src/main.cpp", carpetas);
  return r.mira.map((m, k) => ({
    id: `${k}`,
    titulo: m.donde,
    valor: m.hay ? "compile_commands.json" : "no está",
    estado: m.hay ? "bien" : "apagado",
  }));
}

export function guionEditor(): PasoTablero[] {
  const rotulo =
    "compile_commands.json y los objetivos, comprobados con Meson 1.12.1. La búsqueda de clangd sigue su documentación.";
  const sinBuild = buscarCompilacion("proyecto/src/main.cpp", [
    "proyecto/build-asan",
  ]);
  const objetivos = objetivosHerramientas({
    clangFormat: true,
    clangTidy: true,
  });
  return [
    {
      texto:
        "clangd le da al editor autocompletado y avisos, y necesita las banderas de cada archivo. Meson deja compile_commands.json en la carpeta de build. Abres src/main.cpp, y clangd sube buscando.",
      cabecera: "meson setup build",
      cajas: cajasClangd(["proyecto/build"]),
      codigo: [
        "meson setup build",
        "",
        "# proyecto/build/compile_commands.json",
      ],
      lineas: [2],
      rotulo,
      predice: pregunta(
        "Tu única carpeta se llama build-asan/. ¿La encuentra clangd?",
        ["Sí", "No"],
        sinBuild.encontrado ? "Sí" : "No",
        "En cada carpeta, clangd mira además una subcarpeta llamada build.",
      ),
    },
    {
      texto:
        "No: build-asan/ no es un nombre que mire. Se arregla con un enlace simbólico o con --compile-commands-dir. Por eso conviene llamar build a la carpeta principal.",
      cabecera: "meson setup build-asan",
      cajas: cajasClangd(["proyecto/build-asan"]),
      codigo: ["meson setup build-asan", "ln -s build-asan build"],
      lineas: [1],
      rotulo,
    },
    {
      texto: `Con .clang-format y .clang-tidy en la raíz, y las herramientas instaladas, Ninja gana ${objetivos.length} objetivos. clang-format-check falla si algo está sin formatear: sirve en CI.`,
      cabecera: "ninja -C build <objetivo>",
      cajas: objetivos.map((o) => ({
        id: o,
        titulo: o,
        valor: o.endsWith("check")
          ? "falla si hay algo sin formatear"
          : o.endsWith("fix")
            ? "aplica los arreglos"
            : o === "clang-tidy"
              ? "análisis estático"
              : "reformatea el código",
        estado: "bien" as EstadoCaja,
      })),
      codigo: [
        "ninja -C build clang-format-check",
        "ninja -C build clang-tidy",
      ],
      lineas: [0],
      rotulo,
    },
  ];
}

export const GUIONES_TABLERO = {
  estandar: guionEstandar,
  respaldo: guionRespaldo,
  objetivos: guionObjetivos,
  avisos: guionAvisos,
  werror: guionWerror,
  sanitizar: guionSanitizar,
  optimizar: guionOptimizar,
  lto: guionLto,
  cache: guionCache,
  pch: guionPch,
  unity: guionUnity,
  editor: guionEditor,
} as const;

export type CapituloTablero = keyof typeof GUIONES_TABLERO;
