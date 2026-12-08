import { Mesa } from "./cpp-mesa";
import type { Ficha, FotoFichas, PasoFichas } from "./cpp-fichas";
import { Grabador, type Fallo } from "./cpp-traza";

export interface Tipo {
  nombre: string;
  valor: string;
  entero?: boolean;
  conSigno?: boolean;
  flotante?: boolean;
  esBool?: boolean;
  contenedor?: boolean;
}

export const TIPOS: readonly Tipo[] = [
  { nombre: "int", valor: "1", entero: true, conSigno: true },
  { nombre: "unsigned", valor: "1u", entero: true },
  { nombre: "long", valor: "7L", entero: true, conSigno: true },
  { nombre: "double", valor: "1.5", flotante: true, conSigno: true },
  { nombre: "bool", valor: "true", entero: true, esBool: true },
  { nombre: "std::string", valor: 'std::string("x")', contenedor: true },
  { nombre: "Sin", valor: "Sin{1}" },
];
export const tipo = (nombre: string) => TIPOS.find((t) => t.nombre === nombre)!;

export interface Pieza {
  id: string;
  origen: string;
  texto: string;
  vale: (t: Tipo) => boolean;
}

export type Restriccion =
  { y: readonly Restriccion[] } | { o: readonly Restriccion[] } | Pieza;

const y = (...l: Restriccion[]): Restriccion => ({ y: l });
const o = (...l: Restriccion[]): Restriccion => ({ o: l });
const pieza = (
  origen: string,
  texto: string,
  vale: (t: Tipo) => boolean,
): Pieza => ({ id: `${origen}/${texto}`, origen, texto, vale });

const esEntero = (t: Tipo) => Boolean(t.entero);
const INTEGRAL = pieza("std::integral", "is_integral_v", esEntero);
const CON_SIGNO = pieza(
  "std::signed_integral",
  "is_signed_v",
  (t) => esEntero(t) && Boolean(t.conSigno),
);
const FLOTANTE = pieza("std::floating_point", "is_floating_point_v", (t) =>
  Boolean(t.flotante),
);
const SIN_RESTRICCION: Restriccion = { y: [] };

function formaNormal(r: Restriccion, modo: "y" | "o"): Set<string>[] {
  if ("id" in r) return [new Set([r.id])];
  const lista = "y" in r ? r.y : r.o;
  const partes = lista.map((x) => formaNormal(x, modo));
  if ("y" in r === (modo === "o")) {
    return partes.reduce<Set<string>[]>(
      (acc, p) => acc.flatMap((a) => p.map((b) => new Set([...a, ...b]))),
      [new Set()],
    );
  }
  return partes.flat();
}

export function subsume(p: Restriccion, q: Restriccion) {
  const disyuntiva = formaNormal(p, "o");
  const conjuntiva = formaNormal(q, "y");
  return disyuntiva.every((d) =>
    conjuntiva.every((c) => [...d].some((x) => c.has(x))),
  );
}

export function cumple(r: Restriccion, t: Tipo): boolean {
  if ("id" in r) return r.vale(t);
  return "y" in r
    ? r.y.every((x) => cumple(x, t))
    : r.o.some((x) => cumple(x, t));
}

function piezas(r: Restriccion): string[] {
  if ("id" in r) return [`${r.texto} (en ${r.origen})`];
  return ("y" in r ? r.y : r.o).flatMap(piezas);
}

export interface Sobrecarga {
  id: string;
  firma: string;
  restriccion: Restriccion;
  da: string;
  linea: number;
}

export interface Conjunto {
  nombre: string;
  llamada: (t: Tipo) => string;
  sobrecargas: readonly Sobrecarga[];
  codigo: readonly string[];
}

export const F: Conjunto = {
  nombre: "f",
  llamada: (t) => `f(${t.valor})`,
  codigo: [
    'template <typename T>            void f(T) { std::println("general"); }',
    'template <std::integral T>       void f(T) { std::println("integral"); }',
    'template <std::signed_integral T> void f(T) { std::println("con signo"); }',
  ],
  sobrecargas: [
    {
      id: "general",
      firma: "f(T)",
      restriccion: SIN_RESTRICCION,
      da: "general",
      linea: 0,
    },
    {
      id: "integral",
      firma: "std::integral T",
      restriccion: INTEGRAL,
      da: "integral",
      linea: 1,
    },
    {
      id: "con-signo",
      firma: "std::signed_integral T",
      restriccion: y(INTEGRAL, CON_SIGNO),
      da: "con signo",
      linea: 2,
    },
  ],
};

const UNO = pieza("Uno", "is_integral_v", esEntero);
const SIGNO_DOS = pieza("Dos", "is_signed_v", (t) => Boolean(t.conSigno));

