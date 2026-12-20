import { GrafoBuild } from "./meson-grafo";

export const PORTATIL = "x86-64";
export const PLACA = "aarch64";
export type Arquitectura = typeof PORTATIL | typeof PLACA;

export interface Config {
  cruzado: boolean;
  native: boolean;
  wrapper: boolean;
}

export type Resultado = "hecho" | "sin correr";

export interface Tramo {
  salida: string;
  programa: string;
  corre: Arquitectura;
  para?: Arquitectura;
  envuelto?: boolean;
  resultado: Resultado;
}

export const MESON_BUILD = [
  "project('visor', 'cpp')",
  "",
  "gen_paleta = executable('gen_paleta',",
  "  'herramientas/gen_paleta.cpp',",
  "  native: true)",
  "",
  "paleta = custom_target('paleta',",
  "  output: 'paleta.hpp',",
  "  command: [gen_paleta, '16', '@OUTPUT@'])",
  "",
  "visor = executable('visor', 'visor.cpp', paleta)",
];
const LINEA = { native: 4, gen: 2, paleta: 8, visor: 10 };

function grafoVisor() {
  return new GrafoBuild(
    [
      { id: "gen_paleta.cpp", clase: "fuente" },
      { id: "visor.cpp", clase: "fuente" },
      { id: "gen_paleta", clase: "herramienta" },
      { id: "paleta.hpp", clase: "generado" },
      { id: "visor", clase: "programa" },
    ],
    [
      {
        salida: "visor",
        regla: "cxx",
        comando: "c++",
        entradas: ["visor.cpp"],
        orden: ["paleta.hpp"],
      },
      {
        salida: "paleta.hpp",
        regla: "gen",
        comando: "gen_paleta 16 paleta.hpp",
        entradas: [],
        implicitas: ["gen_paleta"],
      },
      {
        salida: "gen_paleta",
        regla: "cxx",
        comando: "c++",
        entradas: ["gen_paleta.cpp"],
      },
    ],
  );
}

const paraHost = (c: Config): Arquitectura => (c.cruzado ? PLACA : PORTATIL);
const compilador = (para: Arquitectura) =>
  para === PORTATIL ? "g++" : `g++ de ${para}`;

export function maquinaDe(salida: string, c: Config): Arquitectura {
  return salida === "gen_paleta" && c.native ? PORTATIL : paraHost(c);
}

export function configurar(c: Config): { ok: boolean; error?: string } {
  const ajeno = maquinaDe("gen_paleta", c) !== PORTATIL;
  return ajeno && !c.wrapper
    ? {
        ok: false,
        error:
          "ERROR: An exe_wrapper is needed for …/gen_paleta but was not found.",
      }
    : { ok: true };
}

export function recorrer(c: Config): Tramo[] {
  const configura = configurar(c).ok;
  return grafoVisor()
    .orden()
    .map((r) => {
      const compila = r.regla === "cxx";
      const exe = compila ? PORTATIL : maquinaDe("gen_paleta", c);
      const ajeno = !compila && exe !== PORTATIL;
      const para = compila ? maquinaDe(r.salida, c) : undefined;
      return {
        salida: r.salida,
        programa: compila ? compilador(para!) : "gen_paleta",
        corre: exe,
        ...(para ? { para } : {}),
        ...(ajeno && c.wrapper ? { envuelto: true } : {}),
        resultado: configura ? "hecho" : "sin correr",
      };
    });
}

export function resultado(c: Config): string {
  return configurar(c).ok ? "ninguno" : "setup";
}

export function ejecutar(c: Config) {
  const detenido = !configurar(c).ok;
  const prueba =
    !detenido && puedeEjecutar({ cruzado: c.cruzado, wrapper: c.wrapper });
  const compilado = c.cruzado ? "visor para aarch64" : "visor para tu portátil";
  const relato = detenido
    ? "meson setup se detuvo antes de compilar nada: gen_paleta sería de aarch64, y sin exe_wrapper tu portátil no puede ejecutarlo."
    : prueba
      ? `Compilado ${compilado}. meson test corre la prueba${c.cruzado ? " a través de qemu" : ""}.`
      : `Compilado ${compilado}. La prueba no se registró: aquí no se puede ejecutar.`;
  return { tramos: recorrer(c), detenido, prueba, relato };
}

export interface Pregunta {
  pregunta: string;
  opciones: readonly { id: string; texto: string }[];
  respuesta: string;
  pista: string;
}

export interface PasoMaquinas {
  texto: string;
  config: Config;
  hasta: number;
  copiado?: boolean;
  fallaSetup?: boolean;
  lineas: readonly number[];
  predice?: Pregunta;
}

const OPCIONES_FALLO = [
  { id: "setup", texto: "Antes de compilar: en meson setup" },
  { id: "gen_paleta", texto: "Al compilar gen_paleta" },
  { id: "paleta.hpp", texto: "Al ejecutar gen_paleta" },
  { id: "visor", texto: "Al compilar visor" },
  { id: "ninguno", texto: "En ninguno: todo termina bien" },
];

