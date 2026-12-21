import type { Estado, Flecha } from "./meson-ninja";

export interface Proyecto {
  nombre: string;
  usa: readonly string[];
}

export const RAIZ = "mi-app";

export const PROYECTOS: readonly Proyecto[] = [
  { nombre: RAIZ, usa: ["texto", "red"] },
  { nombre: "texto", usa: ["base"] },
  { nombre: "red", usa: ["base"] },
  { nombre: "base", usa: [] },
];

export interface Llamada {
  por: string;
  nombre: string;
  primera: boolean;
}

export function configurar(proyectos: readonly Proyecto[], raiz: string) {
  const llamadas: Llamada[] = [];
  const carpetas: string[] = [];
  const entrar = (nombre: string) => {
    const p = proyectos.find((x) => x.nombre === nombre)!;
    for (const usado of p.usa) {
      const primera = !carpetas.includes(usado);
      llamadas.push({ por: nombre, nombre: usado, primera });
      if (primera) {
        carpetas.push(usado);
        entrar(usado);
      }
    }
  };
  entrar(raiz);
  return { llamadas, carpetas };
}

export const puedeArgumentosGlobales = (proyecto: string, raiz: string) =>
  proyecto === raiz;

export function valorOpcion(o: {
  declarado: boolean;
  principal?: boolean;
  defaultOptions?: boolean;
  guardado?: boolean;
  linea?: boolean;
}) {
  return o.linea ?? o.guardado ?? o.defaultOptions ?? o.declarado;
}

export const MESON_BUILD = [
  "project('mi-app', 'cpp')",
  "texto = subproject('texto')",
  "red = subproject('red')",
  "# subprojects/texto/meson.build",
  "project('texto', 'cpp')",
  "base = subproject('base')",
  "# subprojects/red/meson.build",
  "project('red', 'cpp')",
  "base = subproject('base')",
];

const LINEA_DE: Readonly<Record<string, number>> = {
  [`${RAIZ} texto`]: 1,
  [`${RAIZ} red`]: 2,
  "texto base": 5,
  "red base": 8,
};

export interface PasoSubproyecto {
  texto: string;
  estados: Readonly<Record<string, Estado>>;
  flechas: readonly Flecha[];
  ocultos: readonly string[];
  carpetas: readonly string[];
  lineas: readonly number[];
  predice?: { opciones: readonly string[]; respuesta: string; pista: string };
}

const COPIAS = ["Una, compartida", "Dos, una para cada uno"] as const;

export function guionSubproyecto(): PasoSubproyecto[] {
  const { llamadas, carpetas } = configurar(PROYECTOS, RAIZ);
  const todos = PROYECTOS.map((p) => p.nombre);
  const estados = Object.fromEntries(todos.map((n) => [n, "listo" as Estado]));
  const pasos: PasoSubproyecto[] = [];
  const paso = (
    hechas: number,
    texto: string,
    lineas: readonly number[],
    resto: Partial<PasoSubproyecto> = {},
  ): PasoSubproyecto => {
    const vistas = llamadas.slice(0, hechas);
    const visibles = [RAIZ, ...vistas.map((l) => l.nombre)];
    return {
      texto,
      estados,
      flechas: vistas.map((l) => ({ de: l.por, a: l.nombre })),
      ocultos: todos.filter((n) => !visibles.includes(n)),
      carpetas: [...new Set(vistas.map((l) => l.nombre))],
      lineas,
      ...resto,
    };
  };
  pasos.push(
    paso(
      0,
      "Esta es mi-app. Al configurar, Meson lee su meson.build de arriba abajo. Mira abajo la carpeta subprojects/: por ahora, nada en uso.",
      [0],
    ),
  );
  llamadas.forEach((l, k) => {
    const linea = LINEA_DE[`${l.por} ${l.nombre}`]!;
    if (l.primera) {
      pasos.push(
        paso(
          k + 1,
          `${l.por} llama a subproject('${l.nombre}'). Meson busca subprojects/${l.nombre}/ en la raíz, entra y ejecuta su meson.build en ese momento.`,
          [linea],
        ),
      );
      return;
    }
    pasos.push(
      paso(
        k,
        `${l.por} también pide ${l.nombre}. ¿Cuántas copias de ${l.nombre} habrá en el proyecto?`,
        [linea],
        {
          predice: {
            opciones: COPIAS,
            respuesta:
              carpetas.filter((c) => c === l.nombre).length === 1
                ? COPIAS[0]
                : COPIAS[1],
            pista:
              "Solo hay una carpeta subprojects/, y está en la raíz. Mira si ya existe la de este proyecto.",
          },
        },
      ),
      paso(
        k + 1,
        `Una. ${l.nombre} se busca en la misma carpeta de arriba, y ya está: dos flechas llegan al mismo sitio. Por eso dos partes no pueden acabar con dos versiones distintas.`,
        [linea],
      ),
    );
  });
  const final = paso(
    llamadas.length,
    "No hay dos builds. Los objetivos de los cuatro proyectos entran en un solo grafo de Ninja, con el mismo compilador. Si cambias algo en base, se recompila lo que dependa de él.",
    [],
    {
      estados: Object.fromEntries(todos.map((n) => [n, "hecho" as Estado])),
    },
  );
  pasos.push(final);

  const sinError = () => ({ ...final });
  const puede = puedeArgumentosGlobales("texto", RAIZ);
  const GLOBAL = ["Funciona", "Error al configurar"] as const;
  pasos.push(
    {
      ...sinError(),
      texto:
        "add_global_arguments cambia cómo se compila todo. texto intenta usarlo en su meson.build. ¿Qué pasa?",
      predice: {
        opciones: GLOBAL,
        respuesta: puede ? GLOBAL[0] : GLOBAL[1],
        pista: "Piensa en quién manda sobre las banderas de todo el build.",
      },
    },
    {
      ...sinError(),
      texto:
        "Error: es solo para el proyecto principal. Si no, una biblioteca podría cambiar cómo se compila todo lo demás.",
      estados: { ...final.estados, texto: "sucio" },
    },
  );

  return pasos;
}

export function hashJuguete(bytes: readonly number[]) {
  let h = 0x811c9dc5;
  for (const b of bytes) h = Math.imul(h ^ b, 0x01000193) >>> 0;
  return h.toString(16).padStart(8, "0");
}

const ascii = (texto: string) => [...texto].map((c) => c.charCodeAt(0));

export const BYTES: readonly number[] = ascii("texto 1.4.0\n");
export const ESPERADO = hashJuguete(BYTES);

export const WRAP = [
  "[wrap-file]",
  "directory = texto-1.4.0",
  "source_url = https://ejemplo.org/texto-1.4.0.tar.xz",
  "source_filename = texto-1.4.0.tar.xz",
  `source_hash = ${ESPERADO}  # de juguete`,
  "patch_directory = texto-1.4.0",
  "[provide]",
  "dependency_names = texto",
];

