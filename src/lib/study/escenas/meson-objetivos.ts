import { GrafoBuild, type Archivo, type Tarea } from "./meson-grafo";
import { estadosDe, type Estado, type Flecha } from "./meson-ninja";

export type Proyecto = "repetido" | "estatica" | "compartida";

const cxx = (salida: string, fuente: string) => ({
  salida,
  regla: "cxx",
  comando: "c++ -std=c++23",
  entradas: [fuente],
});
const enlace = (salida: string, entradas: readonly string[]) => ({
  salida,
  regla: "link",
  comando: "c++",
  entradas,
});

const FUENTES: readonly Archivo[] = [
  { id: "app.cpp", clase: "fuente" },
  { id: "test.cpp", clase: "fuente" },
  { id: "motor.cpp", clase: "fuente" },
  { id: "tabla.cpp", clase: "fuente" },
];
const PROGRAMAS: readonly Archivo[] = [
  { id: "app", clase: "programa" },
  { id: "test", clase: "programa" },
];
const OBJETOS: readonly Archivo[] = [
  { id: "app.o", clase: "objeto" },
  { id: "test.o", clase: "objeto" },
  { id: "motor.o", clase: "objeto" },
  { id: "tabla.o", clase: "objeto" },
];
const COMPILAR = [
  cxx("app.o", "app.cpp"),
  cxx("test.o", "test.cpp"),
  cxx("motor.o", "motor.cpp"),
  cxx("tabla.o", "tabla.cpp"),
];

export function proyecto(p: Proyecto) {
  if (p === "repetido")
    return new GrafoBuild(
      [
        ...FUENTES,
        { id: "app.o", clase: "objeto" },
        { id: "app/motor.o", clase: "objeto" },
        { id: "app/tabla.o", clase: "objeto" },
        { id: "test.o", clase: "objeto" },
        { id: "test/motor.o", clase: "objeto" },
        { id: "test/tabla.o", clase: "objeto" },
        ...PROGRAMAS,
      ],
      [
        cxx("app.o", "app.cpp"),
        cxx("app/motor.o", "motor.cpp"),
        cxx("app/tabla.o", "tabla.cpp"),
        cxx("test.o", "test.cpp"),
        cxx("test/motor.o", "motor.cpp"),
        cxx("test/tabla.o", "tabla.cpp"),
        enlace("app", ["app.o", "app/motor.o", "app/tabla.o"]),
        enlace("test", ["test.o", "test/motor.o", "test/tabla.o"]),
      ],
    );
  const objetos = ["motor.o", "tabla.o"];
  if (p === "estatica")
    return new GrafoBuild(
      [
        ...FUENTES,
        ...OBJETOS,
        { id: "libmotor.a", clase: "biblioteca" },
        ...PROGRAMAS,
      ],
      [
        ...COMPILAR,
        enlace("libmotor.a", objetos),
        enlace("app", ["app.o", "libmotor.a"]),
        enlace("test", ["test.o", "libmotor.a"]),
      ],
    );
  return new GrafoBuild(
    [
      ...FUENTES,
      ...OBJETOS,
      { id: "libmotor.so", clase: "biblioteca" },
      { id: "símbolos", clase: "generado" },
      ...PROGRAMAS,
    ],
    [
      ...COMPILAR,
      enlace("libmotor.so", objetos),
      { ...enlace("símbolos", ["libmotor.so"]), restat: true },
      { ...enlace("app", ["app.o"]), implicitas: ["símbolos"] },
      { ...enlace("test", ["test.o"]), implicitas: ["símbolos"] },
    ],
  );
}

export function flechasDe(g: GrafoBuild): Flecha[] {
  return g.reglas.flatMap((r) =>
    [...r.entradas, ...(r.implicitas ?? [])].map((de) => ({ de, a: r.salida })),
  );
}

export interface Cuenta {
  tareas: readonly Tarea[];
  compilar: number;
  enlazar: number;
}

const contar = (g: GrafoBuild, tareas: readonly Tarea[]): Cuenta => ({
  tareas,
  compilar: tareas.filter((t) => g.regla(t.salida)?.regla === "cxx").length,
  enlazar: tareas.filter((t) => g.regla(t.salida)?.regla === "link").length,
});

