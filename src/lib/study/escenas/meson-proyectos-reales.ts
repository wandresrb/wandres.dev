export type Fase = "configurar" | "compilar" | "enlazar" | "ejecutar";

export interface Rama {
  fase: Fase;
  nombre: string;
  quien: string;
  mirar: string;
}

export const FASES: readonly Rama[] = [
  {
    fase: "configurar",
    nombre: "Configurar",
    quien: "meson setup",
    mirar: "meson-logs/meson-log.txt",
  },
  {
    fase: "compilar",
    nombre: "Compilar",
    quien: "el compilador",
    mirar: "la línea de compilación",
  },
  {
    fase: "enlazar",
    nombre: "Enlazar",
    quien: "el enlazador",
    mirar: "quién da la biblioteca",
  },
  {
    fase: "ejecutar",
    nombre: "Ejecutar",
    quien: "nadie",
    mirar: "las banderas de cada objetivo",
  },
];

export interface Figuras {
  orden: boolean;
  incluye: boolean;
  enlaza: boolean;
  estandar: boolean;
  abi: boolean;
}

export type IdSintoma = keyof Figuras;

export const INICIAL: Figuras = {
  orden: false,
  incluye: false,
  enlaza: true,
  estandar: false,
  abi: false,
};
const SANO: Figuras = {
  orden: true,
  incluye: true,
  enlaza: true,
  estandar: true,
  abi: true,
};
export const FIGURAS_ROTO: Figuras = { ...SANO, enlaza: false };

export interface Sintoma {
  id: IdSintoma;
  fase: Fase;
  comando: string;
  mensaje: readonly string[];
  causa: string;
  arreglo: string;
  trampas: readonly string[];
  hecho: string;
}

const SINTOMAS: readonly Sintoma[] = [
  {
    id: "orden",
    fase: "configurar",
    comando: "meson setup build",
    mensaje: [
      'demo/meson.build:1:45: ERROR: Unknown variable name "figuras_dep".',
    ],
    causa:
      "subdir('demo') corre antes de que exista la dependencia. El orden de los subdir es parte del programa.",
    arreglo: "Mover subdir('demo') al final",
    trampas: [
      "Borrar subdir('demo')",
      "Definir figuras_dep otra vez dentro de demo/",
    ],
    hecho: "Configura. Ahora empieza a compilar, y sale el siguiente error.",
  },
  {
    id: "incluye",
    fase: "compilar",
    comando: "meson compile -C build",
    mensaje: [
      "demo.cpp:1:10: fatal error: figuras.hpp: No such file or directory",
    ],
    causa:
      "La biblioteca compiló, pero demo no ve su cabecera. La dependencia solo declara link_with, y las carpetas de cabeceras no se heredan por enlazar.",
    arreglo: "Añadir include_directories a declare_dependency",
    trampas: [
      "Copiar figuras.hpp dentro de demo/",
      "Añadir link_with otra vez",
    ],
    hecho:
      "declare_dependency debe llevar lo que necesita quien la usa. Aparece otro error en la misma fase.",
  },
  {
    id: "estandar",
    fase: "compilar",
    comando: "meson compile -C build",
    mensaje: ["demo.cpp:6:8: error: 'print' is not a member of 'std'"],
    causa:
      "El proyecto no declara estándar, así que se usa el del compilador, que es anterior a C++23.",
    arreglo: "default_options: ['cpp_std=c++23']",
    trampas: ["Quitar std::print de demo.cpp", "Cambiar de compilador"],
    hecho: "Ya compila y enlaza. El programa corre.",
  },
  {
    id: "enlaza",
    fase: "enlazar",
    comando: "meson compile -C build",
    mensaje: ["undefined reference to `distancia(Punto const&, Punto const&)'"],
    causa:
      "Las cabeceras llegan y compila, pero nadie le da a demo el código de la biblioteca: la dependencia perdió link_with.",
    arreglo: "Devolver link_with: figuras a la dependencia",
    trampas: ["Añadir include_directories", "Añadir cpp_std=c++23"],
    hecho: "Enlaza de nuevo. Cada fase tenía su sospechoso.",
  },
  {
    id: "abi",
    fase: "ejecutar",
    comando: "./build/demo/demo",
    mensaje: [],
    causa:
      "La biblioteca se compila con -DFIGURAS_DOBLE, y demo no. Esa macro cambia la forma de un tipo público: el enlazador no puede detectarlo, porque los nombres coinciden.",
    arreglo: "Poner compile_args en declare_dependency",
    trampas: ["Copiar -DFIGURAS_DOBLE a demo", "Quitar la biblioteca de demo"],
    hecho:
      "Lo que cambia la forma de un tipo público viaja con la dependencia. Cualquiera que pida figuras_dep ve lo mismo que vio la biblioteca.",
  },
];

export function correr(e: Figuras): Sintoma | undefined {
  const orden: readonly IdSintoma[] = [
    "orden",
    "incluye",
    "estandar",
    "enlaza",
    "abi",
  ];
  const id = orden.find((k) => !e[k]);
  return SINTOMAS.find((s) => s.id === id);
}

export function aplicar(e: Figuras, id: IdSintoma): Figuras {
  return { ...e, [id]: true };
}

export type Objetivo = "figuras" | "demo";

export function banderasDe(e: Figuras, o: Objetivo) {
  const std = e.estandar ? ["-std=c++23"] : [];
  const incluye = o === "figuras" || e.incluye ? ["-Iinclude"] : [];
  const macro = o === "figuras" || e.abi ? ["-DFIGURAS_DOBLE"] : [];
  return [...std, ...incluye, ...macro];
}

export function tamanoPunto(e: Figuras, o: Objetivo) {
  return 2 * (banderasDe(e, o).includes("-DFIGURAS_DOBLE") ? 8 : 4);
}

export interface LineaArchivo {
  texto: string;
  sobre?: IdSintoma;
}

export function archivo(e: Figuras): LineaArchivo[] {
  const demo: LineaArchivo = { texto: "subdir('demo')", sobre: "orden" };
  const copia = "['-DFIGURAS_DOBLE']";
  return [
    { texto: "project('figuras', 'cpp', version: '2.0.0'," },
    {
      texto: e.estandar ? "  default_options: ['cpp_std=c++23'])" : "  )",
      sobre: "estandar",
    },
    ...(e.orden ? [] : [demo]),
    ...(e.abi ? [{ texto: `abi = ${copia}` }] : []),
    { texto: "figuras = static_library('figuras', 'lib/figuras.cpp'," },
    { texto: "  include_directories: 'include'," },
    { texto: `  cpp_args: ${e.abi ? "abi" : copia})`, sobre: "abi" },
    {
      texto: "figuras_dep = declare_dependency(",
      sobre: e.incluye ? "abi" : "incluye",
    },
    ...(e.enlaza
      ? [{ texto: "  link_with: figuras," }]
      : [{ texto: "  # falta link_with", sobre: "enlaza" as const }]),
    ...(e.incluye ? [{ texto: "  include_directories: 'include'," }] : []),
    ...(e.abi ? [{ texto: "  compile_args: abi," }] : []),
    { texto: ")" },
    ...(e.orden ? [demo] : []),
  ];
}

