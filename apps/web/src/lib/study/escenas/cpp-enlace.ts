import { Cinta, type PasoCeldas } from "./cpp-celdas";
import type { Ficha, FotoFichas } from "./cpp-fichas";
import { Mesa, type Capitulo } from "./cpp-mesa";
import type { Fallo, PasoTraza } from "./cpp-traza";

export type Clase = "fuerte" | "debil" | "local";

export interface Simbolo {
  nombre: string;
  clase: Clase;
  valor?: string;
}

export interface Objeto {
  archivo: string;
  define: readonly Simbolo[];
  pide?: readonly string[];
}

export type ErrorEnlace =
  | { tipo: "duplicado"; nombre: string; archivos: readonly string[] }
  | { tipo: "falta"; nombre: string };

export interface Enlazado {
  errores: readonly ErrorEnlace[];
  elegidos: ReadonlyMap<string, { archivo: string; valor?: string }>;
  descartados: readonly { nombre: string; archivo: string }[];
}

export function enlazar(objetos: readonly Objeto[]): Enlazado {
  const errores: ErrorEnlace[] = [];
  const elegidos = new Map<string, { archivo: string; valor?: string }>();
  const descartados: { nombre: string; archivo: string }[] = [];
  const nombres = new Set(
    objetos.flatMap((o) =>
      o.define.filter((s) => s.clase !== "local").map((s) => s.nombre),
    ),
  );
  for (const nombre of nombres) {
    const defs = objetos.flatMap((o) =>
      o.define
        .filter((s) => s.nombre === nombre && s.clase !== "local")
        .map((s) => ({ ...s, archivo: o.archivo })),
    );
    const fuertes = defs.filter((d) => d.clase === "fuerte");
    if (fuertes.length > 1) {
      errores.push({
        tipo: "duplicado",
        nombre,
        archivos: fuertes.map((f) => f.archivo),
      });
      continue;
    }
    const gana = fuertes[0] ?? defs[0]!;
    elegidos.set(nombre, {
      archivo: gana.archivo,
      ...(gana.valor !== undefined && { valor: gana.valor }),
    });
    for (const d of defs)
      if (d !== gana) descartados.push({ nombre, archivo: d.archivo });
  }
  const locales = (o: Objeto) =>
    new Set(o.define.filter((s) => s.clase === "local").map((s) => s.nombre));
  for (const o of objetos)
    for (const p of o.pide ?? [])
      if (
        !elegidos.has(p) &&
        !locales(o).has(p) &&
        !errores.some((e) => e.nombre === p)
      )
        errores.push({ tipo: "falta", nombre: p });
  return { errores, elegidos, descartados };
}

export const textoError = (e: ErrorEnlace) =>
  e.tipo === "duplicado"
    ? `duplicate symbol '${e.nombre}'`
    : `Undefined symbols: "${e.nombre}"`;

const TIPOS: Record<string, string> = {
  int: "i",
  double: "d",
  char: "c",
  bool: "b",
  long: "l",
};

export function decorar(nombre: string, parametros: readonly string[]) {
  return `__Z${nombre.length}${nombre}${parametros.map((p) => TIPOS[p]).join("")}`;
}

export const DECORA_C = (nombre: string) => `_${nombre}`;

export type FotoEnlace = FotoFichas;
export type PasoEnlace = PasoTraza<FotoEnlace>;

const NOMBRE_CLASE: Record<Clase, string> = {
  fuerte: "fuerte",
  debil: "débil",
  local: "privado de esta unidad",
};

export const FALLOS_ENLACE = {
  duplicado: {
    id: "duplicado",
    titulo: "El enlazador rechaza el programa",
    norma: "[basic.def.odr]",
  },
  falta: {
    id: "falta",
    titulo: "Falta una definición",
    norma: "[basic.def.odr]",
  },
  odr: {
    id: "odr",
    titulo: "Viola la regla de una definición, y nadie tiene que avisar",
    norma: "[basic.def.odr]",
  },
} as const satisfies Record<string, Fallo>;

function fotoEnlace(
  objetos: readonly Objeto[],
  r: Enlazado | undefined,
  salida: readonly string[],
  extra?: readonly Ficha[],
): FotoEnlace {
  const zona = (o: Objeto) => ({
    id: o.archivo,
    titulo: o.archivo,
    fichas: o.define.map((s): Ficha => {
      const id = `${o.archivo}:${s.nombre}`;
      const gano = r?.elegidos.get(s.nombre)?.archivo === o.archivo;
      const fuera = r?.descartados.some(
        (d) => d.nombre === s.nombre && d.archivo === o.archivo,
      );
      const choca = r?.errores.some(
        (e) => e.tipo === "duplicado" && e.nombre === s.nombre,
      );
      return {
        id,
        titulo: s.nombre,
        lineas: [NOMBRE_CLASE[s.clase]],
        ...(s.valor && { etiqueta: s.valor }),
        ...(r && {
          estado: choca
            ? ("error" as const)
            : s.clase === "local" || gano
              ? ("gana" as const)
              : fuera
                ? ("apagada" as const)
                : ("base" as const),
        }),
      };
    }),
  });
  const resultado: Ficha[] = r
    ? [
        ...r.errores.map((e, k): Ficha => ({
          id: `error-${k}`,
          titulo:
            e.tipo === "duplicado" ? "duplicate symbol" : "Undefined symbols",
          lineas: [e.nombre],
          estado: "error",
        })),
        ...[...r.elegidos].map(([n, e]): Ficha => ({
          id: `prog-${n}`,
          titulo: n,
          lineas: [`de ${e.archivo}`],
          estado: "nueva",
        })),
      ]
    : [];
  return {
    zonas: [
      ...objetos.map(zona),
      {
        id: "prog",
        titulo: "programa",
        fichas: [...resultado, ...(extra ?? [])],
      },
    ],
    enlaces: r
      ? [...r.elegidos].map(([n, e]) => ({
          desde: `${e.archivo}:${n}`,
          hacia: `prog-${n}`,
        }))
      : [],
    salida,
    ...(r?.errores.length && {
      fallo:
        r.errores[0]!.tipo === "duplicado"
          ? FALLOS_ENLACE.duplicado
          : FALLOS_ENLACE.falta,
    }),
  };
}

