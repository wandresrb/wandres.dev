export const MESON_BUILD = [
  "project('saludo', 'cpp',",
  "  version: '0.1.0',",
  "  meson_version: '>=1.3',",
  "  default_options: ['cpp_std=c++23'])",
  "",
  "executable('saludo', ['main.cpp', 'saludo.cpp'])",
];

const PROGRAMA = "saludo";
const CABECERA = "saludo.hpp";

export type Fase = "configurar" | "compilar";

export interface Fallo {
  fase: Fase;
  mensaje: string;
}

export interface Resultado {
  reconfiguro: boolean;
  comandos: readonly string[];
  fallo?: Fallo;
}

export class Proyecto {
  private reloj = 1;
  private fechas = new Map<string, number>(
    ["meson.build", "main.cpp", "saludo.cpp", CABECERA].map((a) => [a, 1]),
  );
  listadas: readonly string[] = ["main.cpp", "saludo.cpp"];
  defecto = "c++23";
  cxx = "c++";
  instalados: readonly string[] = ["c++", "clang++"];
  descripcionRota: string | undefined;
  fuenteRota: { archivo: string; mensaje: string } | undefined;

  fecha(id: string) {
    return this.fechas.get(id) ?? 0;
  }

  existe(id: string) {
    return this.fechas.has(id);
  }

  archivos() {
    return [...this.fechas.keys()];
  }

  tic() {
    this.reloj += 1;
    return this.reloj;
  }

  tocar(id: string) {
    this.fechas.set(id, this.tic());
  }

  crear(id: string) {
    if (!this.existe(id)) this.tocar(id);
  }

  listar(id: string) {
    this.crear(id);
    if (!this.listadas.includes(id)) {
      this.listadas = [...this.listadas, id];
      this.tocar("meson.build");
    }
  }

  cambiarDefault(std: string) {
    this.defecto = std;
    this.tocar("meson.build");
  }
}

const objeto = (fuente: string) => `saludo.p/${fuente}.o`;

const GENERADOS = [
  "build.ninja",
  "compile_commands.json",
  "meson-info/",
  "meson-logs/",
  "meson-private/",
];

export class Directorio {
  listadas: readonly string[];
  std: string;
  cxx: string;
  private leido: number;
  private hechos = new Map<string, number>();
  private firmas = new Map<string, string>();
  private programa = 0;
  private enlazados = "";

  constructor(
    private readonly proyecto: Proyecto,
    readonly nombre: string,
    readonly buildtype: "debug" | "release",
  ) {
    this.listadas = proyecto.listadas;
    this.std = proyecto.defecto;
    this.cxx = proyecto.cxx;
    this.leido = proyecto.fecha("meson.build");
  }

  contenido(): string[] {
    return [
      ...GENERADOS,
      ...[...this.hechos.keys()],
      ...(this.programa ? [PROGRAMA] : []),
    ];
  }

  private comando(fuente: string) {
    const nivel = this.buildtype === "debug" ? "-O0 -g" : "-O3";
    return `${this.cxx} -std=${this.std} ${nivel} -c ${fuente}`;
  }

  private desactualizado(fuente: string) {
    const hecho = this.hechos.get(objeto(fuente));
    if (hecho === undefined) return true;
    if (this.firmas.get(fuente) !== this.comando(fuente)) return true;
    const p = this.proyecto;
    return p.fecha(fuente) > hecho || p.fecha(CABECERA) > hecho;
  }

  compilar(): Resultado {
    const p = this.proyecto;
    const reconfiguro = p.fecha("meson.build") > this.leido;
    if (reconfiguro) {
      this.listadas = p.listadas;
      this.leido = p.fecha("meson.build");
    }
    const comandos: string[] = [];
    for (const f of this.listadas) {
      if (!this.desactualizado(f)) continue;
      comandos.push(this.comando(f));
      if (p.fuenteRota?.archivo === f)
        return {
          reconfiguro,
          comandos,
          fallo: { fase: "compilar", mensaje: p.fuenteRota.mensaje },
        };
      this.hechos.set(objeto(f), p.tic());
      this.firmas.set(f, this.comando(f));
    }
    const lista = this.listadas.join(" ");
    if (comandos.length || lista !== this.enlazados) {
      comandos.push(`${this.cxx} -o ${PROGRAMA}`);
      if (p.fuenteRota?.archivo === "enlace")
        return {
          reconfiguro,
          comandos,
          fallo: { fase: "compilar", mensaje: p.fuenteRota.mensaje },
        };
      this.programa = p.tic();
      this.enlazados = lista;
    }
    return { reconfiguro, comandos };
  }