export function guionMaquinas(): PasoMaquinas[] {
  const nativo = { cruzado: false, native: true, wrapper: false };
  const cruza = { ...nativo, cruzado: true };
  const olvido = { ...cruza, native: false };
  const dormido = { ...nativo, native: false };
  const { gen, paleta, visor, native } = LINEA;
  return [
    {
      texto:
        "Un build de siempre. Compila g++, corre el generador, corre visor. Tres preguntas, ¿dónde corre cada uno?, y una sola respuesta: aquí.",
      config: nativo,
      hasta: 3,
      lineas: [],
    },
    {
      texto:
        "Aparece la placa, y las preguntas se separan. La máquina que hace el trabajo de compilar es la de build. La máquina donde correrá lo que compilas es la anfitriona: host.",
      config: cruza,
      hasta: 0,
      lineas: [],
    },
    {
      texto: `Paso 1. gen_paleta lleva native: true, así que ${recorrer(cruza)[0]!.programa} lo compila para ${recorrer(cruza)[0]!.para}.`,
      config: cruza,
      hasta: 1,
      lineas: [gen, native],
    },
    {
      texto:
        "Paso 2. gen_paleta corre en tu portátil, durante el build, y escribe paleta.hpp.",
      config: cruza,
      hasta: 2,
      lineas: [paleta],
    },
    {
      texto: `Paso 3. ${recorrer(cruza)[2]!.programa} corre en tu portátil y produce un binario de ${recorrer(cruza)[2]!.para}. Hay dos compiladores en juego, y cada objetivo sabe cuál le toca.`,
      config: cruza,
      hasta: 3,
      lineas: [visor],
    },
    {
      texto:
        "Copias visor a la placa. Corre allí, y solo allí. El color de cada programa dice dónde corre. Conviene fijar la frase: el build compila, el host ejecuta.",
      config: cruza,
      hasta: 3,
      copiado: true,
      lineas: [],
    },
    {
      texto: "Ahora borras native: true de gen_paleta y vuelves a cruzar.",
      config: olvido,
      hasta: 0,
      lineas: [native],
      predice: {
        pregunta: "¿En qué momento se detiene el build?",
        opciones: OPCIONES_FALLO,
        respuesta: resultado(olvido),
        pista:
          "Meson ya sabe, al configurar, para qué máquina es cada programa y qué comando lo ejecuta.",
      },
    },
    {
      texto:
        "Antes de compilar nada. Por defecto, cada objetivo es para el host: sin native, gen_paleta sería un binario de aarch64. Y paleta.hpp pide ejecutarlo en tu portátil.",
      config: olvido,
      hasta: 0,
      fallaSetup: !configurar(olvido).ok,
      lineas: [gen, paleta],
    },
    {
      texto: `Meson lo ve al escribir el plan, y meson setup se detiene: «${configurar(olvido).error ?? ""}» Ni g++ llegó a correr. Es un fallo barato: segundos, y nombra el programa.`,
      config: olvido,
      hasta: 0,
      fallaSetup: !configurar(olvido).ok,
      lineas: [paleta],
    },
    {
      texto: "Mismo archivo, sin native: true, pero sin cruzar.",
      config: dormido,
      hasta: 0,
      lineas: [native],
      predice: {
        pregunta: "En un build nativo, ¿dónde se detiene?",
        opciones: OPCIONES_FALLO,
        respuesta: resultado(dormido),
        pista: "Si build y host son la misma máquina, ¿quién no puede correr?",
      },
    },
    {
      texto:
        "En ninguno. Build y host son la misma máquina, así que el generador corre. El error se queda dormido hasta que alguien cruza. Por eso native: true se escribe en cuanto un programa corre durante el build, aunque hoy no cruces nada.",
      config: dormido,
      hasta: 3,
      lineas: [native],
    },
  ];
}

export type Valor = string | number | boolean | readonly string[];
export type ArchivoMaquina = Record<string, Record<string, Valor>>;

export const AARCH64_INI = [
  "[constants]",
  "prefijo = '/usr/bin/aarch64-linux-gnu-'",
  "",
  "[binaries]",
  "cpp = prefijo + 'g++'",
  "strip = prefijo + 'strip'",
  "pkg-config = prefijo + 'pkg-config'",
  "exe_wrapper = '/usr/bin/qemu-aarch64-static'",
  "",
  "[host_machine]",
  "system = 'linux'",
  "cpu_family = 'aarch64'",
  "cpu = 'aarch64'",
  "endian = 'little'",
  "",
  "[properties]",
  "sys_root = '/opt/placa/raiz'",
  "colores_paleta = 256",
  "",
  "[built-in options]",
  "cpp_args = ['-march=armv8-a']",
  "cpp_std = 'c++23'",
];

const TEXTO = /^'([^']*)'$/;

function valor(crudo: string, constantes: Record<string, Valor>): Valor {
  const t = crudo.trim();
  if (t === "true" || t === "false") return t === "true";
  if (/^\d+$/.test(t)) return Number(t);
  if (t.startsWith("["))
    return t
      .slice(1, -1)
      .split(",")
      .map((x) => x.trim().replace(TEXTO, "$1"))
      .filter(Boolean);
  const partes = t.split(/\s+([+/])\s+/);
  let unido = "";
  partes.forEach((p, i) => {
    if (i % 2 === 1) {
      if (p === "/") unido += "/";
      return;
    }
    const texto = TEXTO.exec(p);
    unido += texto ? texto[1] : String(constantes[p] ?? p);
  });
  return unido;
}

export function leerArchivos(
  ...archivos: readonly (readonly string[])[]
): ArchivoMaquina {
  const salida: ArchivoMaquina = {};
  const constantes: Record<string, Valor> = {};
  for (const lineas of archivos) {
    let seccion = "";
    for (const pasada of ["constants", "resto"] as const)
      for (const linea of lineas) {
        const s = /^\[(.+)\]$/.exec(linea);
        if (s) {
          seccion = s[1]!;
          continue;
        }
        const par = /^([\w-]+)\s*=\s*(.+)$/.exec(linea);
        if (!par) continue;
        const esConstante = seccion === "constants";
        if (esConstante !== (pasada === "constants")) continue;
        const v = valor(par[2]!, constantes);
        if (esConstante) constantes[par[1]!] = v;
        (salida[seccion] ??= {})[par[1]!] = v;
      }
  }
  return salida;
}

const NATIVA: ArchivoMaquina = {
  binaries: { cpp: "c++", "pkg-config": "pkg-config" },
  host_machine: {
    system: "linux",
    cpu_family: "x86_64",
    cpu: "x86_64",
    endian: "little",
  },
};

export const PREGUNTAS = [
  { id: "cpp", pregunta: "meson.get_compiler('cpp')" },
  { id: "zlib", pregunta: "dependency('zlib')" },
  { id: "host.system", pregunta: "host_machine.system()" },
  { id: "host.cpu_family", pregunta: "host_machine.cpu_family()" },
  { id: "host.endian", pregunta: "host_machine.endian()" },
  { id: "colores", pregunta: "get_external_property('colores_paleta', 16)" },
  { id: "std", pregunta: "get_option('cpp_std')" },
  { id: "test", pregunta: "meson test" },
] as const;
export type IdPregunta = (typeof PREGUNTAS)[number]["id"];

export function propiedad(
  m: ArchivoMaquina | undefined,
  nombre: string,
  respaldo?: Valor,
): Valor | undefined {
  return m?.properties?.[nombre] ?? respaldo;
}