const op = (l: readonly (readonly [string, string])[]) =>
  l.map(([id, texto]) => ({ id, texto }));

export const CODIGO_UMBRAL = [
  "// a.cpp",
  "inline int umbral() { return 10; }",
  'std::printf("a ve %d, b ve %d\\n", umbral(), umbral_de_b());',
  "// b.cpp",
  "inline int umbral() { return 99; }",
  "int umbral_de_b() { return umbral(); }",
];

const unidadA: Objeto = {
  archivo: "a.o",
  define: [{ nombre: "umbral()", clase: "debil", valor: "devuelve 10" }],
};
const unidadB: Objeto = {
  archivo: "b.o",
  define: [{ nombre: "umbral()", clase: "debil", valor: "devuelve 99" }],
};

export function correrUmbral(orden: "ab" | "ba", optimiza: boolean) {
  const objetos = orden === "ab" ? [unidadA, unidadB] : [unidadB, unidadA];
  const r = enlazar(objetos);
  const elegido = r.elegidos.get("umbral()")!.valor!.replace("devuelve ", "");
  const a = optimiza ? "10" : elegido;
  const b = optimiza ? "99" : elegido;
  return { objetos, r, linea: `a ve ${a}, b ve ${b}` };
}

function pasosUmbral(
  orden: "ab" | "ba",
  optimiza: boolean,
  comando: string,
  explica: string,
): PasoEnlace[] {
  const { objetos, r, linea } = correrUmbral(orden, optimiza);
  const codigo = [`// ${comando}`, ...CODIGO_UMBRAL];
  const opciones = [
    "a ve 10, b ve 10",
    "a ve 10, b ve 99",
    "a ve 99, b ve 99",
  ].map((t) => ({ id: t, texto: `\`${t}\`` }));
  return [
    {
      texto:
        "Cada `.cpp` se compila solo, y sale un archivo objeto con sus símbolos.",
      lineas: [0],
      foto: fotoEnlace(objetos, undefined, []),
      codigo,
    },
    {
      texto: "Corre.",
      lineas: [0],
      foto: fotoEnlace(objetos, undefined, []),
      codigo,
      predice: {
        pregunta: `\`${comando}\`. ¿Qué imprime?`,
        opciones,
        respuesta: linea,
        pista: optimiza
          ? "Con `-O2`, cada unidad expande su propia `umbral` antes de que intervenga el enlazador."
          : "Sin optimizar nadie expande nada, y el enlazador se queda con el primer símbolo débil.",
      },
    },
    {
      texto: explica,
      lineas: [0],
      foto: fotoEnlace(objetos, r, [linea]),
      codigo,
    },
  ];
}

const f = (nombre: string, clase: Clase, valor?: string): Simbolo => ({
  nombre,
  clase,
  ...(valor && { valor }),
});

interface Caso {
  titulo: string;
  objetos: readonly Objeto[];
  texto: string;
}

const CASOS_TABLA: readonly Caso[] = [
  {
    titulo: "un fuerte y ninguno más",
    objetos: [
      { archivo: "a.o", define: [f("f()", "fuerte")] },
      { archivo: "b.o", define: [], pide: ["f()"] },
    ],
    texto: "Un fuerte y ninguno más: lo usa.",
  },
  {
    titulo: "dos fuertes",
    objetos: [
      { archivo: "a.o", define: [f("f()", "fuerte")] },
      { archivo: "b.o", define: [f("f()", "fuerte")] },
    ],
    texto: "Dos fuertes: error.",
  },
  {
    titulo: "varios débiles",
    objetos: [
      { archivo: "a.o", define: [f("f()", "debil", "devuelve 1")] },
      { archivo: "b.o", define: [f("f()", "debil", "devuelve 2")] },
    ],
    texto:
      "Varios débiles: se queda con el primero, **sin comparar nada**. En Linux el mismo fallo de dos fuertes se lee `multiple definition of`.",
  },
  {
    titulo: "un fuerte y un débil",
    objetos: [
      { archivo: "a.o", define: [f("f()", "debil")] },
      { archivo: "b.o", define: [f("f()", "fuerte")] },
    ],
    texto: "Un fuerte y varios débiles: gana el fuerte.",
  },
  {
    titulo: "ninguno, y alguien lo pide",
    objetos: [
      { archivo: "a.o", define: [], pide: ["f()"] },
      { archivo: "b.o", define: [] },
    ],
    texto:
      "Ninguno, y alguien lo pide: error. En Linux se lee `undefined reference to`.",
  },
];

const veredicto = (r: Enlazado) =>
  r.errores.length ? "error" : `${r.elegidos.get("f()")!.archivo}`;