  opcion(clave: "cpp_std" | "cxx", valor: string) {
    if (clave !== "cpp_std") return false;
    this.std = valor;
    return true;
  }
}

export function configurar(
  p: Proyecto,
  nombre: string,
  buildtype: "debug" | "release" = "debug",
) {
  return new Directorio(p, nombre, buildtype);
}

export function falloAlConfigurar(p: Proyecto): Fallo | undefined {
  if (p.descripcionRota)
    return { fase: "configurar", mensaje: p.descripcionRota };
  if (!p.instalados.includes(p.cxx))
    return {
      fase: "configurar",
      mensaje: `ERROR: Unknown compiler(s): [['${p.cxx}']] (ilustrativo)`,
    };
  return undefined;
}

export function montado() {
  const p = new Proyecto();
  const d = configurar(p, "build");
  return { p, d };
}

export type Salida = "compilar" | "reconfigura" | "nada" | "otro-directorio";

export const SALIDAS: readonly { id: Salida; etiqueta: string }[] = [
  { id: "compilar", etiqueta: "Basta compilar" },
  { id: "reconfigura", etiqueta: "Se reconfigura solo" },
  { id: "nada", etiqueta: "Compilar no sirve" },
  { id: "otro-directorio", etiqueta: "Hace falta otro directorio" },
];

export interface Cambio {
  id: string;
  texto: string;
  aplicar: (p: Proyecto) => void;
  llego: (p: Proyecto, d: Directorio) => boolean;
  arreglar?: (p: Proyecto, d: Directorio) => boolean;
  pista: string;
  porque: string;
}

export const CAMBIOS: readonly Cambio[] = [
  {
    id: "fuente",
    texto: "Editas saludo.cpp.",
    aplicar: (p) => p.tocar("saludo.cpp"),
    llego: () => true,
    pista: "El archivo ya está en las reglas de build/.",
    porque:
      "Recompila ese archivo y vuelve a enlazar. Configurar no se enteró.",
  },
  {
    id: "cabecera",
    texto: "Editas saludo.hpp.",
    aplicar: (p) => p.tocar("saludo.hpp"),
    llego: () => true,
    pista: "El compilador ya contó quién la incluye.",
    porque: "Recompila quien la incluye: aquí, los dos archivos.",
  },
  {
    id: "sin-listar",
    texto: "Creas nuevo.cpp y no lo escribes en meson.build.",
    aplicar: (p) => p.crear("nuevo.cpp"),
    llego: (_, d) => d.listadas.includes("nuevo.cpp"),
    arreglar: (p, d) => {
      p.listar("nuevo.cpp");
      d.compilar();
      return d.listadas.includes("nuevo.cpp");
    },
    pista: "¿Dónde está escrita la lista de fuentes?",
    porque:
      "Ninja no tiene nada que hacer: Meson no conoce ese archivo. Hay que añadirlo a meson.build.",
  },
  {
    id: "listar",
    texto: "Añades nuevo.cpp a la lista de meson.build.",
    aplicar: (p) => p.listar("nuevo.cpp"),
    llego: (_, d) => d.listadas.includes("nuevo.cpp"),
    pista: "build.ninja depende de meson.build.",
    porque:
      "build.ninja sabe que depende de meson.build: Meson se configura solo otra vez, sin repetir meson setup, y compila.",
  },
  {
    id: "opciones",
    texto: "Cambias cpp_std=c++23 por c++20 en default_options.",
    aplicar: (p) => p.cambiarDefault("c++20"),
    llego: (p, d) => d.std === p.defecto,
    arreglar: (p, d) => d.opcion("cpp_std", p.defecto),
    pista: "Son valores por defecto. ¿Cuándo se usa un valor por defecto?",
    porque:
      "Meson se reconfiguró, porque meson.build cambió, pero el directorio sigue en c++23: default_options solo cuenta al crearlo. Se cambia con meson configure.",
  },
  {
    id: "cxx",
    texto: "Escribes CXX=clang++ en tu terminal.",
    aplicar: (p) => {
      p.cxx = "clang++";
    },
    llego: (p, d) => d.cxx === p.cxx,
    arreglar: (p, d) => d.opcion("cxx", p.cxx),
    pista: "¿En qué momento se leyó CXX?",
    porque:
      "No pasa nada: CXX se leyó al configurar y quedó guardada. Para cambiar de compilador se crea otro directorio.",
  },
];

