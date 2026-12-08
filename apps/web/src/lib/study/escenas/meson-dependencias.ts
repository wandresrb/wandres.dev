export type Desenlace = "encontrada" | "sigue" | "error";

export const DESENLACES: Readonly<Record<Desenlace, string>> = {
  encontrada: "La encuentra",
  sigue: "Sigue sin ella",
  error: "Para con error",
};

export const OPCIONES_DESENLACE = Object.values(DESENLACES);

export type EstadoEslabon = "pasa" | "rechaza" | "encuentra" | "salta";

export const ESTADOS: Readonly<Record<EstadoEslabon, string>> = {
  pasa: "no está",
  rechaza: "no cumple",
  encuentra: "encontrado",
  salta: "no se busca",
};

export interface Eslabon {
  nombre: string;
  estado: EstadoEslabon;
  dice: string;
  etiqueta?: string;
}

export interface Resultado {
  eslabones: readonly Eslabon[];
  desenlace: Desenlace;
  found: boolean;
  version?: string;
  via?: string;
  titulo?: string;
  nota?: string;
}

export function cumple(version: string, restriccion?: string): boolean {
  if (!restriccion) return true;
  const m = /^(>=|<)(.+)$/.exec(restriccion);
  if (!m) throw new Error(`restricción desconocida: ${restriccion}`);
  const a = version.split(".").map(Number);
  const b = m[2]!.split(".").map(Number);
  let orden = 0;
  for (let i = 0; i < Math.max(a.length, b.length) && orden === 0; i += 1)
    orden = Math.sign((a[i] ?? 0) - (b[i] ?? 0));
  return m[1] === ">=" ? orden >= 0 : orden < 0;
}

export interface Maquina {
  pkgconfig: string | null;
  cmake: string | null;
  subproyecto: string | null;
}

export type Requerida = "true" | "false" | "enabled" | "auto" | "disabled";

export interface Pedido {
  nombre: string;
  version?: string;
  requerida: Requerida;
  fallback: boolean;
}

export function buscar(m: Maquina, p: Pedido): Resultado {
  if (p.requerida === "disabled")
    return {
      eslabones: [
        {
          nombre: "get_option",
          estado: "salta",
          dice: "La opción vale disabled: ni se busca, aunque esté instalada. found() devuelve false.",
        },
      ],
      desenlace: "sigue",
      found: false,
    };
  const pide = p.version ? `, y pides ${p.version}` : "";
  const eslabones: Eslabon[] = [];
  const intentar = (nombre: string, version: string | null, de: string) => {
    if (version === null) {
      eslabones.push({
        nombre,
        estado: "pasa",
        dice: `${de} no da nada.`,
      });
      return false;
    }
    if (!cumple(version, p.version)) {
      eslabones.push({
        nombre,
        estado: "rechaza",
        dice: `${de} da ${p.nombre} ${version}${pide}. No cumple, así que cuenta como no encontrada.`,
      });
      return false;
    }
    eslabones.push({
      nombre,
      estado: "encuentra",
      dice: `${de} da ${p.nombre} ${version}${pide}. Sirve.`,
    });
    return true;
  };
  const hallada = (version: string, via: string): Resultado => ({
    eslabones,
    desenlace: "encontrada",
    found: true,
    version,
    via,
  });
  if (intentar("pkg-config", m.pkgconfig, "pkg-config"))
    return hallada(m.pkgconfig!, "pkg-config");
  if (intentar("CMake", m.cmake, "CMake")) return hallada(m.cmake!, "CMake");
  if (
    p.fallback &&
    intentar("subprojects/", m.subproyecto, "El subproyecto de reserva")
  )
    return hallada(m.subproyecto!, "subproyecto");
  const obligatoria = p.requerida === "true" || p.requerida === "enabled";
  return {
    eslabones,
    desenlace: obligatoria ? "error" : "sigue",
    found: false,
  };
}

