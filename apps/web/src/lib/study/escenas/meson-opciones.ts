import { esDePalabra } from "@lib/caracteres";
import { proyectoApp } from "./meson-grafo";

export type Capa = "comando" | "guardado" | "maquina" | "defecto" | "value";

export const ORDEN: readonly Capa[] = [
  "comando",
  "guardado",
  "maquina",
  "defecto",
  "value",
];

export const NOMBRES: Readonly<Record<Capa, string>> = {
  comando: "línea de comandos",
  guardado: "guardado en build/",
  maquina: "archivo de máquina",
  defecto: "default_options",
  value: "value en meson.options",
};

export type Capas = Readonly<Partial<Record<Capa, number>>>;

export interface Veredicto {
  capa: Capa;
  valor: number;
}

export function quienGana(capas: Capas): Veredicto {
  for (const capa of ORDEN) {
    const valor = capas[capa];
    if (valor !== undefined) return { capa, valor };
  }
  throw new Error("una opción siempre tiene su value");
}

export class Directorio {
  private guardado: number | undefined;
  private comando: number | undefined;
  private value: number;
  private defecto: number | undefined;

  constructor(proyecto: { value: number; defecto?: number }) {
    this.value = proyecto.value;
    this.defecto = proyecto.defecto;
  }

  capas(comando?: number): Capas {
    return {
      ...(comando === undefined ? {} : { comando }),
      ...(this.guardado === undefined ? {} : { guardado: this.guardado }),
      ...(this.defecto === undefined ? {} : { defecto: this.defecto }),
      value: this.value,
    };
  }

  get valor() {
    return this.guardado;
  }

  setup(comando?: number) {
    this.comando = comando;
    this.guardado = quienGana(this.capas(comando)).valor;
  }

  editarDefecto(defecto: number) {
    this.defecto = defecto;
  }

  compilar() {
    return this.guardado;
  }

  configurar(valor: number) {
    this.guardado = valor;
  }

  wipe() {
    this.guardado = undefined;
    this.setup(this.comando);
  }
}

export interface Hoja {
  capa: Capa;
  texto: string;
  encendida: boolean;
}

const MUESTRA: Readonly<Record<Capa, (n: number) => string>> = {
  comando: (n) => `-Dmaximo=${n}`,
  guardado: (n) => `maximo = ${n}`,
  maquina: (n) => `maximo = ${n}`,
  defecto: (n) => `'maximo=${n}'`,
  value: (n) => `value: ${n}`,
};

export function hojas(
  capas: Capas,
  muestras: Readonly<Partial<Record<Capa, number>>>,
  conGuardado: boolean,
): Hoja[] {
  return ORDEN.filter((c) => conGuardado || c !== "guardado").map((capa) => {
    const valor = capas[capa] ?? muestras[capa] ?? 0;
    return {
      capa,
      texto: MUESTRA[capa](valor),
      encendida: capas[capa] !== undefined,
    };
  });
}

export interface PasoCapas {
  texto: string;
  capas: Capas;
  muestras: Readonly<Partial<Record<Capa, number>>>;
  conGuardado: boolean;
  abierto?: boolean;
  lineas: readonly number[];
  predice?: Prediccion;
}

export interface Prediccion {
  opciones: readonly string[];
  respuesta: string;
  pista: string;
}

export const ARCHIVOS_OPCION = [
  "# meson.options",
  "option('maximo', type: 'integer',",
  "  min: 1, max: 100, value: 25)",
  "",
  "# meson.build",
  "project('tienda', 'cpp',",
  "  default_options: ['maximo=40'])",
  "",
  "# al configurar",
  "meson setup build -Dmaximo=80",
];

export const MUESTRAS_CAPAS = {
  comando: 80,
  maquina: 60,
  defecto: 40,
  value: 25,
} as const;

