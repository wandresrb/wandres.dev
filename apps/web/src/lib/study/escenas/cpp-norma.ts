import { Mesa, opciones, type Capitulo } from "./cpp-mesa";

export const FECHA = "31 de octubre de 2026";

export interface Etapa {
  id: string;
  titulo: string;
  dice: string;
}

export const ETAPAS: readonly Etapa[] = [
  { id: "propuesta", titulo: "Propuesta", dice: "un documento público" },
  { id: "trabajo", titulo: "Borrador de trabajo", dice: "cambia sin parar" },
  { id: "cd", titulo: "Borrador de comité", dice: "los países comentan" },
  { id: "cierre", titulo: "Cierre técnico", dice: "el comité responde" },
  { id: "dis", titulo: "DIS", dice: "los países votan" },
  { id: "iso", titulo: "Norma ISO", dice: "publicada" },
];

class Camino {
  private k = -1;
  constructor(private m: Mesa) {
    for (const e of ETAPAS)
      m.poner("falta", {
        id: e.id,
        titulo: e.titulo,
        lineas: [e.dice],
        estado: "apagada",
      });
  }
  avanzar() {
    if (this.k >= 0)
      this.m.mover(ETAPAS[this.k]!.id, "paso", { estado: "base" });
    this.k += 1;
    this.m.mover(ETAPAS[this.k]!.id, "ahora", { estado: "nueva" });
    return this.k;
  }
}

function camino(): Capitulo {
  const m = new Mesa([
    ["paso", "Ya pasó"],
    ["ahora", "Ahora"],
    ["falta", "Falta"],
  ]);
  const c = new Camino(m);
  const codigo = ETAPAS.map((e) => e.titulo);
  m.g.paso(
    [],
    () => {},
    "C++ lo define un comité internacional, el grupo de trabajo 21 de un subcomité de ISO, que todos llaman **WG21**. Su resultado es un documento, no un programa: cada compilador lo implementa por su cuenta.",
  );
  m.g.paso(
    0,
    () => void c.avanzar(),
    "Todo empieza con una **propuesta**, un documento público con un número. En `P2996R13`, la P dice que es una propuesta y R13, que va por su decimotercera revisión. Se leen en `open-std.org`.",
  );
  m.g.paso(
    1,
    () => void c.avanzar(),
    "Unos grupos discuten el diseño: EWG el lenguaje y LEWG la biblioteca. Otros revisan la redacción exacta: CWG y LWG. Si la aprueban, entra al **borrador de trabajo**, que se lee hoy en `eel.is/c++draft`.",
  );
  m.g.pregunta(1, {
    pregunta:
      "Cada tres años, lo que esté listo sale. Si una propuesta no llegó a tiempo, ¿qué pasa?",
    opciones: opciones([
      ["espera", "Espera a la versión siguiente"],
      ["retrasa", "Toda la versión la espera"],
    ]),
    respuesta: () => "espera",
    pista: "La versión tiene hora de salida.",
    acierto:
      "Se le llama modelo de tren: sale a su hora, y lo que no llegó espera al siguiente. C++29 ya tiene calendario.",
  });
  m.g.paso(
    2,
    () => void c.avanzar(),
    "Cerca del final, ese borrador se convierte en **borrador de comité** (CD), y los países miembros de ISO lo comentan.",
  );
  m.g.paso(
    3,
    () => void c.avanzar(),
    "El comité responde a los comentarios y cierra el trabajo técnico.",
  );
  m.g.pregunta(4, {
    pregunta: "Lo que sigue es el DIS. ¿Qué hacen los países con él?",
    opciones: opciones([
      ["votan", "Lo votan"],
      ["comentan", "Lo comentan, y el comité lo edita"],
    ]),
    respuesta: () => "votan",
    pista: "Comentar ya fue la etapa anterior.",
    acierto:
      "**DIS** significa Draft International Standard: borrador de norma internacional.",
  });
  m.g.paso(
    4,
    () => void c.avanzar(),
    "Ahí estaba C++26 a octubre de 2026. Un borrador de norma no es todavía una norma.",
  );
  m.g.paso(
    5,
    () => void c.avanzar(),
    "Si se aprueba sin cambios técnicos, puede pasar directo a publicarse. Si se rechaza, el proyecto no sigue por sí solo: alguien debe decidir cómo continúa.",
  );
  return m.capitulo(codigo);
}