const dos = (
  codigo: string,
  restriccion: Restriccion,
  nombre: string,
): Conjunto => ({
  nombre,
  llamada: (t) => `h(${t.valor})`,
  codigo: [
    "template <typename T> concept Uno = std::is_integral_v<T>;",
    codigo,
    "",
    "template <Uno T> int h(T) { return 1; }",
    "template <Dos T> int h(T) { return 2; }",
  ],
  sobrecargas: [
    { id: "uno", firma: "Uno T", restriccion: UNO, da: "1", linea: 3 },
    { id: "dos", firma: "Dos T", restriccion, da: "2", linea: 4 },
  ],
});

export const H_REPETIDA = dos(
  "template <typename T> concept Dos = std::is_integral_v<T> && std::is_signed_v<T>;",
  y(pieza("Dos", "is_integral_v", esEntero), SIGNO_DOS),
  "h repitiendo la pieza",
);
export const H_NOMBRA = dos(
  "template <typename T> concept Dos = Uno<T> && std::is_signed_v<T>;",
  y(UNO, SIGNO_DOS),
  "h nombrando a Uno",
);

const NO_BOOL = pieza("Entero", "!same_as<T, bool>", (t) => !t.esBool);
const ENTERO = y(INTEGRAL, NO_BOOL);
const CONTENEDOR = pieza("Contenedor", "requires { begin, end, size }", (t) =>
  Boolean(t.contenedor),
);

export const DESCRIBE: Conjunto = {
  nombre: "describe",
  llamada: (t) => `describe(${t.valor})`,
  codigo: [
    "template <typename T>",
    "concept Entero = std::integral<T> && !std::same_as<T, bool>;",
    "template <typename T>",
    "concept Numero = Entero<T> || std::floating_point<T>;",
    "",
    'std::string describe(const Entero auto&)     { return "entero"; }',
    'std::string describe(const Numero auto&)     { return "numero"; }',
    'std::string describe(const Contenedor auto&) { return "contenedor"; }',
    'std::string describe(const auto&)            { return "otro"; }',
  ],
  sobrecargas: [
    {
      id: "entero",
      firma: "Entero auto",
      restriccion: ENTERO,
      da: "entero",
      linea: 5,
    },
    {
      id: "numero",
      firma: "Numero auto",
      restriccion: o(ENTERO, FLOTANTE),
      da: "numero",
      linea: 6,
    },
    {
      id: "contenedor",
      firma: "Contenedor auto",
      restriccion: CONTENEDOR,
      da: "contenedor",
      linea: 7,
    },
    {
      id: "otro",
      firma: "auto",
      restriccion: SIN_RESTRICCION,
      da: "otro",
      linea: 8,
    },
  ],
};

export const DESCRIBE_REPETIDA: Conjunto = {
  nombre: "describe repitiendo la pieza",
  llamada: (t) => `describe(${t.valor})`,
  codigo: [
    "template <typename T>",
    "concept Entero = std::is_integral_v<T> && !std::same_as<T, bool>;",
    "template <typename T>",
    "concept Numero = std::is_integral_v<T> || std::floating_point<T>;",
    "",
    'std::string describe(const Entero auto&) { return "entero"; }',
    'std::string describe(const Numero auto&) { return "numero"; }',
  ],
  sobrecargas: [
    {
      id: "entero",
      firma: "Entero auto",
      restriccion: y(pieza("Entero", "is_integral_v", esEntero), NO_BOOL),
      da: "entero",
      linea: 5,
    },
    {
      id: "numero",
      firma: "Numero auto",
      restriccion: o(pieza("Numero", "is_integral_v", esEntero), FLOTANTE),
      da: "numero",
      linea: 6,
    },
  ],
};

export const CONJUNTOS: readonly Conjunto[] = [
  F,
  H_REPETIDA,
  H_NOMBRA,
  DESCRIBE,
  DESCRIBE_REPETIDA,
];

export interface Resolucion {
  viables: readonly Sobrecarga[];
  descartadas: readonly Sobrecarga[];
  gana?: Sobrecarga;
  ambigua: boolean;
}

export function resolver(c: Conjunto, t: Tipo): Resolucion {
  const viables = c.sobrecargas.filter((s) => cumple(s.restriccion, t));
  const descartadas = c.sobrecargas.filter((s) => !viables.includes(s));
  const gana = viables.find((s) =>
    viables.every(
      (v) =>
        v === s ||
        (subsume(s.restriccion, v.restriccion) &&
          !subsume(v.restriccion, s.restriccion)),
    ),
  );
  return { viables, descartadas, ...(gana && { gana }), ambigua: !gana };
}

export const AMBIGUA = (nombre: string) => `call to '${nombre}' is ambiguous`;

type Duda = {
  pregunta: string;
  opciones: readonly { id: string; texto: string }[];
  pista: string;
  acierto: string;
};

interface Estado {
  foto: FotoFichas;
}

function fichaDe(
  s: Sobrecarga,
  estado: Ficha["estado"],
  etiqueta?: string,
): Ficha {
  const lineas = piezas(s.restriccion);
  return {
    id: s.id,
    titulo: s.firma,
    lineas: lineas.length ? lineas : ["sin restricción"],
    ...(estado && { estado }),
    ...(etiqueta && { etiqueta }),
  };
}