export function probar(cambio: Cambio): Salida {
  const { p, d } = montado();
  d.compilar();
  cambio.aplicar(p);
  const r = d.compilar();
  if (cambio.llego(p, d)) return r.reconfiguro ? "reconfigura" : "compilar";
  return cambio.arreglar?.(p, d) ? "nada" : "otro-directorio";
}

export interface Fila {
  texto: string;
  nueva?: boolean;
  apagada?: boolean;
}

export interface Cuadro {
  titulo: string;
  nota?: string;
  filas: readonly Fila[];
}

export interface Puerta {
  nombre: string;
  nota?: string;
  activa?: boolean;
  rota?: boolean;
}

export interface Rama {
  reglas?: Cuadro | undefined;
  ejecuta?: Puerta | undefined;
  producto?: Cuadro | undefined;
}

export interface Vista {
  origen?: Cuadro | undefined;
  decide?: Puerta | undefined;
  ramas: readonly Rama[];
}

export interface Predice<T extends string = string> {
  opciones: readonly { id: T; etiqueta: string }[];
  respuesta: T;
  pista: string;
}

export interface PasoFases {
  texto: string;
  vista: Vista;
  codigo: readonly string[];
  lineas: readonly number[];
  predice?: Predice;
  herramienta?: string;
  salida?: readonly string[];
}

const origenDe = (p: Proyecto, marca?: string): Cuadro => ({
  titulo: "saludo/",
  nota: `pides ${p.cxx} · ${p.defecto}`,
  filas: p.archivos().map((a) => ({
    texto: a,
    ...(a === marca ? { nueva: true } : {}),
    ...(a.endsWith(".cpp") && !p.listadas.includes(a) ? { apagada: true } : {}),
  })),
});

const reglasDe = (d: Directorio, antes: readonly string[] = []): Cuadro => ({
  titulo: `${d.nombre}/`,
  nota: `guardó ${d.cxx} · ${d.std}`,
  filas: d
    .contenido()
    .filter((f) => f !== PROGRAMA)
    .map((texto) => ({
      texto,
      ...(antes.length && !antes.includes(texto) ? { nueva: true } : {}),
    })),
});

const productoDe = (d: Directorio): Cuadro | undefined =>
  d.contenido().includes(PROGRAMA)
    ? { titulo: PROGRAMA, nota: `en ${d.nombre}/`, filas: [] }
    : undefined;

const breveDe = (d: Directorio): Cuadro => {
  const objetos = d.contenido().filter((f) => f.endsWith(".o"));
  return {
    titulo: `${d.nombre}/`,
    nota: `${d.buildtype} · ${d.cxx}`,
    filas: (objetos.length ? objetos : ["build.ninja"]).map((f) => ({
      texto: f.replace("saludo.p/", ""),
    })),
  };
};

function ramaDe(
  d: Directorio,
  activa = false,
  rota = false,
  breve = false,
): Rama {
  return {
    reglas: breve ? breveDe(d) : reglasDe(d),
    ejecuta: { nombre: "meson compile", nota: "cada vez", activa, rota },
    producto: productoDe(d),
  };
}