export function guionCapas(): PasoCapas[] {
  const muestras = MUESTRAS_CAPAS;
  const quieto = (
    texto: string,
    capas: Capas,
    lineas: readonly number[],
    resto: Partial<PasoCapas> = {},
  ): PasoCapas => ({
    texto,
    capas,
    muestras,
    conGuardado: false,
    lineas,
    ...resto,
  });
  const soloValue: Capas = { value: 25 };
  const conDefecto: Capas = { ...soloValue, defecto: 40 };
  const conMaquina: Capas = { ...conDefecto, maquina: 60 };
  const todas: Capas = { ...conMaquina, comando: 80 };
  const opciones = [
    ...new Set(
      [soloValue, conDefecto, conMaquina, todas].map((c) =>
        String(quienGana(c).valor),
      ),
    ),
  ].sort((a, b) => Number(a) - Number(b));
  const pregunta = (capas: Capas, pista: string): Prediccion => ({
    opciones,
    respuesta: String(quienGana(capas).valor),
    pista,
  });

  const directo = new Directorio({ value: 25, defecto: 40 });
  directo.setup();
  const guardadoInicial = directo.capas();
  const tiempo = (
    texto: string,
    capas: Capas,
    lineas: readonly number[],
    resto: Partial<PasoCapas> = {},
  ): PasoCapas => ({
    texto,
    capas,
    muestras: {},
    conGuardado: true,
    lineas,
    ...resto,
  });

  const pasos: PasoCapas[] = [
    quieto(
      "maximo puede tener valor en cuatro sitios. Míralos como hojas apiladas: se lee desde arriba, y la primera encendida tapa a las demás. Solo hay una encendida: 25.",
      soloValue,
      [1, 2],
    ),
    quieto(
      "Enciendes default_options, con 40. ¿Cuánto vale ahora maximo?",
      conDefecto,
      [6],
      {
        predice: pregunta(
          conDefecto,
          "Lee desde arriba. La primera hoja encendida es la que manda.",
        ),
      },
    ),
    quieto(
      `Vale ${quienGana(conDefecto).valor}. default_options está por encima de value, así que el 25 queda tapado, aunque siga escrito.`,
      conDefecto,
      [6],
    ),
    quieto(
      "El archivo de máquina va encima de default_options. Lo verás en compilación cruzada.",
      conMaquina,
      [],
    ),
    quieto(
      "Quien configura tiene la última palabra: -Dmaximo=80 tapa todo lo demás. ¿Cuánto vale?",
      todas,
      [9],
      {
        predice: pregunta(
          todas,
          "La línea de comandos es la hoja de arriba del todo.",
        ),
      },
    ),
    quieto(
      "Apaga y enciende hojas tú. El valor de abajo cambia al momento. La hoja de value no se apaga: toda opción declarada tiene el suyo.",
      todas,
      [],
      { abierto: true },
    ),
    tiempo(
      `Falta el tiempo. Configuras sin -D: gana default_options, y el ${directo.valor} se guarda en build/. Aparece una hoja nueva, por encima del proyecto.`,
      guardadoInicial,
      [6, 9],
    ),
  ];

  directo.editarDefecto(60);
  const editado = directo.capas();
  const opcionesTiempo = ["40", "60"];
  pasos.push(
    tiempo(
      "Un compañero edita default_options y pone 60. Haces git pull y compilas en el mismo build/. ¿Cuánto vale maximo?",
      editado,
      [6],
      {
        predice: {
          opciones: opcionesTiempo,
          respuesta: String(directo.compilar()),
          pista:
            "default_options solo se lee la primera vez. La hoja de build/ sigue encima.",
        },
      },
    ),
    tiempo(
      `Sigue en ${directo.compilar()}. Si alguien eligió un valor, un cambio en el repositorio no debe pisarlo sin avisar. Por eso un compañero puede seguir viendo el valor viejo.`,
      editado,
      [6],
    ),
  );
  const conConfigure = new Directorio({ value: 25, defecto: 40 });
  conConfigure.setup();
  conConfigure.editarDefecto(60);
  conConfigure.configurar(60);
  directo.wipe();
  pasos.push(
    tiempo(
      `Primera salida: meson configure build -Dmaximo=60 escribe en la hoja de build/. Ahora vale ${conConfigure.valor}.`,
      conConfigure.capas(),
      [],
    ),
    tiempo(
      `Segunda salida: borrar la carpeta y configurar de nuevo. meson setup --wipe build lo hace, y conserva lo que diste en la línea de comandos. Aquí no diste nada, así que se relee default_options: ${directo.valor}.`,
      directo.capas(),
      [6],
    ),
  );
  return pasos;
}

