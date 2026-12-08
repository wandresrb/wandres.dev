import {
  BUILDTYPES,
  sustituir,
  type Buildtype,
  type Conf,
  type Metodo,
} from "./meson-opciones";
import type { Prediccion } from "./meson-bibliotecas";

type PasoComun = {
  texto: string;
  lineas?: readonly number[];
  predice?: Prediccion;
};

export type TipoOpcion =
  "boolean" | "combo" | "integer" | "string" | "array" | "feature";

export interface Opcion {
  nombre: string;
  tipo: TipoOpcion;
  linea: string;
  defecto: string;
  choices?: readonly string[];
  min?: number;
  max?: number;
}

export const OPCIONES: readonly Opcion[] = [
  {
    nombre: "metricas",
    tipo: "boolean",
    linea: "option('metricas', type: 'boolean', value: false)",
    defecto: "false",
  },
  {
    nombre: "idioma",
    tipo: "combo",
    linea:
      "option('idioma', type: 'combo', choices: ['es', 'en'], value: 'es')",
    defecto: "es",
    choices: ["es", "en"],
  },
  {
    nombre: "maximo",
    tipo: "integer",
    linea: "option('maximo', type: 'integer', min: 1, max: 100, value: 25)",
    defecto: "25",
    min: 1,
    max: 100,
  },
  {
    nombre: "saludo",
    tipo: "string",
    linea: "option('saludo', type: 'string', value: 'hola')",
    defecto: "hola",
  },
  {
    nombre: "juegos",
    tipo: "array",
    linea: "option('juegos', type: 'array', value: ['uno', 'dos'])",
    defecto: "['uno', 'dos']",
  },
  {
    nombre: "compresion",
    tipo: "feature",
    linea: "option('compresion', type: 'feature', value: 'auto')",
    defecto: "auto",
    choices: ["enabled", "disabled", "auto"],
  },
];

export type Validacion =
  { ok: true; valor: string } | { ok: false; error: string };

const lista = (c: readonly string[]) => c.map((x) => `"${x}"`).join(", ");

export function validar(o: Opcion, texto: string): Validacion {
  const m = (e: string) => ({ ok: false, error: `ERROR: ${e}` }) as const;
  switch (o.tipo) {
    case "boolean": {
      const t = texto.toLowerCase();
      if (t === "true" || t === "false") return { ok: true, valor: t };
      return m(
        `Option "${o.nombre}" value ${texto} is not boolean (true or false).`,
      );
    }
    case "combo":
    case "feature":
      if (o.choices!.includes(texto)) return { ok: true, valor: texto };
      return m(
        `Value "${texto}" (of type "string") for option "${o.nombre}" is not one of the choices. Possible choices are (as string): ${lista(o.choices!)}.`,
      );
    case "integer": {
      if (!/^-?\d+$/.test(texto.trim()))
        return m(
          `Value string "${texto}" for option "${o.nombre}" is not convertible to an integer.`,
        );
      const n = Number(texto);
      if (n < o.min!)
        return m(
          `Value ${n} for option "${o.nombre}" is less than minimum value ${o.min}.`,
        );
      if (n > o.max!)
        return m(
          `Value ${n} for option "${o.nombre}" is more than maximum value ${o.max}.`,
        );
      return { ok: true, valor: String(n) };
    }
    case "array": {
      const partes = texto === "" ? [] : texto.split(",");
      return { ok: true, valor: `[${partes.map((p) => `'${p}'`).join(", ")}]` };
    }
    case "string":
      return { ok: true, valor: texto };
  }
}

export const DEVUELVE: Readonly<Record<TipoOpcion, string>> = {
  boolean: "un booleano",
  combo: "una cadena",
  integer: "un entero",
  string: "una cadena",
  array: "una lista",
  feature: "un objeto feature",
};

export interface PasoDeclarar extends PasoComun {
  foco: string;
  dado: string | undefined;
  abierto?: boolean;
}