export function codigoDe(p: Pedido): string[] {
  const requerida =
    p.requerida === "true"
      ? []
      : p.requerida === "false"
        ? ["  required: false,"]
        : ["  required: get_option('uso'),"];
  return [
    `${p.nombre} = dependency('${p.nombre}',`,
    ...(p.version ? [`  version: '${p.version}',`] : []),
    ...requerida,
    ...(p.fallback ? [`  fallback: ['${p.nombre}', '${p.nombre}_dep'],`] : []),
    ")",
    "",
    `executable('app', 'main.cpp', dependencies: ${p.nombre})`,
  ];
}

export interface Fila {
  nombre: string;
  valor: string;
}

export const filasDe = (m: Maquina): Fila[] => [
  { nombre: "pkg-config", valor: m.pkgconfig ?? "sin .pc" },
  { nombre: "CMake", valor: m.cmake ?? "sin paquete" },
  { nombre: "subprojects/", valor: m.subproyecto ?? "sin copia" },
];

export interface Prediccion {
  opciones: readonly string[];
  respuesta: string;
  pista: string;
}

export interface PasoBusqueda {
  texto: string;
  filas: readonly Fila[];
  resultado: Resultado;
  visibles: number;
  final: boolean;
  codigo: readonly string[];
  predice?: Prediccion;
}

export function veredicto(r: Resultado): string {
  if (r.nota) return r.nota;
  if (r.desenlace === "error")
    return "meson setup se detiene y nombra lo que falta.";
  if (r.desenlace === "sigue") return "found() es false. meson setup sigue.";
  return `found() es true. ${r.version}, vía ${r.via}.`;
}

function recorrer(caso: {
  intro: string;
  filas: readonly Fila[];
  resultado: Resultado;
  codigo: readonly string[];
  pista?: string;
  cierre?: string;
  pregunta?: { opciones: readonly string[]; respuesta: string };
}): PasoBusqueda[] {
  const { filas, resultado, codigo } = caso;
  const paso = (
    texto: string,
    visibles: number,
    final: boolean,
    predice?: Prediccion,
  ): PasoBusqueda => ({
    texto,
    filas,
    resultado,
    visibles,
    final,
    codigo,
    ...(predice ? { predice } : {}),
  });
  return [
    paso(
      caso.intro,
      0,
      false,
      caso.pista
        ? {
            opciones: caso.pregunta?.opciones ?? OPCIONES_DESENLACE,
            respuesta:
              caso.pregunta?.respuesta ?? DESENLACES[resultado.desenlace],
            pista: caso.pista,
          }
        : undefined,
    ),
    ...resultado.eslabones.map((e, k) => paso(e.dice, k + 1, false)),
    paso(
      `${veredicto(resultado)} ${caso.cierre ?? ""}`.trim(),
      resultado.eslabones.length,
      true,
    ),
  ];
}

const ZLIB: Pedido = {
  nombre: "zlib",
  version: ">=1.3",
  requerida: "false",
  fallback: false,
};
const vacia: Maquina = { pkgconfig: null, cmake: null, subproyecto: null };

const caso = (
  m: Maquina,
  p: Pedido,
  intro: string,
  pista: string | undefined,
  cierre = "",
) => ({
  intro,
  filas: filasDe(m),
  resultado: buscar(m, p),
  codigo: codigoDe(p),
  cierre,
  ...(pista ? { pista } : {}),
});

export function guionTraza(): PasoBusqueda[] {
  return [
    ...recorrer(
      caso(
        { ...vacia, pkgconfig: "1.3.1" },
        ZLIB,
        "Máquina A: tiene zlib 1.3.1, con su archivo .pc. Esta línea pide 1.3 o mayor, y puede faltar. Sigue la búsqueda.",
        undefined,
        "Compila y enlaza.",
      ),
    ),
    ...recorrer(
      caso(
        { ...vacia, pkgconfig: "1.2.11" },
        ZLIB,
        "Máquina B: zlib 1.2.11. ¿Cómo termina?",
        "Mira la versión que pides, y qué dice required.",
        "Configura y sigue.",
      ),
    ),
    ...recorrer(
      caso(
        vacia,
        ZLIB,
        "Máquina C: no hay zlib. ¿Cómo termina?",
        "required: false dice qué pasa cuando nadie la da.",
      ),
    ),
    ...recorrer(
      caso(
        { ...vacia, pkgconfig: "1.2.11" },
        { ...ZLIB, requerida: "true" },
        "Vuelve a la máquina B y quita required: false. ¿Cómo termina?",
        "Por defecto una dependencia es obligatoria.",
        "Ese fallo vale más de lo que parece: ocurre en segundos, al principio, y nombra el problema.",
      ),
    ),
  ];
}