export function resultadoDis(v: {
  aFavor: number;
  miembros: number;
  enContra: number;
  votos: number;
}) {
  const llega = v.aFavor * 3 >= v.miembros * 2;
  const pasable = v.enContra * 4 <= v.votos;
  return { llega, pasable, aprueba: llega && pasable };
}

const pct = (a: number, b: number) => `${Math.round((a / b) * 100)} %`;

export const VOTO_ANUNCIADO = {
  aFavor: 12,
  miembros: 20,
  enContra: 9,
  votos: 22,
};

function fichasVoto(m: Mesa, v: typeof VOTO_ANUNCIADO) {
  const r = resultadoDis(v);
  m.poner("favor", {
    id: "favor",
    titulo: `${v.aFavor} de ${v.miembros}: ${pct(v.aFavor, v.miembros)}`,
    lineas: ["hacen falta dos tercios"],
    estado: r.llega ? "gana" : "error",
    etiqueta: r.llega ? "llega" : "no llega",
  });
  m.poner("contra", {
    id: "contra",
    titulo: `${v.enContra} de ${v.votos}: ${pct(v.enContra, v.votos)}`,
    lineas: ["el tope es una cuarta parte"],
    estado: r.pasable ? "gana" : "error",
    etiqueta: r.pasable ? "dentro del tope" : "pasa del tope",
  });
}

function voto(): Capitulo {
  const m = new Mesa([
    ["favor", "A favor"],
    ["contra", "En contra"],
    ["salidas", "Qué queda"],
  ]);
  const r = resultadoDis(VOTO_ANUNCIADO);
  const codigo = [
    "marzo 2026: Croydon cierra el trabajo técnico",
    "22 o 23 de octubre 2026: cierra el voto del DIS",
    "16 al 21 de noviembre 2026: reunión en Búzios",
  ];
  m.g.paso(
    0,
    () => {},
    `Esto es a ${FECHA}, y va a cambiar. La norma vigente sigue siendo C++23, publicada como ISO/IEC 14882:2024. En marzo de 2026, en Croydon, el comité revisó 411 comentarios y votó enviar el DIS: 114 a favor, 12 en contra y 3 abstenciones.`,
  );
  m.g.paso(
    1,
    () => {},
    "Ese DIS estuvo en votación doce semanas. Para aprobarse hacen falta dos tercios de los miembros con derecho a voto, y que no más de una cuarta parte del total sea en contra.",
  );
  m.g.pregunta(1, {
    pregunta:
      "Lo anunciado: 12 de 20 a favor y 9 de 22 en contra. ¿Se aprueba?",
    opciones: opciones([
      ["no", "No"],
      ["si", "Sí"],
    ]),
    respuesta: () => (r.aprueba ? "si" : "no"),
    pista: "Dos tercios de 20 son más de 13.",
    acierto:
      "Fue **desaprobado**. Lo anunció Robert Seacord y Mateusz Pusz publicó las cifras. El resultado oficial no es público: son cifras anunciadas, no un documento de ISO.",
  });
  m.g.paso(
    1,
    () => fichasVoto(m, VOTO_ANUNCIADO),
    "Ninguna de las dos condiciones se cumple.",
  );
  m.g.pregunta(2, {
    pregunta: "Con ese resultado, ¿qué pasa con las características?",
    opciones: opciones([
      ["documento", "Siguen: lo que no se puede publicar así es el documento"],
      ["desaparecen", "Desaparecen y el trabajo se pierde"],
    ]),
    respuesta: () => "documento",
    pista: "Lo que se votó fue publicar un documento.",
    acierto: "Las reglas de ISO dejan cuatro salidas.",
  });
  m.g.paso(
    2,
    () => {
      for (const [id, titulo, linea] of [
        ["dis2", "DIS revisado", "otra votación, de ocho semanas"],
        ["cd2", "CD revisado", "un borrador de comité nuevo"],
        ["ts", "Especificación técnica", "otro tipo de documento"],
        ["fin", "Cancelar el proyecto", ""],
      ] as const)
        m.poner("salidas", {
          id,
          titulo,
          ...(linea && { lineas: [linea] }),
          estado: "nueva",
        });
    },
    "El comité se reúne en Búzios del 16 al 21 de noviembre de 2026, y ahí se discutirá qué recomendar. **Esta clase se escribió antes de esa reunión.**",
  );
  m.g.paso(
    2,
    () => {},
    "Dos cosas no las sabe nadie. Una: si los contratos seguirán dentro. Se cree que explican los votos en contra, pero los comentarios de los países no se han publicado: es una suposición. Otra: el nombre. Si la aprobación se va a 2027, puede que no se llame C++26.",
  );
  m.g.paso(
    2,
    () => {},
    "Por eso esta ruta dice **el borrador de C++26**. Reflexión, `inplace_vector` o `std::execution` no están en duda por lo que se sabe hoy, pero nada de lo que sigue es norma todavía. ISO publica el estado del proyecto.",
  );
  return m.capitulo(codigo);
}