export function guionDeclarar(): PasoDeclarar[] {
  const por = (n: string) => OPCIONES.find((o) => o.nombre === n)!;
  const fuera = validar(por("maximo"), "150");
  return [
    {
      texto:
        "meson.options solo contiene llamadas a option. Cada una dice qué existe, de qué tipo es y su valor por defecto. Hay seis tipos, y cada uno revisa lo que le dan.",
      foco: "maximo",
      dado: undefined,
    },
    {
      texto:
        "maximo es un entero entre 1 y 100. Alguien configura con -Dmaximo=150. ¿Qué hace Meson?",
      foco: "maximo",
      dado: "150",
      predice: {
        opciones: ["Lo acepta", "Lo rechaza"],
        respuesta: fuera.ok ? "Lo acepta" : "Lo rechaza",
        pista: "La declaración tiene un máximo.",
      },
    },
    {
      texto:
        "Lo rechaza al configurar, antes de escribir nada, con su propio mensaje. Declarar los límites te ahorra revisarlos en C++.",
      foco: "maximo",
      dado: "150",
    },
    {
      texto:
        "Un array va separado por comas en la línea de comandos. Y una feature tiene tres estados: enabled, disabled y auto.",
      foco: "juegos",
      dado: "uno,tres",
    },
    {
      texto: "Ahora tú. Elige una opción y escribe un valor.",
      foco: "metricas",
      dado: "true",
      abierto: true,
    },
  ];
}

export interface Construccion {
  directorio: string;
  argumentos: readonly string[];
  motivo: string;
}

export const CONSTRUCCIONES: readonly Construccion[] = [
  {
    directorio: "build-depurar",
    argumentos: [],
    motivo: "símbolos y ninguna optimización",
  },
  {
    directorio: "build-publicar",
    argumentos: ["-Dbuildtype=release"],
    motivo: "máxima optimización",
  },
  {
    directorio: "build-sin-metricas",
    argumentos: ["-Dmetricas=false", "-Dmaximo=100"],
    motivo: "un usuario sin métricas y con otro límite",
  },
  {
    directorio: "build-distro",
    argumentos: ["--prefix=/usr", "-Dbuildtype=release"],
    motivo: "una distribución, instalada en otra carpeta",
  },
];

export function valoresDe(c: Construccion): Record<string, string> {
  const dados = Object.fromEntries(
    c.argumentos
      .filter((a) => a.startsWith("-D"))
      .map((a) => a.slice(2).split("=") as [string, string]),
  );
  const prefix = c.argumentos
    .find((a) => a.startsWith("--prefix="))
    ?.slice("--prefix=".length);
  return {
    buildtype: dados.buildtype ?? "debug",
    metricas: dados.metricas ?? "false",
    maximo: dados.maximo ?? "25",
    prefix: prefix ?? "el de la plataforma",
  };
}

export interface PasoCuatro extends PasoComun {
  visibles: number;
}

export function guionCuatro(): PasoCuatro[] {
  return [
    {
      texto:
        "Un proyecto, un meson.build, y cuatro maneras de querer el mismo código. Empieza por la tuya: mientras depuras quieres símbolos y ninguna optimización.",
      visibles: 1,
    },
    {
      texto:
        "Para publicar quieres máxima optimización. Otra carpeta de build, el mismo código.",
      visibles: 2,
    },
    {
      texto:
        "Un usuario quiere tu programa sin métricas y con otro límite. ¿Cuántas veces editas meson.build para que existan los cuatro builds?",
      visibles: 3,
      predice: {
        opciones: ["Ninguna", "Una", "Cuatro"],
        respuesta: "Ninguna",
        pista: "Mira de dónde sale cada valor.",
      },
    },
    {
      texto:
        "Ninguna. El proyecto declara qué se puede elegir, y quien configura elige. Editar meson.build para cada caso sería mala idea: cada quien acabaría con su copia.",
      visibles: 3,
    },
    {
      texto:
        "Y una distribución lo quiere instalado en otra carpeta. Cuatro builds, cuatro cosas elegidas, y un solo proyecto. Falta que el código C++ se entere de lo elegido: eso viene más adelante.",
      visibles: 4,
    },
  ];
}

export type NivelAvisos = "0" | "1" | "2" | "3" | "everything";
export const NIVELES: readonly NivelAvisos[] = [
  "0",
  "1",
  "2",
  "3",
  "everything",
];

export function banderasAvisos(n: NivelAvisos): readonly string[] {
  const base = ["-Wall", "-Winvalid-pch"];
  if (n === "0") return [];
  if (n === "1") return base;
  if (n === "2") return [...base, "-Wextra"];
  if (n === "3") return [...base, "-Wextra", "-Wpedantic"];
  return ["-Weverything"];
}