function grabarLlamada(
  g: Grabador<FotoFichas>,
  e: Estado,
  c: Conjunto,
  t: Tipo,
  salida: string[],
  linea: number,
  opciones: { breve?: boolean; duda?: Duda; respuesta?: string },
) {
  const r = resolver(c, t);
  const quedan = [...c.sobrecargas];
  const fuera: Sobrecarga[] = [];
  const llamada: Ficha = {
    id: "llamada",
    titulo: c.llamada(t),
    lineas: [`T es ${t.nombre}`],
  };
  const poner = (
    extra: Partial<FotoFichas> = {},
    final?: (s: Sobrecarga) => Ficha,
  ) => {
    e.foto = {
      zonas: [
        { id: "z-llamada", titulo: "Llamada", fichas: [llamada] },
        {
          id: "z-pie",
          titulo: "Siguen en pie",
          fichas: quedan.map((s) => (final ? final(s) : fichaDe(s, "base"))),
        },
        {
          id: "z-fuera",
          titulo: "Descartadas",
          fichas: fuera.map((s) => fichaDe(s, "apagada", "restricción falsa")),
        },
      ],
      salida: [...salida],
      ...extra,
    };
  };
  const quitar = (l: readonly Sobrecarga[]) => {
    for (const s of l) {
      quedan.splice(quedan.indexOf(s), 1);
      fuera.push(s);
    }
  };
  g.paso(
    linea,
    () => poner(),
    `\`${c.llamada(t)}\`: empieza con todas las versiones.`,
  );
  if (opciones.breve) {
    if (r.descartadas.length)
      g.paso(
        linea,
        () => {
          quitar(r.descartadas);
          poner();
        },
        "Se descartan las versiones cuya restricción es falsa.",
      );
  } else {
    for (const s of c.sobrecargas)
      g.paso(
        s.linea,
        () => {
          if (r.descartadas.includes(s)) quitar([s]);
          poner();
        },
        r.descartadas.includes(s)
          ? `Con \`${t.nombre}\`, \`${s.firma}\` es falsa: se descarta en silencio.`
          : s.restriccion === SIN_RESTRICCION
            ? "Sin restricción, siempre vale."
            : `Con \`${t.nombre}\`, \`${s.firma}\` es verdadera: sigue.`,
      );
  }
  if (opciones.duda)
    g.pregunta(linea, {
      ...opciones.duda,
      respuesta: () => r.gana?.id ?? "ambigua",
    });
  g.paso(
    r.gana?.linea ?? linea,
    () => {
      if (r.gana) salida.push(r.gana.da);
      const fallo: Fallo | undefined = r.ambigua
        ? {
            id: "ambigua",
            titulo: AMBIGUA(c.llamada(t).split("(")[0]!),
            norma: "[temp.func.order]",
          }
        : undefined;
      poner(
        {
          enlaces: r.gana ? [{ desde: "llamada", hacia: r.gana.id }] : [],
          ...(fallo && { fallo }),
        },
        (s) =>
          s === r.gana
            ? fichaDe(s, "gana", "la más restringida")
            : r.ambigua
              ? fichaDe(s, "error", "ninguna subsume a la otra")
              : fichaDe(s, "base"),
      );
    },
    r.ambigua
      ? "Las dos valen y ninguna subsume a la otra: la llamada es ambigua."
      : r.viables.length === 1
        ? "Queda una sola."
        : `Gana \`${r.gana!.firma}\`: subsume a las demás.`,
  );
}

const VERSIONES = (c: Conjunto) =>
  c.sobrecargas.map((s) => ({ id: s.id, texto: `\`${s.firma}\`` }));

export function correrLlamada(c: Conjunto, t: Tipo) {
  const e: Estado = { foto: { zonas: [] } };
  const g = new Grabador<FotoFichas>(() => e.foto);
  const salida: string[] = [];
  grabarLlamada(g, e, c, t, salida, c.sobrecargas[0]!.linea, {});
  return { pasos: g.pasos, codigo: c.codigo };
}

export function pasosF() {
  const e: Estado = { foto: { zonas: [] } };
  const g = new Grabador<FotoFichas>(() => e.foto);
  const salida: string[] = [];
  grabarLlamada(g, e, F, tipo("int"), salida, 2, {
    duda: {
      pregunta: "Las tres valen para `int`. ¿Cuál corre?",
      opciones: VERSIONES(F),
      pista: "`std::signed_integral` está definido con `std::integral`.",
      acierto:
        "`std::signed_integral`: cumplirlo implica cumplir `std::integral`.",
    },
  });
  grabarLlamada(g, e, F, tipo("unsigned"), salida, 1, {
    breve: true,
    duda: {
      pregunta: "Con `1u`, sin signo. ¿Cuál corre?",
      opciones: VERSIONES(F),
      pista: "Una restricción gana a ninguna restricción.",
      acierto: "`std::integral`: es la más restringida de las dos que quedan.",
    },
  });
  grabarLlamada(g, e, F, tipo("double"), salida, 0, { breve: true });
  return g.pasos;
}