function pasosTabla(): PasoEnlace[] {
  const codigo = [
    "// fuerte: una definición corriente",
    "// débil: una definición que se permite repetir",
    "// el enlazador los trata distinto",
  ];
  return CASOS_TABLA.flatMap((c): PasoEnlace[] => {
    const r = enlazar(c.objetos);
    return [
      {
        texto: "Enlaza.",
        lineas: [2],
        foto: fotoEnlace(c.objetos, undefined, []),
        codigo,
        predice: {
          pregunta: `${c.titulo[0]!.toUpperCase()}${c.titulo.slice(1)}. ¿Qué hace el enlazador?`,
          opciones: op([
            ["a.o", "Usa el de `a.o`"],
            ["b.o", "Usa el de `b.o`"],
            ["error", "Da un error"],
          ]),
          respuesta: veredicto(r),
          pista:
            "Fuertes juntos chocan. Un fuerte gana a los débiles. Entre débiles, el primero.",
        },
      },
      {
        texto: c.texto,
        lineas: [2],
        foto: fotoEnlace(c.objetos, r, []),
        codigo,
      },
    ];
  });
}

export type Marca = "nada" | "inline" | "anonimo";

const CABECERA: Record<Marca, readonly string[]> = {
  nada: ["int doble(int x) { return 2 * x; }"],
  inline: ["inline int doble(int x) { return 2 * x; }"],
  anonimo: ["namespace {", "int doble(int x) { return 2 * x; }", "}"],
};

const CLASE_DE: Record<Marca, Clase> = {
  nada: "fuerte",
  inline: "debil",
  anonimo: "local",
};

function unidades(marca: Marca): Objeto[] {
  const s = f("doble(int)", CLASE_DE[marca]);
  return [
    { archivo: "a.o", define: [s], pide: ["doble(int)"] },
    { archivo: "b.o", define: [s], pide: ["doble(int)"] },
  ];
}

const codigoCabecera = (marca: Marca) => [
  "// util.hpp, que incluyen a.cpp y b.cpp",
  "#pragma once",
  ...CABECERA[marca],
];

function pasosCabecera(
  marca: Marca,
  q: Pick<
    NonNullable<PasoEnlace["predice"]>,
    "pregunta" | "opciones" | "pista"
  >,
  respuesta: (r: Enlazado) => string,
  cierre: string,
): PasoEnlace[] {
  const o = unidades(marca);
  const r = enlazar(o);
  const codigo = codigoCabecera(marca);
  return [
    {
      texto: "Cada `.cpp` trae la cabecera y se compila solo.",
      lineas: [0],
      foto: fotoEnlace(o, undefined, []),
      codigo,
    },
    {
      texto: "Enlaza.",
      lineas: [0],
      foto: fotoEnlace(o, undefined, []),
      codigo,
      predice: { ...q, respuesta: respuesta(r) },
    },
    { texto: cierre, lineas: [1], foto: fotoEnlace(o, r, []), codigo },
  ];
}

export const CODIGO_CUENTA = [
  "// u.hpp, que incluyen d.cpp y e.cpp",
  "inline int con_inline() { static int n = 0; return ++n; }",
  "static int con_static() { static int n = 0; return ++n; }",
  "// d.cpp llama una vez a cada una",
  "// e.cpp imprime la siguiente llamada a cada una",
];

export function correrCuenta() {
  const compartido = { n: 0 };
  const propio = { d: 0, e: 0 };
  compartido.n += 1;
  propio.d += 1;
  compartido.n += 1;
  propio.e += 1;
  return { linea: `${compartido.n} ${propio.e}`, compartido, propio };
}

function pasosCuenta(): PasoEnlace[] {
  const r = correrCuenta();
  const foto = (
    n: number,
    d: number,
    e: number,
    salida: readonly string[],
  ): FotoEnlace => ({
    zonas: [
      {
        id: "d",
        titulo: "d.o",
        fichas: [
          {
            id: "sd",
            titulo: "con_static()",
            lineas: ["privado de esta unidad"],
            etiqueta: `n = ${d}`,
          },
        ],
      },
      {
        id: "c",
        titulo: "una sola en el programa",
        fichas: [
          {
            id: "i",
            titulo: "con_inline()",
            lineas: ["débil"],
            etiqueta: `n = ${n}`,
            estado: "gana",
          },
        ],
      },
      {
        id: "e",
        titulo: "e.o",
        fichas: [
          {
            id: "se",
            titulo: "con_static()",
            lineas: ["privado de esta unidad"],
            etiqueta: `n = ${e}`,
          },
        ],
      },
    ],
    salida,
  });
  return [
    {
      texto: "`d.cpp` llama una vez a cada una.",
      lineas: [3],
      foto: foto(1, 1, 0, []),
      codigo: CODIGO_CUENTA,
    },
    {
      texto: "Corre `e.cpp`.",
      lineas: [4],
      foto: foto(1, 1, 0, []),
      codigo: CODIGO_CUENTA,
      predice: {
        pregunta: "¿Qué imprime `e.cpp`?",
        opciones: op([
          ["2 1", "`2 1`"],
          ["2 2", "`2 2`"],
          ["1 1", "`1 1`"],
        ]),
        respuesta: r.linea,
        pista: "¿Cuántas funciones `con_static` hay en el programa?",
      },
    },
    {
      texto:
        "Con `inline` hay una función y un `n`. Con `static` hay dos funciones y dos `n`. Y una función `static` en una cabecera se repite en el binario por cada unidad.",
      lineas: [4],
      foto: foto(r.compartido.n, r.propio.d, r.propio.e, [r.linea]),
      codigo: CODIGO_CUENTA,
    },
  ];
}

