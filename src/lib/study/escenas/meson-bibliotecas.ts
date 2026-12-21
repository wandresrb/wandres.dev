import { GrafoBuild, type Archivo } from "./meson-grafo";
import { estadosDe, type Estado, type Flecha } from "./meson-ninja";

export interface Prediccion {
  opciones: readonly string[];
  respuesta: string;
  pista: string;
}

interface PasoComun {
  texto: string;
  lineas?: readonly number[];
  predice?: Prediccion;
}

export type Funcion = "static_library" | "shared_library";

export function arranca(f: Funcion, bibliotecaEnDisco: boolean) {
  return f === "static_library" || bibliotecaEnDisco;
}

export const MENSAJE_FALTA = (nombre: string) =>
  `error while loading shared libraries: ${nombre}: cannot open shared object file (ilustrativo)`;

export interface PasoTipos extends PasoComun {
  foco: Funcion | "ambos";
  borrada: boolean;
  corre: boolean;
  abierto?: boolean;
}

export const CODIGO_TIPOS = [
  "estatica = static_library('motor', 'motor.cpp')",
  "compartida = shared_library('motor', 'motor.cpp')",
  "executable('app_a', 'app.cpp', link_with: estatica)",
  "executable('app_b', 'app.cpp', link_with: compartida)",
];

export function guionTipos(): PasoTipos[] {
  const sin = (f: Funcion) => arranca(f, false);
  const quienFalla = (["static_library", "shared_library"] as const).filter(
    (f) => !sin(f),
  );
  const respuesta =
    quienFalla.length === 2
      ? "Los dos"
      : quienFalla[0] === "shared_library"
        ? "El de la compartida"
        : "El de la estática";
  return [
    {
      texto:
        "Dos programas iguales. app_a se enlaza con una biblioteca estática y app_b con una compartida. Las dos se llaman motor: Meson les pone el prefijo y la extensión de cada plataforma.",
      foco: "ambos",
      borrada: false,
      corre: false,
      lineas: [0, 1],
    },
    {
      texto:
        "Al enlazar, el enlazador copia dentro de app_a los objetos que necesita. Después de eso, libmotor.a ya no hace falta para correr.",
      foco: "static_library",
      borrada: false,
      corre: false,
      lineas: [0, 2],
    },
    {
      texto:
        "app_b guarda solo una referencia. El código sigue en libmotor, y se carga cuando el programa arranca.",
      foco: "shared_library",
      borrada: false,
      corre: false,
      lineas: [1, 3],
    },
    {
      texto:
        "Borras libmotor del disco y ejecutas los dos programas. ¿Cuál deja de arrancar?",
      foco: "ambos",
      borrada: true,
      corre: false,
      predice: {
        opciones: ["El de la estática", "El de la compartida", "Los dos"],
        respuesta,
        pista: "¿Cuál de los dos tiene el código dentro?",
      },
    },
    {
      texto:
        "Solo el que dejó el código fuera. Al instalar un programa con una compartida, hay que instalar también la biblioteca.",
      foco: "ambos",
      borrada: true,
      corre: true,
    },
    {
      texto:
        "Ahora tú. Borra y devuelve libmotor, y mira cuál arranca cada vez.",
      foco: "ambos",
      borrada: false,
      corre: true,
      abierto: true,
    },
  ];
}

export type Plataforma = "linux" | "macos";

export interface Versiones {
  version?: string;
  soversion?: string;
}

export interface NombresCompartida {
  real: string;
  enlaces: readonly (readonly [string, string])[];
}

const mayor = (v: string | undefined) => v?.split(".")[0];

export function soversionDe(v: Versiones): string | undefined {
  const s = v.soversion ?? (v.version ? mayor(v.version) : undefined);
  return s === "" ? undefined : s;
}

export function nombresCompartida(
  nombre: string,
  p: Plataforma,
  v: Versiones,
): NombresCompartida {
  const so = soversionDe(v);
  const base = p === "linux" ? `lib${nombre}.so` : `lib${nombre}.dylib`;
  if (!so) return { real: base, enlaces: [] };
  if (p === "macos") {
    const real = `lib${nombre}.${so}.dylib`;
    return { real, enlaces: [[base, real]] };
  }
  const real = v.version ? `${base}.${v.version}` : `${base}.${so}`;
  const porSo = `${base}.${so}`;
  if (real !== porSo)
    return {
      real,
      enlaces: [
        [porSo, real],
        [base, porSo],
      ],
    };
  return { real, enlaces: [[base, real]] };
}