export const MODOS = [
  "default",
  "nofallback",
  "nodownload",
  "forcefallback",
  "nopromote",
] as const;
export type Modo = (typeof MODOS)[number];

export interface Caso {
  modo: Modo;
  sistema: boolean;
  extraido: boolean;
  enCache: boolean;
  bytes: readonly number[];
  version?: { sistema: string | null; pide: string };
  carpeta?: string;
}

export function cumple(version: string, pide: string) {
  const a = version.split(".").map(Number);
  const b = pide.replace(/^>=/, "").split(".").map(Number);
  for (let i = 0; i < Math.max(a.length, b.length); i += 1) {
    const d = (a[i] ?? 0) - (b[i] ?? 0);
    if (d !== 0) return d > 0;
  }
  return true;
}

export const ETAPAS = [
  { id: "sistema", nombre: "sistema" },
  { id: "buscar", nombre: "subprojects/" },
  { id: "descargar", nombre: "descargar" },
  { id: "comprobar", nombre: "comprobar" },
  { id: "extraer", nombre: "extraer" },
  { id: "parchear", nombre: "parchear" },
  { id: "construir", nombre: "construir" },
] as const;
export type EtapaId = (typeof ETAPAS)[number]["id"];

export interface Etapa {
  id: EtapaId;
  estado: Estado;
  nota: string;
}

export type Fin =
  "sistema" | "extraido" | "descargado" | "hash" | "sin-red" | "sin-reserva";

export interface Recorrido {
  etapas: Etapa[];
  fin: Fin;
  red: boolean;
}

export function recorrer(c: Caso): Recorrido {
  const notas = new Map<EtapaId, [Estado, string]>();
  const cerrar = (fin: Fin, red = false): Recorrido => ({
    fin,
    red,
    etapas: ETAPAS.map(({ id }) => {
      const [estado, nota] = notas.get(id) ?? (["ausente", ""] as const);
      return { id, estado, nota };
    }),
  });
  const omite = (id: EtapaId, nota: string) => notas.set(id, ["listo", nota]);
  const hace = (id: EtapaId, nota: string) => notas.set(id, ["hecho", nota]);
  const falla = (id: EtapaId, nota: string) => notas.set(id, ["sucio", nota]);

  const v = c.version;
  const sirve = v ? v.sistema !== null && cumple(v.sistema, v.pide) : c.sistema;
  const nota = (texto: string) =>
    v?.sistema ? `${v.sistema}, ${texto}` : texto;
  if (c.modo === "forcefallback") omite("sistema", nota("no se prefiere"));
  else if (sirve) {
    hace("sistema", nota("la usa"));
    return cerrar("sistema");
  } else
    notas.set("sistema", ["listo", v?.sistema ? nota("no cumple") : "no está"]);

  if (c.modo === "nofallback") {
    falla("buscar", "reserva prohibida");
    return cerrar("sin-reserva");
  }
  if (c.extraido) {
    hace("buscar", "ya está");
    omite("descargar", "no hace falta");
    omite("comprobar", "no hace falta");
    omite("extraer", "no hace falta");
    omite("parchear", "no hace falta");
    hace("construir", "entra al grafo");
    return cerrar("extraido");
  }
  omite("buscar", "no está");
  if (c.enCache) omite("descargar", "ya en packagecache/");
  else if (c.modo === "nodownload") {
    falla("descargar", "red prohibida");
    return cerrar("sin-red");
  } else hace("descargar", "a packagecache/");
  const red = !c.enCache;
  const calculado = hashJuguete(c.bytes);
  if (calculado !== ESPERADO) {
    falla("comprobar", "no coincide");
    return cerrar("hash", red);
  }
  hace("comprobar", "coincide");
  hace("extraer", `${c.carpeta ?? "texto-1.4.0"}/`);
  hace("parchear", "añade archivos");
  hace("construir", "entra al grafo");
  return cerrar("descargado", red);
}

export function hasta(r: Recorrido, cuantas: number): Etapa[] {
  return r.etapas.map((e, k) =>
    k < cuantas ? e : { ...e, estado: "ausente", nota: "" },
  );
}

export type PrediceWrap =
  | { byte: true; pista: string }
  | { opciones: readonly string[]; respuesta: string; pista: string };

export interface PasoWrap {
  texto: string;
  etapas: number;
  servidor: boolean;
  cache?: boolean;
  lineas: readonly number[];
  predice?: PrediceWrap;
}

const CASO_BASE: Caso = {
  modo: "default",
  sistema: false,
  extraido: false,
  enCache: false,
  bytes: BYTES,
};

const QUE_PASA = [
  "Lo usa: el nombre y la URL coinciden",
  "Lo usa, y avisa al final",
  "Se detiene: el hash no coincide",
] as const;

export function guionWrap(): PasoWrap[] {
  const paso = (
    texto: string,
    etapas: number,
    lineas: readonly number[],
    resto: Partial<PasoWrap> = {},
  ): PasoWrap => ({ texto, etapas, servidor: false, lineas, ...resto });
  return [
    paso(
      "Un wrap es un archivo de texto en subprojects/, texto.wrap. Unas pocas líneas en vez del código. Pides dependency('texto'). Sigue el recorrido.",
      0,
      [0, 1, 2, 3, 4],
    ),
    paso(
      "Primero el sistema, con la versión pedida. Aquí no está, así que Meson mira si hay un wrap que provea texto.",
      1,
      [6, 7],
    ),
    paso(
      "¿Ya existe subprojects/texto-1.4.0/? No. El nombre sale de directory.",
      2,
      [1],
    ),
    paso(
      "Descarga el archivo de source_url y lo guarda en subprojects/packagecache/ con el nombre de source_filename.",
      3,
      [2, 3],
    ),
    paso(
      "Calcula el hash de los bytes recibidos y lo compara con source_hash. Coinciden. Este hash es de juguete, de 8 cifras: Meson usa SHA-256, de 64.",
      4,
      [4],
    ),
    paso("Extrae el archivo en la carpeta de directory.", 5, [1]),
    paso(
      "Si la biblioteca no trae meson.build, patch_directory copia encima los archivos de subprojects/packagefiles/, sin tocar el código original.",
      6,
      [5],
    ),
    paso(
      "Entra y construye el subproyecto como parte de tu build. Dos personas en dos máquinas compilan exactamente estos bytes.",
      7,
      [],
    ),
  ];
}