export function resolver(
  m: ArchivoMaquina | undefined,
): Record<IdPregunta, string> {
  const usado = m ?? NATIVA;
  const b = usado.binaries ?? {};
  const h = usado.host_machine ?? {};
  const envoltorio = b["exe_wrapper"];
  return {
    cpp: String(b["cpp"]),
    zlib: `la que encuentre ${String(b["pkg-config"])}`,
    "host.system": String(h["system"]),
    "host.cpu_family": String(h["cpu_family"]),
    "host.endian": String(h["endian"]),
    colores: String(propiedad(m, "colores_paleta", 16)),
    std: String(m?.["built-in options"]?.["cpp_std"] ?? "el del proyecto"),
    test: envoltorio
      ? `${String(envoltorio)} antes de cada prueba`
      : "corre cada prueba tal cual",
  };
}

export function precedencia(fuentes: {
  comandos?: string;
  archivo?: string;
  proyecto: string;
}) {
  return fuentes.comandos ?? fuentes.archivo ?? fuentes.proyecto;
}

export interface Entorno {
  cruzado: boolean;
  wrapper?: boolean;
  compatibles?: boolean;
  needsExeWrapper?: boolean;
}

export function puedeEjecutar(e: Entorno): boolean {
  if (!e.cruzado || e.wrapper) return true;
  return e.needsExeWrapper === undefined
    ? e.compatibles === true
    : !e.needsExeWrapper;
}

export type Condicion = "puede" | "no-cruza" | "despiste";

export function registrada(condicion: Condicion, e: Entorno): boolean {
  if (condicion === "puede") return puedeEjecutar(e);
  return condicion === "no-cruza" ? !e.cruzado : e.cruzado;
}

export interface Caso {
  caso: string;
  puede: boolean;
}

export interface PasoArchivo {
  texto: string;
  lineas: readonly number[];
  respuestas: Partial<Record<IdPregunta, string>>;
  activas: readonly IdPregunta[];
  predice?: Pregunta;
  casos?: readonly Caso[];
}

const lineasDe = (buscar: RegExp) => {
  const lineas: number[] = [];
  for (const [i, l] of AARCH64_INI.entries())
    if (buscar.test(l)) lineas.push(i);
  return lineas;
};

export function guionArchivo(): PasoArchivo[] {
  const m = leerArchivos(AARCH64_INI);
  const todo = resolver(m);
  const sinArchivo = resolver(undefined);
  const dadas: Partial<Record<IdPregunta, string>> = {};
  const pasos: PasoArchivo[] = [];
  const paso = (
    texto: string,
    lineas: readonly number[],
    activas: readonly IdPregunta[] = [],
    resto: Partial<PasoArchivo> = {},
  ) => {
    for (const a of activas) dadas[a] ??= todo[a];
    pasos.push({
      texto,
      lineas,
      activas,
      respuestas: { ...dadas },
      ...resto,
    });
  };
  paso(
    "Estas son las preguntas que tu proyecto hace al configurar. Ninguna tiene respuesta: la placa no está conectada a nada, y Meson no puede adivinarla. Hay que contárselo.",
    [],
  );
  paso(
    "[constants] se lee antes que lo demás, y sus nombres valen en las otras secciones. + une textos. Así no repites la ruta en cada herramienta.",
    lineasDe(/^(\[constants\]|prefijo)/),
  );
  paso(
    `[binaries] dice qué programa usar. Esta línea contesta la primera pregunta: ${todo.cpp}. Y strip, que quita símbolos de un binario, sale del mismo prefijo.`,
    lineasDe(/^(\[binaries\]|cpp =|strip)/),
    ["cpp"],
  );
  paso(
    "Esta versión de pkg-config busca bibliotecas de aarch64. Sin ella, encuentras la zlib de tu portátil, que es x86, y el enlazador la rechaza.",
    lineasDe(/^pkg-config/),
    ["zlib"],
  );
  paso(
    "[host_machine] es lo que devolverá host_machine. Los cuatro campos hacen falta en la práctica, y sus valores salen de una tabla de nombres conocidos de la documentación.",
    lineasDe(/^(\[host_machine\]|system|cpu|endian)/),
    ["host.system", "host.cpu_family", "host.endian"],
  );
  paso(
    "[properties] guarda datos del entorno. sys_root apunta a una copia del sistema de archivos de la placa. colores_paleta es un dato del proyecto, y aquí también caben los tuyos.",
    lineasDe(/^(\[properties\]|sys_root|colores_paleta)/),
    ["colores"],
  );
  paso(
    "Alguien compila el mismo proyecto sin cruzar. No hay archivo, así que no hay propiedad.",
    lineasDe(/^colores_paleta/),
    [],
    {
      predice: {
        pregunta: "¿Qué devuelve get_external_property('colores_paleta', 16)?",
        opciones: [
          { id: "256", texto: "256" },
          { id: "16", texto: "16" },
          { id: "error", texto: "Un error: Meson se detiene" },
        ],
        respuesta: sinArchivo.colores,
        pista:
          "El segundo argumento está ahí para el caso en que la propiedad no exista.",
      },
    },
  );
  paso(
    "16, el respaldo. Sin ese segundo argumento, una propiedad ausente es un error, y romperías el build normal de todo el mundo para dar servicio a quien cruza.",
    [],
  );
  paso(
    `[built-in options] fija opciones de Meson para esta máquina. -march dice para qué variante del procesador optimizar: en el meson.build, todo el que compile para otra CPU tendría que quitarla. Si el proyecto pide otro estándar, gana el archivo; y con -D, gana la línea de comandos: ${precedencia(
      { comandos: "c++20", archivo: "c++23", proyecto: "c++17" },
    )}.`,
    lineasDe(/^(\[built-in options\]|cpp_args|cpp_std)/),
    ["std"],
  );
  paso(
    "Queda la última pregunta. Una prueba es un binario de la placa, y tu portátil no sabe ejecutarlo. exe_wrapper es un programa de tu máquina que sí: qemu emula un procesador ARM. Meson lo antepone a cada prueba.",
    lineasDe(/^exe_wrapper/),
    ["test"],
    { casos: [{ caso: "Con qemu", puede: puedeEjecutar(ENTORNOS.qemu) }] },
  );
  paso("Ahora borras la línea exe_wrapper.", lineasDe(/^exe_wrapper/), [], {
    casos: [{ caso: "Con qemu", puede: puedeEjecutar(ENTORNOS.qemu) }],
    predice: {
      pregunta: "¿Puede tu portátil ejecutar los binarios de la placa?",
      opciones: [
        { id: "si", texto: "Sí: Meson los traduce" },
        { id: "no", texto: "No: la prueba no puede correr" },
      ],
      respuesta: puedeEjecutar(ENTORNOS.sinEnvoltorio) ? "si" : "no",
      pista: "x86-64 no entiende aarch64, y ya nadie hace de intérprete.",
    },
  });
  paso(
    "Sin envoltorio, Meson se salta las pruebas que necesitan correr binarios cruzados. Meson también adivina: si dos máquinas son compatibles, puede ejecutar sin envoltorio. Un Mac y un simulador de iOS son los dos darwin y la misma arquitectura, y aun así sus binarios no son compatibles. needs_exe_wrapper = true corrige esa adivinanza.",
    [],
    [],
    {
      casos: [
        { caso: "Build nativo", puede: puedeEjecutar(ENTORNOS.nativo) },
        { caso: "Con qemu", puede: puedeEjecutar(ENTORNOS.qemu) },
        {
          caso: "Sin envoltorio",
          puede: puedeEjecutar(ENTORNOS.sinEnvoltorio),
        },
        {
          caso: "Mac a Mac compatible",
          puede: puedeEjecutar(ENTORNOS.iguales),
        },
        {
          caso: "Mac a simulador iOS",
          puede: puedeEjecutar(ENTORNOS.simulador),
        },
      ],
    },
  );
  return pasos;
}