export const FIRMAS = [
  { id: "int", texto: "void dibuja(int)" },
  { id: "double", texto: "void dibuja(double)" },
  { id: "c", texto: 'extern "C" void hola()' },
] as const;

export type IdFirma = (typeof FIRMAS)[number]["id"];

export const simboloDe = (id: IdFirma) =>
  id === "c" ? DECORA_C("hola") : decorar("dibuja", [id]);

function fotoDecorar(id: IdFirma, abierto: boolean): FotoEnlace {
  const firma = FIRMAS.find((x) => x.id === id)!.texto;
  return {
    zonas: [
      {
        id: "cpp",
        titulo: "lo que escribes",
        fichas: [{ id: "c", titulo: firma }],
      },
      {
        id: "nm",
        titulo: "lo que ve el enlazador",
        fichas: [
          {
            id: "s",
            titulo: abierto ? simboloDe(id) : "?",
            ...(abierto && { estado: "nueva" as const }),
          },
        ],
      },
    ],
  };
}

export function pasoDecorar(id: IdFirma): PasoEnlace {
  return {
    texto:
      id === "c"
        ? '`extern "C"` pide no decorar: es lo que permite que C llame a C++, y al revés.'
        : `\`nm\` muestra \`${simboloDe(id)}\`. La última letra es el tipo del parámetro.`,
    lineas: [],
    foto: fotoDecorar(id, true),
    codigo: ["// nm a.o"],
  };
}

function pasosDecorar(): PasoEnlace[] {
  const codigo = [
    "void dibuja(int) {}",
    "void dibuja(double) {}",
    'extern "C" void hola() {}',
  ];
  return [
    { ...pasoDecorar("int"), codigo, lineas: [0] },
    {
      texto: "Mira.",
      lineas: [1],
      foto: fotoDecorar("double", false),
      codigo,
      predice: {
        pregunta: "`i` es `int`. ¿Qué símbolo sale para `dibuja(double)`?",
        opciones: op([
          ["__Z6dibujad", "`__Z6dibujad`"],
          ["__Z6dibujai", "`__Z6dibujai`"],
          ["_dibuja", "`_dibuja`"],
        ]),
        respuesta: simboloDe("double"),
        pista: "Debe ser un nombre distinto, y los tipos van cifrados en él.",
      },
    },
    { ...pasoDecorar("double"), codigo, lineas: [1] },
    { ...pasoDecorar("c"), codigo, lineas: [2] },
  ];
}

function pasosPlantilla(): PasoEnlace[] {
  const nombre = "__Z5dobleIiET_S0_";
  const o: Objeto[] = [
    { archivo: "i.o", define: [f(nombre, "debil")] },
    { archivo: "j.o", define: [f(nombre, "debil")] },
  ];
  const r = enlazar(o);
  const codigo = [
    "template <typename T>",
    "T doble(T x) { return 2 * x; }",
    "// i.cpp y j.cpp usan doble<int>",
  ];
  return [
    {
      texto:
        "Una plantilla se instancia en cada unidad que la usa. `nm -m` marca las dos copias `weak external`.",
      lineas: [2],
      foto: fotoEnlace(o, undefined, []),
      codigo,
    },
    {
      texto: "Enlaza.",
      lineas: [2],
      foto: fotoEnlace(o, undefined, []),
      codigo,
      predice: {
        pregunta: "Dos definiciones del mismo símbolo. ¿Da error?",
        opciones: op([
          ["no", "No: son débiles"],
          ["si", "Sí: `duplicate symbol`"],
        ]),
        respuesta: r.errores.length ? "si" : "no",
        pista: "**Débil** es la palabra importante.",
      },
    },
    {
      texto:
        "Se queda con una y descarta la otra. Por eso una plantilla no puede vivir en un `.cpp`: quien la usa necesita ver su cuerpo.",
      lineas: [2],
      foto: fotoEnlace(o, r, []),
      codigo,
    },
  ];
}

function pasosConstante(): PasoEnlace[] {
  const mala: Objeto[] = [
    { archivo: "a.o", define: [f("limite", "fuerte")] },
    { archivo: "b.o", define: [f("limite", "fuerte")] },
  ];
  const buena: Objeto[] = [
    { archivo: "a.o", define: [f("limite", "local")] },
    { archivo: "b.o", define: [f("limite", "local")] },
  ];
  const r = enlazar(buena);
  const conConst = ["// limite.hpp", "const int limite = 10;"];
  return [
    {
      texto: "`int limite = 10;` en una cabecera: dos símbolos fuertes.",
      lineas: [],
      foto: fotoEnlace(mala, enlazar(mala), []),
      codigo: ["// limite.hpp", "int limite = 10;"],
    },
    {
      texto: "Agrega `const`.",
      lineas: [1],
      foto: fotoEnlace(buena, undefined, []),
      codigo: conConst,
      predice: {
        pregunta: "Con `const`, ¿sigue el `duplicate symbol`?",
        opciones: op([
          ["no", "No"],
          ["si", "Sí"],
        ]),
        respuesta: r.errores.length ? "si" : "no",
        pista:
          "En C++, una variable `const` de espacio de nombres tiene enlace interno por defecto.",
      },
    },
    {
      texto: "Enlaza: cada unidad tiene la suya. En C sí chocaría.",
      lineas: [1],
      foto: fotoEnlace(buena, r, ["20"]),
      codigo: conConst,
    },
  ];
}