export function guionHash(): PasoWrap[] {
  const paso = (
    texto: string,
    etapas: number,
    lineas: readonly number[],
    resto: Partial<PasoWrap> = {},
  ): PasoWrap => ({ texto, etapas, servidor: false, lineas, ...resto });
  const tocado = [(BYTES[0]! + 1) % 256, ...BYTES.slice(1)];
  const roto = recorrer({ ...CASO_BASE, bytes: tocado });
  const enCache = recorrer({ ...CASO_BASE, enCache: true, bytes: tocado });
  return [
    paso(
      "Este es el recorrido entero de texto.wrap, con los bytes que el autor publicó. source_hash fija cuáles son.",
      ETAPAS.length,
      [4],
    ),
    paso(
      "Un servidor comprometido sirve otro archivo con el mismo nombre. Hazlo tú: toca cualquier byte del archivo y mira el hash.",
      4,
      [4],
      {
        servidor: true,
        predice: {
          byte: true,
          pista: "Toca una de las celdas de los bytes.",
        },
      },
    ),
    paso("Un solo byte y el hash calculado es otro. ¿Qué hace Meson?", 3, [4], {
      servidor: true,
      predice: {
        opciones: QUE_PASA,
        respuesta: roto.fin === "hash" ? QUE_PASA[2] : QUE_PASA[0],
        pista:
          "El nombre y la URL no dicen nada del contenido. Solo el hash lo fija.",
      },
    }),
    paso(
      "Se detiene. El hash no dice quién hizo el código ni si es bueno. Fija qué bytes se usan: un archivo cambiado no entra en silencio.",
      4,
      [4],
      { servidor: true },
    ),
    paso(
      enCache.fin === "hash"
        ? "Lo mismo si el archivo cambiado ya estaba en packagecache/: no se descarga, pero el hash se comprueba igual."
        : "Si el archivo ya estaba en packagecache/, no se comprueba.",
      4,
      [3, 4],
      { servidor: true, cache: true },
    ),
  ];
}

export interface CasoGuiado extends Omit<Caso, "bytes"> {
  texto: string;
  pregunta?: boolean;
  despues: string;
}

export const CASOS: readonly CasoGuiado[] = [
  {
    modo: "default",
    sistema: true,
    extraido: false,
    enCache: false,
    pregunta: true,
    texto: "Modo default, y el sistema tiene la biblioteca. ¿Qué hace Meson?",
    despues:
      "El wrap es una reserva: si el sistema la tiene, no baja nada. Un wrap no es una orden de descargar.",
  },
  {
    modo: "default",
    sistema: false,
    extraido: false,
    enCache: false,
    pregunta: true,
    texto: "Mismo modo, en una máquina sin la biblioteca.",
    despues:
      "Sin la biblioteca, default usa la reserva y la baja. Es cómodo, y es la red en tu build.",
  },
  {
    modo: "nofallback",
    sistema: false,
    extraido: false,
    enCache: false,
    pregunta: true,
    texto: "nofallback, sin la biblioteca en el sistema.",
    despues:
      "nofallback no usa subproyectos de reserva. Es lo que quiere una distribución: que falle si le falta un paquete suyo.",
  },
  {
    modo: "nodownload",
    sistema: false,
    extraido: false,
    enCache: false,
    pregunta: true,
    texto: "nodownload, sin la biblioteca y sin nada en subprojects/.",
    despues:
      "nodownload prohíbe la red y nada más. Aquí no había nada que usar.",
  },
  {
    modo: "nodownload",
    sistema: false,
    extraido: true,
    enCache: false,
    pregunta: true,
    texto: "nodownload otra vez, pero la carpeta ya está extraída.",
    despues:
      "Usa lo que ya está en subprojects/ y en packagecache/. Por eso los ejercicios de esta ruta traen sus subproyectos extraídos.",
  },
  {
    modo: "forcefallback",
    sistema: true,
    extraido: false,
    enCache: false,
    pregunta: true,
    texto: "forcefallback, con la biblioteca en el sistema.",
    despues:
      "Prefiere siempre el subproyecto. Un CI lo usa para compilar lo mismo en todas partes. --force-fallback-for=fmt hace esto con una sola dependencia.",
  },
  {
    modo: "nopromote",
    sistema: false,
    extraido: false,
    enCache: false,
    texto:
      "nopromote no cambia este recorrido. Decide otra cosa: si Meson copia al proyecto principal los wraps de subproyectos anidados. Lo verás en la promoción.",
    despues: "",
  },
];

export const RESULTADOS: Readonly<Record<Fin, string>> = {
  sistema: "Usa la del sistema, sin red",
  extraido: "Usa la carpeta extraída, sin red",
  descargado: "Descarga y construye el subproyecto",
  hash: "Se detiene en el hash",
  "sin-red": "Falla: tendría que descargar",
  "sin-reserva": "Falla: no hay reserva",
};

const OPCIONES_MODO = [
  RESULTADOS.sistema,
  RESULTADOS.extraido,
  RESULTADOS.descargado,
  RESULTADOS["sin-red"],
  RESULTADOS["sin-reserva"],
];

export interface PasoModo {
  texto: string;
  caso: Caso;
  mostrar: boolean;
  predice?: { opciones: readonly string[]; respuesta: string; pista: string };
  codigo?: readonly string[];
}

export function guionModos(): PasoModo[] {
  return CASOS.flatMap((c): PasoModo[] => {
    const caso: Caso = {
      modo: c.modo,
      sistema: c.sistema,
      extraido: c.extraido,
      enCache: c.enCache,
      bytes: BYTES,
    };
    if (!c.pregunta) return [{ texto: c.texto, caso, mostrar: true }];
    return [
      {
        texto: c.texto,
        caso,
        mostrar: false,
        predice: {
          opciones: OPCIONES_MODO,
          respuesta: RESULTADOS[recorrer(caso).fin],
          pista:
            "Separa dos preguntas: si se usa el subproyecto, y si se permite la red.",
        },
      },
      { texto: c.despues, caso, mostrar: true },
    ];
  });
}

const PIDE_FMT = ">=10.0";

const CASOS_FMT: readonly {
  modo: Modo;
  sistema: string | null;
  texto: string;
  despues: string;
}[] = [
  {
    modo: "default",
    sistema: "10.2.1",
    texto:
      "Pides fmt 10.0 o mayor, y esta máquina tiene 10.2.1. ¿Qué hace Meson?",
    despues: "La del sistema cumple: usa esa y no baja nada.",
  },
  {
    modo: "default",
    sistema: "9.1.0",
    texto: "Otra máquina tiene fmt 9.1.0.",
    despues:
      "9.1.0 no cumple, así que cuenta como si no estuviera: el wrap baja la 10.2.1, la comprueba y la compila con tu build.",
  },
  {
    modo: "default",
    sistema: null,
    texto: "Una máquina sin fmt.",
    despues:
      "Sin fmt, lo mismo: descarga, comprueba el hash, extrae y compila.",
  },
  {
    modo: "forcefallback",
    sistema: "10.2.1",
    texto: "La primera máquina otra vez, con --wrap-mode=forcefallback.",
    despues:
      "Ignora la del sistema y usa el wrap. Con este modo, todas las máquinas compilan el mismo fmt.",
  },
];