const ENTORNOS = {
  nativo: { cruzado: false },
  qemu: { cruzado: true, wrapper: true },
  sinEnvoltorio: { cruzado: true },
  iguales: { cruzado: true, compatibles: true },
  simulador: { cruzado: true, compatibles: true, needsExeWrapper: true },
} satisfies Record<string, Entorno>;

export type Lado = "build" | "host" | "target";

export interface Zona {
  id: string;
  titulo: string;
  lado?: Lado;
}

export type EstadoTarjeta = "activa" | "vista" | "bien" | "mal";

export interface Tarjeta {
  id: string;
  texto: string;
  detalle?: string;
  zona: string | null;
  estado?: EstadoTarjeta;
}

export interface PasoZonas {
  texto: string;
  zonas: readonly Zona[];
  tarjetas: readonly Tarjeta[];
  codigo: readonly string[];
  lineas: readonly number[];
  predice?: Pregunta;
}

const MAQUINAS2: readonly Zona[] = [
  { id: "build", titulo: `Build: tu portátil, ${PORTATIL}`, lado: "build" },
  { id: "host", titulo: `Host: la placa, ${PLACA}`, lado: "host" },
];
const OPCIONES_LADO = [
  { id: "build", texto: "De la máquina de build: tu portátil" },
  { id: "host", texto: "De la máquina host: la placa" },
];

export interface Pieza {
  id: string;
  texto: string;
  duranteElBuild: boolean;
  dice: string;
}

export const ladoDe = (p: Pieza): "build" | "host" =>
  p.duranteElBuild ? "build" : "host";

function repartir(
  piezas: readonly Pieza[],
  intro: string,
  cierre: string,
  codigo: readonly string[],
  lineasDe: (p: Pieza) => readonly number[] = () => [],
  pregunta = "¿De qué máquina tiene que ser?",
): PasoZonas[] {
  const lugar = new Map<string, string>();
  const foto = (activa?: string, ultima = false): Tarjeta[] =>
    piezas.map((p) => ({
      id: p.id,
      texto: p.texto,
      zona: lugar.get(p.id) ?? null,
      ...(p.id === activa ? { estado: "activa" as const } : {}),
      ...(ultima && lugar.has(p.id) ? { estado: "vista" as const } : {}),
    }));
  const pasos: PasoZonas[] = [
    { texto: intro, zonas: MAQUINAS2, tarjetas: foto(), codigo, lineas: [] },
  ];
  for (const p of piezas) {
    pasos.push({
      texto: p.texto,
      zonas: MAQUINAS2,
      tarjetas: foto(p.id),
      codigo,
      lineas: lineasDe(p),
      predice: {
        pregunta,
        opciones: OPCIONES_LADO,
        respuesta: ladoDe(p),
        pista: p.duranteElBuild
          ? "¿Corre mientras se compila, o forma parte de lo que copiarás a la placa?"
          : "Piensa dónde se usa: dentro del programa que correrá en la placa.",
      },
    });
    lugar.set(p.id, ladoDe(p));
    pasos.push({
      texto: p.dice,
      zonas: MAQUINAS2,
      tarjetas: foto(p.id),
      codigo,
      lineas: lineasDe(p),
    });
  }
  pasos.push({
    texto: cierre,
    zonas: MAQUINAS2,
    tarjetas: foto(undefined, true),
    codigo,
    lineas: [],
  });
  return pasos;
}

export const FALLOS: readonly Pieza[] = [
  {
    id: "gen",
    texto: "gen_paleta, que escribe una tabla durante el build",
    duranteElBuild: true,
    dice: "Corre mientras compilas, así que es de tu portátil. Con CXX apuntando al compilador de ARM, sale un binario de la placa, y el build no puede ejecutarlo.",
  },
  {
    id: "long",
    texto: "el tamaño de un long, que el programa necesita saber",
    duranteElBuild: false,
    dice: "Es una pregunta sobre la placa. El guion compila un programita para medirlo y no puede ejecutarlo; si lo mide con el compilador del portátil, contesta por la máquina que no es.",
  },
  {
    id: "test",
    texto: "las pruebas de meson test, que ejecutan visor",
    duranteElBuild: false,
    dice: "visor es de la placa, y sus pruebas también. Lanzarlas en un procesador x86 no funciona.",
  },
  {
    id: "zlib",
    texto: "la zlib con la que se enlaza visor",
    duranteElBuild: false,
    dice: "Va dentro de visor: tiene que ser de ARM. Pero pkg-config, sin más, encuentra la de tu portátil. El enlazador la rechaza.",
  },
];

export function guionFallos(): PasoZonas[] {
  return repartir(
    FALLOS,
    "Pusiste el compilador de ARM en CXX. Cuatro cosas fallan. Antes de ver por qué, decide de qué máquina debe ser cada una.",
    "Dos máquinas y una sola variable. CXX contesta una pregunta, ¿con qué compilo?, y el build tiene dos: ¿qué corre aquí y qué corre allá?",
    [
      "export CXX=aarch64-linux-gnu-g++",
      "make  # el build de siempre, sin más",
    ],
  );
}