interface Pieza {
  texto: string;
  va: "hpp" | "cpp";
  porque: string;
}

export const PIEZAS: readonly Pieza[] = [
  {
    texto: "declaración de una función",
    va: "hpp",
    porque: "Todos deben conocerla.",
  },
  {
    texto: "definición corriente",
    va: "cpp",
    porque: "Una sola en el programa.",
  },
  {
    texto: "función pequeña, con inline",
    va: "hpp",
    porque: "`inline` permite repetirla.",
  },
  { texto: "clase", va: "hpp", porque: "Hace falta verla completa." },
  {
    texto: "método largo, Clase::metodo",
    va: "cpp",
    porque: "No se repite, y no recompila a nadie.",
  },
  { texto: "plantilla", va: "hpp", porque: "Se instancia donde se usa." },
  {
    texto: "constante, inline constexpr",
    va: "hpp",
    porque: "Una sola, y conocida al compilar.",
  },
  {
    texto: "lo privado de un archivo",
    va: "cpp",
    porque: "En un espacio anónimo: no compite con nadie.",
  },
];

function pasosReparto(): PasoEnlace[] {
  const codigo = [
    "// ¿debe existir una sola entidad en el programa?",
    "// ¿debe verse en varias unidades?",
  ];
  const puestas: Pieza[] = [];
  const foto = (p: Pieza | undefined): FotoEnlace => {
    const de = (v: "hpp" | "cpp") =>
      puestas
        .filter((x) => x.va === v)
        .map((x) => ({ id: x.texto, titulo: x.texto }));
    return {
      zonas: [
        {
          id: "ahora",
          titulo: "qué es",
          fichas: p
            ? [{ id: p.texto, titulo: p.texto, estado: "nueva" as const }]
            : [],
        },
        { id: "hpp", titulo: "cabecera, .hpp", fichas: de("hpp") },
        { id: "cpp", titulo: "fuente, .cpp", fichas: de("cpp") },
      ],
    };
  };
  return PIEZAS.flatMap((p): PasoEnlace[] => {
    const antes: PasoEnlace = {
      texto: "Mira.",
      lineas: [0, 1],
      foto: foto(p),
      codigo,
      predice: {
        pregunta: `${p.texto[0]!.toUpperCase()}${p.texto.slice(1)}. ¿Dónde va?`,
        opciones: op([
          ["hpp", "`.hpp`"],
          ["cpp", "`.cpp`"],
        ]),
        respuesta: p.va,
        pista:
          "Pregúntate cuántas unidades la verán y cuántas entidades quieres.",
      },
    };
    puestas.push(p);
    return [
      antes,
      { texto: p.porque, lineas: [0, 1], foto: foto(undefined), codigo },
    ];
  });
}

interface Campo {
  nombre: string;
  bytes: number;
}

export function disponer(campos: readonly Campo[]) {
  let k = 0;
  let mayor = 1;
  const salida: { nombre: string; desde: number; bytes: number }[] = [];
  for (const c of campos) {
    k = Math.ceil(k / c.bytes) * c.bytes;
    salida.push({ nombre: c.nombre, desde: k, bytes: c.bytes });
    k += c.bytes;
    mayor = Math.max(mayor, c.bytes);
  }
  return { campos: salida, tamano: Math.ceil(k / mayor) * mayor };
}

export const PUNTO_A = disponer([
  { nombre: "x", bytes: 4 },
  { nombre: "y", bytes: 4 },
]);
export const PUNTO_B = disponer([
  { nombre: "z", bytes: 8 },
  { nombre: "x", bytes: 4 },
  { nombre: "y", bytes: 4 },
]);

const TOTAL = PUNTO_B.tamano;

function tiraObjeto(c: Cinta) {
  const celdas = Array.from({ length: TOTAL }, (_, k) => {
    const campo = PUNTO_A.campos.find(
      (x) => k >= x.desde && k < x.desde + x.bytes,
    );
    return campo ? campo.nombre : "?";
  });
  c.tira("p", "los bytes del Punto de main", celdas, false);
  c.pintar(
    "p",
    Object.fromEntries(
      celdas.map((v, k) => [k, v === "?" ? "fuera" : "queda"]),
    ),
  );
}

function pasosPunto(): PasoCeldas[] {
  const c = new Cinta();
  const codigo = [
    "// a.cpp",
    "struct Punto { int x; int y; };",
    "// b.cpp",
    "struct Punto { long z; int x; int y; };",
    "int leer_b(const Punto& p) { return p.y; }",
  ];
  const paso = (
    t: string,
    l: number[],
    extra?: Partial<PasoCeldas>,
  ): PasoCeldas => ({
    texto: t,
    lineas: l,
    foto: c.foto(),
    codigo,
    ...extra,
  });
  tiraObjeto(c);
  c.cuenta("sizeof en a", PUNTO_A.tamano);
  const yA = PUNTO_A.campos[1]!.desde;
  const yB = PUNTO_B.campos[2]!.desde;
  c.marca("p", "y para a", yA);
  const pasos: PasoCeldas[] = [
    paso(
      `\`main\`, en \`a.cpp\`, crea un \`Punto\` de ${PUNTO_A.tamano} bytes con \`x = 1\`, \`y = 2\`.`,
      [1],
    ),
    paso("Mira.", [4], {
      predice: {
        pregunta:
          "`leer_b` se compiló con el otro `Punto`. ¿En qué byte busca `y`?",
        opciones: op([
          ["4", "En el 4"],
          ["12", "En el 12"],
        ]),
        respuesta: String(yB),
        pista: "`b.cpp` ve un `long` de 8 bytes y un `int` antes de `y`.",
      },
    }),
  ];
  c.marca("p", "y para b", yB, true);
  c.cuenta("sizeof en b", PUNTO_B.tamano);
  pasos.push(
    paso(
      "Lee fuera del objeto. Los nombres de los símbolos coinciden: la decoración incluye `Punto`, no su forma. Compila y enlaza sin aviso.",
      [4],
    ),
  );
  c.salida = ["sizeof en a: 8, b lee: 1"];
  pasos.push(
    paso(
      "En un Mac imprimió 1, que no tiene nada que ver con `y`. Lo que aparezca depende de lo que haya en la pila.",
      [4],
    ),
  );
  return pasos;
}