export function guionFmt(): PasoModo[] {
  return CASOS_FMT.flatMap((c): PasoModo[] => {
    const caso: Caso = {
      modo: c.modo,
      sistema: false,
      extraido: false,
      enCache: false,
      bytes: BYTES,
      version: { sistema: c.sistema, pide: PIDE_FMT },
      carpeta: "fmt-10.2.1",
    };
    const codigo = [
      `meson setup build${c.modo === "default" ? "" : ` --wrap-mode=${c.modo}`}`,
      `fmt_dep = dependency('fmt', version: '${PIDE_FMT}')`,
    ];
    return [
      {
        texto: c.texto,
        caso,
        mostrar: false,
        codigo,
        predice: {
          opciones: [RESULTADOS.sistema, RESULTADOS.descargado],
          respuesta: RESULTADOS[recorrer(caso).fin],
          pista:
            "Una versión que no cumple cuenta como no encontrada. Y forcefallback prefiere siempre el wrap.",
        },
      },
      { texto: c.despues, caso, mostrar: true, codigo },
    ];
  });
}

export interface Pieza {
  id: string;
  texto: string;
  estado: Estado;
  nota?: string;
}

export interface Columna {
  id: string;
  titulo: string;
  piezas: readonly Pieza[];
}

export interface Pregunta {
  opciones: readonly string[];
  respuesta: string;
  pista: string;
}

export interface PasoLamina {
  texto: string;
  columnas: readonly Columna[];
  codigo: readonly string[];
  activas: readonly number[];
  predice?: Pregunta;
}

const pieza = (
  id: string,
  estado: Estado,
  nota?: string,
  texto = id,
): Pieza => ({ id, texto, estado, ...(nota ? { nota } : {}) });

export type Tipo = "subproyecto" | "dependencia" | "biblioteca" | "include";

export const VARIABLES: readonly { nombre: string; tipo: Tipo }[] = [
  { nombre: "texto_dep", tipo: "dependencia" },
  { nombre: "texto_doble", tipo: "dependencia" },
  { nombre: "lib", tipo: "biblioteca" },
  { nombre: "inc", tipo: "include" },
];

export function aceptaDependencies(tipo: Tipo): boolean {
  return tipo === "dependencia";
}

const ENTRA = "Entra: es un objeto de dependencia";
const FALLA = "Error al configurar";

export function guionVentana(): PasoLamina[] {
  const caja = (
    marcas: Readonly<Record<string, [Estado, string?]>> = {},
  ): Columna => ({
    id: "subproyecto",
    titulo: "subproject('texto')",
    piezas: VARIABLES.map((v) =>
      pieza(v.nombre, marcas[v.nombre]?.[0] ?? "listo", marcas[v.nombre]?.[1]),
    ),
  });
  const app = (estado: Estado, nota?: string): Columna => ({
    id: "app",
    titulo: "executable('app')",
    piezas: [pieza("dependencies:", estado, nota)],
  });
  const codigo = (valor: string) => [
    "texto = subproject('texto')",
    "executable('app', 'src/main.cpp',",
    `  dependencies: ${valor})`,
  ];
  const tipoDe = (n: string) => VARIABLES.find((v) => v.nombre === n)!.tipo;
  const pregunta = (tipo: Tipo, pista: string): Pregunta => ({
    opciones: [ENTRA, FALLA],
    respuesta: aceptaDependencies(tipo) ? ENTRA : FALLA,
    pista,
  });
  return [
    {
      texto:
        "Meson ya ejecutó subprojects/texto/meson.build. subproject() te devuelve esta caja: una ventana a las variables de ese archivo.",
      columnas: [caja(), app("ausente", "vacío")],
      codigo: codigo("…"),
      activas: [0],
    },
    {
      texto: "Pasas la caja entera: dependencies: texto. ¿Qué pasa?",
      columnas: [caja(), app("ausente", "vacío")],
      codigo: codigo("texto"),
      activas: [2],
      predice: pregunta(
        "subproyecto",
        "La caja tiene dos dependencias. ¿Cuál elegiría Meson?",
      ),
    },
    {
      texto:
        "Error al configurar: «dependencies was of type array[SubprojectHolder]». Meson no adivina cuál de sus variables quieres.",
      columnas: [caja(), app("sucio", "recibió la caja")],
      codigo: codigo("texto"),
      activas: [2],
    },
    {
      texto:
        "texto.get_variable('texto_dep') saca una variable de la caja. Es un objeto de dependencia, y entra.",
      columnas: [
        caja({ texto_dep: ["hecho", "→ dependencies:"] }),
        app("hecho", "texto_dep"),
      ],
      codigo: codigo("texto.get_variable('texto_dep')"),
      activas: [2],
    },
    {
      texto:
        "texto también expone texto_doble, un doble para pruebas. ¿Entra en dependencies:?",
      columnas: [caja(), app("ausente", "vacío")],
      codigo: codigo("texto.get_variable('texto_doble')"),
      activas: [2],
      predice: pregunta(
        tipoDe("texto_doble"),
        "Lo que cuenta es qué objeto es, no cómo se llama.",
      ),
    },
    {
      texto: "Entra. _dep es una convención: mira qué expone cada subproyecto.",
      columnas: [
        caja({ texto_doble: ["hecho", "→ dependencies:"] }),
        app("hecho", "texto_doble"),
      ],
      codigo: codigo("texto.get_variable('texto_doble')"),
      activas: [2],
    },
    {
      texto: "¿Y lib, la biblioteca que construye texto?",
      columnas: [caja(), app("ausente", "vacío")],
      codigo: codigo("texto.get_variable('lib')"),
      activas: [2],
      predice: pregunta(
        tipoDe("lib"),
        "Una biblioteca no es un objeto de dependencia.",
      ),
    },
    {
      texto:
        "Error: una biblioteca va en link_with. declare_dependency la envuelve con sus cabeceras, y por eso se expone texto_dep.",
      columnas: [caja({ lib: ["sucio"] }), app("sucio", "recibió lib")],
      codigo: codigo("texto.get_variable('lib')"),
      activas: [2],
    },
  ];
}

export const bibliotecaPorDefecto = (pasada?: "static" | "shared") =>
  pasada ?? "shared";