export interface Pregunta {
  pregunta: string;
  opciones: readonly string[];
  respuesta: string;
  pista: string;
}

export interface PasoMetodo {
  texto: string;
  figuras: Figuras;
  terminal: readonly string[];
  fase?: Fase;
  nivel: number;
  pasadas: readonly Fase[];
  lineas: readonly number[];
  predice?: Pregunta;
}

const lineasSobre = (e: Figuras, id: IdSintoma) =>
  archivo(e).flatMap((l, i) => (l.sobre === id ? [i] : []));

const ORDEN_FASES = FASES.map((f) => f.fase);
const anteriores = (f: Fase) => ORDEN_FASES.slice(0, ORDEN_FASES.indexOf(f));

const comparar = (e: Figuras) => [
  "$ meson introspect --targets",
  `figuras: ${banderasDe(e, "figuras").join(" ")}`,
  `demo: ${banderasDe(e, "demo").join(" ")}`,
  `sizeof(Punto): ${tamanoPunto(e, "figuras")} y ${tamanoPunto(e, "demo")}`,
];

function rondas(inicio: Figuras): PasoMetodo[] {
  const pasos: PasoMetodo[] = [];
  let e = inicio;
  for (let s = correr(e); s; s = correr(e)) {
    const rama = FASES.find((f) => f.fase === s!.fase)!;
    const pasadas = anteriores(s.fase);
    const previo = pasos.at(-1)?.terminal ?? [];
    const terminal = [
      `$ ${s.comando}`,
      ...(s.mensaje.length ? s.mensaje : ["(sin ningún error)"]),
    ];
    const mudo = s.mensaje.length === 0;
    const base = { figuras: e, terminal, pasadas, lineas: [] };
    pasos.push({
      ...base,
      texto: mudo
        ? "El programa corre, y da resultados absurdos, o se cae en lugares sin sentido. Nadie ha dicho nada."
        : previo.length
          ? "Vuelves a correr. La regla de oro: arregla el primer error y vuelve a correr."
          : "Heredas esta biblioteca de geometría, y no funciona. Lee quién habla.",
      nivel: 0,
      predice: {
        pregunta: "¿En qué fase se rompió?",
        opciones: FASES.map((f) => f.nombre),
        respuesta: rama.nombre,
        pista: `Habla ${rama.quien}. Mira en el árbol a qué fase corresponde.`,
      },
    });
    pasos.push({
      ...base,
      texto: mudo
        ? "Nadie habló: es la fase de ejecutar, la más peligrosa."
        : `Habla ${rama.quien}: es la fase de ${rama.nombre.toLowerCase()}. Cada fase tiene sus sospechosos.`,
      fase: s.fase,
      nivel: 2,
      predice: {
        pregunta: "¿Dónde miras primero?",
        opciones: FASES.map((f) => f.mirar),
        respuesta: rama.mirar,
        pista: "Sigue la rama iluminada hasta el final.",
      },
    });
    const mirado = mudo ? comparar(e) : terminal;
    pasos.push({
      ...base,
      terminal: mirado,
      texto: s.causa,
      fase: s.fase,
      nivel: 3,
      lineas: lineasSobre(e, s.id),
      predice: {
        pregunta: "¿Cuál es el arreglo?",
        opciones: [s.trampas[0]!, s.arreglo, s.trampas[1]!],
        respuesta: s.arreglo,
        pista:
          "Una opción hace desaparecer el síntoma. Pregúntate qué debería hacer el proyecto.",
      },
    });
    e = aplicar(e, s.id);
    pasos.push({
      figuras: e,
      terminal: mudo ? comparar(e) : [`$ ${s.comando}`, "(arreglado)"],
      pasadas,
      texto: s.hecho,
      fase: s.fase,
      nivel: 3,
      lineas: lineasSobre(e, s.id),
    });
  }
  return pasos;
}

export function guionMetodo(): PasoMetodo[] {
  const primero = rondas(INICIAL);
  const segundo = rondas(FIGURAS_ROTO);
  segundo[0] = {
    ...segundo[0]!,
    texto:
      "Meses después, un compañero reescribe figuras_dep y pierde una línea. La misma rutina, otra rama.",
  };
  return [
    ...primero,
    ...segundo,
    {
      texto:
        "Cuatro fases, cuatro sospechosos. En las tres primeras alguien da un error. En la última, nadie dice nada: ahí comparas banderas.",
      figuras: SANO,
      terminal: ["$ meson test -C build", "(todo pasa)"],
      nivel: 0,
      pasadas: ORDEN_FASES,
      lineas: [],
    },
  ];
}

export interface Carpeta {
  id: string;
  usa: readonly string[];
  define: readonly string[];
}

export const CARPETAS: readonly Carpeta[] = [
  { id: "red", usa: ["zlib_dep"], define: ["red_dep"] },
  { id: "src", usa: ["red_dep"], define: ["texto_dep"] },
  { id: "pruebas", usa: ["texto_dep"], define: ["unidades"] },
];
const RAIZ = ["zlib_dep"];

export interface Evaluacion {
  corridas: readonly string[];
  ambito: readonly string[];
  error?: { carpeta: string; variable: string };
  pruebas: boolean;
}

export function evaluar(orden: readonly string[]): Evaluacion {
  const ambito = [...RAIZ];
  const corridas: string[] = [];
  for (const id of orden) {
    const c = CARPETAS.find((x) => x.id === id)!;
    const falta = c.usa.find((v) => !ambito.includes(v));
    if (falta)
      return {
        corridas,
        ambito,
        error: { carpeta: id, variable: falta },
        pruebas: false,
      };
    ambito.push(...c.define);
    corridas.push(id);
  }
  return { corridas, ambito, pruebas: ambito.includes("unidades") };
}

export const raizDe = (orden: readonly string[]) => [
  "project('texto', 'cpp')",
  "zlib_dep = dependency('zlib')",
  ...orden.map((c) => `subdir('${c}')`),
];

export interface PasoOrganizar {
  texto: string;
  orden: readonly string[];
  hasta: number;
  predice?: Pregunta;
}

const BIEN = ["red", "src", "pruebas"];
const MAL = ["pruebas", "red", "src"];