const PNG: Pedido = {
  nombre: "libpng",
  requerida: "auto",
  fallback: false,
};

export function guionFeature(): PasoBusqueda[] {
  return [
    ...recorrer(
      caso(
        { ...vacia, pkgconfig: "1.6.43" },
        { ...PNG, requerida: "disabled" },
        "libpng está instalada, pero la opción del proyecto vale disabled. ¿Cómo termina?",
        "disabled no pregunta a nadie.",
      ),
    ),
    ...recorrer(
      caso(
        vacia,
        PNG,
        "Ahora vale auto, en una máquina sin libpng. ¿Cómo termina?",
        "Con auto se usa si está.",
        "El objeto existe igual, y dependencies: lo ignora.",
      ),
    ),
    ...recorrer(
      caso(
        vacia,
        { ...PNG, requerida: "enabled" },
        "Y con enabled, en la misma máquina. ¿Cómo termina?",
        "enabled la vuelve obligatoria.",
        "Así decide quien compila, sin tocar meson.build.",
      ),
    ),
  ];
}

const FMT: Pedido = {
  nombre: "fmt",
  version: ">=10.0",
  requerida: "true",
  fallback: true,
};

export function guionFallback(): PasoBusqueda[] {
  return [
    ...recorrer(
      caso(
        { ...vacia, pkgconfig: "9.1.0", subproyecto: "10.2.1" },
        FMT,
        "fmt es obligatoria, y el sistema trae 9.1.0. Pero el proyecto lleva su copia en subprojects/. ¿Cómo termina?",
        "Antes de parar, Meson prueba el plan B.",
        "Lo que recibes es un objeto de dependencia, igual que si viniera del sistema.",
      ),
    ),
    ...recorrer(
      caso(
        { ...vacia, pkgconfig: "10.1.1", subproyecto: "10.2.1" },
        FMT,
        "Otra máquina trae 10.1.1. ¿Compila la copia del proyecto?",
        "El subproyecto solo entra si el sistema no da lo pedido.",
        "Quien tiene la biblioteca usa la suya, y quien no, compila sin instalar nada.",
      ),
    ),
  ];
}

export function findLibrary(
  m: { so: boolean; cabecera: boolean },
  exigeCabecera: boolean,
): Resultado {
  const eslabones: Eslabon[] = [
    {
      nombre: "enlazador",
      estado: m.so ? "encuentra" : "pasa",
      dice: m.so
        ? "Busca como lo haría el enlazador, y el archivo libfoo.so existe. No sabe su versión ni sus banderas."
        : "Busca como lo haría el enlazador, y no hay ningún libfoo.",
    },
  ];
  if (m.so && exigeCabecera)
    eslabones.push({
      nombre: "has_headers",
      estado: m.cabecera ? "encuentra" : "pasa",
      dice: m.cabecera
        ? "foo.h también está."
        : "foo.h no está: hay paquete de ejecución y no el de desarrollo.",
    });
  const found = m.so && (!exigeCabecera || m.cabecera);
  return {
    eslabones,
    desenlace: found ? "encontrada" : "sigue",
    found,
    ...(found
      ? {
          via: "el enlazador",
          nota: "found() es true. Pero no sabe la versión: este objeto ni tiene el método version().",
        }
      : {}),
  };
}

export interface Programa {
  reemplazo?: string;
  maquina?: string;
  fuentes?: string;
  dirs?: string;
  path?: string;
}