export function guionOpciones(): PasoLamina[] {
  const SINO = ["true", "false"] as const;
  const TIPOS = ["shared", "static"] as const;
  const tablero = (o: {
    unicode?: boolean;
    biblioteca?: string;
    guardado?: boolean;
    marca?: string;
  }): Columna[] => [
    {
      id: "mi-app",
      titulo: "mi-app",
      piezas: [pieza("con_unicode = true", "listo")],
    },
    {
      id: "texto",
      titulo: "subprojects/texto",
      piezas: [
        pieza(
          "con_unicode",
          o.unicode === undefined
            ? "ausente"
            : o.marca === "con_unicode"
              ? "editado"
              : "hecho",
          o.unicode === undefined ? "?" : String(o.unicode),
        ),
        pieza(
          "default_library",
          o.biblioteca === undefined
            ? "ausente"
            : o.marca === "default_library"
              ? "editado"
              : "hecho",
          o.biblioteca ?? "?",
        ),
      ],
    },
    {
      id: "build",
      titulo: "build/ guardó",
      piezas: [
        pieza(
          "texto:con_unicode",
          o.guardado === undefined ? "ausente" : "listo",
          o.guardado === undefined ? "nada aún" : String(o.guardado),
        ),
      ],
    },
  ];
  const sinPasar = valorOpcion({ declarado: false, principal: true });
  const biblioteca = bibliotecaPorDefecto();
  const pasada = valorOpcion({ declarado: false, defaultOptions: true });
  const releida = valorOpcion({
    declarado: false,
    guardado: pasada,
    defaultOptions: false,
  });
  const llamada = (valor: string) => [
    "# meson.options de texto: con_unicode, false",
    "texto = subproject('texto',",
    `  default_options: [${valor}],`,
    ")",
  ];
  return [
    {
      texto:
        "texto declara con_unicode, que vale false. mi-app declara una opción con el mismo nombre, en true. ¿Cuánto vale la de texto?",
      columnas: tablero({}),
      codigo: ["texto = subproject('texto')"],
      activas: [0],
      predice: {
        opciones: SINO,
        respuesta: String(sinPasar),
        pista: "Las opciones de un subproyecto son suyas.",
      },
    },
    {
      texto: `${sinPasar}: son dos opciones distintas, aunque se llamen igual.`,
      columnas: tablero({ unicode: sinPasar }),
      codigo: ["texto = subproject('texto')"],
      activas: [0],
    },
    {
      texto:
        "texto construye su biblioteca con library(). Nadie le pasó default_library. ¿Cómo sale?",
      columnas: tablero({ unicode: sinPasar }),
      codigo: ["texto = subproject('texto')"],
      activas: [0],
      predice: {
        opciones: TIPOS,
        respuesta: biblioteca,
        pista: "library() sigue a default_library, y su valor de fábrica.",
      },
    },
    {
      texto: `${biblioteca}: tu programa dependería de un libtexto.so que nadie instala.`,
      columnas: tablero({ unicode: sinPasar, biblioteca }),
      codigo: ["texto = subproject('texto')"],
      activas: [0],
    },
    {
      texto:
        "Las dos se pasan al llamarlo, con default_options. Desde la terminal, con el prefijo del subproyecto: -Dtexto:con_unicode=true.",
      columnas: tablero({
        unicode: pasada,
        biblioteca: bibliotecaPorDefecto("static"),
        guardado: pasada,
        marca: "con_unicode",
      }),
      codigo: llamada("'con_unicode=true', 'default_library=static'"),
      activas: [2],
    },
    {
      texto:
        "Ya configuraste. Cambias a con_unicode=false en meson.build y compilas otra vez. ¿Qué valor queda?",
      columnas: tablero({
        unicode: pasada,
        biblioteca: "static",
        guardado: pasada,
      }),
      codigo: llamada("'con_unicode=false', 'default_library=static'"),
      activas: [2],
      predice: {
        opciones: SINO,
        respuesta: String(releida),
        pista: "default_options son valores iniciales. build/ ya guardó uno.",
      },
    },
    {
      texto: `${releida}: default_options solo cuenta al configurar por primera vez. Para cambiarlo, meson configure build -Dtexto:con_unicode=false, o empieza de cero.`,
      columnas: tablero({
        unicode: releida,
        biblioteca: "static",
        guardado: releida,
        marca: "con_unicode",
      }),
      codigo: llamada("'con_unicode=false', 'default_library=static'"),
      activas: [2],
    },
  ];
}

export type Forma = "subproject" | "fallback" | "nombre";

export function origen(forma: Forma, enSistema: boolean): "sistema" | "copia" {
  if (forma === "subproject") return "copia";
  return enSistema ? "sistema" : "copia";
}

const CODIGO_FORMA: Readonly<Record<Forma, string>> = {
  subproject: "texto_dep = subproject('texto').get_variable('texto_dep')",
  fallback: "texto_dep = dependency('texto', fallback: ['texto', 'texto_dep'])",
  nombre: "texto_dep = dependency('texto')",
};

const QUIEN = ["src/", "tests/", "tools/"] as const;