export interface PasoVersion extends PasoComun {
  version: string | undefined;
  soversion: string | undefined;
  plataforma: Plataforma;
  abierto?: boolean;
}

export const codigoVersion = (v: Versiones) => [
  v.version === undefined && v.soversion === undefined
    ? "shared_library('motor', 'motor.cpp')"
    : "shared_library('motor', 'motor.cpp',",
  ...(v.version === undefined && v.soversion === undefined
    ? []
    : [
        ...(v.version === undefined ? [] : [`  version: '${v.version}',`]),
        ...(v.soversion === undefined
          ? []
          : [`  soversion: '${v.soversion}',`]),
        ")",
      ]),
];

export function guionVersion(): PasoVersion[] {
  const linux = (v: Versiones) => nombresCompartida("motor", "linux", v);
  const conVersion = linux({ version: "1.4.2" });
  const mac = nombresCompartida("motor", "macos", { version: "1.4.2" });
  return [
    {
      texto: `Sin números, el archivo es ${linux({}).real} y nada más.`,
      version: undefined,
      soversion: undefined,
      plataforma: "linux",
      lineas: [0],
    },
    {
      texto:
        "Con version: '1.4.2' el nombre cambia. soversion es la parte que dice si dos versiones se pueden cambiar entre sí sin recompilar el programa: el ABI. Si no la pones, Meson toma el primer número de version. ¿Qué enlace de compatibilidad aparece?",
      version: "1.4.2",
      soversion: undefined,
      plataforma: "linux",
      lineas: [1],
      predice: {
        opciones: ["libmotor.so.1", "libmotor.so.1.4", "libmotor.so.4"],
        respuesta: conVersion.enlaces[0]![0],
        pista: "Es el primer número de version.",
      },
    },
    {
      texto: `El archivo real es ${conVersion.real}. Dos nombres apuntan a él: ${conVersion.enlaces[0]![0]}, el que busca el programa al arrancar, y ${conVersion.enlaces[1]![0]}, el que usa el enlazador al compilar.`,
      version: "1.4.2",
      soversion: undefined,
      plataforma: "linux",
      lineas: [1],
    },
    {
      texto:
        "Cuando rompes el ABI, subes el soversion. El archivo cambia de nombre, y los programas viejos siguen buscando el de antes.",
      version: "2.0.0",
      soversion: "2",
      plataforma: "linux",
      lineas: [1, 2],
    },
    {
      texto: `En macOS el nombre del archivo solo lleva el número mayor: ${mac.real}, y ${mac.enlaces[0]![0]} apunta a él.`,
      version: "1.4.2",
      soversion: undefined,
      plataforma: "macos",
      lineas: [1],
    },
    {
      texto: "Ahora tú. Cambia los números y la plataforma.",
      version: "1.4.2",
      soversion: undefined,
      plataforma: "linux",
      abierto: true,
    },
  ];
}

export type DefaultLibrary = "shared" | "static" | "both";
export type Llamada = "library" | "static_library" | "shared_library";

export type Tipo = "estática" | "compartida";

export function produce(llamada: Llamada, d: DefaultLibrary): readonly Tipo[] {
  if (llamada === "static_library") return ["estática"];
  if (llamada === "shared_library") return ["compartida"];
  if (d === "both") return ["compartida", "estática"];
  return [d === "static" ? "estática" : "compartida"];
}

export const ARCHIVO_TIPO: Readonly<Record<Tipo, string>> = {
  estática: "libmotor.a",
  compartida: "libmotor.so",
};

export const CODIGO_LIBRARY = (l: Llamada, d: DefaultLibrary | undefined) => [
  `${l}('motor', 'motor.cpp')`,
  d === undefined
    ? "meson setup build"
    : `meson setup build -Ddefault_library=${d}`,
];

export interface PasoLibrary extends PasoComun {
  llamada: Llamada;
  defecto: DefaultLibrary | undefined;
  abierto?: boolean;
}

const efectivo = (d: DefaultLibrary | undefined): DefaultLibrary =>
  d ?? "shared";