const CONFIGURAR: Puerta = { nombre: "meson setup", nota: "una vez" };

const HISTORIA: readonly {
  nombre: string;
  ano?: string;
  texto: string;
  origen?: Cuadro;
  decide?: Puerta;
  reglas: Cuadro;
  ejecuta: string;
  codigo: readonly string[];
}[] = [
  {
    nombre: "A mano",
    texto:
      "Una persona escribe el comando entero. Tú decides y c++ obedece. Con tres archivos basta. Con trescientos, recompilas todo por cada cambio.",
    reglas: { titulo: "tu terminal", filas: [{ texto: "tú decides todo" }] },
    ejecuta: "c++",
    codigo: ["c++ -std=c++23 -Wall main.cpp util.cpp -o app"],
  },
  {
    nombre: "Make",
    ano: "1976",
    texto:
      "Make compara fechas: si util.cpp es más nuevo que util.o, corre esa regla. El trabajo repetido desaparece. Pero las reglas finales aún las escribes tú.",
    reglas: {
      titulo: "Makefile",
      nota: "lo escribes tú",
      filas: [
        { texto: "app: main.o util.o" },
        { texto: "main.o: main.cpp util.hpp" },
        { texto: "util.o: util.cpp util.hpp" },
      ],
    },
    ejecuta: "make",
    codigo: [
      "app: main.o util.o",
      "\tc++ main.o util.o -o app",
      "main.o: main.cpp util.hpp",
      "\tc++ -std=c++23 -Wall -c main.cpp -o main.o",
    ],
  },
  {
    nombre: "Autotools",
    texto:
      "Nace el corte: ./configure le pregunta a la máquina una vez, antes de compilar, y escribe un Makefile a su medida. Después, make ya no pregunta nada.",
    origen: { titulo: "configure.ac", filas: [{ texto: "m4 → shell" }] },
    decide: { nombre: "./configure", nota: "una vez", activa: true },
    reglas: {
      titulo: "Makefile",
      nota: "generado",
      filas: [{ texto: "hecho para esta máquina", nueva: true }],
    },
    ejecuta: "make",
    codigo: ["./configure --prefix=/usr/local", "make", "make install"],
  },
  {
    nombre: "CMake",
    texto:
      "El mismo corte, y más salidas: desde un archivo genera lo que use cada plataforma. Ya nadie escribe las reglas finales.",
    origen: { titulo: "CMakeLists.txt", filas: [{ texto: "descripción" }] },
    decide: { nombre: "cmake", nota: "una vez", activa: true },
    reglas: {
      titulo: "reglas finales",
      nota: "generadas",
      filas: [
        { texto: "Makefile", nueva: true },
        { texto: "build.ninja", nueva: true },
        { texto: "Visual Studio", nueva: true },
        { texto: "Xcode", nueva: true },
      ],
    },
    ejecuta: "la que elijas",
    codigo: ["# un generador, varias herramientas debajo"],
  },
  {
    nombre: "Meson",
    texto:
      "Las mismas dos fases, con un lenguaje limitado a propósito y Ninja debajo. Lo que decide y lo que ejecuta son programas distintos.",
    origen: { titulo: "meson.build", filas: [{ texto: "descripción" }] },
    decide: { nombre: "meson setup", nota: "una vez", activa: true },
    reglas: {
      titulo: "build.ninja",
      nota: "generado",
      filas: [{ texto: "reglas finales", nueva: true }],
    },
    ejecuta: "ninja",
    codigo: ["meson setup build", "meson compile -C build"],
  },
];

function guionHistoria(): PasoFases[] {
  return HISTORIA.map((h) => ({
    texto: h.ano
      ? `${h.nombre}, ${h.ano}. ${h.texto}`
      : `${h.nombre}. ${h.texto}`,
    herramienta: h.nombre,
    vista: {
      origen: h.origen,
      decide: h.decide,
      ramas: [
        {
          reglas: h.reglas,
          ejecuta: { nombre: h.ejecuta, nota: "cada vez", activa: true },
          producto: { titulo: "programa", filas: [] },
        },
      ],
    },
    codigo: h.codigo,
    lineas: h.codigo.map((_, i) => i),
  }));
}