export const construir = (g: GrafoBuild) => contar(g, g.construir());

export interface Dep {
  nombre: string;
  link_with?: readonly string[];
  include_directories?: readonly string[];
  compile_args?: readonly string[];
  link_args?: readonly string[];
  dependencies?: readonly Dep[];
}

export interface Objetivo {
  nombre: string;
  fuente: string;
  include_directories?: readonly string[];
  cpp_args?: readonly string[];
  link_with?: readonly string[];
  dependencies?: readonly Dep[];
}

const RUTA = "include";
const BANDERA = "-DMOTOR_API=2";
const LIB = "libmotor";
const PTHREAD = "-pthread";

export const HILOS: Dep = { nombre: "threads", link_args: [PTHREAD] };

export const MOTOR: Objetivo = {
  nombre: "motor",
  fuente: "motor.cpp",
  include_directories: [RUTA],
};

export function paquete(dependencias: readonly Dep[] = []): Dep {
  return {
    nombre: "motor_dep",
    link_with: [LIB],
    include_directories: [RUTA],
    compile_args: [BANDERA],
    dependencies: dependencias,
  };
}

export const sinPaquete = (nombre: string): Objetivo => ({
  nombre,
  fuente: `${nombre}.cpp`,
  include_directories: [RUTA],
  cpp_args: [BANDERA],
  link_with: [LIB],
});

export const conPaquete = (
  nombre: string,
  dependencias: readonly Dep[] = [],
): Objetivo => ({
  nombre,
  fuente: `${nombre}.cpp`,
  dependencies: [paquete(dependencias)],
});

export const APP = conPaquete("app");

export interface Recibido {
  rutas: ReadonlyMap<string, string>;
  banderas: ReadonlyMap<string, string>;
  enlaza: ReadonlyMap<string, string>;
}

export function recibe(o: Objetivo): Recibido {
  const rutas = new Map<string, string>();
  const banderas = new Map<string, string>();
  const enlaza = new Map<string, string>();
  const anotar = (m: Map<string, string>, v: readonly string[], de: string) =>
    v.forEach((x) => m.set(x, de));
  anotar(rutas, o.include_directories ?? [], o.nombre);
  anotar(banderas, o.cpp_args ?? [], o.nombre);
  anotar(enlaza, o.link_with ?? [], o.nombre);
  const abrir = (d: Dep) => {
    anotar(rutas, d.include_directories ?? [], d.nombre);
    anotar(banderas, d.compile_args ?? [], d.nombre);
    anotar(enlaza, [...(d.link_with ?? []), ...(d.link_args ?? [])], d.nombre);
    (d.dependencies ?? []).forEach(abrir);
  };
  (o.dependencies ?? []).forEach(abrir);
  return { rutas, banderas, enlaza };
}

export function comandos(o: Objetivo) {
  const r = recibe(o);
  const compila = [
    "c++",
    ...[...r.rutas.keys()].map((x) => `-I${x}`),
    ...r.banderas.keys(),
    `-c ${o.fuente}`,
  ].join(" ");
  if (o === MOTOR) return [compila];
  return [
    compila,
    ["c++", `${o.nombre}.o`, ...r.enlaza.keys(), `-o ${o.nombre}`].join(" "),
  ];
}

export type Etapa = "compilar" | "enlazar" | "listo";

export interface Prueba {
  fase: Etapa;
  mensaje: string;
}

export function probar(o: Objetivo, motorConHilos = false): Prueba {
  const r = recibe(o);
  if (!r.rutas.has(RUTA))
    return {
      fase: "compilar",
      mensaje: `${o.fuente}:1:10: fatal error: 'motor/motor.hpp' file not found (ilustrativo)`,
    };
  if (!r.banderas.has(BANDERA))
    return {
      fase: "compilar",
      mensaje: "motor/motor.hpp: #error falta MOTOR_API (ilustrativo)",
    };
  if (!r.enlaza.has(LIB))
    return {
      fase: "enlazar",
      mensaje: "undefined reference to `motor::area(int, int)' (ilustrativo)",
    };
  if (motorConHilos && !r.enlaza.has(PTHREAD))
    return {
      fase: "enlazar",
      mensaje: "undefined reference to `pthread_create' (ilustrativo)",
    };
  return { fase: "listo", mensaje: "Compila y enlaza." };
}