export function guionOrganizar(): PasoOrganizar[] {
  const fallo = evaluar(MAL).error!;
  return [
    {
      texto:
        "El archivo raíz hace muy poco: declara el proyecto, busca dependencias y llama a subdir() en orden. Cada carpeta describe lo suyo. Mira el ámbito: una sola caja.",
      orden: BIEN,
      hasta: 0,
    },
    {
      texto:
        "subdir('red') no crea un ámbito nuevo. El archivo se ejecuta como si estuviera pegado en esa línea, y lo que define queda para todos.",
      orden: BIEN,
      hasta: 1,
    },
    {
      texto: "src/ usa red_dep, que ya existe, y define texto_dep.",
      orden: BIEN,
      hasta: 2,
    },
    {
      texto: "pruebas/ usa texto_dep. Configura. El orden era correcto.",
      orden: BIEN,
      hasta: 3,
    },
    {
      texto: "Alguien pone las pruebas primero, y nadie toca lo demás.",
      orden: MAL,
      hasta: 0,
      predice: {
        pregunta: "¿Dónde se detiene Meson?",
        opciones: MAL.map((c) => `${c}/meson.build`).concat("En ninguno"),
        respuesta: `${fallo.carpeta}/meson.build`,
        pista: "Lee de arriba abajo, y mira qué hay en la caja en cada línea.",
      },
    },
    {
      texto: `Se detiene con una variable desconocida, ${fallo.variable}. El orden de los subdir() es parte del programa.`,
      orden: MAL,
      hasta: 1,
    },
    {
      texto:
        "Borrar subdir('pruebas') deja todo en verde, y deja el proyecto sin pruebas. Eso hace desaparecer el síntoma, no la causa.",
      orden: ["red", "src"],
      hasta: 2,
    },
  ];
}

export type IdCriterio =
  "dolor" | "perfil" | "moda" | "cmake" | "remota" | "logica" | "python";

export interface Criterio {
  id: IdCriterio;
  texto: string;
  lado: "favor" | "contra";
}

export const CRITERIOS: readonly Criterio[] = [
  { id: "dolor", texto: "Un dolor que se puede medir", lado: "favor" },
  {
    id: "perfil",
    texto: "C o C++, varias plataformas, compilar cruzado",
    lado: "favor",
  },
  { id: "moda", texto: "El motivo es «es más moderno»", lado: "contra" },
  { id: "cmake", texto: "Tu ecosistema vive en CMake", lado: "contra" },
  {
    id: "remota",
    texto: "Muchos lenguajes, caché y ejecución remotas",
    lado: "contra",
  },
  { id: "logica", texto: "Necesitas lógica arbitraria", lado: "contra" },
  { id: "python", texto: "Dependes de un Python antiguo", lado: "contra" },
];

export function lectura(senales: readonly IdCriterio[]) {
  const de = (lado: Criterio["lado"]) =>
    CRITERIOS.filter((c) => c.lado === lado && senales.includes(c.id));
  return {
    favor: de("favor"),
    contra: de("contra"),
    sinDolor: !senales.includes("dolor"),
  };
}

export function relatoLectura(senales: readonly IdCriterio[]) {
  const l = lectura(senales);
  if (l.sinDolor)
    return "Sin un dolor medible, el tema dice no migrar un build que funciona: cambiar de herramienta consume meses de alguien.";
  return l.contra.length
    ? `Hay un motivo, y ${l.contra.length === 1 ? "un coste" : `${l.contra.length} costes`} que pesar. Esa cuenta es de tu equipo: el tema no la hace por ti.`
    : "Hay un motivo, y ninguno de los criterios del tema pesa en contra.";
}

export const PLAN = [
  "# 1. Escribe el build nuevo al lado del viejo",
  "# 2. Compara los artefactos",
  "# 3. Que CI corra los dos un tiempo",
  "# 4. Cambia la documentación y el camino por defecto",
  "# 5. Retira el viejo cuando nadie dependa de él",
];

export interface PasoMigrar {
  texto: string;
  caso: string;
  senales: readonly IdCriterio[];
  predice?: Pregunta;
}

const SIN_DOLOR = "No sin un dolor medible";

export function guionMigrar(): PasoMigrar[] {
  const equipo: readonly IdCriterio[] = ["moda", "cmake"];
  return [
    {
      texto:
        "PostgreSQL tenía dos sistemas de build, Autoconf envejecía, y el make recursivo era lento. Un dolor con nombre. Añadió Meson, convivió con Autoconf y retiró por partes.",
      caso: "PostgreSQL",
      senales: ["dolor", "perfil"],
    },
    {
      texto:
        "SciPy tenía una fecha: Python retiraba distutils. Si el trabajo era obligatorio, era el momento de cambiar, y midió lo que ganaba.",
      caso: "SciPy",
      senales: ["dolor"],
    },
    {
      texto:
        "Un proyecto de C++ con CMake funciona, y casi todos sus usuarios lo consumen con find_package. Alguien propone Meson «porque es más moderno».",
      caso: "Tu equipo",
      senales: equipo,
      predice: {
        pregunta: "¿Qué respondes?",
        opciones: [
          "Sí: Meson es mejor en todo",
          "Sí, y se borra CMake en el mismo cambio",
          SIN_DOLOR,
        ],
        respuesta: lectura(equipo).sinDolor
          ? SIN_DOLOR
          : "Sí: Meson es mejor en todo",
        pista: "Busca la primera fila encendida. No hay ninguna a favor.",
      },
    },
    {
      texto:
        "«Es más moderno» no es un motivo. Los casos de esta clase tenían uno que se podía poner en una frase.",
      caso: "Tu equipo",
      senales: equipo,
    },
  ];
}

export type EstadoCarta = "activa" | "pasada" | "roto" | "apagada";

export interface Carta {
  titulo: string;
  lineas: readonly string[];
  estado?: EstadoCarta;
}

export interface Columna {
  titulo: string;
  cartas: readonly Carta[];
}

export interface PasoTablero {
  texto: string;
  columnas: readonly Columna[];
  codigo: readonly string[];
  activas?: readonly number[];
  predice?: Pregunta;
}

const carta = (
  titulo: string,
  lineas: readonly string[],
  estado?: EstadoCarta,
): Carta => (estado ? { titulo, lineas, estado } : { titulo, lineas });

export interface Etapa {
  version: string;
  sistemas: readonly string[];
  plan?: boolean;
}

export interface Caso {
  proyecto: string;
  etapas: readonly Etapa[];
}

export const CASOS: readonly Caso[] = [
  {
    proyecto: "PostgreSQL",
    etapas: [
      { version: "15", sistemas: ["Autoconf", "MSVC"] },
      { version: "16", sistemas: ["Autoconf", "MSVC", "Meson"] },
      { version: "17", sistemas: ["Autoconf", "Meson"] },
    ],
  },
  {
    proyecto: "systemd",
    etapas: [
      { version: "233", sistemas: ["Automake"] },
      { version: "234", sistemas: ["Automake", "Meson"] },
      { version: "plan", sistemas: ["Meson"], plan: true },
    ],
  },
];