const CONSOLA = [
  "meson setup build",
  "meson compile -C build",
  "./build/saludo",
];
const CODIGO_FASES = [...MESON_BUILD, "", ...CONSOLA];
const LINEA_CONSOLA = MESON_BUILD.length + 1;

function guionPrimerProyecto(): PasoFases[] {
  const p = new Proyecto();
  const base = { codigo: CODIGO_FASES };
  const sinBuild: Vista = {
    origen: origenDe(p),
    decide: CONFIGURAR,
    ramas: [{ ejecuta: { nombre: "meson compile", nota: "cada vez" } }],
  };
  const d = configurar(p, "build");
  const configurado = reglasDe(d, ["?"]);
  const conBuild = (activa: boolean): Vista => ({
    origen: origenDe(p),
    decide: { ...CONFIGURAR, activa },
    ramas: [{ ...ramaDe(d), reglas: activa ? configurado : reglasDe(d) }],
  });
  const pasos: PasoFases[] = [
    {
      ...base,
      texto:
        "Este es el proyecto: dos fuentes, una cabecera y su meson.build. Todavía no hay carpeta build/.",
      vista: sinBuild,
      lineas: [0, 5],
    },
    {
      ...base,
      texto:
        "meson setup build es configurar. Lee meson.build, busca el compilador, comprueba que funciona y crea build/.",
      vista: conBuild(true),
      lineas: [LINEA_CONSOLA],
    },
    {
      ...base,
      texto: "Configurar ya terminó. ¿Está listo el programa?",
      vista: conBuild(false),
      lineas: [LINEA_CONSOLA],
      predice: {
        opciones: [
          { id: "listo", etiqueta: "Sí: saludo ya está en build/" },
          { id: "falta", etiqueta: "No: solo están las reglas" },
        ],
        respuesta: d.contenido().includes(PROGRAMA) ? "listo" : "falta",
        pista: "Configurar decide. Mira qué hay dentro de build/.",
      },
    },
  ];
  const antes = d.contenido();
  const r = d.compilar();
  pasos.push(
    {
      ...base,
      texto: `meson compile -C build es compilar. La opción -C dice en qué carpeta. Por debajo llama a Ninja, y aquí corren ${r.comandos.length} comandos.`,
      vista: {
        origen: origenDe(p),
        decide: CONFIGURAR,
        ramas: [{ ...ramaDe(d, true), reglas: reglasDe(d, antes) }],
      },
      lineas: [LINEA_CONSOLA + 1],
      salida: r.comandos,
    },
    {
      ...base,
      texto:
        "./build/saludo ejecuta el programa, que quedó dentro de build/. En saludo/ no apareció ningún archivo nuevo.",
      vista: {
        origen: origenDe(p),
        decide: CONFIGURAR,
        ramas: [ramaDe(d)],
      },
      lineas: [LINEA_CONSOLA + 2],
    },
  );
  return pasos;
}

function guionCambios(): PasoFases[] {
  const { p, d } = montado();
  d.compilar();
  const vista = (
    compilando: boolean,
    reconfiguro: boolean,
    marca?: string,
  ) => ({
    origen: origenDe(p, marca),
    decide: { ...CONFIGURAR, activa: reconfiguro },
    ramas: [ramaDe(d, compilando)],
  });
  const pasos: PasoFases[] = [];
  for (const c of CAMBIOS) {
    const antes = new Set(p.archivos());
    c.aplicar(p);
    const marca = [...p.archivos()].find((a) => !antes.has(a));
    const codigo = ["# qué cambiaste", `# ${c.texto}`];
    pasos.push({
      texto: `${c.texto} ¿Qué pasa si corres meson compile -C build?`,
      vista: vista(false, false, marca),
      codigo,
      lineas: [1],
      predice: { opciones: SALIDAS, respuesta: probar(c), pista: c.pista },
    });
    const r = d.compilar();
    const cuantos = r.comandos.length;
    pasos.push({
      texto: `${cuantos ? `${cuantos} ${cuantos === 1 ? "comando" : "comandos"}.` : "Ningún comando."} ${c.porque}`,
      vista: vista(cuantos > 0, r.reconfiguro, marca),
      codigo: [...codigo, "", ...r.comandos],
      lineas: r.comandos.map((_, i) => i + 3),
      salida: r.comandos,
    });
  }
  return pasos;
}