export type OrigenCppArgs = "ninguno" | "default_options" | "-D";

export interface ConfigAvisos {
  nivel: NivelAvisos;
  werror: boolean;
  origen: OrigenCppArgs;
  entorno: boolean;
}

export function comandoAvisos(c: ConfigAvisos): string {
  const args =
    c.origen === "default_options"
      ? ["-DDEFECTO"]
      : c.origen === "-D"
        ? ["-DPRUEBA"]
        : c.entorno
          ? ["-DENTORNO"]
          : [];
  return [
    "c++",
    ...banderasAvisos(c.nivel),
    ...(c.werror ? ["-Werror"] : []),
    ...args,
    "-c main.cpp",
  ].join(" ");
}

export interface PasoAvisos extends PasoComun {
  config: ConfigAvisos;
  abierto?: boolean;
}

export const CODIGO_AVISOS = (c: ConfigAvisos) => [
  "meson setup build",
  `  -Dwarning_level=${c.nivel}`,
  `  -Dwerror=${c.werror}`,
  c.origen === "-D"
    ? "  -Dcpp_args=-DPRUEBA"
    : c.origen === "default_options"
      ? "# default_options: ['cpp_args=-DDEFECTO']"
      : "# sin cpp_args",
];

export function guionAvisos(): PasoAvisos[] {
  const base: ConfigAvisos = {
    nivel: "1",
    werror: false,
    origen: "ninguno",
    entorno: false,
  };
  const dos = { ...base, nivel: "2" } as const;
  return [
    {
      texto:
        "warning_level va de 0 a 3, más everything. Dices un nivel, y Meson escribe las banderas de cada compilador. El nivel 1 es más o menos -Wall.",
      config: base,
      lineas: [1],
    },
    {
      texto: "Subes al nivel 2. ¿Qué añade respecto al 1?",
      config: dos,
      lineas: [1],
      predice: {
        opciones: ["-Wextra", "-Wpedantic", "-Werror"],
        respuesta: "-Wextra",
        pista: "El nivel 3 es el que añade -Wpedantic.",
      },
    },
    {
      texto: "Sí: el 2 añade -Wextra, y el 3 añade -Wpedantic.",
      config: { ...base, nivel: "3" },
      lineas: [1],
    },
    {
      texto:
        "werror convierte los avisos en errores. En la integración continua quieres que un aviso nuevo pare el cambio; a quien solo quiere compilar con otro compilador le molesta. Déjalo apagado en default_options y actívalo con -Dwerror=true en tu CI.",
      config: { ...dos, werror: true },
      lineas: [2],
    },
    {
      texto: "-Dcpp_args=-DPRUEBA añade esa bandera a toda compilación de C++.",
      config: { ...dos, origen: "-D" },
      lineas: [3],
    },
    {
      texto:
        "Pero cpp_args también puede venir de la variable de entorno CXXFLAGS, y de default_options. Si lo pones en default_options, pisa la del entorno: la tuya se queda y la de quien compila desaparece. Mira la bandera -DENTORNO.",
      config: { ...dos, origen: "default_options", entorno: true },
      lineas: [3],
      predice: {
        opciones: ["Se queda -DENTORNO", "Desaparece -DENTORNO"],
        respuesta: comandoAvisos({
          ...dos,
          origen: "default_options",
          entorno: true,
        }).includes("-DENTORNO")
          ? "Se queda -DENTORNO"
          : "Desaparece -DENTORNO",
        pista: "¿Quién gana, default_options o el entorno?",
      },
    },
    {
      texto: "Ahora tú. Mueve cada cosa y mira el comando.",
      config: { ...dos, entorno: true },
      abierto: true,
    },
  ];
}

export interface Condiciones {
  debug: boolean;
  esDebug: boolean;
}

export function condiciones(b: Buildtype): Condiciones {
  return { debug: BUILDTYPES[b].debug, esDebug: b === "debug" };
}

export interface PasoPreguntar extends PasoComun {
  buildtype: Buildtype;
  abierto?: boolean;
}

export const CODIGO_PREGUNTAR = [
  "if get_option('debug')",
  "  fuentes += 'trazas.cpp'",
  "endif",
  "if get_option('buildtype') == 'debug'",
  "  fuentes += 'trazas.cpp'",
  "endif",
];

