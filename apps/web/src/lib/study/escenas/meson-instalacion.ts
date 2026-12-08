export interface Opciones {
  prefix: string;
  destdir: string;
  bindir: string;
  libdir: string;
  includedir: string;
  datadir: string;
  mandir: string;
}

export const OPCIONES: Opciones = {
  prefix: "/usr/local",
  destdir: "",
  bindir: "bin",
  libdir: "lib",
  includedir: "include",
  datadir: "share",
  mandir: "share/man",
};

export const PROYECTO = "saludo";

export type Carpeta = keyof Omit<Opciones, "prefix" | "destdir">;

export type Etiqueta = "runtime" | "devel" | "man";

export interface Declarado {
  id: string;
  etiqueta?: Etiqueta;
  linea?: number;
  enBuild: boolean;
  carpeta?: Carpeta;
  sub?: string;
  absoluta?: string;
}

export const DECLARADOS: readonly Declarado[] = [
  {
    id: "saluda",
    etiqueta: "runtime",
    linea: 1,
    enBuild: true,
    carpeta: "bindir",
  },
  {
    id: "libsaludo.a",
    etiqueta: "devel",
    linea: 0,
    enBuild: true,
    carpeta: "libdir",
  },
  { id: "prueba", enBuild: true },
  {
    id: "saludo.pc",
    etiqueta: "devel",
    linea: 7,
    enBuild: true,
    carpeta: "libdir",
    sub: "pkgconfig",
  },
  { id: "saludo.p/saludo.cpp.o", enBuild: true },
  { id: "build.ninja", enBuild: true },
  {
    id: "saludo.hpp",
    etiqueta: "devel",
    linea: 3,
    enBuild: false,
    carpeta: "includedir",
    sub: PROYECTO,
  },
  {
    id: "saludos.txt",
    linea: 4,
    enBuild: false,
    carpeta: "datadir",
    sub: PROYECTO,
  },
  {
    id: "saluda.1",
    etiqueta: "man",
    linea: 5,
    enBuild: false,
    carpeta: "mandir",
    sub: "man1",
  },
  { id: "saludo.conf", linea: 6, enBuild: false, absoluta: "/etc" },
];

export const MESON_BUILD = [
  "lib = static_library('saludo', 'src/saludo.cpp', install: true)",
  "executable('saluda', 'src/saluda.cpp', link_with: lib, install: true)",
  "executable('prueba', 'pruebas/prueba.cpp', link_with: lib)",
  "install_headers('include/saludo.hpp', subdir: 'saludo')",
  "install_data('datos/saludos.txt', install_dir: get_option('datadir') / 'saludo')",
  "install_man('doc/saluda.1')",
  "install_data('saludo.conf', install_dir: '/etc')",
  "pkg.generate(lib, subdirs: 'saludo')",
];

export const instalados = () =>
  DECLARADOS.filter((d) => d.carpeta || d.absoluta);
export const quedan = () => DECLARADOS.filter((d) => !d.carpeta && !d.absoluta);

export interface Parte {
  clase: "destdir" | "prefix" | "carpeta" | "archivo";
  texto: string;
}

export function partes(d: Declarado, o: Opciones): Parte[] | undefined {
  if (!d.carpeta && !d.absoluta) return undefined;
  const carpeta = d.absoluta
    ? `${d.absoluta}/`
    : `/${[o[d.carpeta!], d.sub].filter(Boolean).join("/")}/`;
  const lista: Parte[] = [];
  if (o.destdir) lista.push({ clase: "destdir", texto: o.destdir });
  if (!d.absoluta) lista.push({ clase: "prefix", texto: o.prefix });
  lista.push({ clase: "carpeta", texto: carpeta });
  lista.push({ clase: "archivo", texto: d.id });
  return lista;
}

export function destino(d: Declarado, o: Opciones) {
  return partes(d, o)
    ?.map((p) => p.texto)
    .join("");
}

export const rutaCompilada = (o: Opciones) =>
  `${o.prefix}/${o.datadir}/${PROYECTO}`;

export const CARPETAS_DEL_SISTEMA = ["/usr/lib", "/lib"] as const;

export interface Arranque {
  compartida: boolean;
  installRpath: boolean;
  momento: "build" | "instalado";
  prefix: string;
}

export interface Busqueda {
  arranca: boolean;
  rutas: readonly string[];
  biblioteca?: string;
}

export function arranca(a: Arranque): Busqueda {
  if (!a.compartida) return { arranca: true, rutas: [] };
  const biblioteca = a.momento === "build" ? "build/" : `${a.prefix}/lib`;
  const rpath =
    a.momento === "build"
      ? ["build/"]
      : a.installRpath
        ? [`${a.prefix}/lib`]
        : [];
  const rutas = [...rpath, ...CARPETAS_DEL_SISTEMA];
  return { arranca: rutas.includes(biblioteca), rutas, biblioteca };
}

export interface Predice {
  opciones: readonly string[];
  respuesta: string;
  pista: string;
}

export interface PasoInstalar {
  texto: string;
  opciones: Opciones;
  viajan: readonly string[];
  lineas: readonly number[];
  compilada?: boolean;
  predice?: Predice;
  toca?: { respuesta: readonly string[]; pista: string };
}