const LUGARES: readonly { id: keyof Programa; nombre: string }[] = [
  { id: "reemplazo", nombre: "override_find_program" },
  { id: "maquina", nombre: "archivo de máquina" },
  { id: "fuentes", nombre: "árbol de fuentes" },
  { id: "dirs", nombre: "dirs:" },
  { id: "path", nombre: "PATH" },
];

export function findProgram(
  m: Programa,
  version: string,
  obligatorio = true,
): Resultado {
  const eslabones: Eslabon[] = [];
  for (const { id, nombre } of LUGARES) {
    const v = m[id];
    if (v === undefined) {
      eslabones.push({
        nombre,
        estado: "pasa",
        dice: `Mira en ${nombre}: nada.`,
      });
      continue;
    }
    if (!cumple(v, version)) {
      eslabones.push({
        nombre,
        estado: "rechaza",
        dice: `Mira en ${nombre}: protoc --version dice ${v}, y pides ${version}.`,
      });
      continue;
    }
    eslabones.push({
      nombre,
      estado: "encuentra",
      dice: `Mira en ${nombre}: protoc --version dice ${v}. Sirve, y no sigue buscando.`,
    });
    return {
      eslabones,
      desenlace: "encontrada",
      found: true,
      version: v,
      via: nombre,
    };
  }
  return {
    eslabones,
    desenlace: obligatorio ? "error" : "sigue",
    found: false,
  };
}

export function hasHeader(cabecera: string, hay: boolean): Resultado {
  return {
    eslabones: [
      {
        nombre: "compilador",
        estado: hay ? "encuentra" : "pasa",
        dice: `Compila un programa pequeño que incluye ${cabecera}. ${hay ? "Compila" : "No compila"}, y devuelve ${hay}.`,
      },
    ],
    desenlace: hay ? "encontrada" : "sigue",
    found: hay,
    titulo: `Devuelve ${hay}`,
    nota: hay
      ? `${cabecera} existe en esta máquina.`
      : `${cabecera} no existe en esta máquina, y meson setup sigue: es una pregunta, no un requisito.`,
  };
}

const libFilas = (cabecera: boolean): Fila[] => [
  { nombre: "libfoo.so", valor: "está" },
  { nombre: "foo.h", valor: cabecera ? "está" : "falta" },
];
const codigoLib = (exige: boolean) => [
  "cxx = meson.get_compiler('cpp')",
  "foo = cxx.find_library('foo',",
  "  dirs: ['/opt/foo/lib'],",
  ...(exige ? ["  has_headers: ['foo.h'],"] : []),
  "  required: false)",
];

export function guionFindLibrary(): PasoBusqueda[] {
  const sinCabecera = { so: true, cabecera: false };
  return [
    ...recorrer({
      intro:
        "Esta biblioteca no trae .pc ni CMake: solo un libfoo.so en /opt/foo/lib, sin su foo.h. Se le pregunta al compilador. ¿Cómo termina?",
      filas: libFilas(false),
      resultado: findLibrary(sinCabecera, false),
      codigo: codigoLib(false),
      pista: "find_library solo mira que el archivo exista.",
      cierre: "La compilación fallará después, al buscar foo.h.",
    }),
    ...recorrer({
      intro: "Añade has_headers. ¿Cómo termina?",
      filas: libFilas(false),
      resultado: findLibrary(sinCabecera, true),
      codigo: codigoLib(true),
      pista: "Ahora exige también el encabezado.",
      cierre: "Mejor saberlo al configurar.",
    }),
    ...recorrer({
      intro: "Instala el paquete de desarrollo, que trae foo.h. ¿Cómo termina?",
      filas: libFilas(true),
      resultado: findLibrary({ so: true, cabecera: true }, true),
      codigo: codigoLib(true),
      pista: "Ya están las dos piezas.",
    }),
  ];
}

const VERDAD = ["Devuelve true", "Devuelve false"] as const;