export function guionLibrary(): PasoLibrary[] {
  const dime = (l: Llamada, d: DefaultLibrary | undefined) =>
    produce(l, efectivo(d)).join(" y ");
  return [
    {
      texto:
        "Una distribución de Linux quiere la biblioteca compartida. Quien hace un binario autosuficiente la quiere estática. library() no elige: deja la decisión a quien compila. Sin decir nada, ¿qué construye?",
      llamada: "library",
      defecto: undefined,
      lineas: [0, 1],
      predice: {
        opciones: ["estática", "compartida", "las dos"],
        respuesta:
          dime("library", undefined) === "compartida"
            ? "compartida"
            : "estática",
        pista: "Mucha gente espera lo contrario de lo que pasa.",
      },
    },
    {
      texto: `Sale ${dime("library", undefined)}: ese es el valor por defecto de default_library.`,
      llamada: "library",
      defecto: undefined,
      lineas: [0],
    },
    {
      texto:
        "-D da valor a una opción al configurar, sin tocar el meson.build. Con static, el mismo código da otra cosa.",
      llamada: "library",
      defecto: "static",
      lineas: [0, 1],
    },
    {
      texto: `Con both construye las dos: ${dime("library", "both")}. Útil para un paquete que ofrece las dos.`,
      llamada: "library",
      defecto: "both",
      lineas: [0, 1],
    },
    {
      texto:
        "Ahora la llamada es shared_library, y la opción sigue en static. ¿Qué construye?",
      llamada: "shared_library",
      defecto: "static",
      lineas: [0, 1],
      predice: {
        opciones: ["estática", "compartida"],
        respuesta:
          dime("shared_library", "static") === "compartida"
            ? "compartida"
            : "estática",
        pista: "¿Quién lee default_library?",
      },
    },
    {
      texto:
        "static_library y shared_library no miran la opción: fijaste el tipo en el código. Úsalas si una biblioteca interna nunca debe instalarse aparte. Para todo lo demás, library().",
      llamada: "shared_library",
      defecto: "static",
      lineas: [0],
    },
    {
      texto: "Combina la llamada y la opción, y mira qué se construye.",
      llamada: "library",
      defecto: "static",
      abierto: true,
    },
  ];
}

export interface Fuente {
  archivo: string;
  incluye: string;
}

export const ARBOL = [
  "meson.build",
  "app.cpp",
  "include/motor/motor.hpp",
  "src/motor.cpp",
  "src/interno.hpp",
] as const;

export const INCLUDES: readonly (Fuente & { objetivo: "app" | "motor" })[] = [
  { objetivo: "app", archivo: "app.cpp", incluye: "motor/motor.hpp" },
  { objetivo: "motor", archivo: "src/motor.cpp", incluye: "motor/motor.hpp" },
  { objetivo: "motor", archivo: "src/motor.cpp", incluye: "interno.hpp" },
];

export interface Busqueda {
  fuente: Fuente;
  carpetas: readonly string[];
  hallado: string | undefined;
}

const carpetaDe = (ruta: string) =>
  ruta.includes("/") ? ruta.slice(0, ruta.lastIndexOf("/")) : ".";
const unir = (c: string, r: string) => (c === "." ? r : `${c}/${r}`);

export function buscar(
  f: Fuente,
  incluyeCarpetas: readonly string[],
  implicitas = true,
): Busqueda {
  const carpetas = [
    carpetaDe(f.archivo),
    ...(implicitas ? ["."] : []),
    ...incluyeCarpetas,
  ].filter((c, k, todo) => todo.indexOf(c) === k);
  const hallado = carpetas
    .map((c) => unir(c, f.incluye))
    .find((ruta) => (ARBOL as readonly string[]).includes(ruta));
  return { fuente: f, carpetas, hallado };
}

export interface ConfigCabeceras {
  app: boolean;
  motor: boolean;
}

export function resolverCabeceras(c: ConfigCabeceras): Busqueda[] {
  return INCLUDES.map((i) => buscar(i, c[i.objetivo] ? ["include"] : []));
}

export interface PasoCabeceras extends PasoComun {
  config: ConfigCabeceras;
  ver: readonly number[];
  abierto?: boolean;
}

export function codigoCabeceras(c: ConfigCabeceras) {
  return [
    "inc = include_directories('include')",
    c.motor
      ? "motor = library('motor', 'src/motor.cpp', include_directories: inc)"
      : "motor = library('motor', 'src/motor.cpp')",
    c.app
      ? "executable('app', 'app.cpp', include_directories: inc,"
      : "executable('app', 'app.cpp',",
    "  link_with: motor)",
  ];
}