const ids = (ds: readonly Declarado[]) => ds.map((d) => d.id);

export function guionQue(): PasoInstalar[] {
  const o = OPCIONES;
  const paso = (
    texto: string,
    viajan: readonly string[],
    lineas: readonly number[],
    resto: Partial<PasoInstalar> = {},
  ): PasoInstalar => ({ texto, opciones: o, viajan, lineas, ...resto });
  const deBuild = instalados().filter((d) => d.enBuild);
  const otros = instalados().filter((d) => !d.enBuild);
  const pasos = [
    paso(
      "A la izquierda, build/ tras compilar: el programa, la biblioteca, la prueba, los objetos y los archivos de Ninja. A la derecha, lo instalado: nada. Por defecto no se instala nada.",
      [],
      [],
    ),
    paso(
      "Lee meson.build. Solo se instala lo que lleva install: true. Toca lo que saldrá de build/.",
      [],
      [0, 1, 2, 7],
      {
        toca: {
          respuesta: ids(deBuild),
          pista:
            "Busca install: true. prueba no lo lleva. Lo que genera pkg-config también se instala.",
        },
      },
    ),
  ];
  const viajan: string[] = [];
  for (const d of deBuild) {
    viajan.push(d.id);
    pasos.push(
      paso(
        `${d.id} viaja a ${d.carpeta}. No le dijiste ninguna ruta: Meson sabe a qué carpeta va cada tipo de objetivo.`,
        [...viajan],
        d.linea === undefined ? [] : [d.linea],
      ),
    );
  }
  pasos.push(
    paso(
      "prueba se compiló, pero no lleva la marca: se queda. La regla protege del error contrario a olvidar instalar: repartir por el sistema programas internos.",
      [...viajan],
      [2],
    ),
  );
  const texto: Record<string, string> = {
    "saludo.hpp":
      "Lo que no es objetivo tiene su función. install_headers va a include, y subdir evita que tu util.h choque con el de otro.",
    "saludos.txt":
      "install_data copia datos. Sin install_dir usaría {datadir}/{projectname}: aquí, share/saludo.",
    "saluda.1":
      "install_man va a share/man/man1, según el número de la extensión.",
    "saludo.conf":
      "Y un archivo con ruta absoluta. Parece igual que los demás. En el siguiente capítulo verás qué tiene de raro.",
  };
  for (const d of otros) {
    viajan.push(d.id);
    pasos.push(paso(texto[d.id]!, [...viajan], [d.linea!]));
  }
  return pasos;
}

const todos = ids(instalados());

export function guionDonde(): PasoInstalar[] {
  const paso = (
    texto: string,
    opciones: Partial<Opciones>,
    lineas: readonly number[] = [],
    resto: Partial<PasoInstalar> = {},
  ): PasoInstalar => ({
    texto,
    opciones: { ...OPCIONES, ...opciones },
    viajan: todos,
    lineas,
    ...resto,
  });
  const opt = { prefix: "/opt/saludo" };
  const conf = DECLARADOS.find((d) => d.id === "saludo.conf")!;
  const datos = DECLARADOS.find((d) => d.id === "saludos.txt")!;
  const opciones = [
    destino(datos, { ...OPCIONES, ...opt })!,
    destino(datos, OPCIONES)!,
    `/opt/saludo/saludos.txt`,
  ];
  const conPrefijo = [
    destino(conf, { ...OPCIONES, ...opt })!,
    `/opt/saludo/etc/${conf.id}`,
  ];
  return [
    paso(
      "Cada ruta sale de dos piezas. prefix es la raíz de todo, /usr/local en Unix. bindir, libdir, includedir y datadir son relativas a él.",
      {},
    ),
    paso(
      "Configuras con --prefix=/opt/saludo. ¿Dónde cae saludos.txt?",
      {},
      [4],
      {
        predice: {
          opciones,
          respuesta: opciones[0]!,
          pista: "Cambia la raíz, y lo que cuelga de ella se queda igual.",
        },
      },
    ),
    paso(
      "Todo se mueve con prefix, sin tocar meson.build. Por eso se escribe get_option('datadir') / 'saludo', y no '/usr/share/saludo'.",
      opt,
      [4],
    ),
    paso(
      "Con ese mismo prefix, saludo.conf declara install_dir: '/etc'. ¿Dónde cae?",
      opt,
      [6],
      {
        predice: {
          opciones: conPrefijo,
          respuesta: conPrefijo[0]!,
          pista:
            "Un install_dir relativo se resuelve contra prefix. Uno absoluto no.",
        },
      },
    ),
    paso(
      "Se queda fuera. Quien instala en /opt/saludo esperaba que borrar esa carpeta bastara, y un archivo salió sin que nadie lo viera. A veces es legítimo, pero es una decisión.",
      opt,
      [6],
    ),
    paso(
      "libdir varía: Fedora usa lib64, y Debian algo como lib/x86_64-linux-gnu. Meson elige el de la plataforma. Con install_dir: 'lib' a mano, instalas donde esa distribución no mira.",
      { ...opt, libdir: "lib64" },
    ),
  ];
}