export function guionPreguntar(): PasoPreguntar[] {
  const deb = condiciones("debugoptimized");
  return [
    {
      texto:
        "Para decidir algo en meson.build según el modo, hay dos maneras de preguntar. Con buildtype=debug las dos dicen que sí.",
      buildtype: "debug",
      lineas: [0, 3],
    },
    {
      texto:
        "Cambia a debugoptimized: rápido, pero con símbolos. También querrías las trazas. ¿Entra la rama de get_option('buildtype') == 'debug'?",
      buildtype: "debugoptimized",
      lineas: [3],
      predice: {
        opciones: ["Entra", "No entra"],
        respuesta: deb.esDebug ? "Entra" : "No entra",
        pista: "Compara el nombre del modo con 'debug'.",
      },
    },
    {
      texto:
        "No entra, y la otra pregunta sí: get_option('debug') es verdadero. Pregunta por lo que de verdad te importa, no por el nombre del modo.",
      buildtype: "debugoptimized",
      lineas: [0],
    },
    {
      texto: "Ahora tú. Cambia el modo y mira qué rama entra.",
      buildtype: "release",
      abierto: true,
    },
  ];
}

export type EstadoFeature = "enabled" | "disabled" | "auto";
export type AutoFeatures = EstadoFeature;

export interface ResultadoFeature {
  efectivo: EstadoFeature;
  busca: boolean;
  falla: boolean;
  usaZlib: boolean;
}

export function resolverFeature(
  estado: EstadoFeature,
  auto: AutoFeatures,
  zlibInstalada: boolean,
): ResultadoFeature {
  const efectivo = estado === "auto" ? auto : estado;
  if (efectivo === "disabled")
    return { efectivo, busca: false, falla: false, usaZlib: false };
  if (efectivo === "enabled")
    return {
      efectivo,
      busca: true,
      falla: !zlibInstalada,
      usaZlib: zlibInstalada,
    };
  return { efectivo, busca: true, falla: false, usaZlib: zlibInstalada };
}

export const FRASE_FEATURE = (r: ResultadoFeature) =>
  !r.busca
    ? "No la busca. Sigue sin zlib."
    : r.falla
      ? "La busca y no está: la configuración falla."
      : r.usaZlib
        ? "La busca, la encuentra y la usa."
        : "La busca y no está: sigue sin zlib.";

export interface PasoFeature extends PasoComun {
  estado: EstadoFeature;
  auto: AutoFeatures;
  zlib: boolean;
  abierto?: boolean;
}

export const CODIGO_FEATURE = (e: EstadoFeature, a: AutoFeatures) => [
  "option('compresion', type: 'feature', value: 'auto')",
  "",
  "zlib = dependency('zlib',",
  "  required: get_option('compresion'))",
  `# -Dcompresion=${e} -Dauto_features=${a}`,
];

export function guionFeature(): PasoFeature[] {
  const p = (e: EstadoFeature, a: AutoFeatures, z: boolean) =>
    resolverFeature(e, a, z);
  const frase = (e: EstadoFeature, a: AutoFeatures, z: boolean) =>
    FRASE_FEATURE(p(e, a, z));
  return [
    {
      texto:
        "get_option devuelve un valor del tipo que corresponde. Una feature no devuelve un booleano sino un objeto, y lo usual es pasarlo a required. Tres estados en una línea y sin if.",
      estado: "auto",
      auto: "auto",
      zlib: true,
      lineas: [2, 3],
    },
    {
      texto: "Con enabled y zlib sin instalar, ¿qué pasa?",
      estado: "enabled",
      auto: "auto",
      zlib: false,
      lineas: [4],
      predice: {
        opciones: ["Sigue sin zlib", "La configuración falla", "No la busca"],
        respuesta: "La configuración falla",
        pista: "enabled significa que debe estar.",
      },
    },
    {
      texto:
        frase("enabled", "auto", false) +
        " Con disabled ni la busca; con auto la usa si está.",
      estado: "enabled",
      auto: "auto",
      zlib: false,
      lineas: [4],
    },
    {
      texto:
        "auto_features es una opción global. Una distribución puede resolver de golpe todos los auto: con enabled, los auto se vuelven enabled. Con zlib sin instalar y -Dcompresion=auto, ¿qué pasa?",
      estado: "auto",
      auto: "enabled",
      zlib: false,
      lineas: [4],
      predice: {
        opciones: ["Sigue sin zlib", "La configuración falla", "No la busca"],
        respuesta: FRASE_FEATURE(p("auto", "enabled", false)).startsWith(
          "La busca y no está: la configuración falla",
        )
          ? "La configuración falla"
          : "Sigue sin zlib",
        pista: "auto_features cambia lo que vale el auto.",
      },
    },
    {
      texto: `${frase("auto", "enabled", false)} Un booleano no permitiría esto. Volverás a verla en dependencias.`,
      estado: "auto",
      auto: "enabled",
      zlib: false,
      lineas: [4],
    },
    {
      texto:
        "Ahora tú. Mueve el estado, auto_features y la instalación de zlib.",
      estado: "auto",
      auto: "auto",
      zlib: true,
      abierto: true,
    },
  ];
}