export function guionCabeceras(): PasoCabeceras[] {
  const nada: ConfigCabeceras = { app: false, motor: false };
  const soloApp: ConfigCabeceras = { app: true, motor: false };
  const ambos: ConfigCabeceras = { app: true, motor: true };
  const halla = (c: ConfigCabeceras, k: number) =>
    resolverCabeceras(c)[k]!.hallado !== undefined;
  return [
    {
      texto:
        'Las cabeceras públicas van en su propia carpeta. app.cpp escribe #include "motor/motor.hpp". El compilador mira junto a app.cpp, y ahí no está.',
      config: nada,
      ver: [0],
      lineas: [2, 3],
      predice: {
        opciones: ["La encuentra", "No la encuentra"],
        respuesta: halla(nada, 0) ? "La encuentra" : "No la encuentra",
        pista: "¿Hay motor/motor.hpp junto a app.cpp?",
      },
    },
    {
      texto:
        "Falla al compilar, con fatal error: 'motor/motor.hpp' file not found. A mano, la solución era -I include. En Meson es un objeto, y se pasa a quien lo necesite.",
      config: nada,
      ver: [0],
      lineas: [0, 2],
    },
    {
      texto:
        "include_directories('include') no cambia ninguna ruta global. Devuelve un objeto, y app lo recibe con include_directories: inc.",
      config: soloApp,
      ver: [0],
      lineas: [0, 2],
    },
    {
      texto:
        "motor.cpp incluye la misma cabecera, pero no pidió el objeto. ¿Compila?",
      config: soloApp,
      ver: [0, 1],
      lineas: [1],
      predice: {
        opciones: ["Compila", "No compila"],
        respuesta: halla(soloApp, 1) ? "Compila" : "No compila",
        pista: "Cada objetivo recibe solo lo que le pasas.",
      },
    },
    {
      texto:
        "No: cada objetivo busca con lo suyo. Y interno.hpp sí se encuentra: con comillas, el compilador mira primero junto al archivo que incluye. Por eso el primer proyecto no necesitó nada.",
      config: soloApp,
      ver: [0, 1, 2],
      lineas: [1],
    },
    {
      texto:
        "Lo que Meson añade solo, implicit_include_directories, son la carpeta de fuentes y la de build del objetivo. Sirve para #include <...> y para cabeceras generadas al compilar. La ruta de include_directories es relativa al meson.build que la escribe, y Meson la lleva de una carpeta a otra. Añade la ruta de fuentes y, si esa carpeta existe también en build/, la de build.",
      config: ambos,
      ver: [0, 1, 2],
      lineas: [0, 1, 2],
    },
    {
      texto: "Ahora tú. Da la ruta a quien la necesite.",
      config: nada,
      ver: [0, 1, 2],
      abierto: true,
    },
  ];
}

export type Fase = "compilar" | "enlazar" | "ejecutar";

export const FASES: readonly Fase[] = ["compilar", "enlazar", "ejecutar"];

export interface Fallo {
  id: string;
  codigo: readonly string[];
  fase: Fase;
  mensaje: string;
  arreglo: string;
}

export const FALLOS: readonly Fallo[] = [
  {
    id: "rutas",
    codigo: [
      "motor = static_library('motor', 'motor.cpp',",
      "  include_directories: inc)",
      "executable('app', 'app.cpp', link_with: motor)",
    ],
    fase: "compilar",
    mensaje: "app.cpp:1:10: fatal error: 'motor/motor.hpp' file not found",
    arreglo: "Pasa include_directories: inc también a app.",
  },
  {
    id: "enlace",
    codigo: [
      "motor = static_library('motor', 'tabla.cpp',",
      "  include_directories: inc)",
      "executable('app', 'app.cpp',",
      "  include_directories: inc, link_with: motor)",
    ],
    fase: "enlazar",
    mensaje: "undefined reference to `motor::area(int, int)'",
    arreglo:
      "Añade motor.cpp a la biblioteca: la declaración bastó para compilar, falta la definición.",
  },
  {
    id: "ejecucion",
    codigo: [
      "motor = shared_library('motor', 'motor.cpp',",
      "  version: '1', install: true)",
      "executable('app', 'app.cpp', link_with: motor)",
      "# se instala app, y libmotor.so no está en una ruta del sistema",
    ],
    fase: "ejecutar",
    mensaje:
      "error while loading shared libraries: libmotor.so.1: cannot open shared object file",
    arreglo:
      "Instala también la biblioteca, o déjala en una ruta donde el sistema la busque.",
  },
];