export function guionOverride(): PasoLamina[] {
  const ORIGENES = ["La del sistema", "La copia de subprojects/"] as const;
  const dicho = (o: "sistema" | "copia") =>
    o === "sistema" ? ORIGENES[0] : ORIGENES[1];
  const tablero = (o: {
    sistema: boolean;
    usa?: "sistema" | "copia";
    registrada?: boolean;
    piden?: number;
  }): Columna[] => [
    {
      id: "sistema",
      titulo: "el sistema",
      piezas: [
        pieza(
          "texto 1.4.0",
          o.sistema ? (o.usa === "sistema" ? "hecho" : "listo") : "ausente",
          o.sistema ? (o.usa === "sistema" ? "→ app" : "instalada") : "no está",
        ),
      ],
    },
    {
      id: "copia",
      titulo: "subprojects/texto",
      piezas: [
        pieza(
          "texto_dep",
          o.usa === "copia" ? "hecho" : "listo",
          o.usa === "copia" ? "→ app" : undefined,
        ),
        ...(o.registrada === undefined
          ? []
          : [
              pieza(
                "override_dependency('texto')",
                o.registrada ? "editado" : "ausente",
                o.registrada ? "nombre registrado" : "sin registrar",
              ),
            ]),
      ],
    },
    ...(o.piden === undefined
      ? []
      : [
          {
            id: "piden",
            titulo: "dependency('texto') en",
            piezas: QUIEN.map((q, k) =>
              pieza(
                q,
                k < o.piden! ? "hecho" : "ausente",
                k < o.piden! ? "recibe texto_dep" : undefined,
              ),
            ),
          },
        ]),
  ];
  const sub = origen("subproject", true);
  const fb = origen("fallback", true);
  const fbSin = origen("fallback", false);
  const OVERRIDE = [
    "# subprojects/texto/meson.build",
    "meson.override_dependency('texto', texto_dep)",
    "# src/, tests/ y tools/",
    CODIGO_FORMA.nombre,
  ];
  return [
    {
      texto:
        "Esta máquina tiene texto 1.4.0 instalada. Pides la tuya con subproject().get_variable(). ¿Cuál se usa?",
      columnas: tablero({ sistema: true }),
      codigo: [CODIGO_FORMA.subproject],
      activas: [0],
      predice: {
        opciones: ORIGENES,
        respuesta: dicho(sub),
        pista: "subproject() no pregunta al sistema.",
      },
    },
    {
      texto:
        "La copia, siempre: la del sistema ni se mira. Así no hay forma de que una distribución use la suya.",
      columnas: tablero({ sistema: true, usa: sub }),
      codigo: [CODIGO_FORMA.subproject],
      activas: [0],
    },
    {
      texto: "Ahora pides con dependency y fallback. ¿Cuál se usa?",
      columnas: tablero({ sistema: true }),
      codigo: [CODIGO_FORMA.fallback],
      activas: [0],
      predice: {
        opciones: ORIGENES,
        respuesta: dicho(fb),
        pista: "fallback es la reserva: va después del sistema.",
      },
    },
    {
      texto: `${dicho(fb)}. Y en una máquina sin ella, ${dicho(fbSin).toLowerCase()}: la reserva.`,
      columnas: tablero({ sistema: true, usa: fb }),
      codigo: [CODIGO_FORMA.fallback],
      activas: [0],
    },
    {
      texto:
        "La forma moderna: el subproyecto registra su dependencia con un nombre. Desde ahí, cualquier dependency('texto') devuelve ese objeto.",
      columnas: tablero({ sistema: false, registrada: true }),
      codigo: OVERRIDE,
      activas: [0, 1],
    },
    {
      texto:
        "Tres carpetas piden dependency('texto'), sin fallback y sin saber cómo se llama la variable.",
      columnas: tablero({
        sistema: false,
        usa: origen("nombre", false),
        registrada: true,
        piden: 1,
      }),
      codigo: OVERRIDE,
      activas: [2, 3],
    },
    {
      texto:
        "Las tres reciben el mismo objeto. Solo falta saber cómo encuentra Meson el subproyecto la primera vez: lo dice un wrap.",
      columnas: tablero({
        sistema: false,
        usa: origen("nombre", false),
        registrada: true,
        piden: QUIEN.length,
      }),
      codigo: OVERRIDE,
      activas: [2, 3],
    },
  ];
}

export interface WrapProvee {
  archivo: string;
  provee: readonly string[];
  entrega: "override" | "variable" | "nada";
}

export interface Busqueda {
  nombre: string;
  requerida: boolean;
  allowFallback?: boolean;
}

export type FinNombre = "encontrada" | "error" | "sigue";

export function porNombre(
  wraps: readonly WrapProvee[],
  b: Busqueda,
): { wrap?: string; fin: FinNombre } {
  if (!b.requerida && !b.allowFallback) return { fin: "sigue" };
  const w = wraps.find((x) => x.provee.includes(b.nombre));
  const falta: FinNombre = b.requerida ? "error" : "sigue";
  if (!w) return { fin: falta };
  return { wrap: w.archivo, fin: w.entrega === "nada" ? falta : "encontrada" };
}

export const FINES_NOMBRE: Readonly<Record<FinNombre, string>> = {
  encontrada: "La encuentra",
  error: "Error al configurar",
  sigue: "Sigue sin ella",
};

export function guionProvide(): PasoLamina[] {
  const glib: WrapProvee = {
    archivo: "glib.wrap",
    provee: ["glib-2.0", "gobject-2.0", "gio-2.0"],
    entrega: "override",
  };
  const texto = (entrega: WrapProvee["entrega"]): WrapProvee => ({
    archivo: "texto.wrap",
    provee: ["texto"],
    entrega,
  });
  const tablero = (
    wraps: readonly WrapProvee[],
    b: Busqueda,
    visto: boolean,
  ): Columna[] => {
    const r = porNombre(wraps, b);
    return [
      {
        id: "pides",
        titulo: "pides",
        piezas: [
          pieza(
            `dependency('${b.nombre}')`,
            "listo",
            b.requerida
              ? "obligatoria"
              : b.allowFallback
                ? "required: false, allow_fallback"
                : "required: false",
          ),
        ],
      },
      {
        id: "wraps",
        titulo: "subprojects/",
        piezas: wraps.map((w) =>
          pieza(
            w.archivo,
            visto && r.wrap === w.archivo ? "hecho" : "listo",
            w.provee.join(", "),
          ),
        ),
      },
      {
        id: "fin",
        titulo: "resultado",
        piezas: [
          pieza(
            visto ? FINES_NOMBRE[r.fin] : "?",
            visto ? (r.fin === "error" ? "sucio" : "hecho") : "ausente",
            visto && r.wrap ? `vía ${r.wrap}` : undefined,
          ),
        ],
      },
    ];
  };
  const caso = (
    wraps: readonly WrapProvee[],
    b: Busqueda,
    texto: string,
    pista: string,
    despues: string,
    codigo: readonly string[],
    opciones: readonly string[] = [FINES_NOMBRE.encontrada, FINES_NOMBRE.error],
  ): PasoLamina[] => {
    const r = porNombre(wraps, b);
    return [
      {
        texto,
        columnas: tablero(wraps, b, false),
        codigo,
        activas: codigo.map((_, k) => k),
        predice: { opciones, respuesta: FINES_NOMBRE[r.fin], pista },
      },
      {
        texto: despues,
        columnas: tablero(wraps, b, true),
        codigo,
        activas: codigo.map((_, k) => k),
      },
    ];
  };
  const req = (nombre: string): Busqueda => ({ nombre, requerida: true });
  return [
    ...caso(
      [glib, texto("override")],
      req("gobject-2.0"),
      "Pides gobject-2.0. No hay un gobject-2.0.wrap. ¿Cómo termina?",
      "Mira qué nombres ofrece cada wrap en [provide].",
      "La encuentra: glib.wrap la ofrece en dependency_names, y el subproyecto glib la registra con override_dependency.",
      [
        "# glib.wrap",
        "[provide]",
        "dependency_names = glib-2.0, gobject-2.0, gio-2.0",
      ],
    ),
    ...caso(
      [glib, texto("nada")],
      req("texto"),
      "texto.wrap ofrece texto, pero su meson.build no llama a override_dependency. ¿Cómo termina?",
      "El wrap dice qué subproyecto ejecutar. ¿Quién entrega el objeto?",
      "Error: Meson ejecuta el subproyecto y nadie le entrega una dependencia con ese nombre.",
      ["# texto.wrap", "[provide]", "dependency_names = texto"],
    ),
    ...caso(
      [glib, texto("variable")],
      req("texto"),
      "Para un proyecto viejo, el wrap nombra la variable. ¿Cómo termina?",
      "texto = texto_dep le dice a Meson qué variable leer.",
      "La encuentra: el wrap hace de override.",
      ["# texto.wrap", "[provide]", "texto = texto_dep"],
    ),
    ...caso(
      [glib, texto("override")],
      { nombre: "texto", requerida: false },
      "Ahora es opcional: required: false. El wrap está. ¿Cómo termina?",
      "Una dependencia opcional no dispara la reserva sola.",
      "Sigue sin ella, y no baja nada. Lo mismo con una opción feature en auto.",
      ["texto_dep = dependency('texto', required: false)"],
      [FINES_NOMBRE.encontrada, FINES_NOMBRE.sigue],
    ),
    ...caso(
      [glib, texto("override")],
      { nombre: "texto", requerida: false, allowFallback: true },
      "Con allow_fallback: true. ¿Cómo termina?",
      "allow_fallback permite la reserva aunque sea opcional.",
      "La encuentra, vía texto.wrap: lo pediste explícitamente.",
      [
        "texto_dep = dependency('texto', required: false,",
        "  allow_fallback: true)",
      ],
      [FINES_NOMBRE.encontrada, FINES_NOMBRE.sigue],
    ),
  ];
}