export const NATIVOS: readonly Pieza[] = [
  {
    id: "zlib-gen",
    texto: "dependency('zlib') para gen_paleta",
    duranteElBuild: true,
    dice: "gen_paleta corre en tu portátil, así que su zlib es la de tu portátil: dependency('zlib', native: true).",
  },
  {
    id: "zlib-visor",
    texto: "dependency('zlib') para visor",
    duranteElBuild: false,
    dice: "Sin native, Meson busca la de la placa. Es la misma línea de siempre: no cambia nada.",
  },
  {
    id: "cpp",
    texto: "get_compiler('cpp') para medir sizeof(long) de visor",
    duranteElBuild: false,
    dice: "Sin native devuelve el compilador del host, que es lo que quieres: la respuesta es sobre la placa. Con native: true, el de tu portátil.",
  },
  {
    id: "comun-gen",
    texto: "libcomun, enlazada en gen_paleta",
    duranteElBuild: true,
    dice: "gen_paleta es native: true, y un objetivo solo enlaza con bibliotecas de su máquina. Esta copia lleva native: true.",
  },
  {
    id: "comun-visor",
    texto: "libcomun, enlazada en visor",
    duranteElBuild: false,
    dice: "Y esta otra es de la placa. El mismo código se declara dos veces.",
  },
];

export const NATIVE_BUILD = [
  "zlib_gen = dependency('zlib', native: true)",
  "zlib = dependency('zlib')",
  "cxx = meson.get_compiler('cpp')",
  "",
  "comun_gen = static_library('comun_gen',",
  "  'comun.cpp', native: true)",
  "comun = static_library('comun', 'comun.cpp')",
];
const LINEAS_NATIVE: Readonly<Record<string, readonly number[]>> = {
  "zlib-gen": [0],
  "zlib-visor": [1],
  cpp: [2],
  "comun-gen": [4, 5],
  "comun-visor": [6],
};

export function guionNative(): PasoZonas[] {
  return repartir(
    NATIVOS,
    "native: true no es solo de executable. Cada llamada que busca o produce algo pregunta lo mismo: ¿para qué máquina?",
    'Si enlazas libcomun de la placa dentro de gen_paleta, meson setup se detiene: «Tried to mix a host machine library ("comun") with a build machine target». Es código de otra arquitectura.',
    NATIVE_BUILD,
    (p) => LINEAS_NATIVE[p.id] ?? [],
    "¿Para qué máquina debe ser?",
  );
}

export function posiciones(
  cadena: readonly string[],
  desde = 0,
): Record<Lado, string | undefined> {
  return {
    build: cadena[desde],
    host: cadena[desde + 1],
    target: cadena[desde + 2],
  };
}

const TRES: readonly Zona[] = [
  { id: "build", titulo: "Build: donde se compila", lado: "build" },
  { id: "host", titulo: "Host: donde correrá", lado: "host" },
  { id: "target", titulo: "Target: para qué genera código", lado: "target" },
];

export function guionTarget(): PasoZonas[] {
  const canadiense = ["Linux", "Windows", "MIPS"];
  const tarjetas = (
    cadena: readonly string[],
    desde: number,
    veladas: readonly string[] = [],
    activa?: string,
  ): Tarjeta[] => {
    const pos = posiciones(cadena, desde);
    return cadena.flatMap((m) => {
      const lado = (Object.keys(pos) as Lado[]).find((l) => pos[l] === m);
      if (!lado) return [];
      return [
        {
          id: m,
          texto: m,
          zona: veladas.includes(m) ? null : lado,
          ...(m === activa ? { estado: "activa" as const } : {}),
        },
      ];
    });
  };
  const opciones = TRES.map((z) => ({ id: z.id, texto: z.titulo }));
  const ladoEn = (cadena: readonly string[], desde: number, m: string) =>
    (Object.keys(posiciones(cadena, desde)) as Lado[]).find(
      (l) => posiciones(cadena, desde)[l] === m,
    ) ?? "ninguna";
  const codigo = [
    "# En Linux: un compilador que corre en Windows",
    "# y genera código para MIPS",
    "meson setup build-cc --cross-file windows.ini",
  ];
  return [
    {
      texto:
        "En tu portátil compilas visor para la placa. Dos máquinas: la de build y la host. Target no importa: visor no genera código.",
      zonas: TRES,
      tarjetas: tarjetas(["tu portátil", "la placa"], 0),
      codigo: [],
      lineas: [],
    },
    {
      texto:
        "Ahora compilas un compilador. En Linux, construyes un GCC que correrá en Windows y que generará código para MIPS.",
      zonas: TRES,
      tarjetas: tarjetas(canadiense, 0, canadiense, "Windows"),
      codigo,
      lineas: [2],
      predice: {
        pregunta: "¿Qué papel tiene Windows?",
        opciones,
        respuesta: ladoEn(canadiense, 0, "Windows"),
        pista: "Es donde correrá el compilador que estás construyendo.",
      },
    },
    {
      texto:
        "Windows es la host. Linux, donde corre Meson, es la de build. La documentación llama a este caso Canadian Cross.",
      zonas: TRES,
      tarjetas: tarjetas(canadiense, 0, ["MIPS"], "MIPS"),
      codigo,
      lineas: [0, 1],
      predice: {
        pregunta: "¿Y MIPS?",
        opciones,
        respuesta: ladoEn(canadiense, 0, "MIPS"),
        pista:
          "Ni compila ni corre el compilador: es el código que saldrá de él.",
      },
    },
    {
      texto:
        "MIPS es la target: solo existe cuando lo que compilas es un compilador.",
      zonas: TRES,
      tarjetas: tarjetas(canadiense, 0),
      codigo,
      lineas: [0, 1],
    },
    {
      texto:
        "Ahora el compilador nuevo, ya instalado en Windows, compila un programa para MIPS.",
      zonas: TRES,
      tarjetas: tarjetas(canadiense, 1, ["Windows", "MIPS"], "Windows"),
      codigo: [],
      lineas: [],
      predice: {
        pregunta: "Para ese programa, ¿qué es Windows?",
        opciones,
        respuesta: ladoEn(canadiense, 1, "Windows"),
        pista: "Los nombres dependen de quién compila. ¿Quién compila ahora?",
      },
    },
    {
      texto:
        "Windows pasó a ser la de build, y MIPS la host. Linux ya no interviene. Los nombres son relativos a quien compila. Salvo que construyas una cadena de herramientas, ignora el target.",
      zonas: TRES,
      tarjetas: tarjetas(canadiense, 1),
      codigo: [],
      lineas: [],
    },
  ];
}