export interface Pieza {
  id: string;
  nombre: string;
  gcc: string;
  clang: string;
  bandera?: string;
  macro?: string;
  aqui: boolean;
  grupo: "lenguaje" | "biblioteca";
}

export const PIEZAS: readonly Pieza[] = [
  {
    id: "reflexion",
    nombre: "reflexión",
    gcc: "16",
    clang: "no",
    bandera: "-freflection",
    macro: "__cpp_impl_reflection",
    aqui: false,
    grupo: "lenguaje",
  },
  {
    id: "expansion",
    nombre: "sentencias de expansión",
    gcc: "16",
    clang: "23, parcial",
    macro: "__cpp_expansion_statements",
    aqui: false,
    grupo: "lenguaje",
  },
  {
    id: "contratos",
    nombre: "contratos",
    gcc: "16",
    clang: "no",
    bandera: "-fcontracts",
    macro: "__cpp_contracts",
    aqui: false,
    grupo: "lenguaje",
  },
  {
    id: "erroneo",
    nombre: "comportamiento erróneo",
    gcc: "16",
    clang: "no",
    aqui: false,
    grupo: "lenguaje",
  },
  {
    id: "indexar",
    nombre: "indexar paquetes",
    gcc: "15",
    clang: "19",
    macro: "__cpp_pack_indexing",
    aqui: true,
    grupo: "lenguaje",
  },
  {
    id: "borrar",
    nombre: '= delete("razón")',
    gcc: "15",
    clang: "19",
    macro: "__cpp_deleted_function",
    aqui: true,
    grupo: "lenguaje",
  },
  {
    id: "variable",
    nombre: "variable _",
    gcc: "14",
    clang: "18",
    macro: "__cpp_placeholder_variables",
    aqui: true,
    grupo: "lenguaje",
  },
  {
    id: "enlaces",
    nombre: "paquetes en enlaces",
    gcc: "16",
    clang: "21",
    macro: "__cpp_structured_bindings",
    aqui: true,
    grupo: "lenguaje",
  },
  {
    id: "embed",
    nombre: "#embed",
    gcc: "15",
    clang: "24 en su tabla",
    aqui: true,
    grupo: "lenguaje",
  },
  {
    id: "inplace",
    nombre: "inplace_vector",
    gcc: "16, experimental",
    clang: "sin estado",
    macro: "__cpp_lib_inplace_vector",
    aqui: false,
    grupo: "biblioteca",
  },
  {
    id: "optional",
    nombre: "optional<T&>",
    gcc: "16, experimental",
    clang: "22",
    macro: "__cpp_lib_optional_ref",
    aqui: false,
    grupo: "biblioteca",
  },
  {
    id: "function-ref",
    nombre: "function_ref",
    gcc: "16, experimental",
    clang: "24",
    macro: "__cpp_lib_function_ref",
    aqui: false,
    grupo: "biblioteca",
  },
  {
    id: "indirect",
    nombre: "indirect, polymorphic",
    gcc: "16, experimental",
    clang: "sin estado",
    macro: "__cpp_lib_indirect",
    aqui: false,
    grupo: "biblioteca",
  },
  {
    id: "simd",
    nombre: "simd",
    gcc: "16, parcial",
    clang: "sin estado",
    macro: "__cpp_lib_simd",
    aqui: false,
    grupo: "biblioteca",
  },
  {
    id: "hive",
    nombre: "hive",
    gcc: "sin estado",
    clang: "sin estado",
    macro: "__cpp_lib_hive",
    aqui: false,
    grupo: "biblioteca",
  },
  {
    id: "linalg",
    nombre: "linalg",
    gcc: "sin estado",
    clang: "sin estado",
    macro: "__cpp_lib_linalg",
    aqui: false,
    grupo: "biblioteca",
  },
  {
    id: "hazard",
    nombre: "hazard pointers, RCU",
    gcc: "sin estado",
    clang: "sin estado",
    macro: "__cpp_lib_hazard_pointer",
    aqui: false,
    grupo: "biblioteca",
  },
];