export const GRAFO_DEP: readonly Archivo[] = [
  { id: "threads", clase: "herramienta" },
  { id: "motor.cpp", clase: "fuente" },
  { id: "libmotor", clase: "biblioteca" },
  { id: "motor_dep", clase: "generado" },
  { id: "app", clase: "programa" },
  { id: "test", clase: "programa" },
];
export const FLECHAS_SIN: readonly Flecha[] = [
  { de: "motor.cpp", a: "libmotor" },
  { de: "libmotor", a: "app" },
  { de: "libmotor", a: "test" },
];
export const FLECHAS_CON: readonly Flecha[] = [
  { de: "motor.cpp", a: "libmotor" },
  { de: "libmotor", a: "motor_dep" },
  { de: "motor_dep", a: "app" },
  { de: "motor_dep", a: "test" },
];
const CON_HILOS: readonly Flecha[] = [{ de: "threads", a: "motor_dep" }];
export const TODAS_DEP: readonly Flecha[] = [...FLECHAS_CON, ...CON_HILOS];

export const PIEZAS = ["include/", BANDERA, LIB, "hilos"] as const;

export interface FilaRecibe {
  consumidor: string;
  celdas: readonly (string | undefined)[];
  resultado: Etapa;
}

function filaDe(o: Objetivo, hilos: boolean): FilaRecibe {
  const r = recibe(o);
  return {
    consumidor: o.nombre,
    celdas: [
      r.rutas.get(RUTA),
      r.banderas.get(BANDERA),
      r.enlaza.get(LIB),
      r.enlaza.get(PTHREAD),
    ],
    resultado: probar(o, hilos).fase,
  };
}

export interface PasoObjetivos {
  texto: string;
  proyecto: Proyecto | "dependencia";
  estados: Readonly<Record<string, Estado>>;
  flechas: readonly Flecha[];
  ocultos: readonly string[];
  codigo: readonly string[];
  lineas: readonly number[];
  cuenta?: { compilar: number; enlazar: number };
  filas?: readonly FilaRecibe[];
  salida?: readonly string[];
  predice?: {
    opciones?: readonly string[];
    respuesta?: string;
    marcar?: readonly string[];
    pista: string;
  };
}

const marcar = (ids: Iterable<string>, e: Estado) =>
  Object.fromEntries([...ids].map((id) => [id, e]));

const REPETIDO = [
  "motor = ['motor.cpp', 'tabla.cpp']",
  "executable('app', 'app.cpp', motor)",
  "executable('test', 'test.cpp', motor)",
];
const BIBLIOTECA = [
  "motor = static_library('motor',",
  "  'motor.cpp', 'tabla.cpp')",
  "executable('app', 'app.cpp', link_with: motor)",
  "executable('test', 'test.cpp', link_with: motor)",
];
const COMPARTIDA = [
  "motor = shared_library('motor',",
  "  'motor.cpp', 'tabla.cpp')",
  "executable('app', 'app.cpp', link_with: motor)",
  "executable('test', 'test.cpp', link_with: motor)",
];