export type Metodo = "system" | "cpu_family" | "cpu" | "endian";
export const METODOS: readonly Metodo[] = [
  "system",
  "cpu_family",
  "cpu",
  "endian",
];

const MAC: ArchivoMaquina = {
  host_machine: {
    system: "darwin",
    cpu_family: "aarch64",
    cpu: "aarch64",
    endian: "little",
  },
};

export type Escenario = "nativo" | "linux-placa" | "mac-placa";

export function maquinas(e: Escenario): {
  build: ArchivoMaquina;
  host: ArchivoMaquina;
} {
  const placa = leerArchivos(AARCH64_INI);
  if (e === "nativo") return { build: NATIVA, host: NATIVA };
  return { build: e === "mac-placa" ? MAC : NATIVA, host: placa };
}

export function responde(m: ArchivoMaquina, metodo: Metodo): string {
  return String(m.host_machine?.[metodo]);
}

export function entraEpoll(
  objeto: "build_machine" | "host_machine",
  e: Escenario,
): boolean {
  const m = maquinas(e)[objeto === "build_machine" ? "build" : "host"];
  return responde(m, "system") === "linux";
}

const DOS_OBJETOS: readonly Zona[] = [
  { id: "build", titulo: "build_machine", lado: "build" },
  { id: "host", titulo: "host_machine", lado: "host" },
];

export const EPOLL = (objeto: string) => [
  `if ${objeto}.system() == 'linux'`,
  "  fuentes += files('src/epoll.cpp')",
  "endif",
];

export function guionPreguntar(): PasoZonas[] {
  const foto = (e: Escenario, activas: readonly Metodo[] = []): Tarjeta[] => {
    const m = maquinas(e);
    return (["build", "host"] as const).flatMap((lado) =>
      METODOS.map((metodo) => ({
        id: `${lado}.${metodo}`,
        texto: `${metodo}() → ${responde(m[lado], metodo)}`,
        zona: lado,
        ...(activas.includes(metodo) && lado === "host"
          ? { estado: "activa" as const }
          : {}),
      })),
    );
  };
  const sino = (b: boolean) => (b ? "si" : "no");
  const opciones = [
    { id: "si", texto: "Sí: la placa corre Linux" },
    { id: "no", texto: "No: el if pregunta por el Mac" },
  ];
  return [
    {
      texto:
        "Dos objetos con los mismos cuatro métodos. En un build nativo, en tu portátil, contestan lo mismo.",
      zonas: DOS_OBJETOS,
      tarjetas: foto("nativo"),
      codigo: EPOLL("host_machine"),
      lineas: [],
    },
    {
      texto:
        "Cruzas a la placa. host_machine no consulta el sistema donde corre Meson: devuelve lo que diga el archivo de máquina. cpu() es un nombre más concreto que cpu_family(); endian(), el orden de los bytes.",
      zonas: DOS_OBJETOS,
      tarjetas: foto("linux-placa", ["cpu_family", "cpu"]),
      codigo: EPOLL("host_machine"),
      lineas: [0],
    },
    {
      texto:
        "Casi todo el proyecto debe preguntar por host_machine: le interesa dónde correrá el programa. Alguien escribió build_machine por despiste, y funciona en Linux. Ahora un compañero compila desde su Mac para la misma placa.",
      zonas: DOS_OBJETOS,
      tarjetas: foto("mac-placa"),
      codigo: EPOLL("build_machine"),
      lineas: [0],
      predice: {
        pregunta: "¿Entra epoll.cpp en el visor de la placa?",
        opciones,
        respuesta: sino(entraEpoll("build_machine", "mac-placa")),
        pista: "Mira qué contesta build_machine.system() en esta columna.",
      },
    },
    {
      texto:
        "No entra: build_machine.system() es darwin. Meson no da ningún error, y la placa recibe un visor sin epoll. Es un error silencioso, y solo aparece el día que alguien cruza desde otro sistema.",
      zonas: DOS_OBJETOS,
      tarjetas: foto("mac-placa").map((t) =>
        t.id === "build.system" ? { ...t, estado: "mal" as const } : t,
      ),
      codigo: EPOLL("build_machine"),
      lineas: [0, 1],
    },
    {
      texto: `Con host_machine, el mismo Mac da ${entraEpoll("host_machine", "mac-placa") ? "linux, y epoll.cpp entra" : "otra respuesta"}. La pregunta correcta no depende de quién compila.`,
      zonas: DOS_OBJETOS,
      tarjetas: foto("mac-placa").map((t) =>
        t.id === "host.system" ? { ...t, estado: "bien" as const } : t,
      ),
      codigo: EPOLL("host_machine"),
      lineas: [0, 1],
    },
  ];
}

export interface PropsPkg {
  libdir?: boolean;
  sysRoot?: boolean;
}

const RAIZ = "/opt/placa/raiz";

export function pkgConfig(p: PropsPkg): {
  pc: "build" | "host";
  cflags: string;
  sirve: boolean;
} {
  if (!p.libdir) return { pc: "build", cflags: "-I/usr/include", sirve: false };
  const cflags = `-I${p.sysRoot ? RAIZ : ""}/usr/include`;
  return { pc: "host", cflags, sirve: p.sysRoot === true };
}

export const PROPIEDADES_INI = [
  "[properties]",
  `pkg_config_libdir = '${RAIZ}/usr/lib/pkgconfig'`,
  `sys_root = '${RAIZ}'`,
];