export type Buildtype =
  "plain" | "debug" | "debugoptimized" | "release" | "minsize";
export type BNdebug = "false" | "true" | "if-release";

export const BUILDTYPES: Readonly<
  Record<Buildtype, { debug: boolean; optimization: string }>
> = {
  plain: { debug: false, optimization: "plain" },
  debug: { debug: true, optimization: "0" },
  debugoptimized: { debug: true, optimization: "2" },
  release: { debug: false, optimization: "3" },
  minsize: { debug: true, optimization: "s" },
};

export const NOMBRES_BUILDTYPE = Object.keys(BUILDTYPES) as Buildtype[];
export const NOMBRES_NDEBUG: readonly BNdebug[] = [
  "false",
  "true",
  "if-release",
];

export interface Compilacion {
  debug: boolean;
  optimization: string;
  ndebug: boolean;
  assertVivo: boolean;
  banderas: readonly string[];
}

export function compilacion(b: Buildtype, n: BNdebug): Compilacion {
  const { debug, optimization } = BUILDTYPES[b];
  const ndebug =
    n === "true" || (n === "if-release" && (b === "release" || b === "plain"));
  return {
    debug,
    optimization,
    ndebug,
    assertVivo: !ndebug,
    banderas: [
      ...(optimization === "plain" ? [] : [`-O${optimization}`]),
      ...(debug ? ["-g"] : []),
      ...(ndebug ? ["-DNDEBUG"] : []),
    ],
  };
}

export interface PasoNdebug {
  texto: string;
  buildtype: Buildtype;
  bNdebug: BNdebug;
  abierto?: boolean;
  foco: "buildtype" | "ndebug" | "assert";
  lineas: readonly number[];
  predice?: Prediccion;
}

export const CODIGO_NDEBUG = [
  "project('calculo', 'cpp',",
  "  default_options: [",
  "    'cpp_std=c++23',",
  "    'buildtype=release',",
  "    'b_ndebug=if-release'])",
];

const vive = (c: Compilacion) => (c.assertVivo ? "Sigue vivo" : "Desaparece");
export const RESPUESTAS_ASSERT = ["Sigue vivo", "Desaparece"] as const;

export function guionNdebug(): PasoNdebug[] {
  const paso = (
    texto: string,
    buildtype: Buildtype,
    bNdebug: BNdebug,
    foco: PasoNdebug["foco"],
    resto: Partial<PasoNdebug> = {},
  ): PasoNdebug => ({
    texto,
    buildtype,
    bNdebug,
    foco,
    lineas: [],
    ...resto,
  });
  const release = compilacion("release", "false");
  const conRelease = compilacion("release", "if-release");
  return [
    paso(
      "Si no dices nada, el proyecto se configura como debug: sin optimizar y con símbolos. Eso sorprende: tu primer programa corre con -O0. Si mides rendimiento ahí, mides eso.",
      "debug",
      "false",
      "buildtype",
    ),
    paso(
      "buildtype es un atajo de dos opciones más pequeñas: debug, que pone los símbolos, y optimization. debugoptimized da 2 y deja los símbolos.",
      "debugoptimized",
      "false",
      "buildtype",
    ),
    paso(
      "release da optimization 3 y quita los símbolos. minsize optimiza para ocupar poco y plain no añade banderas: las pones tú.",
      "release",
      "false",
      "buildtype",
    ),
    paso(
      "assert(x) comprueba una condición al ejecutar y aborta si es falsa. Si el programa se compila con la macro NDEBUG, desaparece. Con este release y b_ndebug=false, ¿qué le pasa al assert?",
      "release",
      "false",
      "assert",
      {
        predice: {
          opciones: RESPUESTAS_ASSERT,
          respuesta: vive(release),
          pista: "Mira qué bloque decide NDEBUG. buildtype no llega hasta él.",
        },
      },
    ),
    paso(
      "Sigue vivo. Poner debug=false no define NDEBUG: la opción que la controla es otra, b_ndebug. Un binario release puede seguir pagando unos assert caros.",
      "release",
      "false",
      "assert",
    ),
    paso(
      "b_ndebug=true define NDEBUG siempre, en cualquier modo.",
      "debug",
      "true",
      "ndebug",
    ),
    paso(
      `b_ndebug=if-release deja la decisión al modo. Con release desaparece, y con debug sigue vivo. Es lo habitual en un proyecto. Con esto, ${conRelease.banderas.join(
        " ",
      )} es lo que recibe el compilador.`,
      "release",
      "if-release",
      "ndebug",
      { lineas: [3, 4] },
    ),
    paso(
      "Ahora tú. Elige el modo y b_ndebug, y mira el assert.",
      "debug",
      "false",
      "assert",
      { abierto: true },
    ),
  ];
}