function pasosRegistro(): PasoCeldas[] {
  const codigo = [
    "// registro.hpp",
    "struct Registro {",
    "    int id;",
    "#ifndef NDEBUG",
    "    int comprobacion;",
    "#endif",
    "};",
  ];
  const con = disponer([
    { nombre: "id", bytes: 4 },
    { nombre: "comprobacion", bytes: 4 },
  ]);
  const sin = disponer([{ nombre: "id", bytes: 4 }]);
  const c = new Cinta();
  c.tira(
    "t",
    "tu programa, sin -DNDEBUG",
    con.campos.map((x) => (x.nombre === "id" ? "id" : "comp")),
    false,
  );
  c.tira(
    "b",
    "la biblioteca, con -DNDEBUG",
    sin.campos.map((x) => x.nombre),
    false,
  );
  c.cuenta("sizeof en tu programa", con.tamano);
  c.cuenta("sizeof en la biblioteca", sin.tamano);
  return [
    {
      texto:
        "Esto no suele pasar con dos clases a mano, sino así: la misma cabecera y dos banderas. Dos tamaños, y ningún aviso.",
      lineas: [3, 4],
      foto: c.foto(),
      codigo,
    },
    {
      texto:
        "Todo el programa debe compilarse con las mismas macros que afecten a una cabecera.",
      lineas: [3],
      foto: c.foto(),
      codigo,
      predice: {
        pregunta:
          "Una biblioteca compilada con `-DNDEBUG` y tu programa sin él. ¿Quién avisa?",
        opciones: op([
          ["nadie", "Nadie"],
          ["enlazador", "El enlazador"],
          ["compilador", "El compilador"],
        ]),
        respuesta: enlazar([
          { archivo: "a.o", define: [f("usar(Registro)", "fuerte")] },
          { archivo: "b.o", define: [], pide: ["usar(Registro)"] },
        ]).errores.length
          ? "enlazador"
          : "nadie",
        pista: "El nombre decorado lleva `Registro`, no su forma.",
      },
    },
  ];
}

export const CAPITULOS_CELDAS_ODR = {
  punto: pasosPunto,
  registro: pasosRegistro,
};

export const VARIABLE_REAL = {
  duplicado: "duplicate symbol '_total' in:",
  debil: "(__DATA,__data) weak external _total",
  salida: "total 2",
};

function pasosVariable(): PasoEnlace[] {
  const con = (clase: Clase): Objeto[] => [
    { archivo: "a.o", define: [f("total", clase)] },
    { archivo: "b.o", define: [f("total", clase)] },
  ];
  const mala = con("fuerte");
  const buena = con("debil");
  const codigoMalo = ["// total.hpp", "#pragma once", "int total = 0;"];
  const codigoBueno = [
    "// total.hpp",
    "#pragma once",
    "inline int total = 0;              // una sola variable en todo el programa",
    "inline constexpr int limite = 64;  // constante de cabecera, sin duda",
  ];
  const r = enlazar(buena);
  return [
    {
      texto: "`int total = 0;` en una cabecera que incluyen dos unidades.",
      lineas: [2],
      foto: fotoEnlace(mala, enlazar(mala), [VARIABLE_REAL.duplicado]),
      codigo: codigoMalo,
    },
    {
      texto: "Enlaza.",
      lineas: [2],
      foto: fotoEnlace(buena, undefined, []),
      codigo: codigoBueno,
      predice: {
        pregunta:
          "Desde C++17, `inline` vale para variables. Si cada unidad suma 1, ¿qué imprime `total`?",
        opciones: op([
          ["2", "2: es una sola variable"],
          ["1", "1: cada unidad tiene la suya"],
        ]),
        respuesta: r.descartados.length ? "2" : "1",
        pista: "`inline` hace débil al símbolo, y el enlazador se queda uno.",
      },
    },
    {
      texto: "`nm -m` lo marca `weak external`: una sola `total`, y vale 2.",
      lineas: [2],
      foto: fotoEnlace(buena, r, [VARIABLE_REAL.salida]),
      codigo: codigoBueno,
    },
  ];
}

export const NIVELES_REAL = {
  unidad: "error: redefinition of 'doble'",
  fuerte: "duplicate symbol 'doble(int)' in:",
  debil: "2 2",
};