export function guionPkgConfig(): PasoZonas[] {
  const foto = (p: PropsPkg): Tarjeta[] => {
    const r = pkgConfig(p);
    const usado = (lado: "build" | "host") => r.pc === lado;
    return [
      {
        id: "pc-build",
        texto: "zlib.pc de x86-64",
        detalle: "/usr/lib/x86_64-linux-gnu/pkgconfig",
        zona: "build",
        ...(usado("build") ? { estado: "mal" as const } : {}),
      },
      {
        id: "pc-host",
        texto: "zlib.pc de aarch64",
        detalle: `${RAIZ}/usr/lib/pkgconfig`,
        zona: "host",
        ...(usado("host")
          ? { estado: r.sirve ? ("bien" as const) : ("activa" as const) }
          : {}),
      },
      {
        id: "cflags",
        texto: `Cflags: ${r.cflags}`,
        detalle: r.sirve
          ? "las cabeceras de la placa"
          : "las cabeceras de tu portátil",
        zona: r.sirve ? "host" : "build",
        estado: r.sirve ? "bien" : "mal",
      },
    ];
  };
  const codigo = (hasta: number) => PROPIEDADES_INI.slice(0, hasta);
  return [
    {
      texto:
        "Tu portátil tiene su zlib, para x86-64. Una copia del sistema de la placa vive en /opt/placa/raiz, con la suya. Sin más, pkg-config mira las carpetas de tu portátil.",
      zonas: MAQUINAS2,
      tarjetas: foto({}),
      codigo: codigo(1),
      lineas: [],
    },
    {
      texto:
        "pkg_config_libdir le dice en qué carpeta buscar, y solo en esa. Encuentra el .pc de la placa.",
      zonas: MAQUINAS2,
      tarjetas: foto({ libdir: true }).map((t) =>
        t.id === "cflags" ? { ...t, zona: null } : t,
      ),
      codigo: codigo(2),
      lineas: [1],
      predice: {
        pregunta:
          "El .pc de la placa dice includedir=/usr/include. ¿Qué cabeceras usará el compilador?",
        opciones: [
          { id: "build", texto: "Las de tu portátil, en /usr/include" },
          { id: "host", texto: "Las de la placa, dentro de su raíz" },
        ],
        respuesta: pkgConfig({ libdir: true }).sirve ? "host" : "build",
        pista:
          "El .pc escribe rutas como si estuviera instalado en la placa. Nadie le ha dicho dónde está esa raíz aquí.",
      },
    },
    {
      texto:
        "Las de tu portátil: la ruta /usr/include se lee aquí. Comprobado con Meson 1.12.1: sale -I/usr/include tal cual.",
      zonas: MAQUINAS2,
      tarjetas: foto({ libdir: true }),
      codigo: codigo(2),
      lineas: [1],
    },
    {
      texto:
        "sys_root dice dónde está la raíz de la placa. Meson se lo pasa a pkg-config, que antepone esa raíz a cada ruta. Ahora todo es de la placa.",
      zonas: MAQUINAS2,
      tarjetas: foto({ libdir: true, sysRoot: true }),
      codigo: codigo(3),
      lineas: [2],
    },
  ];
}

export const COMUN_INI = [
  "[constants]",
  "cadena = '/opt/aarch64/bin'",
  "prefijo = 'aarch64-linux-gnu-'",
  "",
  "[binaries]",
  "cpp = cadena / prefijo + 'g++'",
  "",
  "[properties]",
  "colores_paleta = 8",
];
export const PLACA_A_INI = ["[properties]", "colores_paleta = 32"];

export function guionCapas(): PasoZonas[] {
  const zonas: readonly Zona[] = [
    { id: "comun", titulo: "comun.ini" },
    { id: "placa", titulo: "placa-a.ini" },
    { id: "meson", titulo: "Lo que lee Meson", lado: "host" },
  ];
  const valorDe = (archivos: readonly (readonly string[])[]) => {
    const m = leerArchivos(...archivos);
    return {
      cpp: String(m.binaries?.["cpp"]),
      colores: String(m.properties?.["colores_paleta"]),
    };
  };
  const solo = valorDe([COMUN_INI]);
  const ambos = valorDe([COMUN_INI, PLACA_A_INI]);
  const alReves = valorDe([PLACA_A_INI, COMUN_INI]);
  const tarjetas = (
    resultado?: { cpp: string; colores: string },
    activa?: string,
  ): Tarjeta[] => [
    { id: "c-cadena", texto: "cadena = '/opt/aarch64/bin'", zona: "comun" },
    { id: "c-prefijo", texto: "prefijo = 'aarch64-linux-gnu-'", zona: "comun" },
    { id: "c-colores", texto: "colores_paleta = 8", zona: "comun" },
    { id: "a-colores", texto: "colores_paleta = 32", zona: "placa" },
    ...(resultado
      ? [
          {
            id: "m-cpp",
            texto: `cpp: ${resultado.cpp}`,
            zona: "meson",
            ...(activa === "cpp" ? { estado: "activa" as const } : {}),
          },
          {
            id: "m-colores",
            texto: `colores_paleta: ${resultado.colores}`,
            zona: "meson",
            ...(activa === "colores" ? { estado: "activa" as const } : {}),
          },
        ]
      : []),
  ];
  const opciones = [
    { id: "8", texto: "8" },
    { id: "32", texto: "32" },
    { id: "error", texto: "Un error: la propiedad está repetida" },
  ];
  return [
    {
      texto:
        "[constants] guarda textos para no repetirlos. + une textos, y / une rutas, poniendo la barra.",
      zonas,
      tarjetas: tarjetas({ ...solo, colores: "?" }, "cpp").filter(
        (t) => t.id !== "m-colores",
      ),
      codigo: COMUN_INI,
      lineas: [0, 1, 2, 5],
    },
    {
      texto:
        "Se pueden pasar varios archivos: uno común y otro por placa. Los dos dicen colores_paleta.",
      zonas,
      tarjetas: tarjetas({ ...ambos, colores: "?" }).filter(
        (t) => t.id !== "m-colores",
      ),
      codigo: [
        "meson setup build-placa-a \\",
        "  --cross-file comun.ini \\",
        "  --cross-file placa-a.ini",
      ],
      lineas: [1, 2],
      predice: {
        pregunta: "¿Qué valor recibe el proyecto?",
        opciones,
        respuesta: ambos.colores,
        pista: "Se leen en orden, y una clave repetida se reemplaza.",
      },
    },
    {
      texto: `${ambos.colores}. Se leen en orden y el último gana. Comprobado con Meson 1.12.1. Si los pasas al revés, gana ${alReves.colores}.`,
      zonas,
      tarjetas: tarjetas(ambos, "colores"),
      codigo: [
        "meson setup build-placa-a \\",
        "  --cross-file comun.ini \\",
        "  --cross-file placa-a.ini",
      ],
      lineas: [2],
    },
  ];
}

export interface Archivos {
  nativo?: boolean;
  cruzado?: boolean;
}

export function configuracion(a: Archivos) {
  return {
    cruzado: a.cruzado === true,
    host: a.cruzado ? "aarch64-linux-gnu-g++" : a.nativo ? "clang++-21" : "c++",
    build: a.nativo ? "clang++-21" : "c++",
  };
}