export function guionFallos(): (PasoComun & {
  fallo: Fallo;
  resuelto: boolean;
})[] {
  const nombreFase: Readonly<Record<Fase, string>> = {
    compilar: "Al compilar",
    enlazar: "Al enlazar",
    ejecutar: "Al ejecutar",
  };
  const opciones = FASES.map((f) => nombreFase[f]);
  const intro = [
    "Primer programa. Mira el meson.build y decide en qué fase cae.",
    "Segundo programa. La cabecera se encontraba. ¿En qué fase cae ahora?",
    "Tercer programa, y este compila y enlaza sin quejarse. ¿Cuándo se rompe?",
  ];
  return FALLOS.flatMap((f, k) => [
    {
      texto: intro[k]!,
      fallo: f,
      resuelto: false,
      lineas: [] as readonly number[],
      predice: {
        opciones,
        respuesta: nombreFase[f.fase],
        pista:
          f.fase === "compilar"
            ? "¿Se llegó a enlazar algo?"
            : f.fase === "enlazar"
              ? "El compilador ya aceptó cada archivo por separado."
              : "Piensa en dónde queda la biblioteca cuando el programa arranca.",
      },
    },
    {
      texto: `${nombreFase[f.fase]}. ${f.arreglo}`,
      fallo: f,
      resuelto: true,
      lineas: [] as readonly number[],
    },
  ]);
}

export interface Objeto {
  nombre: string;
  define: readonly string[];
  necesita: readonly string[];
  registra?: string;
}

export const BIBLIOTECA_FILTROS: readonly Objeto[] = [
  { nombre: "registro.o", define: ["filtros"], necesita: [] },
  { nombre: "gris.o", define: [], necesita: ["filtros"], registra: "gris" },
  {
    nombre: "desenfoque.o",
    define: [],
    necesita: ["filtros"],
    registra: "desenfoque",
  },
];

export type Enlace = "link_with" | "link_whole";

export function copiados(
  objetos: readonly Objeto[],
  enlace: Enlace,
  programaNecesita: readonly string[] = ["filtros"],
): readonly string[] {
  if (enlace === "link_whole") return objetos.map((o) => o.nombre);
  const tomados = new Set<string>();
  const pendientes = [...programaNecesita];
  let cambio = true;
  while (cambio) {
    cambio = false;
    for (const o of objetos) {
      if (tomados.has(o.nombre)) continue;
      if (o.define.some((s) => pendientes.includes(s))) {
        tomados.add(o.nombre);
        pendientes.push(...o.necesita);
        cambio = true;
      }
    }
  }
  return objetos.filter((o) => tomados.has(o.nombre)).map((o) => o.nombre);
}

export function registrados(
  objetos: readonly Objeto[],
  enlace: Enlace,
): readonly string[] {
  const dentro = copiados(objetos, enlace);
  return objetos
    .filter((o) => dentro.includes(o.nombre) && o.registra !== undefined)
    .map((o) => o.registra!);
}

export interface PasoWhole extends PasoComun {
  enlace: Enlace;
  resultado: boolean;
  abierto?: boolean;
}

export const CODIGO_WHOLE = (e: Enlace) => [
  "filtros = static_library('filtros',",
  "  'registro.cpp', 'gris.cpp', 'desenfoque.cpp')",
  `executable('app', 'app.cpp', ${e}: filtros)`,
];

export function guionWhole(): PasoWhole[] {
  const con = registrados(BIBLIOTECA_FILTROS, "link_with");
  const todo = registrados(BIBLIOTECA_FILTROS, "link_whole");
  return [
    {
      texto:
        "Una biblioteca de filtros. gris.cpp y desenfoque.cpp tienen un objeto global: al arrancar el programa, cada uno se apunta en una lista. Nadie llama a sus funciones.",
      enlace: "link_with",
      resultado: false,
      lineas: [0, 1],
    },
    {
      texto:
        "El programa solo llama a filtros(), que está en registro.o. ¿Cuántos filtros quedan registrados?",
      enlace: "link_with",
      resultado: false,
      lineas: [2],
      predice: {
        opciones: ["0", "1", "2"],
        respuesta: String(con.length),
        pista: "El enlazador copia lo que se necesita.",
      },
    },
    {
      texto: `Quedan ${con.length}. gris.o y desenfoque.o no definen nada que el programa pida, así que no se copian y su registro no corre. El programa compila, enlaza y le faltan filtros, sin ningún error.`,
      enlace: "link_with",
      resultado: true,
      lineas: [2],
    },
    {
      texto: `link_whole mete todo el contenido de la biblioteca. Ahora se registran ${todo.length}.`,
      enlace: "link_whole",
      resultado: true,
      lineas: [2],
    },
    {
      texto:
        "No lo uses si no hace falta: añade todo al binario. Es para plugins compilados dentro del programa. Cambia entre los dos modos.",
      enlace: "link_with",
      resultado: true,
      abierto: true,
      lineas: [2],
    },
  ];
}