const QUIEN: Duda["opciones"] = [
  { id: "uno", texto: "`Uno`" },
  { id: "dos", texto: "`Dos`" },
  { id: "ambigua", texto: "Ambigua" },
];

export function pasosPiezas() {
  const e: Estado = { foto: { zonas: [] } };
  const g = new Grabador<FotoFichas>(() => e.foto);
  const conCodigo = (desde: number, codigo: readonly string[]) => {
    for (const p of g.pasos.slice(desde)) p.codigo = codigo;
  };
  grabarLlamada(g, e, H_REPETIDA, tipo("int"), [], 4, {
    breve: true,
    duda: {
      pregunta:
        "`Dos` parece más estricto que `Uno`. ¿Qué elige el compilador?",
      opciones: QUIEN,
      pista: "Compara las piezas de las tarjetas: ¿de dónde viene cada una?",
      acierto:
        "Es ambigua. Tú ves que `Dos` implica `Uno`; el compilador compara piezas, y `is_integral_v` está escrita en dos lugares.",
    },
  });
  conCodigo(0, H_REPETIDA.codigo);
  const k = g.pasos.length;
  grabarLlamada(g, e, H_NOMBRA, tipo("int"), [], 4, {
    breve: true,
    duda: {
      pregunta: "Ahora `Dos` nombra a `Uno`. ¿Qué elige?",
      opciones: QUIEN,
      pista: "Las dos tarjetas tienen ya la misma pieza.",
      acierto: "`Dos`: contiene a `Uno` por nombre, y `h(1)` devuelve 2.",
    },
  });
  conCodigo(k, H_NOMBRA.codigo);
  return g.pasos;
}

export function pasosDescribe() {
  const e: Estado = { foto: { zonas: [] } };
  const g = new Grabador<FotoFichas>(() => e.foto);
  const salida: string[] = [];
  const opciones = VERSIONES(DESCRIBE);
  grabarLlamada(g, e, DESCRIBE, tipo("int"), salida, 5, {
    breve: true,
    duda: {
      pregunta: "`describe(7)`: valen `Entero`, `Numero` y `auto`. ¿Cuál gana?",
      opciones,
      pista: "`Numero` está escrito con `Entero`.",
      acierto: "`Entero`: `Numero` está escrito con él, y lo subsume.",
    },
  });
  grabarLlamada(g, e, DESCRIBE, tipo("double"), salida, 6, { breve: true });
  grabarLlamada(g, e, DESCRIBE, tipo("bool"), salida, 8, {
    breve: true,
    duda: {
      pregunta: "`describe(true)`. ¿Cuál gana?",
      opciones,
      pista: "`std::integral<bool>` es verdadero, pero `Entero` pide algo más.",
      acierto:
        "`auto`: `bool` queda fuera de `Entero`, y por tanto de `Numero`.",
    },
  });
  grabarLlamada(g, e, DESCRIBE, tipo("std::string"), salida, 7, {
    breve: true,
  });
  grabarLlamada(g, e, DESCRIBE, tipo("Sin"), salida, 8, { breve: true });
  return { pasos: g.pasos, salida };
}

export const CODIGO_PERSONA = [
  "struct Persona {",
  "    std::string nombre;",
  "    template <typename S>",
  "        requires std::constructible_from<std::string, S>",
  "    explicit Persona(S&& s) : nombre(std::forward<S>(s)) {}",
  "    Persona(const Persona& o) : nombre(o.nombre) {}",
  "};",
  "",
  'Persona p("ana");',
  "Persona q(p);",
];

export function resolverPersona(restringida: boolean) {
  const construible = false;
  return !restringida || construible ? "plantilla" : "copia";
}