export function cambio(antes: Etapa, despues: Etapa) {
  return {
    anade: despues.sistemas.filter((s) => !antes.sistemas.includes(s)),
    retira: antes.sistemas.filter((s) => !despues.sistemas.includes(s)),
  };
}

function columnasCasos(
  visto: (p: number, e: number) => EstadoCarta | "oculta",
) {
  return CASOS.map((c, p) => ({
    titulo: c.proyecto,
    cartas: c.etapas.map((e, k) => {
      const estado = visto(p, k);
      const titulo = e.plan ? "Plan declarado" : `${c.proyecto} ${e.version}`;
      return estado === "oculta"
        ? carta(titulo, ["?"], "apagada")
        : carta(titulo, e.sistemas, estado);
    }),
  }));
}

export function guionCasos(): PasoTablero[] {
  const [pg, sd] = CASOS as [Caso, Caso];
  const pg16 = cambio(pg.etapas[0]!, pg.etapas[1]!);
  const pg17 = cambio(pg.etapas[1]!, pg.etapas[2]!);
  const sd234 = cambio(sd.etapas[0]!, sd.etapas[1]!);
  const hasta = (pp: number, ee: number) => (p: number, e: number) =>
    p < pp || (p === pp && e < ee)
      ? ("pasada" as const)
      : p === pp && e === ee
        ? ("activa" as const)
        : ("oculta" as const);
  const codigo = [
    "# añadir: el sistema nuevo, al lado del viejo",
    "# convivir: los dos funcionan un tiempo",
    "# retirar: por partes, cuando nadie dependa",
  ];
  return [
    {
      texto: `PostgreSQL ${pg.etapas[0]!.version}: ${pg.etapas[0]!.sistemas.join(" en Unix y guiones de ")} en Windows. Ya eran dos sistemas, y pocos sabían tocar el primero.`,
      columnas: columnasCasos(hasta(0, 0)),
      codigo,
    },
    {
      texto: `PostgreSQL ${pg.etapas[1]!.version} da el primer paso.`,
      columnas: columnasCasos(hasta(0, 0)),
      codigo,
      predice: {
        pregunta: "¿Qué hace la versión 16?",
        opciones: ["Añade Meson", "Cambia Autoconf por Meson", "Quita MSVC"],
        respuesta: `Añade ${pg16.anade.join(", ")}`,
        pista: "Fíjate en el orden del lateral: lo primero es añadir.",
      },
    },
    {
      texto: `Añade ${pg16.anade.join(", ")} y no quita nada: ${pg.etapas[1]!.sistemas.length} sistemas conviven. Es lento a propósito.`,
      columnas: columnasCasos(hasta(0, 1)),
      codigo,
      activas: [0, 1],
    },
    {
      texto: `PostgreSQL ${pg.etapas[2]!.version} retira uno.`,
      columnas: columnasCasos(hasta(0, 1)),
      codigo,
      predice: {
        pregunta: "¿Cuál se va primero?",
        opciones: pg.etapas[1]!.sistemas,
        respuesta: pg17.retira[0]!,
        pista:
          "Autoconf lo usan las extensiones que compilan con PGXS. ¿Cuál no tenía a nadie detrás?",
      },
    },
    {
      texto: `Se va ${pg17.retira.join(", ")}. Autoconf sigue en el manual de la 17: quitarlo rompería a quien compila extensiones con PGXS, basado en make.`,
      columnas: columnasCasos(hasta(0, 2)),
      codigo,
      activas: [2],
    },
    {
      texto: `systemd ${sd.etapas[1]!.version} anunció ${sd234.anade.join(", ")} además de ${sd.etapas[0]!.sistemas.join(", ")}. La propuesta decía que mantener dos sistemas era una carga.`,
      columnas: columnasCasos(hasta(1, 1)),
      codigo,
      activas: [0, 1],
    },
    {
      texto:
        "Y declaró el plan de retirar Automake en una de las versiones siguientes. Los dos casos siguen el mismo orden: añadir, convivir, retirar.",
      columnas: columnasCasos(hasta(1, 2)),
      codigo,
      activas: [0, 1, 2],
    },
  ];
}

export interface Capa {
  escribes: string;
  hace: readonly string[];
  llama: string;
}

export const QEMU: readonly Capa[] = [
  {
    escribes: "./configure",
    hace: [
      "detecta la máquina",
      "decide qué emuladores compilar",
      "busca compiladores",
      "escribe un archivo cruzado",
      "prepara un entorno de Python",
    ],
    llama: "meson setup",
  },
  { escribes: "make", hace: [], llama: "ninja" },
];

export function guionFachada(): PasoTablero[] {
  const [conf, make] = QEMU as [Capa, Capa];
  const columnas = (n: number, llamadas: number): Columna[] => [
    {
      titulo: "Lo que escribes",
      cartas: QEMU.map((c, k) =>
        carta(c.escribes, [], k < llamadas ? "pasada" : "activa"),
      ),
    },
    {
      titulo: "Lo que pasa",
      cartas: [
        carta(
          "configure, en shell",
          conf.hace.slice(0, n),
          n ? "activa" : "apagada",
        ),
        ...QEMU.slice(0, llamadas).map((c) => carta(c.llama, [], "pasada")),
      ],
    },
  ];
  const codigo = ["./configure", "make"];
  return [
    {
      texto:
        "Quien compila QEMU escribe lo mismo que hace años: configure y make. La cara visible apenas cambió.",
      columnas: columnas(0, 0),
      codigo,
    },
    {
      texto: `configure sigue siendo un guion en shell, y trabaja: ${conf.hace.join(", ")}.`,
      columnas: columnas(conf.hace.length, 0),
      codigo,
      activas: [0],
    },
    {
      texto: "Al final, llama a otro programa.",
      columnas: columnas(conf.hace.length, 0),
      codigo,
      activas: [0],
      predice: {
        pregunta: "¿A quién llama configure?",
        opciones: ["make", conf.llama, "a nadie"],
        respuesta: conf.llama,
        pista: "Lo que configura un build es la primera fase de Meson.",
      },
    },
    {
      texto: `Llama a ${conf.llama}. Y make, arriba, se lo pasa a ${make.llama}. Casi todo lo hacen Meson y Ninja.`,
      columnas: columnas(conf.hace.length, QEMU.length),
      codigo,
      activas: [0, 1],
    },
    {
      texto:
        "Migrar no obligó a tirarlo todo. GTK y Mesa, en cambio, usan Meson como camino normal: la guía de GTK 4 empieza diciendo que necesitas Meson.",
      columnas: [
        ...columnas(conf.hace.length, QEMU.length).slice(0, 1),
        {
          titulo: "GTK y Mesa",
          cartas: [
            carta("meson setup build", [], "activa"),
            carta("ninja -C build", [], "activa"),
          ],
        },
      ],
      codigo: ["meson setup build", "ninja -C build"],
    },
  ];
}