function pasosNiveles(): Capitulo {
  const m = new Mesa([
    ["compilador", "Lo ve el compilador"],
    ["enlazador", "Lo ve el enlazador"],
    ["nadie", "No lo ve nadie"],
  ]);
  const quien = op([
    ["compilador", "El compilador"],
    ["enlazador", "El enlazador"],
    ["nadie", "Nadie"],
  ]);
  const nivel = (
    linea: number,
    id: string,
    pregunta: string,
    pista: string,
    zona: string,
    titulo: string,
    salida: string,
    texto: string,
  ) => {
    m.g.pregunta(linea, {
      pregunta,
      opciones: quien,
      respuesta: () => m.zonaDe(id),
      pista,
      acierto: "Compila y enlaza.",
    });
    m.g.paso(
      linea,
      () => {
        m.poner(zona, { id, titulo, etiqueta: "real" });
        m.salida = [salida];
      },
      texto,
    );
  };
  nivel(
    1,
    "uno",
    "Dos definiciones de `doble` en un mismo `.cpp`. ¿Quién lo detecta?",
    "Las dos están en la misma unidad.",
    "compilador",
    "dentro de una unidad",
    NIVELES_REAL.unidad,
    "**Dentro de una unidad:** como mucho una definición de cada variable, función, clase, plantilla o enumeración. Puede haber muchas declaraciones.",
  );
  nivel(
    4,
    "dos",
    "`doble` definida en dos `.cpp`, sin `inline`. ¿Quién lo detecta?",
    "Cada `.cpp` compila solo. Después, dos símbolos fuertes.",
    "enlazador",
    "en todo el programa",
    NIVELES_REAL.fuerte,
    "**En todo el programa:** exactamente una definición de cada función o variable no `inline` que se use.",
  );
  nivel(
    7,
    "tres",
    "`inline int doble`, con cuerpos distintos en dos `.cpp`. ¿Quién lo detecta?",
    "El enlazador se queda con una débil sin comparar.",
    "nadie",
    "inline y plantillas",
    NIVELES_REAL.debil,
    "**Clases, funciones y variables `inline`, y plantillas:** una definición por unidad que las necesite, y todas **idénticas**. Imprimió `2 2`: la de 3 se perdió sin aviso.",
  );
  m.g.paso(
    7,
    () => {},
    "Idénticas significa la misma secuencia de tokens, y que los nombres signifiquen lo mismo. Si se rompe, el programa está mal formado y **no se requiere diagnóstico**: su comportamiento es indefinido.",
  );
  return m.capitulo([
    "// unidad.cpp",
    "int doble(int x) { return 2 * x; }",
    "int doble(int x) { return 2 * x; }",
    "// fuerte-a.cpp",
    "int doble(int x) { return 2 * x; }",
    "// fuerte-b.cpp",
    "int doble(int x) { return 3 * x; }",
    "// debil-a.cpp",
    "inline int doble(int x) { return 2 * x; }",
    "// debil-b.cpp",
    "inline int doble(int x) { return 3 * x; }",
  ]);
}

export const EXTERN_REAL = {
  sin: { copias: 3, bytes: 896 },
  con: { copias: 0, bytes: 832 },
};

const LEE = "Tabla<int>::lee()";

function pasosExtern(): PasoEnlace[] {
  const sin: Objeto[] = ["a.o", "b.o", "c.o"].map((archivo) => ({
    archivo,
    define: [f(LEE, "debil")],
  }));
  const con: Objeto[] = [
    ...["a.o", "b.o", "c.o"].map((archivo) => ({
      archivo,
      define: [],
      pide: [LEE],
    })),
    { archivo: "una.o", define: [f(LEE, "debil")] },
  ];
  const codigo = [
    "// en la cabecera",
    "extern template struct Tabla<int>;",
    "// en un solo .cpp",
    "template struct Tabla<int>;",
  ];
  const rSin = enlazar(sin);
  const rCon = enlazar(con);
  return [
    {
      texto: `Tres \`.cpp\` usan \`Tabla<int>\`. Cada uno la instancia, y su \`.o\` pesa ${EXTERN_REAL.sin.bytes} bytes.`,
      lineas: [],
      foto: fotoEnlace(sin, undefined, []),
      codigo,
    },
    {
      texto: "Enlaza.",
      lineas: [],
      foto: fotoEnlace(sin, undefined, []),
      codigo,
      predice: {
        pregunta: "¿Cuántas de esas tres copias llegan al programa?",
        opciones: op([
          ["una", "Una: las otras se tiran"],
          ["tres", "Las tres"],
        ]),
        respuesta: rSin.descartados.length === 2 ? "una" : "tres",
        pista: "Son débiles, y el enlazador se queda con una.",
      },
    },
    {
      texto:
        "Se compilaron tres veces y se tiró el trabajo de dos. Con cien archivos, noventa y nueve.",
      lineas: [],
      foto: fotoEnlace(sin, rSin, []),
      codigo,
    },
    {
      texto: `\`extern template\` (C++11) dice: «no la instancies aquí, que una unidad ya lo hace». Cada \`.o\` baja a ${EXTERN_REAL.con.bytes} bytes y solo pide el símbolo.`,
      lineas: [1, 3],
      foto: fotoEnlace(con, rCon, []),
      codigo,
    },
  ];
}