function guionObjetivos(): PasoObjetivos[] {
  const pasos: PasoObjetivos[] = [];

  const r = proyecto("repetido");
  const rf = flechasDe(r);
  const veces = construir(proyecto("repetido")).tareas.filter((t) =>
    t.salida.endsWith("motor.o"),
  ).length;
  pasos.push({
    texto:
      "Dos programas listan las mismas fuentes. Son dos objetivos, y cada objetivo tiene sus propios objetos. ¿Cuántas veces se compila motor.cpp?",
    proyecto: "repetido",
    estados: estadosDe(r),
    flechas: rf,
    ocultos: [],
    codigo: REPETIDO,
    lineas: [1, 2],
    predice: {
      opciones: ["1 vez", "2 veces"],
      respuesta: veces === 1 ? "1 vez" : `${veces} veces`,
      pista: "Sigue las flechas que salen de motor.cpp.",
    },
  });
  const cr = construir(r);
  pasos.push({
    texto: `De motor.cpp salen dos flechas. El build corre ${cr.compilar} compilaciones y ${cr.enlazar} enlaces: eso es lo que cuesta repetir.`,
    proyecto: "repetido",
    estados: estadosDe(
      r,
      marcar(
        r.reglas.map((x) => x.salida),
        "hecho",
      ),
    ),
    flechas: rf,
    ocultos: [],
    codigo: REPETIDO,
    lineas: [1, 2],
    cuenta: cr,
  });

  const e = proyecto("estatica");
  const ef = flechasDe(e);
  const ce = construir(e);
  pasos.push({
    texto: `Con una biblioteca, motor.cpp se compila una vez: ${ce.compilar} compilaciones contra ${cr.compilar}. libmotor.a es un nodo que varias flechas comparten.`,
    proyecto: "estatica",
    estados: estadosDe(
      e,
      marcar(
        e.reglas.map((x) => x.salida),
        "hecho",
      ),
    ),
    flechas: ef,
    ocultos: [],
    codigo: BIBLIOTECA,
    lineas: [0, 1, 2, 3],
    cuenta: ce,
  });

  const editado = { "motor.cpp": "editado" as const };
  e.tocar("motor.cpp");
  const fuera = [...e.desactualizados().keys()];
  pasos.push({
    texto:
      "Ahora editas motor.cpp. La biblioteca es estática: su código se copia dentro de cada programa. Toca lo que se va a rehacer.",
    proyecto: "estatica",
    estados: estadosDe(e, editado),
    flechas: ef,
    ocultos: [],
    codigo: BIBLIOTECA,
    lineas: [0],
    predice: {
      marcar: fuera,
      pista: "Cada programa lleva una copia: sigue las flechas hasta abajo.",
    },
  });
  const ca = contar(e, e.construir());
  pasos.push({
    texto: `${ca.tareas.length} comandos. Los dos programas se reenlazan: cada uno llevaba una copia del motor viejo. tabla.o y los otros objetos no se tocan.`,
    proyecto: "estatica",
    estados: estadosDe(e, marcar(fuera, "sucio")),
    flechas: ef,
    ocultos: [],
    codigo: BIBLIOTECA,
    lineas: [2, 3],
    cuenta: ca,
  });

  const s = proyecto("compartida");
  const sf = flechasDe(s);
  const hechos = marcar(
    s.reglas.map((x) => x.salida),
    "hecho",
  );
  s.construir();
  pasos.push({
    texto:
      "Con una compartida cambia una palabra, y el grafo. El programa guarda solo una referencia. Meson anota aparte la lista de símbolos que la biblioteca expone: los nombres que otros pueden llamar. Los programas dependen de esa lista.",
    proyecto: "compartida",
    estados: estadosDe(s, hechos),
    flechas: sf,
    ocultos: [],
    codigo: COMPARTIDA,
    lineas: [0],
  });
  s.tocar("motor.cpp");
  const sinAbi = s.construir(Infinity, { igual: ["símbolos"] });
  const reenlaza = sinAbi.filter(
    (t) => t.salida === "app" || t.salida === "test",
  );
  pasos.push({
    texto:
      "Cambias el interior de una función de motor.cpp. La lista de símbolos sale igual. ¿Qué programas se reenlazan?",
    proyecto: "compartida",
    estados: estadosDe(s, { "motor.cpp": "editado" }),
    flechas: sf,
    ocultos: [],
    codigo: COMPARTIDA,
    lineas: [2, 3],
    predice: {
      opciones: ["Los dos", "Ninguno"],
      respuesta: reenlaza.length ? "Los dos" : "Ninguno",
      pista: "¿Cambió lo que los programas miran?",
    },
  });
  pasos.push({
    texto: `${sinAbi.length} comandos, y ningún enlace de programa: el contagio se corta en la lista. Se actualiza en un solo sitio.`,
    proyecto: "compartida",
    estados: estadosDe(s, {
      ...marcar(
        sinAbi.map((t) => t.salida),
        "hecho",
      ),
    }),
    flechas: sf,
    ocultos: [],
    codigo: COMPARTIDA,
    lineas: [0],
    cuenta: contar(s, sinAbi),
  });
  s.tocar("motor.cpp");
  const conAbi = s.construir();
  pasos.push({
    texto: `Si quitas o cambias una función pública, la lista cambia y los dos programas se reenlazan: ${conAbi.length} comandos. Ese acuerdo binario es el ABI que viste en C23.`,
    proyecto: "compartida",
    estados: estadosDe(
      s,
      marcar(
        conAbi.map((t) => t.salida),
        "hecho",
      ),
    ),
    flechas: sf,
    ocultos: [],
    codigo: COMPARTIDA,
    lineas: [2, 3],
    cuenta: contar(s, conAbi),
  });
  return pasos;
}