export interface Simbolo {
  nombre: string;
  interno?: boolean;
}

export const SIMBOLOS: readonly Simbolo[] = [
  { nombre: "area" },
  { nombre: "perimetro" },
  { nombre: "auxiliar" },
  { nombre: "cuadrado", interno: true },
];

export type Visibilidad = "por defecto" | "hidden";

export function exportados(
  visibilidad: Visibilidad,
  marcados: readonly string[],
): readonly string[] {
  return SIMBOLOS.filter(
    (s) =>
      !s.interno &&
      (visibilidad === "por defecto" || marcados.includes(s.nombre)),
  ).map((s) => s.nombre);
}

export interface PasoVisibilidad extends PasoComun {
  visibilidad: Visibilidad;
  marcados: readonly string[];
  abierto?: boolean;
}

export const CODIGO_VISIBILIDAD = (v: Visibilidad) => [
  "library('motor', 'motor.cpp'" + (v === "hidden" ? "," : ")"),
  ...(v === "hidden" ? ["  gnu_symbol_visibility: 'hidden')"] : []),
];

export function guionVisibilidad(): PasoVisibilidad[] {
  const defecto = exportados("por defecto", []);
  const oculto = exportados("hidden", ["area"]);
  return [
    {
      texto: `Una compartida tiene una superficie: los nombres que otros programas pueden llamar. Por defecto, todo lo que no sea static queda visible: ${defecto.length} de 4 aquí, incluso auxiliar, que era interna.`,
      visibilidad: "por defecto",
      marcados: [],
      lineas: [0],
    },
    {
      texto:
        "Lo visible es parte del ABI: si alguien lo usa y mañana lo quitas, su programa se rompe. Con gnu_symbol_visibility: 'hidden', nada queda visible salvo lo que marques en el código. Marcaste solo area. ¿Cuántos nombres quedan visibles?",
      visibilidad: "hidden",
      marcados: ["area"],
      lineas: [0, 1],
      predice: {
        opciones: ["0", "1", "3"],
        respuesta: String(oculto.length),
        pista: "Solo lo marcado.",
      },
    },
    {
      texto:
        "Es más trabajo: marcas cada función pública. A cambio, el ABI es lo que tú decidiste. Compiladores sin esta característica ignoran la opción.",
      visibilidad: "hidden",
      marcados: ["area"],
      lineas: [0, 1],
    },
    {
      texto: "Ahora tú. Marca lo que quieras exponer y cambia la visibilidad.",
      visibilidad: "hidden",
      marcados: [],
      abierto: true,
    },
  ];
}

export type Cambio = "cpp" | "hpp" | "bandera";

const COMANDO_APP = (v: number) => `c++ -std=c++23 -DMOTOR_API=${v}`;

export const ARCHIVOS_PROYECTO: readonly Archivo[] = [
  { id: "motor.cpp", clase: "fuente" },
  { id: "motor.hpp", clase: "cabecera" },
  { id: "app.cpp", clase: "fuente" },
  { id: "motor.o", clase: "objeto" },
  { id: "app.o", clase: "objeto" },
  { id: "libmotor.a", clase: "biblioteca" },
  { id: "app", clase: "programa" },
];

export function proyectoMotor() {
  const g = new GrafoBuild(ARCHIVOS_PROYECTO, [
    {
      salida: "motor.o",
      regla: "cxx",
      comando: "c++ -std=c++23",
      entradas: ["motor.cpp"],
      lee: ["motor.hpp"],
    },
    {
      salida: "app.o",
      regla: "cxx_app",
      comando: COMANDO_APP(2),
      entradas: ["app.cpp"],
      lee: ["motor.hpp"],
    },
    { salida: "libmotor.a", regla: "ar", comando: "ar", entradas: ["motor.o"] },
    {
      salida: "app",
      regla: "link",
      comando: "c++",
      entradas: ["app.o", "libmotor.a"],
    },
  ]);
  g.construir();
  return g;
}