export function guionDestdir(): PasoInstalar[] {
  const paso = (
    texto: string,
    opciones: Partial<Opciones>,
    resto: Partial<PasoInstalar> = {},
  ): PasoInstalar => ({
    texto,
    opciones: { ...OPCIONES, ...opciones },
    viajan: todos,
    lineas: [],
    compilada: true,
    ...resto,
  });
  const usr = { prefix: "/usr" };
  const paquete = { ...usr, destdir: "/tmp/paquete" };
  const SI = [
    "Solo la ruta de los archivos",
    "Solo la ruta dentro del programa",
    "Las dos",
  ] as const;
  const mismaDentro =
    rutaCompilada({ ...OPCIONES, ...paquete }) ===
    rutaCompilada({ ...OPCIONES, ...usr });
  const QUE = [
    "Encuentra sus datos",
    "Los busca en una carpeta que no existe",
  ] as const;
  const malo = { prefix: "/tmp/paquete" };
  const viviran = rutaCompilada({ ...OPCIONES, ...usr });
  return [
    paso(
      "Un empaquetador no quiere instalar en su sistema. Quiere reunir los archivos en una carpeta temporal, pero el programa debe creer que vive en /usr. Mira la ruta compilada dentro de saluda.",
      usr,
    ),
    paso("Añades --destdir /tmp/paquete al instalar. ¿Qué cambia?", usr, {
      predice: {
        opciones: SI,
        respuesta: mismaDentro ? SI[0]! : SI[2]!,
        pista: "El programa ya está compilado cuando instalas.",
      },
    }),
    paso(
      "Los archivos caen en /tmp/paquete/usr/..., y saluda sigue creyendo que está en /usr. DESTDIR se pega delante de la ruta completa y no se compila en nada.",
      paquete,
    ),
    paso(
      "También delante de una ruta absoluta: saludo.conf cae en /tmp/paquete/etc/. DESTDIR no salva a un proyecto de sus rutas absolutas: solo hace que el error no se note hasta el final.",
      paquete,
    ),
    paso(
      "Otra idea: usar --prefix=/tmp/paquete, sin DESTDIR. Los archivos caen en la carpeta temporal igual. El paquete acaba en /usr de otra máquina. ¿Qué pasa al correr saluda allí?",
      malo,
      {
        predice: {
          opciones: QUE,
          respuesta:
            rutaCompilada({ ...OPCIONES, ...malo }) === viviran
              ? QUE[0]
              : QUE[1],
          pista: "Lee la ruta compilada, y piensa dónde vivirá el programa.",
        },
      },
    ),
    paso(
      "Busca en /tmp/paquete, que desaparece al terminar el empaquetado. prefix es dónde vivirá el programa. DESTDIR es dónde se copian los archivos ahora.",
      malo,
    ),
  ];
}

export interface PasoRpath {
  texto: string;
  arranque: Arranque;
  mostrar: boolean;
  predice?: Predice;
}

export function guionRpath(): PasoRpath[] {
  const base: Arranque = {
    compartida: false,
    installRpath: false,
    momento: "instalado",
    prefix: "/opt/saludo",
  };
  const NO = ["Arranca", "No encuentra la biblioteca"] as const;
  const respuesta = (a: Arranque) => (arranca(a).arranca ? NO[0] : NO[1]);
  const paso = (
    texto: string,
    a: Partial<Arranque>,
    resto: Partial<PasoRpath> = {},
  ): PasoRpath => ({
    texto,
    arranque: { ...base, ...a },
    mostrar: true,
    ...resto,
  });
  const pregunta = (
    texto: string,
    a: Partial<Arranque>,
    pista: string,
  ): PasoRpath =>
    paso(texto, a, {
      mostrar: false,
      predice: { opciones: NO, respuesta: respuesta({ ...base, ...a }), pista },
    });
  const compartida = { compartida: true };
  return [
    paso(
      "Una biblioteca estática se copia dentro del programa: al arrancar no hay nada que buscar.",
      {},
    ),
    paso(
      "Una compartida se busca al arrancar. Una ruta de búsqueda escrita dentro del binario se llama rpath. Durante el build, Meson añade la que hace falta para correr desde build/.",
      { ...compartida, momento: "build" },
    ),
    pregunta(
      "Instalas con prefix /opt/saludo, una carpeta que el sistema no mira. Al instalar, Meson quita el rpath del build, porque esa ruta no existe en otra máquina. ¿Arranca?",
      compartida,
      "Mira la lista de carpetas donde se busca, sin el rpath del build.",
    ),
    paso(
      "Compila, y luego no arranca: nadie mira /opt/saludo/lib.",
      compartida,
    ),
    pregunta(
      "Añades install_rpath: get_option('prefix') / get_option('libdir'). ¿Arranca?",
      { ...compartida, installRpath: true },
      "install_rpath fija la ruta tras instalar.",
    ),
    paso(
      "Arranca. build_rpath, en cambio, añade una ruta que solo vale en la carpeta de build y se elimina al instalar. En Windows, install_rpath no tiene efecto.",
      { ...compartida, installRpath: true },
    ),
    pregunta(
      "Una distribución instala con prefix /usr, sin ningún rpath. ¿Arranca?",
      { ...compartida, prefix: "/usr" },
      "¿Es esa una carpeta que el sistema mira?",
    ),
    paso(
      "Arranca: sus bibliotecas ya están donde el sistema mira. Por eso normalmente no quiere ninguna de las dos.",
      { ...compartida, prefix: "/usr" },
    ),
  ];
}