export type Compilador = "gcc" | "clang" | "apple";
export const COMPILADORES: readonly { id: Compilador; texto: string }[] = [
  { id: "gcc", texto: "GCC, según su tabla" },
  { id: "clang", texto: "Clang, según su tabla" },
  { id: "apple", texto: "Apple clang 21, probado aquí" },
];

export function responder(p: Pieza, c: Compilador) {
  const version = c === "gcc" ? p.gcc : p.clang;
  const tiene =
    c === "apple" ? p.aqui : version !== "no" && version !== "sin estado";
  const compilador =
    c === "apple"
      ? p.aqui
        ? "sí, compiló"
        : "no, no compiló"
      : tiene
        ? `sí, ${version}`
        : version === "no"
          ? "no"
          : "sin estado: la tabla no da versión";
  const bandera = !tiene
    ? "no aplica"
    : c === "gcc"
      ? `-std=c++26${p.bandera ? ` ${p.bandera}` : ""}`
      : "-std=c++2c";
  const estable = !tiene
    ? "no aplica"
    : c === "gcc"
      ? "experimental en GCC"
      : "mira su documentación";
  return { tiene, compilador, bandera, estable };
}

const PREGUNTAS = [
  "¿Está en el borrador?",
  "¿Lo tiene tu compilador?",
  "¿Lo activas?",
  "¿Es estable?",
];

function preguntas(): Capitulo {
  const m = new Mesa([
    ["gcc", "Reflexión en GCC 16"],
    ["clang", "Reflexión en Clang"],
  ]);
  const p = PIEZAS.find((x) => x.id === "reflexion")!;
  const lineas = (c: Compilador) => {
    const r = responder(p, c);
    return ["sí", r.compilador, r.bandera, r.estable];
  };
  m.g.paso(
    [],
    () => {},
    "Lees «C++26 ya trae reflexión». Escribes `^^int`, compilas con Apple clang y sale un error de sintaxis. Nadie mintió: «C++26» nombra cuatro cosas, y cada una tiene su pregunta.",
  );
  PREGUNTAS.forEach((q, k) => {
    m.g.paso(
      k,
      () => {
        for (const c of ["gcc", "clang"] as const)
          m.poner(c, {
            id: `${c}-${k}`,
            titulo: q,
            lineas: [lineas(c)[k]!],
            estado: lineas(c)[k] === "no" ? "error" : "base",
          });
      },
      [
        "Lo primero es el documento. Se mira en `eel.is/c++draft` o en cppreference.",
        "Lo segundo, cada compilador. Se mira en las páginas de estado de GCC, Clang y MSVC, y varían.",
        "Lo tercero, la bandera. En GCC no basta pedir la norma: reflexión pide además `-freflection`.",
        "Lo último importa. GCC llama experimental a su C++26, y no promete mantener lo que no coincida con la norma final: lo que compila hoy puede dejar de compilar.",
      ][k],
    );
  });
  m.g.pregunta(1, {
    pregunta:
      "Tu biblioteca debe compilar con GCC 16 y con Clang. ¿Puedes depender de reflexión?",
    opciones: opciones([
      ["no", "No: Clang no la tiene"],
      ["si", "Sí: está en el borrador"],
    ]),
    respuesta: () => (responder(p, "clang").tiene ? "si" : "no"),
    pista: "Mira la segunda carta de cada columna.",
    acierto: "Que esté en el borrador no dice que tu compilador la tenga.",
  });
  m.g.paso(
    1,
    () => {},
    "En MSVC, la tabla de Microsoft no lista reflexión ni contratos. Datos a octubre de 2026: caducan.",
  );
  return m.capitulo(PREGUNTAS);
}