export function pasosPersona() {
  let restringida = false;
  let fuera = false;
  let gana: string | undefined;
  let fallo: Fallo | undefined;
  const plantilla = (): Ficha => ({
    id: "plantilla",
    titulo: "Persona(S&& s)",
    lineas: ["S = Persona&", "encaja exactamente"],
    estado: fuera ? "apagada" : gana === "plantilla" ? "error" : "base",
    ...(fuera && { etiqueta: "restricción falsa" }),
  });
  const copia = (): Ficha => ({
    id: "copia",
    titulo: "Persona(const Persona& o)",
    lineas: ["hay que añadir const"],
    estado: gana === "copia" ? "gana" : "base",
  });
  const g = new Grabador<FotoFichas>(() => ({
    zonas: [
      {
        id: "z-pie",
        titulo: "Siguen en pie",
        fichas: [...(fuera ? [] : [plantilla()]), copia()],
      },
      {
        id: "z-fuera",
        titulo: "Descartadas",
        fichas: fuera ? [plantilla()] : [],
      },
    ],
    ...(fallo && { fallo }),
  }));
  const sin = CODIGO_PERSONA.filter((_, k) => k !== 3);
  g.paso(8, () => {}, "Sin requisitos, la plantilla compite por todo.");
  g.paso(
    4,
    () => {
      gana = resolverPersona(restringida);
      fallo = {
        id: "secuestro",
        titulo: "no matching constructor for initialization of 'std::string'",
        norma: "[over.match.best]",
      };
    },
    "La plantilla encaja mejor, y dentro intenta hacer una cadena con una `Persona`.",
  );
  for (const p of g.pasos) p.codigo = sin;
  g.pregunta(3, {
    pregunta: "Con el `requires`, ¿qué pasa con `S = Persona&`?",
    opciones: [
      { id: "plantilla", texto: "La plantilla sigue ganando" },
      { id: "copia", texto: "Se descarta, y queda la copia" },
    ],
    pista: "¿Se construye un `std::string` con una `Persona`?",
    acierto:
      "Se descarta: no se puede construir un `std::string` con una `Persona`.",
    respuesta: () => resolverPersona(true),
  });
  g.paso(
    3,
    () => {
      restringida = true;
      gana = undefined;
      fallo = undefined;
      fuera = true;
    },
    "La plantilla sale de las candidatas.",
  );
  g.paso(
    5,
    () => {
      gana = resolverPersona(restringida);
    },
    "`Persona q(p)` vuelve a ser una copia. El mismo requisito que describe la función arregla la elección.",
  );
  return g.pasos;
}

export const CODIGO_SFINAE = [
  "template <typename T,",
  "          typename = std::enable_if_t<std::is_integral_v<T>>>",
  "T doble(T x) { return x + x; }",
  "",
  "doble(3);",
  "doble(2.5);",
];

export const sustituye = (t: "int" | "double") => t === "int";

export function pasosSfinae() {
  const m = new Mesa([
    ["z-pie", "Siguen en pie"],
    ["z-fuera", "Descartadas"],
  ]);
  const probar = (t: "int" | "double") => {
    const bien = sustituye(t);
    const ficha = {
      id: "doble",
      titulo: "doble<T>",
      lineas: [`T = ${t}`],
      estado: bien ? ("gana" as const) : ("apagada" as const),
      etiqueta: bien
        ? "enable_if_t existe"
        : "enable_if_t no existe: sustitución fallida",
    };
    if (m.esta("doble")) m.quitar("doble");
    m.poner(bien ? "z-pie" : "z-fuera", ficha);
    m.fallo = bien
      ? undefined
      : {
          id: "sfinae",
          titulo: "no matching function for call to 'doble'",
          norma: "[temp.deduct]",
        };
  };
  m.g.paso(
    4,
    () => probar("int"),
    "`std::enable_if_t<condición>` existe solo si la condición es verdadera. Con `int`, la firma es válida.",
  );
  m.g.pregunta(5, {
    pregunta: "`doble(2.5)`. ¿Dónde sale el error?",
    opciones: [
      { id: "fuera", texto: "La plantilla se descarta en silencio" },
      { id: "cuerpo", texto: "Dentro del cuerpo de `doble`" },
    ],
    pista: "La firma no se puede formar con `double`.",
    acierto:
      "Se descarta: un fallo al sustituir no es un error. Sin candidatas, la llamada no compila.",
    respuesta: () => (m.zonaDe("doble") === "z-fuera" ? "fuera" : "cuerpo"),
  });
  m.g.paso(
    5,
    () => probar("double"),
    "Es un truco: la intención va escondida en un parámetro por defecto. Con conceptos es `template <std::integral T>`.",
  );
  return m.g.pasos;
}

export const CODIGO_CONTENEDOR = [
  "template <typename C>",
  "concept Contenedor = requires(const C c) {",
  "    typename C::value_type;",
  "    c.begin();",
  "    c.end();",
  "    { c.size() } -> std::convertible_to<std::size_t>;",
  "    requires sizeof(C) > 4;",
  "};",
];

interface TipoContenedor {
  nombre: string;
  miembros: readonly string[];
  size: Resultado | undefined;
  bytes: number;
}
const CANDIDATOS: readonly TipoContenedor[] = [
  {
    nombre: "std::vector<int>",
    miembros: ["value_type", "begin", "end"],
    size: "int",
    bytes: 24,
  },
  { nombre: "int", miembros: [], size: undefined, bytes: 4 },
  {
    nombre: "SinTam",
    miembros: ["value_type", "begin", "end"],
    size: "void",
    bytes: 8,
  },
  {
    nombre: "Corto",
    miembros: ["value_type", "begin", "end"],
    size: "int",
    bytes: 1,
  },
];