export type EstadoFila = "plan" | "viaja" | "queda" | "falla" | "pendiente";

export interface FilaMapa {
  origen: string;
  destino?: readonly Parte[];
  nota?: string;
  estado: EstadoFila;
}

export interface ArchivoMapa {
  nombre: string;
  lineas: readonly string[];
  activas: readonly number[];
}

export interface PasoMapa {
  texto: string;
  izquierda: string;
  derecha: string;
  filas: readonly FilaMapa[];
  archivo?: ArchivoMapa;
  comando?: string;
  codigo: readonly string[];
  activas: readonly number[];
  predice?: Predice;
}

const enPrefijo = (o: Opciones, relativa: string): Parte[] => {
  const k = relativa.lastIndexOf("/");
  return [
    ...(o.destdir ? [{ clase: "destdir" as const, texto: o.destdir }] : []),
    { clase: "prefix", texto: o.prefix },
    { clase: "carpeta", texto: `/${relativa.slice(0, k + 1)}` },
    { clase: "archivo", texto: relativa.slice(k + 1) },
  ];
};

const textoDe = (ps: readonly Parte[]) => ps.map((p) => p.texto).join("");

export function instalarData(
  archivo: string,
  carpeta: string,
  rename?: string,
): string {
  return `${carpeta}/${rename ?? archivo.split("/").at(-1)}`;
}

export function instalarSubdir(
  archivos: readonly string[],
  subdir: string,
  carpeta: string,
  strip = false,
): { origen: string; destino: string }[] {
  const nombre = subdir.split("/").at(-1)!;
  return archivos.map((origen) => ({
    origen,
    destino: [carpeta, strip ? "" : nombre, origen.slice(subdir.length + 1)]
      .filter(Boolean)
      .join("/"),
  }));
}

export const TEMAS = [
  "datos/temas/claro.css",
  "datos/temas/oscuro/fondo.css",
] as const;

const CODIGO_FUNCIONES = [
  "dir = get_option('datadir') / 'saludo'",
  "install_data('datos/saludos.txt', install_dir: dir)",
  "install_data('datos/saludos.txt', install_dir: dir, rename: 'hola.txt')",
  "install_subdir('datos/temas', install_dir: dir)",
  "install_subdir('datos/temas', install_dir: dir,",
  "  strip_directory: true)",
];

export function guionFunciones(): PasoMapa[] {
  const o = OPCIONES;
  const dir = `${o.datadir}/${PROYECTO}`;
  const paso = (
    texto: string,
    filas: FilaMapa[],
    activas: number[],
    predice?: Predice,
  ): PasoMapa => ({
    texto,
    izquierda: "Fuentes",
    derecha: `Destino, con prefix ${o.prefix}`,
    filas,
    codigo: CODIGO_FUNCIONES,
    activas,
    ...(predice ? { predice } : {}),
  });
  const fila = (origen: string, relativa?: string): FilaMapa =>
    relativa
      ? { origen, destino: enPrefijo(o, relativa), estado: "viaja" }
      : { origen, estado: "pendiente" };
  const datos = "datos/saludos.txt";
  const conNombre = instalarSubdir(TEMAS, "datos/temas", dir);
  const sinNombre = instalarSubdir(TEMAS, "datos/temas", dir, true);
  const ruta = (r: string) => textoDe(enPrefijo(o, r));
  const claro = conNombre[0]!;
  const fondo = sinNombre[1]!;
  const opcionesClaro = [
    ruta(claro.destino),
    ruta(`${dir}/claro.css`),
    ruta(`${dir}/datos/temas/claro.css`),
  ];
  const opcionesFondo = [
    ruta(`${dir}/fondo.css`),
    ruta(fondo.destino),
    ruta(`${dir}/temas/oscuro/fondo.css`),
  ];
  return [
    paso(
      "install_data copia un archivo de las fuentes a la carpeta que le digas. dir es relativa a prefix.",
      [fila(datos, instalarData(datos, dir))],
      [0, 1],
    ),
    paso(
      "rename: le cambia el nombre al llegar. El origen es el mismo.",
      [fila(datos, instalarData(datos, dir, "hola.txt"))],
      [2],
    ),
    paso(
      "install_subdir copia una carpeta entera. ¿Dónde cae claro.css?",
      conNombre.map((a) => fila(a.origen)),
      [3],
      {
        opciones: opcionesClaro,
        respuesta: ruta(claro.destino),
        pista: "La carpeta copiada conserva su nombre, no su camino.",
      },
    ),
    paso(
      "La carpeta llega con su nombre, temas, y con sus subcarpetas: oscuro/ viaja entera. Lo de antes, datos/, no.",
      conNombre.map((a) => fila(a.origen, a.destino)),
      [3],
    ),
    paso(
      "Con strip_directory: true, ¿dónde cae fondo.css?",
      sinNombre.map((a) => fila(a.origen)),
      [4, 5],
      {
        opciones: opcionesFondo,
        respuesta: ruta(fondo.destino),
        pista: "Se quita solo el nombre de la carpeta copiada.",
      },
    ),
    paso(
      "Solo cae el contenido: desaparece temas, y oscuro/ sigue siendo una carpeta.",
      sinNombre.map((a) => fila(a.origen, a.destino)),
      [4, 5],
    ),
  ];
}