export function guionHasHeader(): PasoBusqueda[] {
  const codigo = (cabecera: string, macro: string) => [
    "cxx = meson.get_compiler('cpp')",
    `config.set10('${macro}',`,
    `  cxx.has_header('${cabecera}'))`,
  ];
  const caso = (
    cabecera: string,
    hay: boolean,
    macro: string,
    intro: string,
    pista: string,
    cierre: string,
  ) => {
    const resultado = hasHeader(cabecera, hay);
    return recorrer({
      intro,
      filas: [
        { nombre: "máquina", valor: "Linux" },
        { nombre: cabecera, valor: hay ? "está" : "falta" },
      ],
      resultado,
      codigo: codigo(cabecera, macro),
      pista,
      cierre,
      pregunta: { opciones: VERDAD, respuesta: resultado.titulo! },
    });
  };
  return [
    ...caso(
      "sys/epoll.h",
      true,
      "TIENE_EPOLL",
      "En Linux, epoll espera eventos de muchos sockets a la vez. ¿Qué devuelve has_header?",
      "Linux trae sys/epoll.h.",
      "TIENE_EPOLL vale 1 en el archivo configurado.",
    ),
    ...caso(
      "sys/event.h",
      false,
      "TIENE_KQUEUE",
      "kqueue hace lo mismo en macOS y en los BSD. En la misma máquina Linux, ¿qué devuelve?",
      "Pregunta por la capacidad, no por el nombre del sistema.",
      "TIENE_KQUEUE vale 0, y tu código elige epoll. En un BSD sería al revés, sin un if sobre el sistema.",
    ),
  ];
}

export function guionFindProgram(): PasoBusqueda[] {
  const programa = { path: "3.12.4" };
  const codigo = ["protoc = find_program('protoc',", "  version: '>=3.20')"];
  return [
    ...recorrer({
      intro:
        "Una herramienta: protoc, obligatoria, 3.20 o mayor. En el PATH hay 3.12.4. ¿Cómo termina?",
      filas: [{ nombre: "PATH", valor: "protoc 3.12.4" }],
      resultado: findProgram(programa, ">=3.20"),
      codigo,
      pista: "Meson comprueba la versión corriendo el programa con --version.",
    }),
    ...recorrer({
      intro:
        "El archivo de máquina declara un protoc 25.1. ¿Cómo termina, sin tocar el proyecto?",
      filas: [
        { nombre: "archivo de máquina", valor: "protoc 25.1" },
        { nombre: "PATH", valor: "protoc 3.12.4" },
      ],
      resultado: findProgram({ ...programa, maquina: "25.1" }, ">=3.20"),
      codigo,
      pista: "El archivo de máquina va antes que el PATH.",
      cierre:
        "Es lo que permite, en compilación cruzada, decir qué herramientas usar.",
    }),
  ];
}

export const SISTEMA_PC = "/usr/lib/pkgconfig";

export function buscarPc(
  prefijo: string,
  version: string,
  pkgConfigPath: string | null,
  pide = ">=1.3",
): Resultado {
  const carpeta = `${prefijo}/lib/pkgconfig`;
  const eslabones: Eslabon[] = [];
  const hallada = (): Resultado => ({
    eslabones,
    desenlace: "encontrada",
    found: true,
    version,
    via: "pkg-config",
    nota: `found() es true. Cflags: -I${prefijo}/include. Libs: -L${prefijo}/lib -lz.`,
  });
  const ok = cumple(version, pide);
  if (pkgConfigPath === null)
    eslabones.push({
      nombre: "PKG_CONFIG_PATH",
      estado: "salta",
      etiqueta: "sin definir",
      dice: "PKG_CONFIG_PATH no está definida: no añade carpetas.",
    });
  else {
    const esta = pkgConfigPath === carpeta;
    eslabones.push({
      nombre: "PKG_CONFIG_PATH",
      estado: esta ? (ok ? "encuentra" : "rechaza") : "pasa",
      dice: esta
        ? `En ${carpeta} está zlib.pc, con Version: ${version}.`
        : `En ${pkgConfigPath} no hay zlib.pc.`,
    });
    if (esta && ok) return hallada();
  }
  const enSistema = carpeta === SISTEMA_PC;
  eslabones.push({
    nombre: SISTEMA_PC,
    estado: enSistema ? (ok ? "encuentra" : "rechaza") : "pasa",
    dice: enSistema
      ? `En la carpeta del sistema está zlib.pc, con Version: ${version}.`
      : "En la carpeta del sistema no hay zlib.pc.",
  });
  if (enSistema && ok) return hallada();
  eslabones.push({
    nombre: "CMake",
    estado: "pasa",
    dice: "CMake tampoco la conoce.",
  });
  return {
    eslabones,
    desenlace: "error",
    found: false,
    nota: 'meson setup se detiene: Dependency "zlib" not found (tried pkg-config and cmake).',
  };
}