const SIN_PAQUETE = [
  "inc = include_directories('include')",
  "motor = library('motor', 'src/motor.cpp',",
  "  include_directories: inc)",
  "executable('app', 'app.cpp',",
  "  include_directories: inc,",
  "  cpp_args: ['-DMOTOR_API=2'],",
  "  link_with: motor)",
  "executable('test', 'test.cpp',",
  "  include_directories: inc,",
  "  cpp_args: ['-DMOTOR_API=2'],",
  "  link_with: motor)",
];
const CON_PAQUETE = [
  "inc = include_directories('include')",
  "motor_lib = library('motor', 'src/motor.cpp',",
  "  include_directories: inc)",
  "motor_dep = declare_dependency(",
  "  link_with: motor_lib,",
  "  include_directories: inc,",
  "  compile_args: ['-DMOTOR_API=2'])",
  "executable('app', 'app.cpp', dependencies: motor_dep)",
  "executable('test', 'test.cpp', dependencies: motor_dep)",
];
const CON_HILOS_CODIGO = [
  ...CON_PAQUETE.slice(0, 6),
  "  compile_args: ['-DMOTOR_API=2'],",
  "  dependencies: dependency('threads'))",
  ...CON_PAQUETE.slice(7),
];

function guionDeclarar(): PasoObjetivos[] {
  const dep = "dependencia" as const;
  const base = {
    proyecto: dep,
    estados: {},
    lineas: [] as readonly number[],
  };
  const a = sinPaquete("app");
  const t = sinPaquete("test");
  const fallan = [a, t].filter((o) => probar(o, true).fase !== "listo").length;
  const ca = conPaquete("app");
  const ct = conPaquete("test");
  const quienes = [MOTOR, ca, ct]
    .filter((o) => comandos(o)[0]!.includes(BANDERA))
    .map((o) => o.fuente);
  const SOLO = "Solo app.cpp y test.cpp";
  const OTRA = "Solo motor.cpp";
  const TRES = "Los tres";
  const respuesta =
    quienes.length === 3 ? TRES : quienes.includes("motor.cpp") ? OTRA : SOLO;
  const hilosA = conPaquete("app", [HILOS]);
  const hilosT = conPaquete("test", [HILOS]);
  return [
    {
      ...base,
      texto:
        "Para usar el motor, cada programa debe saber tres cosas: dónde están sus cabeceras, qué bandera exige y con qué se enlaza. La tabla dice quién escribió cada una.",
      flechas: FLECHAS_SIN,
      ocultos: ["motor_dep", "threads"],
      codigo: SIN_PAQUETE,
      lineas: [4, 5, 6, 8, 9, 10],
      filas: [filaDe(a, false), filaDe(t, false)],
    },
    {
      ...base,
      texto:
        "Un día el motor empieza a usar hilos, y quien lo enlace necesitará esa bandera. ¿Cuántos programas hay que cambiar?",
      flechas: FLECHAS_SIN,
      ocultos: ["motor_dep", "threads"],
      codigo: SIN_PAQUETE,
      lineas: [],
      predice: {
        opciones: ["Ninguno", "Uno", "Los dos"],
        respuesta: fallan === 2 ? "Los dos" : fallan === 1 ? "Uno" : "Ninguno",
        pista: "¿Quién escribe hoy lo que el motor necesita?",
      },
      filas: [filaDe(a, false), filaDe(t, false)],
    },
    {
      ...base,
      texto:
        "Los dos fallan al enlazar. Quien usa el motor conoce sus detalles internos, y hay que cambiarlo cada vez que el motor cambia.",
      flechas: FLECHAS_SIN,
      ocultos: ["motor_dep", "threads"],
      codigo: SIN_PAQUETE,
      lineas: [],
      filas: [filaDe(a, true), filaDe(t, true)],
      salida: [probar(a, true).mensaje],
    },
    {
      ...base,
      texto:
        "declare_dependency no construye nada. Crea un paquete con todo lo que debe recibir quien lo use, y dependencies: motor_dep lo entrega. Cada programa escribe una sola cosa.",
      flechas: FLECHAS_CON,
      ocultos: ["threads"],
      codigo: CON_PAQUETE,
      lineas: [3, 4, 5, 6, 7, 8],
      filas: [filaDe(ca, false), filaDe(ct, false)],
    },
    {
      ...base,
      texto:
        "El paquete trae compile_args: ['-DMOTOR_API=2']. ¿Qué archivos se compilan con esa bandera?",
      flechas: FLECHAS_CON,
      ocultos: ["threads"],
      codigo: CON_PAQUETE,
      lineas: [6],
      predice: {
        opciones: [OTRA, SOLO, TRES],
        respuesta,
        pista: "El paquete es para los demás.",
      },
      filas: [filaDe(ca, false), filaDe(ct, false)],
    },
    {
      ...base,
      texto:
        "Llega a quien usa la dependencia, no a la compilación de motor.cpp. Si la biblioteca también la necesita, se le pasa con cpp_args. Por eso motor_lib lleva su propio include_directories: debe compilar por sí misma.",
      flechas: FLECHAS_CON,
      ocultos: ["threads"],
      codigo: CON_PAQUETE,
      lineas: [2, 6],
      filas: [filaDe(ca, false), filaDe(ct, false)],
      salida: [...comandos(MOTOR), ...comandos(ca)],
    },
    {
      ...base,
      texto:
        "Los hilos otra vez, ahora en el paquete: una línea. Los dos programas los reciben, y ninguno cambió. Quien mira executable no ve hilos por ninguna parte: es un detalle del motor.",
      flechas: TODAS_DEP,
      ocultos: [],
      codigo: CON_HILOS_CODIGO,
      lineas: [7],
      filas: [filaDe(hilosA, true), filaDe(hilosT, true)],
    },
  ];
}