export const ORIGENES: Readonly<Record<string, string>> = {
  saluda: "build/saluda",
  "libsaludo.a": "build/libsaludo.a",
  "saludo.pc": "build/meson-private/saludo.pc",
  "saludo.hpp": "include/saludo.hpp",
  "saludos.txt": "datos/saludos.txt",
  "saluda.1": "doc/saluda.1",
  "saludo.conf": "saludo.conf",
};

export function copiados(
  opciones: { dryRun?: boolean; tags?: readonly Etiqueta[] } = {},
): string[] {
  if (opciones.dryRun) return [];
  return instalados()
    .filter(
      (d) =>
        !opciones.tags ||
        (d.etiqueta !== undefined && opciones.tags.includes(d.etiqueta)),
    )
    .map((d) => d.id);
}

const filasPlan = (
  o: Opciones,
  estado: (id: string) => EstadoFila,
  nota: (id: string) => string | undefined = () => undefined,
): FilaMapa[] =>
  instalados().map((d) => {
    const n = nota(d.id);
    return {
      origen: ORIGENES[d.id]!,
      destino: partes(d, o)!,
      estado: estado(d.id),
      ...(n ? { nota: n } : {}),
    };
  });

export function guionPlan(): PasoMapa[] {
  const o = { ...OPCIONES, prefix: "/opt/saludo" };
  const paso = (
    texto: string,
    filas: FilaMapa[],
    comando: string,
    predice?: Predice,
  ): PasoMapa => ({
    texto,
    izquierda: "Archivo",
    derecha: "Destino",
    filas,
    comando,
    codigo: MESON_BUILD,
    activas: [],
    ...(predice ? { predice } : {}),
  });
  const SECO = [
    "Todo lo del plan",
    "Nada: solo lo anuncia",
    "Solo lo que falta compilar",
  ] as const;
  const seco = copiados({ dryRun: true });
  const todo = copiados();
  const plan = filasPlan(o, () => "plan");
  return [
    paso(
      "Al configurar, Meson ya sabe a dónde va cada archivo. Lo escribe en build/meson-info/intro-installed.json, un mapa de archivo a destino. Es lo que leen las herramientas, y tu ejercicio en la app.",
      plan,
      "meson setup build --prefix=/opt/saludo",
    ),
    paso(
      "Pides meson install --dry-run. ¿Qué se copia?",
      plan,
      "meson install -C build --dry-run",
      {
        opciones: SECO,
        respuesta: seco.length === 0 ? SECO[1] : SECO[0],
        pista: "dry run: un ensayo en seco.",
      },
    ),
    paso(
      "Nada. Imprime una línea Installing por archivo y no toca el disco: el plan, en voz alta.",
      filasPlan(
        o,
        (id) => (seco.includes(id) ? "viaja" : "plan"),
        () => "anunciado",
      ),
      "meson install -C build --dry-run",
    ),
    paso(
      "Sin la bandera, compila lo que falte y copia cada archivo. Si el destino pide permisos, desde Meson 1.1 se relanza con sudo, doas o similar. Con --no-rebuild no compila.",
      filasPlan(o, (id) => (todo.includes(id) ? "viaja" : "plan")),
      "meson install -C build",
    ),
    paso(
      "Con --strip, saluda llega sin sus símbolos de depuración, y ocupa menos. La biblioteca estática se copia igual.",
      filasPlan(
        o,
        () => "viaja",
        (id) => (id === "saluda" ? "sin símbolos" : undefined),
      ),
      "meson install -C build --strip",
    ),
  ];
}