const REQUISITOS: readonly {
  id: string;
  forma: string;
  exige: string;
  cumple: (c: TipoContenedor) => boolean;
}[] = [
  {
    id: "tipo",
    forma: "De tipo: typename C::value_type",
    exige: "que ese tipo exista",
    cumple: (c) => c.miembros.includes("value_type"),
  },
  {
    id: "simple",
    forma: "Simple: c.begin()",
    exige: "que la expresión compile",
    cumple: (c) => c.miembros.includes("begin") && c.miembros.includes("end"),
  },
  {
    id: "compuesto",
    forma: "Compuesto: { c.size() } -> ...",
    exige: "que compile y su tipo cumpla un concepto",
    cumple: (c) => c.size !== undefined && c.size !== "void",
  },
  {
    id: "anidado",
    forma: "Anidado: requires sizeof(C) > 4",
    exige: "que una condición sea verdadera",
    cumple: (c) => c.bytes > 4,
  },
];

export const esContenedor = (nombre: string) =>
  REQUISITOS.every((r) =>
    r.cumple(CANDIDATOS.find((c) => c.nombre === nombre)!),
  );

export function pasosContenedor() {
  const m = new Mesa([
    ["z-r", "Requisitos"],
    ["z-t", "El tipo"],
  ]);
  for (const r of REQUISITOS)
    m.poner("z-r", { id: r.id, titulo: r.forma, lineas: [r.exige] });
  const probar = (c: TipoContenedor) => {
    if (m.esta("tipo-c")) m.quitar("tipo-c");
    const bien = REQUISITOS.every((r) => r.cumple(c));
    m.poner("z-t", {
      id: "tipo-c",
      titulo: c.nombre,
      estado: bien ? "gana" : "error",
      etiqueta: bien ? "Contenedor es verdadero" : "Contenedor es falso",
    });
    for (const r of REQUISITOS)
      m.marcar(r.id, {
        estado: r.cumple(c) ? "gana" : "error",
        etiqueta: r.cumple(c) ? "cumple" : "falla",
      });
  };
  m.g.paso(
    1,
    () => {},
    "Hay cuatro tipos de requisito, y este concepto usa los cuatro.",
  );
  m.g.paso(
    5,
    () => probar(CANDIDATOS[0]!),
    "Nada de esto ejecuta `c.size()`: las expresiones dentro de `requires` no se evalúan, igual que `sizeof(f())` no llama a `f`.",
  );
  m.g.paso(
    2,
    () => probar(CANDIDATOS[1]!),
    "`int` no tiene nada de eso. El concepto da falso, sin error.",
  );
  m.g.pregunta(5, {
    pregunta: "`SinTam` tiene `void size() const`. ¿Es `Contenedor`?",
    opciones: [
      { id: "no", texto: "No: su resultado no se convierte" },
      { id: "si", texto: "Sí: `c.size()` compila" },
    ],
    pista: "La flecha también pide algo del resultado.",
    acierto: "No: el requisito compuesto mira también el tipo.",
    respuesta: () => (esContenedor("SinTam") ? "si" : "no"),
  });
  m.g.paso(5, () => probar(CANDIDATOS[2]!));
  m.g.paso(
    6,
    () => probar(CANDIDATOS[3]!),
    "`Corto` lo tiene todo y ocupa un byte: solo cae por el requisito anidado.",
  );
  return m.g.pasos;
}

export type CapituloSobrecarga =
  "f" | "piezas" | "describe" | "persona" | "sfinae";

export function pasosSobrecarga(c: CapituloSobrecarga): {
  pasos: readonly PasoFichas[];
  codigo: readonly string[];
} {
  if (c === "f") return { pasos: pasosF(), codigo: F.codigo };
  if (c === "piezas") return { pasos: pasosPiezas(), codigo: [] };
  if (c === "describe")
    return { pasos: pasosDescribe().pasos, codigo: DESCRIBE.codigo };
  if (c === "sfinae") return { pasos: pasosSfinae(), codigo: CODIGO_SFINAE };
  return { pasos: pasosPersona(), codigo: CODIGO_PERSONA };
}

export type Resultado = "bool" | "int" | "void";

export interface TipoOfrece {
  nombre: string;
  declaracion: string;
  ofrece: Readonly<Record<string, Resultado>>;
}

export interface Requisito {
  expresion: string;
  flecha: boolean;
}

export interface ConceptoSimple {
  nombre: string;
  requisito: Requisito;
  codigo: readonly string[];
  tipos: readonly TipoOfrece[];
}

const convierte = (r: Resultado) => r !== "void";

export function comprobar(t: TipoOfrece, r: Requisito) {
  const resultado = t.ofrece[r.expresion];
  const compila = resultado !== undefined;
  const conversion = !r.flecha || (compila && convierte(resultado));
  return { compila, conversion, cumple: compila && conversion };
}

const CON_MENOR: readonly TipoOfrece[] = [
  { nombre: "int", declaracion: "int", ofrece: { "a < b": "bool" } },
  {
    nombre: "std::string",
    declaracion: "std::string",
    ofrece: { "a < b": "bool" },
  },
  { nombre: "Sin", declaracion: "struct Sin { int x; };", ofrece: {} },
  {
    nombre: "Vacio",
    declaracion: "void operator<(...)",
    ofrece: { "a < b": "void" },
  },
];