export type Estrategia = "lista" | "ls";

export interface Obra {
  estrategia: Estrategia;
  disco: readonly string[];
  lista: readonly string[];
  editado: boolean;
  build: readonly string[];
}

export function ninjaObra(o: Obra): Obra & { regenera: boolean } {
  if (!o.editado) return { ...o, regenera: false };
  const build = o.estrategia === "lista" ? o.lista : o.disco;
  return { ...o, build, editado: false, regenera: true };
}

export function configurarObra(
  estrategia: Estrategia,
  disco: readonly string[],
): Obra {
  return {
    estrategia,
    disco,
    lista: disco,
    editado: false,
    build: disco,
  };
}

const codigoObra = (o: Obra) =>
  o.estrategia === "lista"
    ? ["executable('app', files(", ...o.lista.map((f) => `  '${f}',`), "))"]
    : [
        "r = run_command('sh', '-c', 'ls src/*.cpp',",
        "  check: true)",
        "executable('app', r.stdout().strip().split('\\n'))",
      ];

function columnasObra(o: Obra, nuevo?: string): Columna[] {
  const fuera = o.disco.filter((f) => !o.build.includes(f));
  return [
    {
      titulo: "En el disco",
      cartas: o.disco.map((f) =>
        carta(f, [], f === nuevo ? "activa" : undefined),
      ),
    },
    {
      titulo: "En el build",
      cartas: [
        ...o.build.map((f) => carta(f, [], "pasada")),
        ...fuera.map((f) => carta(f, ["fuera, sin aviso"], "roto")),
      ],
    },
  ];
}

export function guionComodines(): PasoTablero[] {
  const base = ["src/f.cpp", "src/main.cpp"];
  const nuevo = "src/nuevo.cpp";
  const conDisco = [...base, nuevo];
  const ls = configurarObra("ls", base);
  const lsNuevo = { ...ls, disco: conDisco };
  const lsTras = ninjaObra(lsNuevo);
  const lista = configurarObra("lista", base);
  const listaEditada = {
    ...lista,
    disco: conDisco,
    lista: conDisco,
    editado: true,
  };
  const listaTras = ninjaObra(listaEditada);
  const entra = (o: Obra) => (o.build.includes(nuevo) ? "Sí" : "No");
  return [
    {
      texto:
        "Meson no admite comodines: files('src/*.cpp') para con «File src/*.cpp does not exist». Hay quien lo esquiva haciendo ls al configurar.",
      columnas: columnasObra(ls),
      codigo: codigoObra(ls),
    },
    {
      texto: `Configuras, y funciona: ${ls.build.length} archivos. Ahora añades ${nuevo} y corres ninja. Nadie tocó meson.build.`,
      columnas: columnasObra(lsNuevo, nuevo),
      codigo: codigoObra(lsNuevo),
      predice: {
        pregunta: `¿Entra ${nuevo} en el build?`,
        opciones: ["Sí", "No"],
        respuesta: entra(lsTras),
        pista:
          "ls corrió al configurar. ¿Algo le dice a Ninja que hay que configurar otra vez?",
      },
    },
    {
      texto: lsTras.regenera
        ? "Ninja regenera el build."
        : "ninja: no work to do. El build sigue en verde y deja fuera el archivo nuevo, sin decir nada.",
      columnas: columnasObra(lsTras, nuevo),
      codigo: codigoObra(lsTras),
      activas: [0],
    },
    {
      texto: `Con la lista a mano, añadir ${nuevo} obliga a escribirlo en meson.build.`,
      columnas: columnasObra(listaEditada, nuevo),
      codigo: codigoObra(listaEditada),
      activas: [listaEditada.lista.indexOf(nuevo) + 1],
      predice: {
        pregunta: `Corres ninja. ¿Entra ${nuevo}?`,
        opciones: ["Sí", "No"],
        respuesta: entra(listaTras),
        pista: "meson.build cambió, y Ninja vigila ese archivo.",
      },
    },
    {
      texto: `meson.build cambió: Ninja regenera el build y compila ${nuevo}. La lista exacta es lo que hace el build rápido y fiable.`,
      columnas: columnasObra(listaTras, nuevo),
      codigo: codigoObra(listaTras),
    },
  ];
}

export interface Regla {
  archivo: string;
  cuando?: string;
}

export const SPECIFIC_SS: readonly Regla[] = [
  { archivo: "comun.c" },
  { archivo: "kvm.c", cuando: "CONFIG_KVM" },
  { archivo: "tcg.c", cuando: "CONFIG_TCG" },
  { archivo: "arm.c", cuando: "TARGET_ARM" },
  { archivo: "x86.c", cuando: "TARGET_X86" },
];

export const SIMBOLOS = [
  "CONFIG_KVM",
  "CONFIG_TCG",
  "TARGET_ARM",
  "TARGET_X86",
];

export const EMULADORES: Readonly<
  Record<string, Readonly<Record<string, boolean>>>
> = {
  x86_64: {
    CONFIG_KVM: true,
    CONFIG_TCG: true,
    TARGET_ARM: false,
    TARGET_X86: true,
  },
  aarch64: {
    CONFIG_KVM: false,
    CONFIG_TCG: true,
    TARGET_ARM: true,
    TARGET_X86: false,
  },
};

export function aplicarSs(
  reglas: readonly Regla[],
  conf: Readonly<Record<string, boolean>>,
): { archivos: string[] } | { error: string } {
  const archivos: string[] = [];
  for (const r of reglas) {
    if (r.cuando && !(r.cuando in conf))
      return {
        error: `ERROR: Entry ${r.cuando} not in configuration dictionary.`,
      };
    if (!r.cuando || conf[r.cuando]) archivos.push(r.archivo);
  }
  return { archivos };
}

const CODIGO_SS = [
  "ssmod = import('sourceset')",
  "specific_ss = ssmod.source_set()",
  ...SPECIFIC_SS.map((r) =>
    r.cuando
      ? `specific_ss.add(when: '${r.cuando}', if_true: files('${r.archivo}'))`
      : `specific_ss.add(files('${r.archivo}'))`,
  ),
  "r = specific_ss.apply(conf)",
  "executable('emu', r.sources())",
];