export function guionPc(): PasoBusqueda[] {
  const OPT = "/opt/zlib-1.3";
  const codigo = (ruta: string | null) => [
    ...(ruta ? [`# PKG_CONFIG_PATH=${ruta} meson setup build`] : []),
    "zlib = dependency('zlib', version: '>=1.3')",
  ];
  const filas = (prefijo: string, ruta: string | null): Fila[] => [
    { nombre: "zlib.pc", valor: `${prefijo}/lib/pkgconfig` },
    { nombre: "PKG_CONFIG_PATH", valor: ruta ?? "sin definir" },
  ];
  const caso = (
    prefijo: string,
    ruta: string | null,
    intro: string,
    pista?: string,
    cierre?: string,
  ) =>
    recorrer({
      intro,
      filas: filas(prefijo, ruta),
      resultado: buscarPc(prefijo, "1.3.1", ruta),
      codigo: codigo(ruta),
      ...(pista ? { pista } : {}),
      ...(cierre ? { cierre } : {}),
    });
  return [
    ...caso(
      "/usr",
      null,
      "zlib se instaló con el sistema y dejó zlib.pc en su carpeta. Meson le pregunta a pkg-config.",
      undefined,
      "Meson compara Version con tu restricción y guarda Cflags y Libs.",
    ),
    ...caso(
      OPT,
      null,
      `Otra máquina tiene zlib en ${OPT}, y su .pc en ${OPT}/lib/pkgconfig. ¿Cómo termina?`,
      "pkg-config no busca en cualquier carpeta.",
    ),
    ...caso(
      OPT,
      `${OPT}/lib/pkgconfig`,
      "Ahora quien compila define PKG_CONFIG_PATH, sin tocar meson.build. ¿Cómo termina?",
      "PKG_CONFIG_PATH se mira primero.",
      "Las banderas salen del .pc: nadie las escribió a mano.",
    ),
  ];
}

export const FINALES_VISOR = [
  "Compila con PNG",
  "Compila sin PNG",
  "Falla al compilar",
] as const;

export function visor(instalada: boolean, conIf: boolean): Resultado {
  const macro = instalada || !conIf;
  const eslabones: Eslabon[] = [
    {
      nombre: "dependency",
      estado: instalada ? "encuentra" : "pasa",
      dice: instalada
        ? "libpng está: found() es true."
        : "libpng no está. required: false deja seguir, y found() es false.",
    },
    {
      nombre: "-DCON_PNG",
      estado: macro ? (instalada ? "encuentra" : "rechaza") : "salta",
      etiqueta: macro ? "se añade" : "no se añade",
      dice: conIf
        ? instalada
          ? "El if entra y añade -DCON_PNG."
          : "El if no entra: no hay -DCON_PNG."
        : "Sin if, -DCON_PNG va siempre.",
    },
    {
      nombre: "#include <png.h>",
      estado: macro ? (instalada ? "encuentra" : "rechaza") : "salta",
      etiqueta: macro ? (instalada ? "compila" : "no existe") : "no se incluye",
      dice: macro
        ? instalada
          ? "Con la macro, main.cpp incluye png.h, y existe."
          : "Con la macro, main.cpp incluye png.h. Pero no existe."
        : "Sin la macro, main.cpp no incluye png.h.",
    },
  ];
  const [con, sin, falla] = FINALES_VISOR;
  if (instalada)
    return {
      eslabones,
      desenlace: "encontrada",
      found: true,
      titulo: con,
      nota: "El visor abre PNG.",
    };
  if (conIf)
    return {
      eslabones,
      desenlace: "sigue",
      found: false,
      titulo: sin,
      nota: "dependencies: ignora el objeto no encontrado. El visor compila, sin PNG.",
    };
  return {
    eslabones,
    desenlace: "error",
    found: false,
    titulo: falla,
    nota: "meson setup pasó. El error llega con ninja: png.h: No such file or directory.",
  };
}