export interface DirectorioBuild {
  guardado: Readonly<Record<string, string>>;
  defecto: Readonly<Record<string, string>>;
  registro: readonly string[];
}

const VALORES_INICIALES = { idioma: "es", maximo: "25" } as const;

export function crear(): DirectorioBuild {
  return {
    guardado: {},
    defecto: { maximo: "40" },
    registro: [],
  };
}

const parseD = (args: readonly string[]) =>
  Object.fromEntries(
    args
      .filter((a) => a.startsWith("-D"))
      .map((a) => a.slice(2).split("=") as [string, string]),
  );

export function setup(
  d: DirectorioBuild,
  args: readonly string[],
): DirectorioBuild {
  const dados = parseD(args);
  const inicial = Object.keys(d.guardado).length === 0;
  const base = inicial
    ? { ...VALORES_INICIALES, ...d.defecto }
    : { ...d.guardado };
  return {
    ...d,
    guardado: { ...base, ...dados },
    registro: [...d.registro, `meson setup build ${args.join(" ")}`.trim()],
  };
}

export function configure(
  d: DirectorioBuild,
  args: readonly string[],
): DirectorioBuild {
  return {
    ...d,
    guardado: { ...d.guardado, ...parseD(args) },
    registro: [...d.registro, `meson configure build ${args.join(" ")}`],
  };
}

export function editarDefecto(
  d: DirectorioBuild,
  maximo: string,
): DirectorioBuild {
  return {
    ...d,
    defecto: { ...d.defecto, maximo },
    registro: [...d.registro, `(editas default_options: maximo=${maximo})`],
  };
}

export function compilar(d: DirectorioBuild): DirectorioBuild {
  return { ...d, registro: [...d.registro, "meson compile -C build"] };
}

export interface PasoCambiar extends PasoComun {
  estado: DirectorioBuild;
  listado?: boolean;
}

export function listado(d: DirectorioBuild) {
  return OPCIONES.filter((o) =>
    ["idioma", "maximo", "metricas"].includes(o.nombre),
  ).map((o) => ({
    nombre: o.nombre,
    valor: d.guardado[o.nombre] ?? o.defecto,
    admite:
      o.tipo === "combo"
        ? `[${o.choices!.join(", ")}]`
        : o.tipo === "integer"
          ? `[>= ${o.min}, <= ${o.max}]`
          : "[true, false]",
  }));
}

export function guionCambiar(): PasoCambiar[] {
  const a = setup(crear(), ["-Didioma=en", "-Dmaximo=50"]);
  const b = editarDefecto(a, "60");
  const c = compilar(b);
  const d = configure(c, ["-Dmaximo=80"]);
  const e = compilar(d);
  const f = setup(e, ["-Dmaximo=90"]);
  return [
    {
      texto:
        "Primer momento: al crear el directorio. -D da valor al configurar, y build/ se queda con lo elegido.",
      estado: a,
    },
    {
      texto:
        "Quieres maximo=80 en el build que ya existe. Tres maneras de intentarlo: ¿cuál NO cambia el valor guardado?",
      estado: a,
      predice: {
        opciones: [
          "meson configure build -Dmaximo=80",
          "meson setup build -Dmaximo=80",
          "Editar default_options y compilar",
        ],
        respuesta: "Editar default_options y compilar",
        pista:
          "default_options solo se lee la primera vez, cuando build/ aún no existe.",
      },
    },
    {
      texto: `Editar default_options y compilar deja maximo en ${c.guardado.maximo}. Lo guardado manda sobre lo declarado.`,
      estado: c,
    },
    {
      texto:
        "Segundo momento: en un directorio que ya existe, meson configure guarda el valor. Se aplica al compilar: Meson se regenera si hace falta, y Ninja recompila solo lo afectado.",
      estado: e,
    },
    {
      texto:
        "Sin argumentos, meson configure build lista cada opción con su valor actual y los que admite. Es la mejor forma de saber qué se puede tocar. Formato recortado: Meson imprime más columnas.",
      estado: e,
      listado: true,
    },
    {
      texto: `Desde Meson 1.3, meson setup build -Dmaximo=90 también funciona sobre un directorio existente, con el mismo efecto: ahora vale ${f.guardado.maximo}.`,
      estado: f,
      listado: true,
    },
  ];
}