function guionDirectorios(): PasoFases[] {
  const p = new Proyecto();
  const debug = configurar(p, "build-debug", "debug");
  const release = configurar(p, "build-release", "release");
  const codigo = [
    "meson setup build-debug --buildtype=debug",
    "meson setup build-release --buildtype=release",
    "CXX=clang++ meson setup build-clang",
  ];
  const vista = (a: boolean, b: boolean, conf = false): Vista => ({
    origen: origenDe(p),
    decide: { ...CONFIGURAR, activa: conf },
    ramas: [ramaDe(debug, a, false, true), ramaDe(release, b, false, true)],
  });
  const pasos: PasoFases[] = [
    {
      texto:
        "Un solo código y dos carpetas, cada una con su configuración. Configuraste dos veces, y las fuentes no se copiaron.",
      vista: vista(false, false, true),
      codigo,
      lineas: [0, 1],
    },
  ];
  const [enDebug] = debug.compilar().comandos;
  const [enRelease] = release.compilar().comandos;
  pasos.push({
    texto:
      "Compilas en las dos. Cada carpeta tiene sus objetos, con sus banderas, y ninguna pisa a la otra.",
    vista: vista(true, true),
    codigo: [...codigo, "", enDebug!, enRelease!],
    lineas: [4, 5],
    salida: [enDebug!, enRelease!],
  });
  p.tocar("saludo.cpp");
  const r = debug.compilar();
  const enLaOtra = release.compilar();
  pasos.push(
    {
      texto: `Editas saludo.cpp y compilas solo en build-debug: ${r.comandos.length} comandos. ¿Cuántos correrán en build-release?`,
      vista: vista(true, false),
      codigo: [...codigo, "", "meson compile -C build-debug"],
      lineas: [4],
      predice: {
        opciones: [
          { id: "0", etiqueta: "Ninguno: ya se compiló" },
          { id: "2", etiqueta: "Dos: compilar y enlazar" },
          { id: "3", etiqueta: "Tres: todo otra vez" },
        ],
        respuesta: String(enLaOtra.comandos.length),
        pista: "Cada carpeta lleva su propia cuenta de lo que ya está hecho.",
      },
    },
    {
      texto: `${enLaOtra.comandos.length} comandos: lo que hizo build-debug no cuenta aquí. Cada directorio es la respuesta guardada a «cómo quiero construir esto».`,
      vista: vista(false, true),
      codigo: [...codigo, "", "meson compile -C build-release"],
      lineas: [4],
    },
  );
  p.cxx = "clang++";
  const clang = configurar(p, "build-clang");
  clang.compilar();
  pasos.push({
    texto: `La variable CXX dice qué compilador de C++ usar, y se lee al configurar. Con CXX=clang++, build-clang guardó ${clang.cxx}. build-debug sigue con ${debug.cxx}: lo que guardó no se mueve.`,
    vista: {
      origen: origenDe(p),
      decide: { ...CONFIGURAR, activa: true },
      ramas: [
        ramaDe(debug, false, false, true),
        ramaDe(clang, true, false, true),
      ],
    },
    codigo,
    lineas: [2],
  });
  return pasos;
}