export function rehacer(g: GrafoBuild, c: Cambio): string[] {
  if (c === "cpp") g.tocar("motor.cpp");
  else if (c === "hpp") g.tocar("motor.hpp");
  else g.cambiarComando("cxx_app", COMANDO_APP(3));
  return g.construir().map((t) => t.salida);
}

export function flechasProyecto(g: GrafoBuild): Flecha[] {
  return [
    ...g.reglas.flatMap((r) => r.entradas.map((de) => ({ de, a: r.salida }))),
    ...g.reglas.flatMap((r) =>
      g.descubiertas(r.salida).map((de) => ({
        de,
        a: r.salida,
        descubierta: true,
      })),
    ),
  ];
}

export const TODAS_PROYECTO: readonly Flecha[] = [
  { de: "motor.cpp", a: "motor.o" },
  { de: "motor.hpp", a: "motor.o", descubierta: true },
  { de: "app.cpp", a: "app.o" },
  { de: "motor.hpp", a: "app.o", descubierta: true },
  { de: "motor.o", a: "libmotor.a" },
  { de: "app.o", a: "app" },
  { de: "libmotor.a", a: "app" },
];

export interface PasoCambios extends PasoComun {
  cambio: Cambio | undefined;
  rehechos: readonly string[];
  esperando: boolean;
  estados: Readonly<Record<string, Estado>>;
  flechas: readonly Flecha[];
}

export const CODIGO_CAMBIOS = [
  "motor_dep = declare_dependency(",
  "  link_with: motor_lib,",
  "  include_directories: inc,",
  "  compile_args: ['-DMOTOR_API=2'])",
  "executable('app', 'app.cpp', dependencies: motor_dep)",
];

export function guionCambios(): PasoCambios[] {
  const nombres: Readonly<Record<Cambio, string>> = {
    cpp: "motor.cpp",
    hpp: "motor.hpp",
    bandera: "-DMOTOR_API=2 por -DMOTOR_API=3",
  };
  const pista: Readonly<Record<Cambio, string>> = {
    cpp: "Sigue las flechas desde motor.cpp hasta app.",
    hpp: "¿Quién incluye motor.hpp? Las flechas punteadas lo dicen.",
    bandera: "La bandera solo va al comando de quien usa el paquete.",
  };
  const g = proyectoMotor();
  const base = flechasProyecto(g);
  const todo = (g2: GrafoBuild, hechos: readonly string[]) =>
    estadosDe(g2, Object.fromEntries(hechos.map((s) => [s, "hecho" as const])));
  const pasos: PasoCambios[] = [
    {
      texto:
        "El proyecto entero, ya compilado. Las flechas punteadas son las cabeceras que el compilador reportó. Vas a cambiar tres cosas, una a la vez, y a decir cuántos comandos corre Ninja.",
      cambio: undefined,
      rehechos: [],
      esperando: false,
      estados: estadosDe(g),
      flechas: base,
      lineas: [3, 4],
    },
  ];
  for (const c of ["cpp", "hpp", "bandera"] as const) {
    const antes = proyectoMotor();
    const hechos = rehacer(antes, c);
    const opciones = ["1", "2", "3", "4"];
    const marcas: Record<string, Estado> =
      c === "bandera"
        ? {}
        : { [c === "cpp" ? "motor.cpp" : "motor.hpp"]: "editado" };
    pasos.push(
      {
        texto: `Cambias ${nombres[c]}. ¿Cuántos comandos corre Ninja?`,
        cambio: c,
        rehechos: [],
        esperando: true,
        estados: estadosDe(antes, marcas),
        flechas: base,
        lineas: c === "bandera" ? [3] : [],
        predice: {
          opciones,
          respuesta: String(hechos.length),
          pista: pista[c],
        },
      },
      {
        texto: `${hechos.length} comandos: ${hechos.join(", ")}.${
          c === "cpp"
            ? " app.cpp no se recompila: no cambió."
            : c === "hpp"
              ? " Los dos .cpp la incluyen."
              : " La biblioteca no se entera: la bandera no va en su comando."
        }`,
        cambio: c,
        rehechos: hechos,
        esperando: false,
        estados: todo(antes, hechos),
        flechas: flechasProyecto(antes),
        lineas: [],
      },
    );
  }
  return pasos;
}