function tabla(): Capitulo {
  const m = new Mesa([
    ["si", "Compiló en Apple clang 21"],
    ["no", "No compiló"],
  ]);
  const codigo = [
    "#include <version>",
    "#ifdef __cpp_lib_inplace_vector",
    "// lo tienes",
    "#endif",
    "",
    "// clang++ -std=c++2c macros.cpp",
  ];
  const ficha = (p: Pieza) => ({
    id: p.id,
    titulo: p.nombre,
    lineas: [`GCC ${p.gcc}`, `Clang ${p.clang}`],
    estado: p.aqui ? ("nueva" as const) : ("apagada" as const),
  });
  m.g.paso(
    [],
    () => {
      for (const p of PIEZAS.filter((x) => x.grupo === "lenguaje"))
        m.poner(p.aqui ? "si" : "no", ficha(p));
    },
    `El lenguaje, a octubre de 2026, según las tablas de GCC y Clang. Las columnas de arriba se probaron en esta Mac con \`-std=c++2c\`, el nombre con el que se pide C++26 antes del número definitivo.`,
  );
  m.g.pregunta(1, {
    pregunta:
      "¿Cómo preguntas a tu propio compilador, sin mirar ninguna tabla?",
    opciones: opciones([
      ["macro", "Con las macros de `<version>`"],
      ["bandera", "Con la bandera `-std`"],
    ]),
    respuesta: () => "macro",
    pista: "Ya lo hiciste en lo nuevo de C++23.",
    acierto:
      "`__cpp_pack_indexing` está definida aquí, y `__cpp_impl_reflection` no: dos líneas reales de `macros.cpp`.",
  });
  m.g.paso(
    1,
    () => {
      m.salida = [
        "__cpp_pack_indexing 202311L",
        "__cpp_impl_reflection no definida",
      ];
    },
    "Dos líneas reales de esta máquina: una pieza que tiene y otra que no.",
  );
  return m.capitulo(codigo);
}

export const CAPITULOS_NORMA = { camino, voto, preguntas, tabla } as const;
export type CapituloNorma = keyof typeof CAPITULOS_NORMA;

export function probarVoto(aFavor: number, enContra: number) {
  const v = { ...VOTO_ANUNCIADO, aFavor, enContra };
  const r = resultadoDis(v);
  const m = new Mesa([
    ["favor", "A favor"],
    ["contra", "En contra"],
  ]);
  const logros = new Set<string>();
  if (r.aprueba) logros.add("aprueba");
  if (r.llega && !r.pasable) logros.add("contras");
  if (!r.llega && r.pasable) logros.add("faltan");
  m.g.paso(
    0,
    () => fichasVoto(m, v),
    r.aprueba
      ? "Con estos números se aprobaría. Es un caso de práctica: no es lo que pasó."
      : `Con estos números no se aprueba: ${[!r.llega && "faltan votos a favor", !r.pasable && "hay demasiados en contra"].filter(Boolean).join(" y ")}.`,
  );
  return {
    ...m.capitulo([
      `${aFavor} de 20 a favor; hacen falta dos tercios`,
      `${enContra} de 22 en contra; el tope es una cuarta parte`,
    ]),
    logros,
  };
}

export function consultar(id: string, c: Compilador) {
  const p = PIEZAS.find((x) => x.id === id)!;
  const r = responder(p, c);
  const m = new Mesa([["q", p.nombre]]);
  const logros = new Set<string>();
  if (c === "apple" && r.tiene) logros.add("aqui");
  if (r.compilador.startsWith("sin estado")) logros.add("sin-estado");
  if (c === "gcc" && p.bandera) logros.add("bandera");
  m.g.paso(
    0,
    () => {
      ["sí", r.compilador, r.bandera, r.estable].forEach((linea, k) =>
        m.poner("q", {
          id: `q${k}`,
          titulo: PREGUNTAS[k]!,
          lineas: [linea],
          estado: k === 1 ? (r.tiene ? "gana" : "error") : "base",
        }),
      );
    },
    r.compilador.startsWith("sin estado")
      ? "Sin estado no significa que falte: la tabla no da versión."
      : `Datos a octubre de 2026.`,
  );
  return { ...m.capitulo(PREGUNTAS), logros };
}