export function guionConjuntos(): PasoTablero[] {
  const archivosDe = (nombre: string) => {
    const r = aplicarSs(SPECIFIC_SS, EMULADORES[nombre]!);
    return "archivos" in r ? r.archivos : [];
  };
  const reglas = (activa?: string): Columna => ({
    titulo: "specific_ss",
    cartas: SPECIFIC_SS.map((r) =>
      carta(
        r.archivo,
        [r.cuando ? `si ${r.cuando}` : "siempre"],
        r.cuando === activa && activa ? "activa" : undefined,
      ),
    ),
  });
  const emulador = (nombre: string, visto: boolean): Columna => ({
    titulo: nombre,
    cartas: visto
      ? archivosDe(nombre).map((f) => carta(f, [], "pasada"))
      : [carta("?", [], "apagada")],
  });
  const opcionesArm = [
    "comun.c, tcg.c, arm.c",
    "comun.c, kvm.c, tcg.c, arm.c",
    "arm.c",
  ];
  const sinArm = { ...EMULADORES.x86_64! };
  delete (sinArm as Record<string, boolean>).TARGET_ARM;
  const roto = aplicarSs(SPECIFIC_SS, sinArm);
  return [
    {
      texto:
        "QEMU compila un emulador por arquitectura, y comparten mucho código. Cada archivo entra en un conjunto con una condición.",
      columnas: [
        reglas(),
        emulador("x86_64", false),
        emulador("aarch64", false),
      ],
      codigo: CODIGO_SS,
      activas: [2, 3, 4, 5, 6],
    },
    {
      texto: `x86_64 enciende ${SIMBOLOS.filter((s) => EMULADORES.x86_64![s]).join(", ")}. apply() se queda con lo que cumple.`,
      columnas: [
        reglas(),
        emulador("x86_64", true),
        emulador("aarch64", false),
      ],
      codigo: CODIGO_SS,
      activas: [7],
    },
    {
      texto: `aarch64 enciende ${SIMBOLOS.filter((s) => EMULADORES.aarch64![s]).join(", ")}.`,
      columnas: [
        reglas("TARGET_ARM"),
        emulador("x86_64", true),
        emulador("aarch64", false),
      ],
      codigo: CODIGO_SS,
      activas: [7],
      predice: {
        pregunta: "¿Qué archivos compila aarch64?",
        opciones: opcionesArm,
        respuesta: archivosDe("aarch64").join(", "),
        pista:
          "Un archivo sin condición entra siempre. Los demás, solo si su símbolo es true.",
      },
    },
    {
      texto: `Nadie repite listas: cada emulador sale de las mismas reglas. Y si el diccionario olvida un símbolo, Meson para: ${"error" in roto ? roto.error : ""}`,
      columnas: [
        reglas("TARGET_ARM"),
        emulador("x86_64", true),
        emulador("aarch64", true),
      ],
      codigo: CODIGO_SS,
      activas: [7],
    },
  ];
}

export function formatear(
  variable: string,
  archivos: readonly string[],
  ordenar = false,
): string[] {
  const lista = ordenar ? [...archivos].sort() : [...archivos];
  const una = `${variable} = files(${lista.map((f) => `'${f}'`).join(", ")})`;
  if (una.length <= 80) return [una];
  return [`${variable} = files(`, ...lista.map((f) => `    '${f}',`), ")"];
}

export const comprobar = (
  actual: readonly string[],
  formateado: readonly string[],
) => (actual.join("\n") === formateado.join("\n") ? 0 : 1);

export function guionFormat(): PasoTablero[] {
  const pocos = ["red.cpp", "main.cpp", "texto.cpp"];
  const muchos = [...pocos, "geometria.cpp", "interfaz.cpp", "archivo.cpp"];
  const sucio = ["fuentes = files('red.cpp','main.cpp',", "  'texto.cpp')"];
  const limpio = formatear("fuentes", pocos);
  const largo = formatear("fuentes", muchos);
  const ordenado = formatear("fuentes", muchos, true);
  const col = (
    titulo: string,
    lineas: readonly string[],
    estado?: EstadoCarta,
  ): Columna => ({
    titulo,
    cartas: [carta(lineas[0]!, lineas.slice(1), estado)],
  });
  return [
    {
      texto:
        "Un meson.build escrito con prisa. CI corre meson format --check-only.",
      columnas: [
        col("meson.build", sucio),
        col("meson format", ["?"], "apagada"),
      ],
      codigo: ["meson format -r --check-only"],
      predice: {
        pregunta: "¿Con qué código sale?",
        opciones: ["0", "1"],
        respuesta: String(comprobar(sucio, limpio)),
        pista: "Sale con 1 si formatear cambiaría algo.",
      },
    },
    {
      texto: `Sale con ${comprobar(sucio, limpio)}, sin tocar el archivo: CI falla. meson format -i lo reescribe así.`,
      columnas: [
        col("meson.build", sucio, "roto"),
        col("meson format", limpio, "activa"),
      ],
      codigo: ["meson format -r -i"],
    },
    {
      texto: `Con seis archivos la línea no cabe en 80 columnas: uno por línea, y cada uno con coma final. Añadir otro será un diff de una línea.`,
      columnas: [
        col("meson.build", largo, "activa"),
        col("sort_files", ["?"], "apagada"),
      ],
      codigo: ["meson format -r -i"],
    },
    {
      texto:
        "Ordenar está apagado por defecto desde 1.11. Se pide en meson.format, en la raíz, y la guía de estilo pide listas ordenadas.",
      columnas: [
        col("meson.build", largo, "pasada"),
        col("sort_files = true", ordenado, "activa"),
      ],
      codigo: ["# meson.format", "sort_files = true"],
      activas: [1],
    },
  ];
}

export interface Campo {
  nombre: string;
  desde: number;
  hasta: number;
}

export function camposPunto(e: Figuras, o: Objetivo): Campo[] {
  const t = tamanoPunto(e, o) / 2;
  return [
    { nombre: "x", desde: 0, hasta: t - 1 },
    { nombre: "y", desde: t, hasta: 2 * t - 1 },
  ];
}