export function guionFound(): PasoBusqueda[] {
  const codigo = (conIf: boolean) => [
    "png = dependency('libpng', required: false)",
    "banderas = []",
    ...(conIf
      ? ["if png.found()", "  banderas += '-DCON_PNG'", "endif"]
      : ["banderas += '-DCON_PNG'"]),
    "executable('visor', 'main.cpp',",
    "  dependencies: png, cpp_args: banderas)",
  ];
  const caso = (
    instalada: boolean,
    conIf: boolean,
    intro: string,
    pista?: string,
  ) => {
    const resultado = visor(instalada, conIf);
    return recorrer({
      intro,
      filas: [
        { nombre: "libpng", valor: instalada ? "1.6.43" : "sin .pc" },
        { nombre: "png.h", valor: instalada ? "está" : "falta" },
      ],
      resultado,
      codigo: codigo(conIf),
      ...(pista
        ? {
            pista,
            pregunta: { opciones: FINALES_VISOR, respuesta: resultado.titulo! },
          }
        : {}),
    });
  };
  return [
    ...caso(
      true,
      true,
      "main.cpp abre PNG solo si existe la macro CON_PNG. En esta máquina hay libpng.",
    ),
    ...caso(
      false,
      true,
      "Otra máquina no tiene libpng. ¿Cómo termina?",
      "Mira qué hace el if cuando found() es false.",
    ),
    ...caso(
      false,
      false,
      "Alguien quita el if y deja la macro siempre. En la misma máquina, ¿cómo termina?",
      "La macro hace que main.cpp incluya png.h.",
    ),
  ];
}

export function comprobarVersion(
  version: string,
  restricciones: readonly string[],
): Resultado {
  const eslabones: Eslabon[] = restricciones.map((r) => ({
    nombre: `'${r}'`,
    estado: cumple(version, r) ? "encuentra" : "rechaza",
    etiqueta: cumple(version, r) ? "cumple" : "no cumple",
    dice: `${version} ${cumple(version, r) ? "cumple" : "no cumple"} ${r}.`,
  }));
  const fallan = restricciones.filter((r) => !cumple(version, r));
  if (fallan.length === 0)
    return {
      eslabones,
      desenlace: "encontrada",
      found: true,
      version,
      via: "pkg-config",
      nota: `found() es true, y version() devuelve '${version}'.`,
    };
  return {
    eslabones,
    desenlace: "error",
    found: false,
    nota: `Cuenta como no encontrada. meson setup para: need ${fallan.map((r) => `'${r}'`).join(", ")}, found '${version}'.`,
  };
}

export function guionVersion(): PasoBusqueda[] {
  const lista = [">=1.2", "<2.0"];
  const codigo = ["zlib = dependency('zlib',", "  version: ['>=1.2', '<2.0'])"];
  const caso = (version: string, intro: string, pista?: string) =>
    recorrer({
      intro,
      filas: [{ nombre: "zlib.pc", valor: `Version: ${version}` }],
      resultado: comprobarVersion(version, lista),
      codigo,
      ...(pista ? { pista } : {}),
    });
  return [
    ...caso(
      "1.3.1",
      "Una lista pone varias condiciones, y deben cumplirse todas. Esta máquina da 1.3.1.",
    ),
    ...caso(
      "1.1.0",
      "Esta da 1.1.0. ¿Cómo termina?",
      "Es obligatoria, y 1.1.0 es menor que 1.2.",
    ),
    ...caso(
      "2.0.1",
      "Y esta, 2.0.1. ¿Cómo termina?",
      "Cumplir una condición no basta.",
    ),
  ];
}