export interface FilaConf {
  nombre: string;
  metodo: Metodo | "sin";
  valor: boolean | number | string;
}

export const FILAS_CONF: readonly FilaConf[] = [
  { nombre: "MAXIMO", metodo: "set", valor: 25 },
  { nombre: "IDIOMA", metodo: "set_quoted", valor: "es" },
  { nombre: "METRICAS", metodo: "set10", valor: false },
];

export const ENCABEZADO_MESON = [
  "/*",
  " * Autogenerated by the Meson build system.",
  " * Do not edit, your changes will be lost.",
  " */",
  "",
  "#pragma once",
];

const confDe = (filas: readonly FilaConf[]): Conf =>
  Object.fromEntries(
    filas
      .filter((f) => f.metodo !== "sin")
      .map((f) => [f.nombre, { metodo: f.metodo as Metodo, valor: f.valor }]),
  );

export function cabeceraSinPlantilla(filas: readonly FilaConf[]): string[] {
  const conf = confDe(filas);
  const nombres = Object.keys(conf).sort();
  return [
    ...ENCABEZADO_MESON,
    ...nombres.flatMap((n) => ["", sustituir(`#mesondefine ${n}`, conf)]),
  ];
}

export interface PasoConf extends PasoComun {
  filas: readonly FilaConf[];
  abierto?: boolean;
}

export const codigoConf = (filas: readonly FilaConf[]) => [
  "conf = configuration_data()",
  ...filas
    .filter((f) => f.metodo !== "sin")
    .map(
      (f) =>
        `conf.${f.metodo}('${f.nombre}', ${
          typeof f.valor === "string" ? `'${f.valor}'` : String(f.valor)
        })`,
    ),
  "configure_file(output: 'proyecto_config.hpp',",
  "  configuration: conf)",
];

export function guionConf(): PasoConf[] {
  const sin = FILAS_CONF.map((f) => ({ ...f, metodo: "sin" as const }));
  const hasta = (k: number) =>
    FILAS_CONF.map((f, i) => (i < k ? f : { ...f, metodo: "sin" as const }));
  const fila = (filas: readonly FilaConf[], nombre: string) =>
    cabeceraSinPlantilla(filas).find((l) => l.includes(` ${nombre}`)) ?? "";
  const set10Falso = fila(FILAS_CONF, "METRICAS");
  return [
    {
      texto:
        "configuration_data es una cajita de nombres y valores. Vacía, configure_file solo escribe el encabezado de Meson.",
      filas: sin,
      lineas: [0],
    },
    {
      texto:
        "set guarda el valor tal cual: un entero sale como número. Cada entrada será una línea del archivo, con su nombre en C++.",
      filas: hasta(1),
      lineas: [1],
    },
    {
      texto:
        "set_quoted lo guarda entre comillas dobles, porque en C una cadena las lleva. Las líneas salen ordenadas por nombre.",
      filas: hasta(2),
      lineas: [2],
    },
    {
      texto: "set10 con false: ¿qué línea sale?",
      filas: FILAS_CONF,
      lineas: [3],
      predice: {
        opciones: ["#define METRICAS 0", "#undef METRICAS", "#define METRICAS"],
        respuesta: set10Falso,
        pista: "set10 siempre define la macro.",
      },
    },
    {
      texto:
        "Sin plantilla, Meson escribe una línea por cada entrada. Con meson.project_version() no repites la versión de project. Y esto ocurre al configurar, no al compilar.",
      filas: FILAS_CONF,
      lineas: [4, 5],
    },
    {
      texto: "Ahora tú. Elige el método de cada entrada, o quítala.",
      filas: FILAS_CONF,
      abierto: true,
    },
  ];
}