export function guionPartes(): PasoMapa[] {
  const o = { ...OPCIONES, prefix: "/usr", destdir: "/tmp/paquete" };
  const paso = (
    texto: string,
    tags: readonly Etiqueta[] | undefined,
    predice?: Predice,
  ): PasoMapa => {
    const van = copiados(tags ? { tags } : {});
    return {
      texto,
      izquierda: "Archivo",
      derecha: "DESTDIR · prefix · carpeta · archivo",
      filas: filasPlan(
        o,
        (id) => (predice ? "plan" : van.includes(id) ? "viaja" : "queda"),
        (id) => DECLARADOS.find((d) => d.id === id)?.etiqueta ?? "sin etiqueta",
      ),
      comando: `meson install -C build --destdir /tmp/paquete${tags ? ` --tags ${tags.join(",")}` : ""}`,
      codigo: MESON_BUILD,
      activas: [],
      ...(predice ? { predice } : {}),
    };
  };
  const conjuntos: Readonly<Record<string, readonly string[]>> = {
    "Solo saluda": ["saluda"],
    "saluda y saludos.txt": ["saluda", "saludos.txt"],
    "Todo menos saludo.pc": copiados().filter((id) => id !== "saludo.pc"),
    "libsaludo.a, saludo.hpp y saludo.pc": [
      "libsaludo.a",
      "saludo.hpp",
      "saludo.pc",
    ],
    "Solo libsaludo.a": ["libsaludo.a"],
  };
  const igual = (a: readonly string[], b: readonly string[]) =>
    [...a].sort().join(" ") === [...b].sort().join(" ");
  const pregunta = (
    opciones: readonly string[],
    tags: readonly Etiqueta[],
    pista: string,
  ): Predice => ({
    opciones,
    respuesta: opciones.find((k) => igual(conjuntos[k]!, copiados({ tags })))!,
    pista,
  });
  return [
    paso(
      "Cada destino, por partes. DESTDIR va delante de todo, también de /etc. prefix y la carpeta salen de las opciones. Debajo, la etiqueta que Meson le pone a cada archivo.",
      undefined,
    ),
    paso(
      "Un empaquetador quiere solo lo que hace falta para correr el programa: --tags runtime. ¿Qué se instala?",
      ["runtime"],
      pregunta(
        ["Solo saluda", "saluda y saludos.txt", "Todo menos saludo.pc"],
        ["runtime"],
        "Mira las etiquetas: los datos no llevan ninguna.",
      ),
    ),
    paso(
      "Solo saluda. install_data no pone etiqueta, así que con --tags sus datos se quedan. Para eso existe install_tag:, que se la pone a mano.",
      ["runtime"],
    ),
    paso(
      "Ahora el paquete para desarrollar: --tags devel. ¿Qué se instala?",
      ["devel"],
      pregunta(
        [
          "libsaludo.a, saludo.hpp y saludo.pc",
          "Solo libsaludo.a",
          "Todo menos saludo.pc",
        ],
        ["devel"],
        "Quien compila contra la biblioteca necesita también cómo encontrarla.",
      ),
    ),
    paso(
      "La biblioteca, su encabezado y su .pc. Así un empaquetador separa libsaludo de libsaludo-dev sin tocar meson.build.",
      ["devel"],
    ),
  ];
}

export interface Pc {
  nombre: string;
  descripcion: string;
  version: string;
  subdirs?: string;
}

export function generarPc(o: Opciones, pc: Pc): string[] {
  return [
    `prefix=${o.prefix}`,
    `includedir=\${prefix}/${o.includedir}`,
    `libdir=\${prefix}/${o.libdir}`,
    "",
    `Name: ${pc.nombre}`,
    `Description: ${pc.descripcion}`,
    `Version: ${pc.version}`,
    `Libs: -L\${libdir} -l${pc.nombre}`,
    `Cflags: -I\${includedir}${pc.subdirs ? `/${pc.subdirs}` : ""}`,
  ];
}

export function guionPc(): PasoMapa[] {
  const pc: Pc = {
    nombre: PROYECTO,
    descripcion: "Saludos",
    version: "1.3.0",
    subdirs: PROYECTO,
  };
  const opt = { ...OPCIONES, prefix: "/opt/saludo" };
  const usr = { ...OPCIONES, prefix: "/usr" };
  const codigo = [
    "project('saludo', 'cpp', version: '1.3.0')",
    "pkg = import('pkgconfig')",
    "pkg.generate(lib, description: 'Saludos', subdirs: 'saludo')",
  ];
  const pcDe = DECLARADOS.find((d) => d.id === "saludo.pc")!;
  const paso = (
    texto: string,
    o: Opciones,
    visibles: number,
    activas: number[],
    predice?: Predice,
  ): PasoMapa => ({
    texto,
    izquierda: "",
    derecha: "",
    filas: [],
    archivo: {
      nombre: destino(pcDe, o)!,
      lineas: generarPc(o, pc).slice(0, visibles),
      activas,
    },
    comando: `meson setup build --prefix=${o.prefix}`,
    codigo,
    activas: [1, 2],
    ...(predice ? { predice } : {}),
  });
  const lineas = generarPc(opt, pc);
  const cflags = lineas.at(-1)!.replace("Cflags: ", "");
  const CFLAGS = [cflags, "-I${includedir}", "-I/opt/saludo/include/saludo"];
  const cambian = generarPc(usr, pc).filter((l, k) => l !== lineas[k]).length;
  const CAMBIAN = ["Solo la primera", "Las tres rutas", "Ninguna"] as const;
  return [
    paso(
      "import('pkgconfig') carga un módulo, una parte de Meson que se pide aparte. generate escribe saludo.pc. Al pasarle lib, deduce el nombre y la línea Libs. La versión sale de project().",
      opt,
      lineas.length - 1,
      [4, 6, 7],
    ),
    paso(
      "Falta la línea que lee el compilador. subdirs vale 'saludo'. ¿Qué dice Cflags?",
      opt,
      lineas.length - 1,
      [],
      {
        opciones: CFLAGS,
        respuesta: cflags,
        pista:
          "subdirs se añade a la carpeta de encabezados, que sigue siendo una variable.",
      },
    ),
    paso(
      "Con esa carpeta en la búsqueda, quien use la biblioteca escribe #include <saludo.hpp>. requires: listaría lo que el usuario también necesita.",
      opt,
      lineas.length,
      [lineas.length - 1],
    ),
    paso(
      "Configuras con --prefix=/usr. ¿Qué líneas cambian?",
      opt,
      lineas.length,
      [],
      {
        opciones: CAMBIAN,
        respuesta:
          cambian === 1 ? CAMBIAN[0] : cambian === 0 ? CAMBIAN[2] : CAMBIAN[1],
        pista: "Mira qué rutas usan ${prefix}.",
      },
    ),
    paso(
      "Solo la primera: lo demás cuelga de ${prefix}. Y el archivo cae en libdir/pkgconfig, donde pkg-config busca. Quien escribe dependency('saludo') no copia ninguna ruta tuya.",
      usr,
      lineas.length,
      [0],
    ),
  ];
}