export type Metodo = "set" | "set_quoted" | "set10";

export interface Entrada {
  metodo: Metodo;
  valor: boolean | number | string;
}

export type Conf = Readonly<Record<string, Entrada>>;

function guardado(e: Entrada): boolean | number | string {
  if (e.metodo === "set_quoted") return `"${String(e.valor)}"`;
  if (e.metodo === "set10") return e.valor ? 1 : 0;
  return e.valor;
}

export function sustituir(linea: string, conf: Conf): string {
  const definir = /^#mesondefine\s+(\w+)\s*$/.exec(linea);
  if (definir) {
    const nombre = definir[1]!;
    const e = conf[nombre];
    if (!e) return `/* #undef ${nombre} */`;
    const v = guardado(e);
    if (v === true) return `#define ${nombre}`;
    if (v === false) return `#undef ${nombre}`;
    return `#define ${nombre} ${v}`;
  }
  return linea.replace(/@(\w+)@/g, (_, nombre: string) => {
    const e = conf[nombre];
    return e ? String(guardado(e)) : "";
  });
}

function nombraMacro(linea: string, nombre: string) {
  const directiva = ["#define ", "#undef "].find((d) =>
    linea.startsWith(d + nombre),
  );
  if (!directiva) return false;
  const despues = linea[directiva.length + nombre.length];
  return despues === undefined || !esDePalabra(despues);
}

export function macro(salida: readonly string[], nombre: string) {
  const linea = salida.find((l) => nombraMacro(l, nombre));
  if (!linea?.startsWith("#define")) return { definida: false } as const;
  const valor = linea.slice(`#define ${nombre}`.length).trim();
  return { definida: true, valor } as const;
}

export type Estilo = "ifdef" | "if";

export type Efecto = "entra" | "no entra" | "no compila";

export function rama(
  estilo: Estilo,
  salida: readonly string[],
  nombre: string,
): Efecto {
  const m = macro(salida, nombre);
  if (estilo === "ifdef") return m.definida ? "entra" : "no entra";
  if (!m.definida) return "no entra";
  if (m.valor === "") return "no compila";
  return m.valor === "0" ? "no entra" : "entra";
}

export const PLANTILLA = [
  "#pragma once",
  '#define PROYECTO_VERSION "@VERSION@"',
  "#mesondefine IDIOMA",
  "#mesondefine MAXIMO",
  "#mesondefine METRICAS",
];

export interface Banco {
  idioma: "es" | "en";
  metodoIdioma: "set" | "set_quoted";
  maximo: number;
  metricas: boolean;
  metodoMetricas: "set" | "set10" | "olvidado";
  estilo: Estilo;
}

export const BANCO_INICIAL: Banco = {
  idioma: "es",
  metodoIdioma: "set_quoted",
  maximo: 25,
  metricas: false,
  metodoMetricas: "set",
  estilo: "ifdef",
};

const confDe = (b: Banco): Conf => ({
  VERSION: { metodo: "set", valor: "1.2.0" },
  IDIOMA: { metodo: b.metodoIdioma, valor: b.idioma },
  MAXIMO: { metodo: "set", valor: b.maximo },
  ...(b.metodoMetricas === "olvidado"
    ? {}
    : { METRICAS: { metodo: b.metodoMetricas, valor: b.metricas } }),
});

export interface Resultado {
  salida: readonly string[];
  metricas: Efecto;
  compila: boolean;
  imprime: string | undefined;
}

export function correrBanco(b: Banco): Resultado {
  const conf = confDe(b);
  const salida = PLANTILLA.map((l) => sustituir(l, conf));
  const metricas = rama(b.estilo, salida, "METRICAS");
  const compila = b.metodoIdioma === "set_quoted" && metricas !== "no compila";
  return {
    salida,
    metricas,
    compila,
    imprime: compila ? `1.2.0 ${b.idioma} ${b.maximo}` : undefined,
  };
}