export const ORDENABLE: ConceptoSimple = {
  nombre: "Ordenable",
  requisito: { expresion: "a < b", flecha: true },
  tipos: CON_MENOR,
  codigo: [
    "template <typename T>",
    "concept Ordenable = requires(const T a, const T b) {",
    "    { a < b } -> std::convertible_to<bool>;",
    "};",
  ],
};
export const SOLO_COMPILA: ConceptoSimple = {
  nombre: "SoloCompila",
  requisito: { expresion: "a < b", flecha: false },
  tipos: CON_MENOR,
  codigo: [
    "template <typename T>",
    "concept SoloCompila = requires(const T a, const T b) {",
    "    a < b;",
    "};",
  ],
};
export const MEDIBLE: ConceptoSimple = {
  nombre: "Medible",
  requisito: { expresion: "x.size()", flecha: true },
  codigo: [
    "template <typename T>",
    "concept Medible = requires(const T x) {",
    "    { x.size() } -> std::convertible_to<std::size_t>;",
    "};",
  ],
  tipos: [
    {
      nombre: "A",
      declaracion: "int size() const",
      ofrece: { "x.size()": "int" },
    },
    {
      nombre: "B",
      declaracion: "void size() const",
      ofrece: { "x.size()": "void" },
    },
    { nombre: "C", declaracion: "int size;", ofrece: {} },
  ],
};
export const CONCEPTOS: readonly ConceptoSimple[] = [
  ORDENABLE,
  SOLO_COMPILA,
  MEDIBLE,
];

const fichaTipo = (t: TipoOfrece, r: Requisito, foco: boolean): Ficha => {
  const c = comprobar(t, r);
  const motivo = c.cumple
    ? "cumple"
    : !c.compila
      ? `${r.expresion} no compila`
      : "su resultado no se convierte";
  return {
    id: t.nombre,
    titulo: t.nombre,
    lineas: [t.declaracion],
    estado: foco ? (c.cumple ? "nueva" : "error") : "base",
    etiqueta: motivo,
  };
};

export function pasosConcepto(
  c: ConceptoSimple,
  duda?: { tipo: string; pregunta: string; pista: string; acierto: string },
) {
  const vistos: TipoOfrece[] = [];
  const zona = (id: string, titulo: string, si: boolean) => ({
    id,
    titulo,
    fichas: vistos
      .filter((t) => comprobar(t, c.requisito).cumple === si)
      .map((t) => fichaTipo(t, c.requisito, t === vistos.at(-1))),
  });
  const g = new Grabador<FotoFichas>(() => ({
    zonas: [
      zona("z-si", `${c.nombre}<T> es verdadero`, true),
      zona("z-no", "Es falso", false),
    ],
  }));
  const fin = c.codigo.findIndex((l) => l.includes(c.requisito.expresion));
  for (const t of c.tipos) {
    const r = comprobar(t, c.requisito);
    if (duda?.tipo === t.nombre)
      g.pregunta(fin, {
        pregunta: duda.pregunta,
        opciones: [
          { id: "si", texto: "Sí" },
          { id: "no", texto: "No" },
        ],
        pista: duda.pista,
        acierto: duda.acierto,
        respuesta: () => (r.cumple ? "si" : "no"),
      });
    g.paso(
      fin,
      () => void vistos.push(t),
      r.cumple
        ? `\`${t.nombre}\` cumple. Nada de esto se ejecuta: el compilador solo mira si tendría sentido.`
        : !r.compila
          ? `Con \`${t.nombre}\`, \`${c.requisito.expresion}\` no compila, y el concepto da falso, sin error.`
          : `Con \`${t.nombre}\`, la expresión compila, y devuelve \`void\`.`,
    );
  }
  return g.pasos;
}

export const CODIGO_RARO = [
  "struct Raro {",
  "    int v;",
  "    bool operator<(const Raro&) const { return true; }",
  "};",
  "",
  "template <Ordenable T>",
  "const T& menor(const T& a, const T& b) { return b < a ? b : a; }",
  "",
  "static_assert(Ordenable<Raro>);",
  "Raro a{1}, b{2};",
  'std::println("{}", menor(a, b).v);',
  'std::println("{}", menor(b, a).v);',
];

interface Raro {
  v: number;
}
const menorQue = () => true;
const menor = (a: Raro, b: Raro) => (menorQue() ? b : a);

export function correrRaro() {
  const a = { v: 1 };
  const b = { v: 2 };
  return [menor(a, b).v, menor(b, a).v].map(String);
}