export type Momento = "build" | "instalado" | "paquete";

export function buscaDatos(
  momento: Momento,
  o: Opciones,
  variable?: string,
): { ruta: string; existen: string[]; encuentra: boolean } {
  const ruta = variable ?? rutaCompilada(o);
  const existen = ["datos"];
  if (momento === "instalado") existen.push(rutaCompilada(o));
  if (momento === "paquete") existen.push(`${o.destdir}${rutaCompilada(o)}`);
  return { ruta, existen, encuentra: existen.includes(ruta) };
}

export function guionDatos(): PasoMapa[] {
  const local = OPCIONES;
  const paquete = { ...OPCIONES, prefix: "/usr", destdir: "/tmp/paquete" };
  const SI = ["Los encuentra", "No los encuentra"] as const;
  const paso = (
    texto: string,
    momento: Momento,
    o: Opciones,
    comando: string,
    pregunta?: string,
    variable?: string,
  ): PasoMapa => {
    const b = buscaDatos(momento, o, variable);
    const carpetas = [...new Set([...b.existen, rutaCompilada(o), b.ruta])];
    return {
      texto,
      izquierda: "Carpeta",
      derecha: "",
      filas: carpetas.map((c) => ({
        origen: c,
        estado: !b.existen.includes(c)
          ? pregunta
            ? "queda"
            : "falla"
          : c === b.ruta && !pregunta
            ? "viaja"
            : "plan",
        nota: `${b.existen.includes(c) ? "existe" : "no existe"}${c === b.ruta && !pregunta ? ", saluda lee aquí" : ""}`,
      })),
      comando,
      codigo: [
        "ruta_datos = get_option('prefix') / get_option('datadir') / 'saludo'",
        "executable('saluda', 'src/saluda.cpp',",
        "  cpp_args: ['-DRUTA_DATOS=\"' + ruta_datos + '\"'],",
        "  install: true)",
      ],
      activas: [0, 2],
      ...(pregunta
        ? {
            predice: {
              opciones: SI,
              respuesta: b.encuentra ? SI[0] : SI[1],
              pista: pregunta,
            },
          }
        : {}),
    };
  };
  return [
    paso(
      `La ruta se calcula en meson.build y se compila dentro de saluda: ${rutaCompilada(local)}. Corres build/saluda antes de instalar. ¿Encuentra sus datos?`,
      "build",
      local,
      "./build/saluda",
      "Mira qué carpetas existen ya.",
    ),
    paso(
      "No: busca en una carpeta donde aún no hay nada, y los datos siguen en las fuentes.",
      "build",
      local,
      "./build/saluda",
    ),
    paso(
      "Tras meson install, la carpeta existe y los encuentra.",
      "instalado",
      local,
      "meson install -C build",
    ),
    paso(
      "Un empaquetador configura con prefix /usr, instala con --destdir /tmp/paquete y corre /tmp/paquete/usr/bin/saluda. ¿Encuentra sus datos?",
      "paquete",
      paquete,
      "/tmp/paquete/usr/bin/saluda",
      "La ruta compilada no lleva DESTDIR.",
    ),
    paso(
      "No: busca en /usr, donde vivirá. Por eso DESTDIR nunca va en la ruta compilada: el paquete funcionaría solo en tu máquina.",
      "paquete",
      paquete,
      "/tmp/paquete/usr/bin/saluda",
    ),
    paso(
      "Para probar sin instalar, tu programa puede aceptar otra ruta por una variable de entorno. El nombre lo decide tu código, no Meson: este es ilustrativo. meson devenv -C build abre una terminal con el entorno del build.",
      "build",
      local,
      "SALUDO_DATOS=datos ./build/saluda",
      undefined,
      "datos",
    ),
  ];
}

export interface Dist {
  cambios?: boolean;
  sinGit?: boolean;
  fallaPrueba?: boolean;
  noTests?: boolean;
  allowDirty?: boolean;
}

export const ETAPAS = [
  "¿Cambios sin confirmar?",
  "Empaqueta el último commit",
  "Extrae y configura",
  "Compila",
  "Prueba",
  "Instala en una carpeta temporal",
  "Escribe el .sha256sum",
] as const;