export const CODIGO_CONF = (b: Banco) => [
  "conf = configuration_data()",
  "conf.set('VERSION', '1.2.0')",
  `conf.${b.metodoIdioma}('IDIOMA', '${b.idioma}')`,
  `conf.set('MAXIMO', ${b.maximo})`,
  b.metodoMetricas === "olvidado"
    ? "# METRICAS no se le da a conf"
    : `conf.${b.metodoMetricas}('METRICAS', ${b.metricas})`,
];

export interface PasoPlantilla {
  texto: string;
  banco: Banco;
  foco: readonly number[];
  conCodigo?: boolean;
  predice?: Prediccion;
}

export function guionPlantilla(): PasoPlantilla[] {
  const base = BANCO_INICIAL;
  const sinComillas: Banco = { ...base, metodoIdioma: "set" };
  const verdad: Banco = { ...base, metricas: true };
  const uno: Banco = { ...base, metodoMetricas: "set10", metricas: true };
  const cero: Banco = { ...uno, metricas: false };
  const olvido: Banco = { ...base, metodoMetricas: "olvidado" };
  const paso = (
    texto: string,
    banco: Banco,
    foco: readonly number[],
    resto: Partial<PasoPlantilla> = {},
  ): PasoPlantilla => ({ texto, banco, foco, ...resto });
  const linea = (b: Banco, k: number) => correrBanco(b).salida[k]!;
  return [
    paso(
      "A la izquierda, tu plantilla. A la derecha, lo que Meson escribe al configurar. @VERSION@ es una marca: se cambia por el valor, y el resto de la línea queda igual.",
      base,
      [1],
    ),
    paso(
      "#mesondefine escribe la línea entera. Con un entero sale #define y el valor.",
      base,
      [3],
    ),
    paso("Con conf.set('IDIOMA', 'es'), ¿qué línea sale?", sinComillas, [2], {
      predice: {
        opciones: [linea(base, 2), linea(sinComillas, 2)],
        respuesta: linea(sinComillas, 2),
        pista: "set escribe el valor tal cual, sin añadir nada.",
      },
    }),
    paso(
      "Sin comillas, el compilador buscará una variable llamada es. En C una cadena lleva comillas, y por eso existe set_quoted.",
      base,
      [2],
    ),
    paso(
      `Un booleano verdadero da ${linea(verdad, 4)}, sin valor. Falso da otra cosa, que ves ahora.`,
      verdad,
      [4],
    ),
    paso(
      "Con falso sale #undef. Es el estilo definido o no: en el código escribes #ifdef METRICAS, y no entra.",
      base,
      [4],
      { conCodigo: true },
    ),
    paso(
      "El otro estilo es set10: siempre define la macro, a 1 o a 0. En el código se escribe #if METRICAS.",
      { ...uno, estilo: "if" },
      [4],
      { conCodigo: true },
    ),
    paso(
      "Ahora mezclas: set10 con falso, y en el código #ifdef. ¿Entran las métricas?",
      cero,
      [4],
      {
        conCodigo: true,
        predice: {
          opciones: ["entra", "no entra"],
          respuesta: rama("ifdef", correrBanco(cero).salida, "METRICAS"),
          pista: "#ifdef solo pregunta si la macro existe. ¿Existe?",
        },
      },
    ),
    paso(
      "Entra. #define METRICAS 0 define la macro, y #ifdef solo pregunta si existe. Las métricas quedan activas con el valor en falso, y nada se queja. Es el error más típico de este tema.",
      cero,
      [4],
      { conCodigo: true },
    ),
    paso(
      "Un nombre que olvidas en conf tampoco falla: sale un comentario, y la macro no existe. Si el código tiene un valor de reserva con #ifndef, usará ese en silencio.",
      olvido,
      [4],
      { conCodigo: true },
    ),
  ];
}

export const MAXIMO = { min: 1, max: 100 } as const;

export type Estacion =
  | "comando"
  | "declaracion"
  | "guardado"
  | "lectura"
  | "conf"
  | "cabecera"
  | "programa";