export function guionNativo(): PasoZonas[] {
  const zonasDe = (cruzado: boolean): readonly Zona[] =>
    cruzado
      ? [
          { id: "build", titulo: "Compilador para build", lado: "build" },
          { id: "host", titulo: "Compilador para host", lado: "host" },
        ]
      : [
          {
            id: "build",
            titulo: "Build y host: la misma máquina",
            lado: "build",
          },
        ];
  const foto = (a: Archivos, activa = false): Tarjeta[] => {
    const c = configuracion(a);
    return [
      {
        id: "build",
        texto: c.build,
        zona: "build",
        ...(activa && !c.cruzado ? { estado: "activa" as const } : {}),
      },
      ...(c.cruzado ? [{ id: "host", texto: c.host, zona: "host" }] : []),
      {
        id: "cruza",
        texto: `is_cross_build() → ${c.cruzado}`,
        zona: "build",
      },
    ];
  };
  const NATIVO_INI = ["# clang21.ini", "[binaries]", "cpp = 'clang++-21'"];
  return [
    {
      texto:
        "Sin archivos, Meson toma el compilador del PATH o de la variable CXX. Una sola máquina.",
      zonas: zonasDe(false),
      tarjetas: foto({}),
      codigo: ["meson setup build"],
      lineas: [0],
    },
    {
      texto:
        "Un archivo nativo usa el mismo formato, pero describe la máquina de build. Fija la herramienta sin depender de una variable que alguien olvide.",
      zonas: zonasDe(false),
      tarjetas: foto({}),
      codigo: [
        ...NATIVO_INI,
        "",
        "meson setup build-clang --native-file clang21.ini",
      ],
      lineas: [1, 2, 4],
      predice: {
        pregunta: "Con --native-file, ¿qué devuelve meson.is_cross_build()?",
        opciones: [
          { id: "true", texto: "true: hay un archivo de máquina" },
          { id: "false", texto: "false: sigue siendo una sola máquina" },
        ],
        respuesta: String(configuracion({ nativo: true }).cruzado),
        pista:
          "Un archivo nativo no lleva [host_machine]: no habla de otra máquina.",
      },
    },
    {
      texto:
        "false. Sigue siendo un build nativo, ahora con clang++-21. Mesa lo usa para decir qué llvm-config debe encontrar Meson.",
      zonas: zonasDe(false),
      tarjetas: foto({ nativo: true }, true),
      codigo: [
        ...NATIVO_INI,
        "",
        "meson setup build-clang --native-file clang21.ini",
      ],
      lineas: [2],
    },
    {
      texto:
        "Los dos juntos: el nativo elige el compilador de tu portátil, para gen_paleta, y el cruzado el de la placa.",
      zonas: zonasDe(true),
      tarjetas: foto({ nativo: true, cruzado: true }),
      codigo: [
        "meson setup build-arm \\",
        "  --native-file clang21.ini \\",
        "  --cross-file aarch64.ini",
      ],
      lineas: [1, 2],
    },
  ];
}

export const ENTORNOS_PRUEBA: readonly {
  id: string;
  texto: string;
  e: Entorno;
}[] = [
  { id: "nativo", texto: "Build nativo", e: { cruzado: false } },
  {
    id: "qemu",
    texto: "Cruzado con qemu",
    e: { cruzado: true, wrapper: true },
  },
  { id: "sin", texto: "Cruzado sin envoltorio", e: { cruzado: true } },
];

const CONDICIONES: readonly { id: Condicion; si: string }[] = [
  { id: "puede", si: "if meson.can_run_host_binaries()" },
  { id: "no-cruza", si: "if not meson.is_cross_build()" },
  { id: "despiste", si: "if meson.is_cross_build()" },
];

export function desenlacePrueba(
  condicion: Condicion,
  e: Entorno,
): "corre" | "sin prueba, podía correr" | "SKIP" | "sin prueba" {
  const r = registrada(condicion, e);
  const p = puedeEjecutar(e);
  if (r) return p ? "corre" : "SKIP";
  return p ? "sin prueba, podía correr" : "sin prueba";
}

export function guionPreguntas(): PasoZonas[] {
  const zonas: readonly Zona[] = CONDICIONES.map((c) => ({
    id: c.id,
    titulo: c.si,
  }));
  const foto = (hasta: number, activa?: string): Tarjeta[] =>
    CONDICIONES.slice(0, hasta).flatMap((c) =>
      ENTORNOS_PRUEBA.map((en) => {
        const d = desenlacePrueba(c.id, en.e);
        return {
          id: `${c.id}.${en.id}`,
          texto: en.texto,
          detalle: d,
          zona: c.id,
          estado:
            `${c.id}.${en.id}` === activa
              ? ("activa" as const)
              : d === "corre" || d === "sin prueba"
                ? ("bien" as const)
                : ("mal" as const),
        };
      }),
    );
  const codigo = (c: number) => [
    CONDICIONES[c]!.si,
    "  test('paleta-valida', visor, args: ['--comprueba'])",
    "endif",
  ];
  const qemu = ENTORNOS_PRUEBA[1]!;
  return [
    {
      texto:
        "La prueba ejecuta visor. can_run_host_binaries() responde si aquí se pueden ejecutar los binarios del host. Con ella, cada build hace lo correcto.",
      zonas,
      tarjetas: foto(1),
      codigo: codigo(0),
      lineas: [0],
    },
    {
      texto:
        "is_cross_build() responde otra cosa: si el build es cruzado. Alguien la usa para la misma decisión.",
      zonas,
      tarjetas: foto(1),
      codigo: codigo(1),
      lineas: [0],
      predice: {
        pregunta: "Cruzado con qemu: ¿corre la prueba?",
        opciones: [
          { id: "corre", texto: "Sí, a través de qemu" },
          {
            id: "sin prueba, podía correr",
            texto: "No: no se registra",
          },
        ],
        respuesta: desenlacePrueba("no-cruza", qemu.e),
        pista: "Con qemu el build sigue siendo cruzado.",
      },
    },
    {
      texto:
        "No se registra, aunque qemu podía correrla. Quien cruza con qemu se queda sin prueba.",
      zonas,
      tarjetas: foto(2, "no-cruza.qemu"),
      codigo: codigo(1),
      lineas: [0],
    },
    {
      texto:
        "Y si olvidas el not, la prueba se registra justo cuando no se puede correr. meson test la marca SKIP, y nada se prueba. Comprobado con Meson 1.12.1: sale con código 77.",
      zonas,
      tarjetas: foto(3, "despiste.sin"),
      codigo: codigo(2),
      lineas: [0],
    },
  ];
}