export function pasosRaro() {
  const salida: string[] = [];
  const reales = correrRaro();
  let pasa = false;
  const g = new Grabador<FotoFichas>(() => ({
    zonas: [
      {
        id: "z-c",
        titulo: "Lo que mira el concepto",
        fichas: pasa
          ? [
              {
                id: "s",
                titulo: "a < b compila",
                lineas: ["y da bool"],
                estado: "gana",
              },
            ]
          : [],
      },
      {
        id: "z-v",
        titulo: "Lo que pasa al ejecutar",
        fichas: salida.map((s, k) => ({
          id: `r${k}`,
          titulo: k ? "menor(b, a)" : "menor(a, b)",
          lineas: [`.v vale ${s}`],
          estado: "error" as const,
        })),
      },
    ],
    salida: [...salida],
  }));
  g.paso(
    8,
    () => {
      pasa = true;
    },
    "`Raro` satisface `Ordenable`: la sintaxis encaja.",
  );
  g.paso(
    10,
    () => void salida.push(reales[0]!),
    "`a < b` y `b < a` son verdaderos a la vez.",
  );
  g.pregunta(11, {
    pregunta: "Mismos dos objetos, al revés. ¿Qué imprime?",
    opciones: [
      { id: "2", texto: "2" },
      { id: "1", texto: "1" },
    ],
    pista:
      "`menor` devuelve su segundo argumento si `b < a`, y eso siempre es verdadero.",
    acierto: "1: `menor` depende del orden de los argumentos.",
    respuesta: () => reales[1]!,
  });
  g.paso(
    11,
    () => void salida.push(reales[1]!),
    "Ninguna comprobación del compilador detecta esto.",
  );
  return g.pasos;
}

export const CODIGO_CUERPO = [
  "template <Ordenable T>",
  "bool igual(const T& a, const T& b) { return a == b; }",
  "",
  "struct T1 { bool operator<(const T1&) const; };",
  "",
  "igual(1, 2);",
  "igual(T1{}, T1{});",
];

export const SIN_IGUAL_T1 =
  "invalid operands to binary expression ('const T1' and 'const T1')";

export function pasosCuerpo() {
  let firma: Ficha[] = [];
  let cuerpo: Ficha[] = [];
  let fallo: Fallo | undefined;
  const g = new Grabador<FotoFichas>(() => ({
    zonas: [
      { id: "z-f", titulo: "En la firma", fichas: firma },
      { id: "z-c", titulo: "En el cuerpo", fichas: cuerpo },
    ],
    ...(fallo && { fallo }),
  }));
  g.paso(
    5,
    () => {
      firma = [{ id: "f", titulo: "Ordenable<int>", etiqueta: "cumple" }];
      cuerpo = [{ id: "c", titulo: "a == b", etiqueta: "int tiene ==" }];
    },
    "`igual(1, 2)` compila, porque `int` tiene `==`, aunque `Ordenable` no lo pide.",
  );
  g.pregunta(6, {
    pregunta: "`T1` tiene `<` y no tiene `==`. ¿Dónde sale el error?",
    opciones: [
      { id: "llamada", texto: "En la llamada" },
      { id: "cuerpo", texto: "En el cuerpo de `igual`" },
    ],
    pista: "¿Qué pide `Ordenable`? ¿`T1` lo tiene?",
    acierto: "En el cuerpo: `T1` cumple el concepto, así que la llamada pasa.",
    respuesta: () => (fallo ? "cuerpo" : "llamada"),
  });
  g.paso(
    1,
    () => {
      firma = [
        {
          id: "f",
          titulo: "Ordenable<T1>",
          estado: "gana",
          etiqueta: "cumple",
        },
      ];
      cuerpo = [
        {
          id: "c",
          titulo: "a == b",
          estado: "error",
          etiqueta: "al instanciar",
        },
      ];
      fallo = { id: "cuerpo", titulo: SIN_IGUAL_T1, norma: "[temp.inst]" };
    },
    "Un concepto protege la entrada y deja el cuerpo a la instanciación. Hay que escribirlo pensando en todo lo que el cuerpo usa.",
  );
  return g.pasos;
}

export type CapituloConcepto =
  "ordenable" | "medible" | "contenedor" | "raro" | "cuerpo";

export function pasosRequisito(c: CapituloConcepto): {
  pasos: readonly PasoFichas[];
  codigo: readonly string[];
} {
  if (c === "ordenable")
    return {
      pasos: pasosConcepto(ORDENABLE, {
        tipo: "Vacio",
        pregunta: "`Vacio` tiene un `<` que devuelve `void`. ¿Es `Ordenable`?",
        pista: "`a < b` compila. ¿Y la flecha?",
        acierto: "No: la flecha pide que el resultado se convierta a `bool`.",
      }),
      codigo: ORDENABLE.codigo,
    };
  if (c === "medible")
    return {
      pasos: pasosConcepto(MEDIBLE, {
        tipo: "C",
        pregunta: "En `C`, `size` es un campo. ¿Es `Medible`?",
        pista: "`x.size()` llama a algo. ¿Se puede llamar a un campo `int`?",
        acierto: "No: un campo `int` no se puede llamar.",
      }),
      codigo: MEDIBLE.codigo,
    };
  if (c === "contenedor")
    return { pasos: pasosContenedor(), codigo: CODIGO_CONTENEDOR };
  if (c === "raro") return { pasos: pasosRaro(), codigo: CODIGO_RARO };
  return { pasos: pasosCuerpo(), codigo: CODIGO_CUERPO };
}