function guionFallo(): PasoFases[] {
  const OPCIONES: Predice<Fase>["opciones"] = [
    { id: "configurar", etiqueta: "Al configurar" },
    { id: "compilar", etiqueta: "Al compilar" },
  ];
  const casos: readonly {
    entrada: string;
    romper: (p: Proyecto) => void;
    explica: string;
  }[] = [
    {
      entrada: "CXX=noexiste meson setup build",
      romper: (p) => {
        p.cxx = "noexiste";
      },
      explica:
        "El compilador no está. Tu C++ ni se miró: es un problema de la máquina.",
    },
    {
      entrada: "Escribes exectable en meson.build y corres meson setup build",
      romper: (p) => {
        p.descripcionRota =
          "meson.build:6:0: ERROR: Unknown function 'exectable' (ilustrativo)";
      },
      explica:
        "Una línea mal escrita en meson.build. El detalle de lo que Meson probó queda en build/meson-logs/meson-log.txt: ábrelo antes de buscar en internet.",
    },
    {
      entrada: "Olvidas un punto y coma en saludo.cpp y compilas",
      romper: (p) => {
        p.fuenteRota = {
          archivo: "saludo.cpp",
          mensaje: "saludo.cpp:3:1: error: expected ';' (ilustrativo)",
        };
      },
      explica:
        "Lo dijo el compilador, igual que si hubieras escrito el comando a mano. Meson ya terminó su trabajo: lee el mensaje de c++.",
    },
    {
      entrada:
        "Declaras una función en saludo.hpp, nadie la define, y compilas",
      romper: (p) => {
        p.fuenteRota = {
          archivo: "enlace",
          mensaje: "undefined reference to `saludar()' (ilustrativo)",
        };
      },
      explica:
        "Esto lo dijo el enlazador, que corre dentro de la misma fase. Tampoco es cosa de Meson.",
    },
  ];
  return casos.flatMap((c) => {
    const p = new Proyecto();
    c.romper(p);
    const previo = falloAlConfigurar(p);
    const d = previo ? undefined : configurar(p, "build");
    const r = d?.compilar();
    const fallo = previo ?? r?.fallo;
    if (!fallo) throw new Error(`este caso no falla: ${c.entrada}`);
    const vista = (roto: boolean): Vista => ({
      origen: origenDe(p),
      decide: {
        ...CONFIGURAR,
        activa: true,
        rota: roto && fallo.fase === "configurar",
      },
      ramas: [
        d
          ? ramaDe(d, true, roto && fallo.fase === "compilar")
          : { ejecuta: { nombre: "meson compile", nota: "cada vez" } },
      ],
    });
    const preguntaTexto = `${c.entrada}. Sale un error. ¿En qué fase apareció?`;
    return [
      {
        texto: preguntaTexto,
        vista: vista(false),
        codigo: [`# ${c.entrada}`],
        lineas: [0],
        predice: {
          opciones: OPCIONES,
          respuesta: fallo.fase,
          pista:
            "Pregúntate quién habla: ¿Meson leyendo la descripción, o el compilador leyendo tu código?",
        },
      },
      {
        texto: c.explica,
        vista: vista(true),
        codigo: [`# ${c.entrada}`],
        lineas: [],
        salida: [fallo.mensaje],
      },
    ];
  });
}

export type Capitulo =
  "historia" | "fases" | "cambios" | "directorios" | "fallo";

export function guion(capitulo: Capitulo): PasoFases[] {
  switch (capitulo) {
    case "historia":
      return guionHistoria();
    case "fases":
      return guionPrimerProyecto();
    case "cambios":
      return guionCambios();
    case "directorios":
      return guionDirectorios();
    case "fallo":
      return guionFallo();
  }
}

export function mesonBuildDe(p: Proyecto) {
  const lista = p.listadas.map((f) => `'${f}'`).join(", ");
  return MESON_BUILD.map((l) =>
    l.replace("c++23", p.defecto).replace("'main.cpp', 'saludo.cpp'", lista),
  );
}

export function taller() {
  const m = montado();
  m.d.compilar();
  return m;
}

export function vistaLibre(
  p: Proyecto,
  dirs: readonly Directorio[],
  encendido: { reconfiguro: boolean; compilo: string | undefined },
): Vista {
  return {
    origen: origenDe(p),
    decide: { ...CONFIGURAR, activa: encendido.reconfiguro },
    ramas: dirs.map((d) =>
      ramaDe(d, encendido.compilo === d.nombre, false, dirs.length > 1),
    ),
  };
}