export type EstadoEtapa = "ok" | "falla" | "salta" | "pendiente";

export function dist(c: Dist): {
  etapas: EstadoEtapa[];
  tarball: boolean;
  falla?: (typeof ETAPAS)[number];
} {
  const etapas: EstadoEtapa[] = [];
  const fin = (k: number) => {
    etapas.push("falla");
    while (etapas.length < ETAPAS.length) etapas.push("pendiente");
    return { etapas, tarball: k > 1, falla: ETAPAS[k]! };
  };
  if (c.cambios && !c.allowDirty) return fin(0);
  etapas.push("ok", "ok");
  if (c.noTests) {
    etapas.push("salta", "salta", "salta", "salta", "ok");
    return { etapas, tarball: true };
  }
  if (c.sinGit) return fin(2);
  etapas.push("ok", "ok");
  if (c.fallaPrueba) return fin(4);
  etapas.push("ok", "ok");
  return { etapas, tarball: true };
}

export function guionDist(): PasoMapa[] {
  const NOTAS: Readonly<Record<EstadoEtapa, string>> = {
    ok: "hecho",
    falla: "falla",
    salta: "se salta",
    pendiente: "no llega",
  };
  const paso = (
    texto: string,
    c: Dist,
    comando = "meson dist -C build",
    opciones?: readonly (typeof ETAPAS)[number][],
    pista?: string,
  ): PasoMapa => {
    const r = dist(c);
    return {
      texto,
      izquierda: "Etapa",
      derecha: "",
      filas: ETAPAS.map((e, k) => {
        const estado = r.etapas[k]!;
        return opciones
          ? { origen: e, estado: "pendiente" as const }
          : {
              origen: e,
              nota: NOTAS[estado],
              estado:
                estado === "ok"
                  ? ("viaja" as const)
                  : estado === "falla"
                    ? ("falla" as const)
                    : ("queda" as const),
            };
      }),
      comando,
      codigo: [
        "project('saludo', 'cpp', version: '1.3.0')",
        "executable('saluda', 'saluda.cpp', 'extra.cpp', install: true)",
        "test('corre', exe)",
      ],
      activas: [],
      ...(opciones && pista
        ? { predice: { opciones, respuesta: r.falla!, pista } }
        : {}),
    };
  };
  const tres = (
    a: (typeof ETAPAS)[number],
    b: (typeof ETAPAS)[number],
    c: (typeof ETAPAS)[number],
  ) => [a, b, c];
  return [
    paso(
      "meson dist publica el código fuente como saludo-1.3.0.tar.xz en build/meson-dist/. Toma el último commit, no tu carpeta, y antes de darlo por bueno lo prueba como lo haría un extraño.",
      {},
    ),
    paso(
      "Añadiste extra.cpp a meson.build. En tu carpeta compila, pero olvidaste git add. ¿Dónde se detiene?",
      { sinGit: true },
      undefined,
      tres(ETAPAS[0], ETAPAS[2], ETAPAS[3]),
      "Un archivo que git no sigue no cuenta como cambio sin confirmar, y el commit no lo tiene.",
    ),
    paso(
      "Al configurar la copia limpia: File extra.cpp does not exist. Es el olvido que tu carpeta esconde. El .tar.xz queda, pero sin su .sha256sum.",
      { sinGit: true },
    ),
    paso(
      "Lo confirmas, y una prueba falla en el commit. ¿Dónde se detiene?",
      { fallaPrueba: true },
      undefined,
      tres(ETAPAS[3], ETAPAS[4], ETAPAS[6]),
      "Corre las pruebas del tema anterior sobre lo que vas a publicar.",
    ),
    paso(
      "En la prueba. Corren sobre lo que vas a publicar, no sobre tu carpeta.",
      { fallaPrueba: true },
    ),
    paso(
      "Ahora editas saluda.cpp y no confirmas el cambio. ¿Dónde se detiene?",
      { cambios: true },
      undefined,
      tres(ETAPAS[0], ETAPAS[1], ETAPAS[2]),
      "El cambio no estaría en el archivo publicado.",
    ),
    paso(
      "Antes de empaquetar nada, desde 0.62. --allow-dirty lo deja seguir.",
      { cambios: true },
    ),
    paso(
      "Con --no-tests no extrae ni compila: empaqueta y escribe el hash. Úsalo si tu CI ya probó ese commit.",
      { noTests: true },
      "meson dist -C build --no-tests",
    ),
  ];
}

export type Mapa = "funciones" | "plan" | "partes" | "pc" | "datos" | "dist";

export const MAPAS: Readonly<Record<Mapa, () => PasoMapa[]>> = {
  funciones: guionFunciones,
  plan: guionPlan,
  partes: guionPartes,
  pc: guionPc,
  datos: guionDatos,
  dist: guionDist,
};

export type Capitulo = "que" | "donde" | "destdir";

export function guion(capitulo: Capitulo) {
  switch (capitulo) {
    case "que":
      return guionQue();
    case "donde":
      return guionDonde();
    case "destdir":
      return guionDestdir();
  }
}