export type Capitulo = "repetido" | "objetivos" | "declarar";

export function guion(capitulo: Capitulo): PasoObjetivos[] {
  if (capitulo === "declarar") return guionDeclarar();
  const todos = guionObjetivos();
  return capitulo === "repetido" ? todos.slice(0, 2) : todos.slice(2);
}

export interface Contenido {
  ruta: boolean;
  bandera: boolean;
  enlace: boolean;
  hilos: boolean;
}

export const OPCIONES_PAQUETE: readonly {
  id: keyof Contenido;
  texto: string;
}[] = [
  { id: "ruta", texto: "include_directories: inc" },
  { id: "bandera", texto: "compile_args: ['-DMOTOR_API=2']" },
  { id: "enlace", texto: "link_with: motor_lib" },
  { id: "hilos", texto: "dependencies: dependency('threads')" },
];

export function taller(c: Contenido): Objetivo {
  return {
    nombre: "app",
    fuente: "app.cpp",
    dependencies: [
      {
        nombre: "motor_dep",
        ...(c.enlace ? { link_with: [LIB] } : {}),
        ...(c.ruta ? { include_directories: [RUTA] } : {}),
        ...(c.bandera ? { compile_args: [BANDERA] } : {}),
        ...(c.hilos ? { dependencies: [HILOS] } : {}),
      },
    ],
  };
}

export function codigoTaller(c: Contenido) {
  return [
    "motor_dep = declare_dependency(",
    ...OPCIONES_PAQUETE.filter((o) => c[o.id]).map((o) => `  ${o.texto},`),
    ")",
    "executable('app', 'app.cpp', dependencies: motor_dep)",
  ];
}

export const filaTaller = (c: Contenido) => filaDe(taller(c), true);