export function guionAbi(): PasoTablero[] {
  const e: Figuras = { ...SANO, abi: false };
  const ver = (o: Objetivo, mostrar: boolean): Columna => ({
    titulo: `${o} ve`,
    cartas: mostrar
      ? [
          carta(
            `sizeof(Punto) = ${tamanoPunto(e, o)}`,
            [
              banderasDe(e, o)
                .filter((b) => b.startsWith("-D"))
                .join(" ") || "sin -DFIGURAS_DOBLE",
            ],
            "activa",
          ),
          ...camposPunto(e, o).map((c) =>
            carta(`${c.nombre}: bytes ${c.desde}–${c.hasta}`, [], "pasada"),
          ),
        ]
      : [carta("sizeof(Punto) = ?", [], "apagada")],
  });
  const [, yFig] = camposPunto(e, "figuras");
  const codigo = [
    "#ifdef FIGURAS_DOBLE",
    "using Numero = double;",
    "#else",
    "using Numero = float;",
    "#endif",
    "struct Punto { Numero x; Numero y; };",
  ];
  return [
    {
      texto:
        "La biblioteca se compila con -DFIGURAS_DOBLE. Con esa macro, Numero es double: 8 bytes.",
      columnas: [ver("figuras", true), ver("demo", false)],
      codigo,
      activas: [0, 1],
    },
    {
      texto: "demo incluye la misma cabecera, sin la macro.",
      columnas: [ver("figuras", true), ver("demo", false)],
      codigo,
      activas: [2, 3],
      predice: {
        pregunta: "¿Cuánto mide un Punto para demo?",
        opciones: ["4", "8", "16"],
        respuesta: String(tamanoPunto(e, "demo")),
        pista: "Sin la macro, Numero es float: 4 bytes, y Punto tiene dos.",
      },
    },
    {
      texto: `demo escribe un Punto de ${tamanoPunto(e, "demo")} bytes. La biblioteca lee y en los bytes ${yFig!.desde}–${yFig!.hasta}: memoria que no le pertenece. Nadie avisa, porque los nombres coinciden.`,
      columnas: [
        ver("figuras", true),
        {
          ...ver("demo", true),
          cartas: ver("demo", true).cartas.map((c, k) =>
            k === 0 ? { ...c, estado: "roto" as const } : c,
          ),
        },
      ],
      codigo,
      activas: [5],
    },
  ];
}

export type ArregloAbi = "nada" | "copiar" | "dependencia";
export const CONSUMIDORES = ["figuras", "demo", "otro"] as const;
export type Consumidor = (typeof CONSUMIDORES)[number];

export function lineaDe(arreglo: ArregloAbi, o: Consumidor) {
  const lleva =
    o === "figuras" ||
    arreglo === "dependencia" ||
    (arreglo === "copiar" && o === "demo");
  return { lleva, tamano: lleva ? 16 : 8 };
}

const ARREGLOS: Readonly<Record<ArregloAbi, readonly string[]>> = {
  nada: [
    "figuras_dep = declare_dependency(",
    "  link_with: figuras,",
    "  include_directories: 'include')",
  ],
  copiar: [
    "executable('demo', 'demo.cpp',",
    "  cpp_args: ['-DFIGURAS_DOBLE'],",
    "  dependencies: figuras_dep)",
  ],
  dependencia: [
    "figuras_dep = declare_dependency(",
    "  link_with: figuras,",
    "  include_directories: 'include',",
    "  compile_args: abi)",
  ],
};

function columnasLineas(arreglo: ArregloAbi, conOtro: boolean): Columna[] {
  return [
    {
      titulo: "meson introspect --targets",
      cartas: CONSUMIDORES.filter((o) => conOtro || o !== "otro").map((o) => {
        const l = lineaDe(arreglo, o);
        const coincide = l.tamano === lineaDe(arreglo, "figuras").tamano;
        return carta(
          `${o}: sizeof(Punto) = ${l.tamano}`,
          [l.lleva ? "… -Iinclude -DFIGURAS_DOBLE" : "… -Iinclude"],
          coincide ? "pasada" : "roto",
        );
      }),
    },
  ];
}

export function guionComparar(): PasoTablero[] {
  return [
    {
      texto:
        "Para un fallo sin error se comparan líneas. meson introspect --targets, o compile_commands.json, muestra las banderas reales de cada objetivo. Aquí falta la macro en demo.",
      columnas: columnasLineas("nada", false),
      codigo: ARREGLOS.nada,
    },
    {
      texto:
        "El arreglo rápido: copiar la bandera a demo. Las dos líneas coinciden.",
      columnas: columnasLineas("copiar", false),
      codigo: ARREGLOS.copiar,
      activas: [1],
    },
    {
      texto:
        "Mañana llega otro programa que usa figuras_dep, y nadie le copia nada.",
      columnas: columnasLineas("copiar", false),
      codigo: ARREGLOS.copiar,
      predice: {
        pregunta: "¿Cuánto mide un Punto para otro?",
        opciones: ["8", "16"],
        respuesta: String(lineaDe("copiar", "otro").tamano),
        pista: "La bandera está en la línea de demo, no en la dependencia.",
      },
    },
    {
      texto: `${lineaDe("copiar", "otro").tamano} bytes: el mismo fallo, otra vez mudo. La copia arregla a un usuario, no a todos.`,
      columnas: columnasLineas("copiar", true),
      codigo: ARREGLOS.copiar,
    },
    {
      texto:
        "compile_args en declare_dependency: lo que cambia la forma de un tipo público viaja con la dependencia, a cualquiera que la pida.",
      columnas: columnasLineas("dependencia", true),
      codigo: ARREGLOS.dependencia,
      activas: [3],
    },
  ];
}

export function configH(hilos: number): string[] {
  return [`#define MAX_HILOS ${hilos}`, "#define MAX_HILOS_A_MANO 4"];
}

export function guionTrampas(): PasoTablero[] {
  const codigo = [
    "c = configuration_data()",
    "c.set('MAX_HILOS', get_option('hilos'))",
    "c.set('MAX_HILOS_A_MANO', 4)",
    "configure_file(output: 'config.h',",
    "  configuration: c)",
  ];
  const leer = (h: number) => configH(h).map((l) => l.split(" ").at(-1)!);
  const col = (h: number, cambio: boolean): Columna[] => {
    const [deOpcion, aMano] = leer(h);
    return [
      {
        titulo: "La opción",
        cartas: [carta(`hilos = ${h}`, [], cambio ? "activa" : "pasada")],
      },
      {
        titulo: "config.h",
        cartas: [
          carta(`MAX_HILOS ${deOpcion}`, ["de get_option"], "pasada"),
          carta(
            `MAX_HILOS_A_MANO ${aMano}`,
            ["escrito a mano"],
            aMano === String(h) ? "pasada" : "roto",
          ),
        ],
      },
    ];
  };
  return [
    {
      texto:
        "Otra trampa: un número repetido a mano. Con la opción en 4, las dos macros valen lo mismo, y todo compila.",
      columnas: col(4, false),
      codigo,
      activas: [1, 2],
    },
    {
      texto: "Alguien corre meson configure -Dhilos=8, y compila.",
      columnas: col(8, true).map((c, k) =>
        k === 1
          ? {
              ...c,
              cartas: c.cartas.map((x) => ({
                ...x,
                titulo: x.titulo.replace(/\d+$/, "?"),
                estado: "apagada" as const,
              })),
            }
          : c,
      ),
      codigo: ["meson configure build -Dhilos=8", "ninja -C build"],
      predice: {
        pregunta: "¿Cuánto vale MAX_HILOS_A_MANO?",
        opciones: ["4", "8"],
        respuesta: leer(8)[1]!,
        pista: "configure_file copia lo que le das. ¿Qué le diste?",
      },
    },
    {
      texto:
        "Sigue en 4, y nada falla. Cuando repares, pregúntate qué debería hacer el proyecto, no qué hace falta para que deje de quejarse.",
      columnas: col(8, true),
      codigo,
      activas: [2],
    },
  ];
}