export interface Extraido {
  archivos: readonly { nombre: string; de: "original" | "parche" }[];
  construible: boolean;
}

export function extraer(
  original: readonly string[],
  parche: readonly string[] | null,
): Extraido {
  const archivos = [
    ...original.map((nombre) => ({ nombre, de: "original" as const })),
    ...(parche ?? [])
      .filter((n) => !original.includes(n))
      .map((nombre) => ({ nombre, de: "parche" as const })),
  ];
  return {
    archivos,
    construible: archivos.some((a) => a.nombre === "meson.build"),
  };
}

export const ZLIB_ORIGINAL = ["zlib.h", "adler32.c", "CMakeLists.txt"];
export const ZLIB_PARCHE = ["meson.build"];

export function guionParches(): PasoLamina[] {
  const BYTES_ZLIB = ascii("zlib 1.3.1\n");
  const hash = hashJuguete(BYTES_ZLIB);
  const WRAP_ZLIB = [
    "[wrap-file]",
    "directory = zlib-1.3.1",
    "source_filename = zlib-1.3.1.tar.gz",
    `source_hash = ${hash}  # de juguete`,
    "patch_directory = zlib-1.3.1",
  ];
  const sin = extraer(ZLIB_ORIGINAL, null);
  const con = extraer(ZLIB_ORIGINAL, ZLIB_PARCHE);
  const tablero = (r: Extraido | null, error = false): Columna[] => [
    {
      id: "archivo",
      titulo: "zlib-1.3.1.tar.gz",
      piezas: ZLIB_ORIGINAL.map((n) => pieza(n, "listo")),
    },
    {
      id: "parche",
      titulo: "packagefiles/zlib-1.3.1/",
      piezas: ZLIB_PARCHE.map((n) =>
        pieza(n, r && r === con ? "editado" : "listo"),
      ),
    },
    {
      id: "carpeta",
      titulo: "subprojects/zlib-1.3.1/",
      piezas: r
        ? [
            ...r.archivos.map((a) =>
              pieza(
                a.nombre,
                a.de === "parche" ? "editado" : "hecho",
                a.de === "parche" ? "del parche" : "del archivo",
              ),
            ),
            ...(error ? [pieza("meson.build", "sucio", "no existe")] : []),
          ]
        : [pieza("vacía", "ausente")],
    },
  ];
  const SINO = ["Compila con CMakeLists.txt", "Error: no hay meson.build"];
  const HASH = [
    "Sí: el contenido cambió",
    "No: se comprueba el archivo bajado",
  ];
  const mismoHash = hashJuguete(BYTES_ZLIB) === hash;
  return [
    {
      texto:
        "zlib no usa Meson: su archivo trae un CMakeLists.txt. Sin la línea patch_directory, Meson extrae y entra en la carpeta. ¿Qué pasa?",
      columnas: tablero(null),
      codigo: WRAP_ZLIB.slice(0, 4),
      activas: [1],
      predice: {
        opciones: SINO,
        respuesta: sin.construible ? SINO[0]! : SINO[1]!,
        pista: "Meson entra en un subproyecto leyendo su meson.build.",
      },
    },
    {
      texto:
        "Error: «Subproject exists but has no meson.build file». El código está, pero Meson no sabe construirlo.",
      columnas: tablero(sin, true),
      codigo: WRAP_ZLIB.slice(0, 4),
      activas: [1],
    },
    {
      texto:
        "patch_directory apunta a subprojects/packagefiles/zlib-1.3.1/. Al extraer, sus archivos se copian encima.",
      columnas: tablero(con),
      codigo: WRAP_ZLIB,
      activas: [4],
    },
    {
      texto:
        "Añadiste un meson.build. ¿Cambia el source_hash que debe llevar el wrap?",
      columnas: tablero(con),
      codigo: WRAP_ZLIB,
      activas: [3],
      predice: {
        opciones: HASH,
        respuesta: mismoHash ? HASH[1]! : HASH[0]!,
        pista: "El hash se calcula antes de extraer.",
      },
    },
    {
      texto:
        "No. El hash es del archivo descargado, y el parche va aparte: el código de zlib queda como lo publicaron.",
      columnas: tablero(con),
      codigo: WRAP_ZLIB,
      activas: [3, 4],
    },
  ];
}

export interface Commit {
  id: string;
  dia: number;
  version: string;
}

export const HISTORIA: readonly Commit[] = [
  { id: "a1f3c07", dia: 1, version: "1.4.0" },
  { id: "b7c2e19", dia: 2, version: "1.5.0-dev" },
  { id: "c9e4d52", dia: 3, version: "1.5.0-dev" },
];

export const ETIQUETAS: Readonly<Record<string, string>> = {
  "v1.4.0": "a1f3c07",
};

export function clonar(revision: string, dia: number): string {
  if (revision === "main")
    return HISTORIA.filter((c) => c.dia <= dia).at(-1)!.id;
  if (ETIQUETAS[revision]) return ETIQUETAS[revision];
  const c = HISTORIA.find((x) => x.id === revision);
  if (!c || c.dia > dia) throw new Error(`no existe: ${revision}`);
  return c.id;
}