export const ESTACIONES: readonly {
  id: Estacion;
  nombre: string;
  linea: (n: number) => string;
}[] = [
  {
    id: "comando",
    nombre: "El comando",
    linea: (n) => `meson setup build -Dmaximo=${n}`,
  },
  {
    id: "declaracion",
    nombre: "meson.options",
    linea: () => `min: ${MAXIMO.min}, max: ${MAXIMO.max}`,
  },
  { id: "guardado", nombre: "build/", linea: (n) => `maximo = ${n}` },
  {
    id: "lectura",
    nombre: "meson.build",
    linea: (n) => `get_option('maximo')  # ${n}`,
  },
  { id: "conf", nombre: "conf", linea: () => "conf.set('MAXIMO', …)" },
  {
    id: "cabecera",
    nombre: "proyecto_config.hpp",
    linea: (n) => `#define MAXIMO ${n}`,
  },
  {
    id: "programa",
    nombre: "main.cpp",
    linea: () => 'printf("%d", MAXIMO)',
  },
];

export function llegaHasta(valor: number): Estacion {
  return valor < MAXIMO.min || valor > MAXIMO.max ? "declaracion" : "programa";
}

export interface PasoRecorrido {
  texto: string;
  valor: number;
  hasta: Estacion;
  rechazado?: boolean;
  imprime?: string;
  predice?: Prediccion;
}

export function comandosPorCambio() {
  const conBandera = proyectoApp();
  conBandera.construir();
  conBandera.cambiarComando("cxx", "c++ -std=c++23 -DMAXIMO=50");
  const conCabecera = proyectoApp();
  conCabecera.construir();
  conCabecera.tocar("util.hpp");
  return {
    bandera: conBandera.desactualizados().size,
    cabecera: conCabecera.desactualizados().size,
  };
}

export function guionRecorrido(): PasoRecorrido[] {
  const n = 50;
  const programa = correrBanco({ ...BANCO_INICIAL, idioma: "en", maximo: n });
  const costo = comandosPorCambio();
  const paso = (
    texto: string,
    hasta: Estacion,
    resto: Partial<PasoRecorrido> = {},
  ): PasoRecorrido => ({ texto, valor: n, hasta, ...resto });
  const nombres = ESTACIONES.map((e) => e.nombre);
  return [
    paso(
      "Sigue un valor desde el comando hasta la pantalla. Empieza aquí: quien configura escribe 50.",
      "comando",
    ),
    paso(
      "Meson mira la declaración. maximo es un entero entre 1 y 100, así que el 50 pasa.",
      "declaracion",
    ),
    paso("El valor queda guardado en la carpeta de build.", "guardado"),
    paso(
      "get_option lo lee como un entero. Solo lee: desde meson.build no se cambian opciones.",
      "lectura",
    ),
    paso("conf.set lo guarda con el nombre que tendrá en C++.", "conf"),
    paso(
      "configure_file escribe la cabecera. Esto ocurre al configurar, y el archivo queda en build/, no junto a tus fuentes. Ábrelo: es la forma más rápida de saber qué se decidió.",
      "cabecera",
    ),
    paso(
      `El programa incluye la cabecera y la macro ya es un número. Imprime ${programa.imprime}, con idioma=en.`,
      "programa",
      { imprime: programa.imprime! },
    ),
    paso(
      `Otro camino era una bandera, -DMAXIMO=50. Cambiarla cambia el comando de todos: en el proyecto de Ninja caen ${costo.bandera} salidas. Tocar una cabecera que incluyen dos archivos deja ${costo.cabecera}. Solo se recompila quien la incluye.`,
      "programa",
      { imprime: programa.imprime! },
    ),
    {
      texto: "Ahora -Dmaximo=150. ¿Hasta dónde llega?",
      valor: 150,
      hasta: "comando",
      predice: {
        opciones: nombres,
        respuesta: ESTACIONES.find((e) => e.id === llegaHasta(150))!.nombre,
        pista: "Mira quién conoce los límites de maximo.",
      },
    },
    {
      texto:
        "Meson lo rechaza al configurar, antes de escribir nada. Ese es el valor de declarar min y max.",
      valor: 150,
      hasta: llegaHasta(150),
      rechazado: true,
    },
  ];
}