export function fallbackPorNombre(registra: boolean): Resultado {
  const eslabones: Eslabon[] = [
    { nombre: "pkg-config", estado: "pasa", dice: "pkg-config no da nada." },
    { nombre: "CMake", estado: "pasa", dice: "CMake no da nada." },
    {
      nombre: "subprojects/fmt",
      estado: "encuentra",
      etiqueta: "se configura",
      dice: "Entra al subproyecto fmt y lo configura.",
    },
    {
      nombre: "override_dependency",
      estado: registra ? "encuentra" : "pasa",
      etiqueta: registra ? "registrada" : "no registra",
      dice: registra
        ? "El subproyecto registró fmt con meson.override_dependency."
        : "El subproyecto no registró fmt, y nadie dijo qué variable tomar.",
    },
  ];
  return registra
    ? {
        eslabones,
        desenlace: "encontrada",
        found: true,
        version: "10.2.1",
        via: "subproyecto",
      }
    : {
        eslabones,
        desenlace: "error",
        found: false,
        nota: "meson setup avisa que el subproyecto no la registró, y para: fmt es obligatoria.",
      };
}

export function guionOverride(): PasoBusqueda[] {
  const codigo = (registra: boolean) => [
    "fmt = dependency('fmt', fallback: 'fmt')",
    "",
    "# subprojects/fmt/meson.build",
    "fmt_dep = declare_dependency(...)",
    ...(registra ? ["meson.override_dependency('fmt', fmt_dep)"] : []),
  ];
  const caso = (
    registra: boolean,
    intro: string,
    pista: string,
    cierre?: string,
  ) =>
    recorrer({
      intro,
      filas: [
        { nombre: "sistema", valor: "sin .pc" },
        { nombre: "subprojects/fmt", valor: "10.2.1" },
        {
          nombre: "override_dependency",
          valor: registra ? "registra fmt" : "sin registrar",
        },
      ],
      resultado: fallbackPorNombre(registra),
      codigo: codigo(registra),
      pista,
      ...(cierre ? { cierre } : {}),
    });
  return [
    ...caso(
      false,
      "fallback da solo el nombre del subproyecto, sin variable. El sistema no tiene fmt. ¿Cómo termina?",
      "Si no dices qué variable tomar, el subproyecto tiene que decirlo.",
    ),
    ...caso(
      true,
      "El subproyecto añade una línea. ¿Cómo termina?",
      "Ahora el subproyecto dice cuál es su dependencia.",
      "Es la forma moderna: el proyecto que usa fmt no necesita saber cómo se llama su variable.",
    ),
  ];
}

export function guionReproducible(): PasoBusqueda[] {
  const pedido: Pedido = {
    nombre: "zlib",
    version: ">=1.2.11",
    requerida: "true",
    fallback: false,
  };
  const caso = (
    nombre: string,
    version: string,
    intro: string,
    pista?: string,
  ) => {
    const r = buscar({ ...vacia, pkgconfig: version }, pedido);
    const resultado: Resultado = {
      ...r,
      nota: `meson-info/intro-dependencies.json anota: zlib, versión ${r.version}.`,
    };
    return recorrer({
      intro,
      filas: [{ nombre: nombre, valor: `zlib ${version}` }],
      resultado,
      codigo: codigoDe(pedido),
      ...(pista
        ? {
            pista,
            pregunta: {
              opciones: ["1.2.11", "1.2.13", "1.3.1"],
              respuesta: r.version!,
            },
          }
        : {}),
    });
  };
  return [
    ...caso(
      "máquina A",
      "1.2.13",
      "El mismo meson.build en dos máquinas. La A tiene zlib 1.2.13.",
    ),
    ...caso(
      "máquina B",
      "1.3.1",
      "La B tiene 1.3.1. ¿Con qué versión construye?",
      "La restricción dice qué aceptas, no qué usas.",
    ),
  ];
}

export const MAQUINA_INICIAL: Maquina = {
  pkgconfig: "1.2.11",
  cmake: null,
  subproyecto: null,
};

export const PEDIDO_INICIAL: Pedido = { ...ZLIB, requerida: "true" };