export function guionGit(): PasoLamina[] {
  const tablero = (
    gente: readonly { quien: string; dia: number; commit: string }[],
    hastaDia = 3,
  ): Columna[] =>
    [1, 2, 3].map((dia) => ({
      id: `dia-${dia}`,
      titulo: `día ${dia}`,
      piezas: [
        ...HISTORIA.filter((c) => c.dia === dia).map((c) =>
          pieza(
            c.id,
            dia > hastaDia
              ? "ausente"
              : gente.some((g) => g.commit === c.id)
                ? "hecho"
                : "listo",
            [
              c.version,
              ...Object.entries(ETIQUETAS)
                .filter(([, id]) => id === c.id)
                .map(([t]) => t),
            ].join(" · "),
          ),
        ),
        ...gente
          .filter((g) => g.dia === dia)
          .map((g) =>
            pieza(g.quien, "editado", `tiene ${g.commit.slice(0, 4)}`),
          ),
      ],
    }));
  const wrap = (revision: string) => [
    "[wrap-git]",
    "url = https://ejemplo.org/texto.git",
    `revision = ${revision}`,
    "depth = 1",
  ];
  const MISMO = ["El mismo que Ana", "Otro distinto"] as const;
  const igual = (r: string) =>
    clonar(r, 1) === clonar(r, 3) ? MISMO[0] : MISMO[1];
  const ana = (r: string) => ({ quien: "Ana", dia: 1, commit: clonar(r, 1) });
  const beto = (r: string) => ({ quien: "Beto", dia: 3, commit: clonar(r, 3) });
  return [
    {
      texto:
        "El repositorio de texto, día a día. El día 1 se publica la 1.4.0, con la etiqueta v1.4.0. Después siguen llegando commits a main.",
      columnas: tablero([]),
      codigo: wrap("main"),
      activas: [1],
    },
    {
      texto:
        "Ana configura el día 1 con revision = main. Meson clona y deja main donde está ese día.",
      columnas: tablero([ana("main")]),
      codigo: wrap("main"),
      activas: [2],
    },
    {
      texto:
        "Beto clona el mismo proyecto el día 3, con el mismo wrap. ¿Qué commit de texto compila?",
      columnas: tablero([ana("main")]),
      codigo: wrap("main"),
      activas: [2],
      predice: {
        opciones: MISMO,
        respuesta: igual("main"),
        pista: "Una rama se mueve con cada commit.",
      },
    },
    {
      texto: `Otro: ${clonar("main", 3)}. El mismo wrap, dos programas distintos. Y el clon de Ana no se mueve solo: se queda hasta que corra meson subprojects update.`,
      columnas: tablero([ana("main"), beto("main")]),
      codigo: wrap("main"),
      activas: [2],
    },
    {
      texto:
        "Ahora el wrap dice revision = a1f3c07, un commit. Beto clona el día 3. ¿Qué compila?",
      columnas: tablero([ana("a1f3c07")]),
      codigo: wrap("a1f3c07"),
      activas: [2],
      predice: {
        opciones: MISMO,
        respuesta: igual("a1f3c07"),
        pista: "Un commit no se mueve: es su contenido.",
      },
    },
    {
      texto:
        "El mismo que Ana. Con la etiqueta v1.4.0 también, mientras nadie la mueva; una etiqueta se puede mover, un commit no.",
      columnas: tablero([ana("a1f3c07"), beto("a1f3c07")]),
      codigo: wrap("a1f3c07"),
      activas: [2],
    },
  ];
}

export interface Anidado {
  modo: "default" | "nopromote";
  propio: boolean;
}

export function promover(caso: Anidado): {
  usa: "c 1.0, de a" | "c 2.0, tuyo" | null;
  redireccion: boolean;
} {
  if (caso.propio) return { usa: "c 2.0, tuyo", redireccion: false };
  if (caso.modo === "nopromote") return { usa: null, redireccion: false };
  return { usa: "c 1.0, de a", redireccion: true };
}

export function guionPromocion(): PasoLamina[] {
  const OPCIONES = ["Usa el c.wrap de a", "Usa el tuyo", "Error: no hay c"];
  const dicho = (r: ReturnType<typeof promover>) =>
    r.usa === null
      ? OPCIONES[2]!
      : r.usa.endsWith("tuyo")
        ? OPCIONES[1]!
        : OPCIONES[0]!;
  const tablero = (caso: Anidado, visto: boolean): Columna[] => {
    const r = promover(caso);
    return [
      {
        id: "raiz",
        titulo: "subprojects/ (raíz)",
        piezas: [
          pieza("a/", "listo"),
          ...(caso.propio
            ? [pieza("c.wrap", visto ? "hecho" : "listo", "c 2.0, tuyo")]
            : visto && r.redireccion
              ? [pieza("c.wrap", "editado", "[wrap-redirect] → a/")]
              : []),
        ],
      },
      {
        id: "anidado",
        titulo: "a/subprojects/",
        piezas: [
          pieza(
            "c.wrap",
            visto && r.usa?.endsWith("de a") ? "hecho" : "listo",
            "c 1.0",
          ),
        ],
      },
      {
        id: "fin",
        titulo: "a pide c",
        piezas: [
          pieza(
            visto ? (r.usa ?? "no encontrada") : "?",
            visto ? (r.usa ? "hecho" : "sucio") : "ausente",
          ),
        ],
      },
    ];
  };
  const caso = (
    c: Anidado,
    texto: string,
    pista: string,
    despues: string,
    codigo: readonly string[],
  ): PasoLamina[] => [
    {
      texto,
      columnas: tablero(c, false),
      codigo,
      activas: [0],
      predice: { opciones: OPCIONES, respuesta: dicho(promover(c)), pista },
    },
    { texto: despues, columnas: tablero(c, true), codigo, activas: [0] },
  ];
  return [
    ...caso(
      { modo: "default", propio: false },
      "a pide dependency('c'). El c.wrap está en a/subprojects/, un nivel más abajo. ¿Qué pasa?",
      "Solo hay un nivel de carpetas, pero Meson puede subir el wrap.",
      "Lo promueve: escribe en tu subprojects/ un c.wrap que solo redirige al de a, y lo usa como si fuera tuyo.",
      ["meson setup build"],
    ),
    ...caso(
      { modo: "nopromote", propio: false },
      "Lo mismo con --wrap-mode=nopromote.",
      "nopromote prohíbe justo eso.",
      'Error: «Dependency "c" not found». Sin promoción, el wrap anidado no cuenta.',
      ["meson setup build --wrap-mode=nopromote"],
    ),
    ...caso(
      { modo: "default", propio: true },
      "Ahora tu subprojects/ trae su propio c.wrap, de la versión 2.0.",
      "Mira qué hay ya en la raíz.",
      "Gana el tuyo. Así eliges tú la versión, y en todo el proyecto queda una sola.",
      ["meson setup build"],
    ),
  ];
}