export interface Traduccion {
  autotools: string;
  meson: string | null;
  porque: string;
}

export const TRADUCCION: readonly Traduccion[] = [
  {
    autotools: "AC_INIT",
    meson: "project()",
    porque: "Nombre y versión del proyecto.",
  },
  {
    autotools: "PKG_CHECK_MODULES",
    meson: "dependency()",
    porque: "Busca la biblioteca por pkg-config.",
  },
  {
    autotools: "AC_ARG_ENABLE",
    meson: "option()",
    porque: "Lo que el usuario elige, en meson.options.",
  },
  {
    autotools: "AC_CONFIG_HEADERS",
    meson: "configure_file()",
    porque: "La cabecera de configuración, con configuration_data().",
  },
  {
    autotools: "bin_PROGRAMS",
    meson: "executable()",
    porque: "Un programa y sus fuentes.",
  },
  {
    autotools: "CLEANFILES",
    meson: null,
    porque:
      "Meson compila fuera del árbol: borrar la carpeta build limpia todo.",
  },
  {
    autotools: "EXTRA_DIST",
    meson: null,
    porque: "meson dist crea el archivo de distribución desde el repositorio.",
  },
];

const SOBRA = "Sobra";

export function guionTraducir(): PasoTablero[] {
  const columnas = (n: number, activa?: number): Columna[] => [
    {
      titulo: "Autotools",
      cartas: TRADUCCION.map((t, k) =>
        carta(
          t.autotools,
          [],
          k === activa ? "activa" : k < n ? "pasada" : undefined,
        ),
      ),
    },
    {
      titulo: "Meson",
      cartas: TRADUCCION.map((t, k) =>
        k < n
          ? carta(t.meson ?? SOBRA, [], t.meson ? "pasada" : "apagada")
          : carta("?", [], "apagada"),
      ),
    },
  ];
  const opciones = [
    ...TRADUCCION.filter((t) => t.meson).map((t) => t.meson!),
    SOBRA,
  ];
  const pregunta = (k: number): Pregunta => ({
    pregunta: `¿Qué es ${TRADUCCION[k]!.autotools} en Meson?`,
    opciones,
    respuesta: TRADUCCION[k]!.meson ?? SOBRA,
    pista: TRADUCCION[k]!.porque,
  });
  const codigo = [
    "# configure.ac y Makefile.am",
    "# → meson.build y meson.options",
  ];
  const indice = (a: string) => TRADUCCION.findIndex((t) => t.autotools === a);
  const cabecera = indice("AC_CONFIG_HEADERS");
  const extra = indice("EXTRA_DIST");
  return [
    {
      texto:
        "Meson trae una guía para venir de Autotools, con un caso real, AppStream-glib. Casi todo tiene traducción directa.",
      columnas: columnas(cabecera),
      codigo,
    },
    {
      texto: "La cabecera de configuración se declara a mano.",
      columnas: columnas(cabecera, cabecera),
      codigo,
      predice: pregunta(cabecera),
    },
    {
      texto: TRADUCCION[cabecera]!.porque,
      columnas: columnas(cabecera + 1),
      codigo,
    },
    {
      texto: "Y lo que limpiaba y empaquetaba el árbol.",
      columnas: columnas(extra, extra),
      codigo,
      predice: pregunta(extra),
    },
    {
      texto: TRADUCCION.filter((t) => !t.meson)
        .map((t) => `${t.autotools}: ${t.porque}`)
        .join(" "),
      columnas: columnas(TRADUCCION.length),
      codigo,
    },
  ];
}

export const PYTHON_MINIMO: Readonly<Record<string, string>> = {
  "1.11": "3.7",
  "1.12": "3.10",
};

const menor = (a: string, b: string) => {
  const [x, y] = [a, b].map((v) => v.split(".").map(Number));
  return x![0]! < y![0]! || (x![0] === y![0] && x![1]! < y![1]!);
};

export function mesonPara(python: string) {
  return Object.keys(PYTHON_MINIMO)
    .filter((m) => !menor(python, PYTHON_MINIMO[m]!))
    .sort()
    .at(-1);
}

export interface PasoFreno {
  texto: string;
  caso: string;
  senales: readonly IdCriterio[];
  predice?: Pregunta;
}

export function guionFrenos(): PasoFreno[] {
  const servidor = "3.9";
  const usable = mesonPara(servidor);
  return [
    {
      texto:
        "Sin un dolor medible, no migres un build que funciona: cambiar de herramienta consume meses de alguien.",
      caso: "Cuándo Meson te frena",
      senales: ["moda"],
    },
    {
      texto:
        "Si tu ecosistema vive en CMake, muchas bibliotecas se consumen con find_package, y los IDE suelen asumirlo. Meson las consume, pero cada una es una integración que mantienes tú.",
      caso: "Cuándo Meson te frena",
      senales: ["moda", "cmake"],
    },
    {
      texto:
        "Muchos lenguajes a gran escala, con caché y ejecución remotas: Bazel está hecho para eso. Meson no trae un servicio de caché compartida.",
      caso: "Cuándo Meson te frena",
      senales: ["moda", "cmake", "remota"],
    },
    {
      texto:
        "El lenguaje no tiene funciones propias, para no volverse Turing completo. A veces la lógica va en un guion aparte; otras, es un límite real.",
      caso: "Cuándo Meson te frena",
      senales: ["moda", "cmake", "remota", "logica"],
    },
    {
      texto: `Tu servidor de CI tiene Python ${servidor}.`,
      caso: "Cuándo Meson te frena",
      senales: ["moda", "cmake", "remota", "logica", "python"],
      predice: {
        pregunta: "¿Qué serie de Meson puedes usar?",
        opciones: ["1.12", "1.11", "Ninguna"],
        respuesta: usable ?? "Ninguna",
        pista: `Meson 1.12 exige Python ${PYTHON_MINIMO["1.12"]}.`,
      },
    },
    {
      texto: `Solo ${usable}: Meson 1.12 exige Python ${PYTHON_MINIMO["1.12"]}, y la serie 1.11 fue la última con 3.7 a 3.9.`,
      caso: "Cuándo Meson te frena",
      senales: ["moda", "cmake", "remota", "logica", "python"],
    },
  ];
}