export const CAPITULOS_ENLACE = {
  variable: pasosVariable,
  niveles: () => {
    const { pasos, codigo } = pasosNiveles();
    return pasos.map((p) => ({ ...p, codigo }));
  },
  extern: pasosExtern,
  umbral: () =>
    pasosUmbral(
      "ab",
      false,
      "clang++ -O0 a.cpp b.cpp",
      "Las dos son `inline`, luego débiles. Nadie expande nada, y el enlazador se queda con la primera: 10 en los dos sitios.",
    ),
  "umbral-o2": () =>
    pasosUmbral(
      "ab",
      true,
      "clang++ -O2 a.cpp b.cpp",
      "Cada unidad expandió su propia versión antes de enlazar, y cada una ve la suya.",
    ),
  "umbral-orden": () =>
    pasosUmbral(
      "ba",
      false,
      "clang++ -O0 b.cpp a.cpp",
      "Cambió el orden de los archivos: la primera débil es ahora la de `b`. Ninguna de las tres salidas está garantizada.",
    ),
  decorar: pasosDecorar,
  plantilla: pasosPlantilla,
  tabla: pasosTabla,
  cabecera: () =>
    pasosCabecera(
      "nada",
      {
        pregunta:
          "`a.cpp` y `b.cpp` incluyen `util.hpp`, y lleva `#pragma once`. ¿Qué pasa?",
        opciones: op([
          ["error", "`duplicate symbol` al enlazar"],
          ["ok", "Enlaza: `#pragma once` lo evita"],
        ]),
        pista:
          "`#pragma once` evita repetir dentro de **una** unidad. Aquí hay dos.",
      },
      (r) => (r.errores.length ? "error" : "ok"),
      "Dos símbolos fuertes. `#pragma once`, igual que las guardas `#ifndef`, actúa dentro de cada unidad, y cada una compila sola.",
    ),
  inline: () =>
    pasosCabecera(
      "inline",
      {
        pregunta: "Con `inline` delante, ¿qué hay en el programa?",
        opciones: op([
          ["una", "Una sola función"],
          ["dos", "Dos funciones"],
        ]),
        pista:
          "`inline` dice: esta definición puede repetirse, y prometo que todas son iguales.",
      },
      (r) => (r.descartados.length ? "una" : "dos"),
      "`inline` no ordena expandir: eso lo decide el optimizador. El símbolo pasa a débil, y `nm -m` lo marca `weak external`.",
    ),
  anonimo: () =>
    pasosCabecera(
      "anonimo",
      {
        pregunta: "En un espacio de nombres anónimo, ¿qué hay en el programa?",
        opciones: op([
          ["dos", "Dos funciones privadas"],
          ["una", "Una función compartida"],
        ]),
        pista:
          "El **enlace interno** hace que el símbolo no salga de su unidad.",
      },
      (r) => (r.elegidos.size === 0 ? "dos" : "una"),
      "`nm -m` lo marca `non-external`. `static` delante de la función hace lo mismo. Cada unidad recibe la suya, y no hay conflicto.",
    ),
  cuenta: pasosCuenta,
  constante: pasosConstante,
  reparto: pasosReparto,
};

export type CapituloEnlace = keyof typeof CAPITULOS_ENLACE;

export const CODIGO_TABLA = [
  "// tabla.hpp, que incluyen a.cpp y b.cpp",
  "#pragma once",
  "int capacidad = 64;",
  "int hash(int k) { return k * 31; }",
  "class Tabla {",
  "public:",
  "    int indice(int k) const { return hash(k) % capacidad; }",
  "    void limpiar();",
  "};",
  "void Tabla::limpiar() { /* ... */ }",
];

export type Arreglo = "nada" | "inline" | "static";
export type ArregloMetodo = "nada" | "inline" | "cpp";

export interface Reparacion {
  capacidad: Arreglo;
  hash: Arreglo;
  limpiar: ArregloMetodo;
}

const CLASE_ARREGLO: Record<Arreglo, Clase> = {
  nada: "fuerte",
  inline: "debil",
  static: "local",
};

export function objetosTabla(o: Reparacion): Objeto[] {
  const metodo: Simbolo[] =
    o.limpiar === "cpp"
      ? []
      : [f("Tabla::limpiar()", o.limpiar === "inline" ? "debil" : "fuerte")];
  const comun = [
    f("capacidad", CLASE_ARREGLO[o.capacidad]),
    f("hash(int)", CLASE_ARREGLO[o.hash]),
    f("Tabla::indice", "debil"),
    ...metodo,
  ];
  const objetos: Objeto[] = [
    { archivo: "a.o", define: comun },
    { archivo: "b.o", define: comun },
  ];
  if (o.limpiar === "cpp")
    objetos.push({
      archivo: "tabla.o",
      define: [f("Tabla::limpiar()", "fuerte")],
    });
  return objetos;
}

export function reparar(o: Reparacion) {
  const objetos = objetosTabla(o);
  const r = enlazar(objetos);
  const logros: string[] = [];
  if (r.errores.length === 3) logros.push("tres");
  if (!r.errores.length) logros.push("enlaza");
  if (!r.errores.length && o.capacidad === "inline")
    logros.push("una-capacidad");
  if (!r.errores.length && o.limpiar === "cpp") logros.push("al-cpp");
  const texto = r.errores.length
    ? `${r.errores.length} ${r.errores.length === 1 ? "error" : "errores"}: ${r.errores.map((e) => `\`${e.nombre}\``).join(", ")}.`
    : o.capacidad === "static"
      ? "Enlaza, y cada unidad tiene su propia `capacidad`. Si quieres una sola, es `inline`."
      : "Enlaza.";
  const paso: PasoEnlace = {
    texto,
    lineas: [],
    foto: fotoEnlace(objetos, r, []),
    codigo: CODIGO_TABLA,
  };
  return { pasos: [paso], logros, errores: r.errores };
}
