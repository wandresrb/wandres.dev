import type { Ficha, FotoFichas, PasoFichas } from "./cpp-fichas";
import { Grabador, type Fallo } from "./cpp-traza";

export type Arg = "lvalue" | "rvalue" | "const";
export type Forma = "valor" | "const" | "fijo" | "mal" | "bien";

export const ARGS: Record<Arg, { codigo: string; nota: string }> = {
  lvalue: { codigo: "r", nota: "lvalue: tiene nombre" },
  rvalue: { codigo: "R{}", nota: "rvalue: un temporal" },
  const: { codigo: "k", nota: "lvalue const" },
};

export const FORMAS: Record<
  Forma,
  { firma: string; cuerpo: string; nombre: string }
> = {
  valor: { firma: "T x", cuerpo: "Caja(x)", nombre: "por_valor" },
  const: { firma: "const T& x", cuerpo: "Caja(x)", nombre: "por_const" },
  fijo: { firma: "R&& x", cuerpo: "Caja(std::move(x))", nombre: "fijo" },
  mal: { firma: "T&& x", cuerpo: "Caja(x)", nombre: "hace_mal" },
  bien: {
    firma: "T&& x",
    cuerpo: "Caja(std::forward<T>(x))",
    nombre: "hace_bien",
  },
};

export const deducirT = (a: Arg) =>
  a === "lvalue" ? "R&" : a === "const" ? "const R&" : "R";

export function colapsar(t: string) {
  if (t.endsWith("&&")) return t;
  return t.endsWith("&") ? t : `${t}&&`;
}

export const SIN_CANDIDATA = "no matching function for call to 'fijo'";

export interface Viaje {
  t?: string;
  parametro?: string;
  entra?: "copia";
  pasa?: "copia" | "mueve";
  error?: string;
}

export function viajar(forma: Forma, arg: Arg): Viaje {
  if (forma === "fijo")
    return arg === "rvalue"
      ? { parametro: "R&&", pasa: "mueve" }
      : { error: SIN_CANDIDATA };
  if (forma === "valor")
    return {
      t: "R",
      parametro: "R",
      ...(arg !== "rvalue" && { entra: "copia" }),
      pasa: "copia",
    };
  if (forma === "const")
    return { t: "R", parametro: "const R&", pasa: "copia" };
  const t = deducirT(arg);
  const parametro = colapsar(t);
  return {
    t,
    parametro,
    pasa: forma === "bien" && arg === "rvalue" ? "mueve" : "copia",
  };
}

export const salidaDe = (v: Viaje) =>
  [v.entra, v.pasa].filter((x): x is "copia" | "mueve" => Boolean(x));

const llamadaDe = (forma: Forma, arg: Arg) =>
  `${FORMAS[forma].nombre}(${ARGS[arg].codigo})`;

export function codigoViaje(forma: Forma, arg: Arg) {
  const f = FORMAS[forma];
  const plantilla = forma !== "fijo";
  return [
    ...(plantilla ? ["template <typename T>"] : [""]),
    `Caja ${f.nombre}(${f.firma}) { return ${f.cuerpo}; }`,
    "",
    llamadaDe(forma, arg) + ";",
    "",
    "// Caja(const R&) copia; Caja(R&&) mueve",
  ];
}

const ctor = (pasa: "copia" | "mueve" | undefined): Ficha => ({
  id: "ctor",
  titulo: pasa === "mueve" ? "Caja(R&& x)" : "Caja(const R& x)",
  lineas: [pasa ?? "copia"],
  estado: "gana",
});

function grabarViaje(
  g: Grabador<FotoFichas>,
  estado: { foto: FotoFichas },
  forma: Forma,
  arg: Arg,
  ask?: { pregunta: string; pista: string; acierto: string },
) {
  const v = viajar(forma, arg);
  const salida: string[] = [];
  const codigo = codigoViaje(forma, arg);
  const desde = g.pasos.length;
  const quien: Ficha = {
    id: "arg",
    titulo: ARGS[arg].codigo,
    lineas: [ARGS[arg].nota],
  };
  const funcion = (mostrarX: boolean): Ficha[] => [
    ...(v.t
      ? [{ id: "t", titulo: `T = ${v.t}`, estado: "nueva" as const }]
      : []),
    ...(mostrarX
      ? [
          {
            id: "x",
            titulo: `${v.parametro} x`,
            etiqueta: "dentro, x tiene nombre: es un lvalue",
          },
        ]
      : []),
  ];
  const zonas = (f: Ficha[], c: Ficha[]) => [
    { id: "z-quien", titulo: "Quien llama", fichas: [quien] },
    { id: "z-fun", titulo: FORMAS[forma].nombre, fichas: f },
    { id: "z-caja", titulo: "Constructor de Caja", fichas: c },
  ];
  const poner = (foto: FotoFichas) => {
    estado.foto = foto;
  };
  g.paso(
    3,
    () => poner({ zonas: zonas([], []), salida: [...salida] }),
    `\`${llamadaDe(forma, arg)}\`: ${ARGS[arg].nota}.`,
  );
  if (v.error) {
    const fallo: Fallo = {
      id: "sin-candidata",
      titulo: v.error,
      norma: "[over.match.viable]",
    };
    g.paso(
      1,
      () => poner({ zonas: zonas([], []), salida: [...salida], fallo }),
      "Una referencia a rvalue con el tipo fijo no se ata a un lvalue: no compila.",
    );
    for (const p of g.pasos.slice(desde)) p.codigo = codigo;
    return;
  }
  g.paso(
    1,
    () => {
      if (v.entra) salida.push(v.entra);
      poner({
        zonas: zonas(funcion(true), []),
        enlaces: [{ desde: "arg", hacia: "x" }],
        salida: [...salida],
      });
    },
    v.entra
      ? "El parámetro es un objeto nuevo: entrar ya costó una copia."
      : forma === "valor"
        ? "El temporal se convierte en `x` sin copiar: es la elisión de categorías de valor."
        : `\`x\` es una referencia: entrar no cuesta nada.`,
  );
  if (ask)
    g.pregunta(1, {
      pregunta: ask.pregunta,
      opciones: [
        { id: "copia", texto: "`copia`" },
        { id: "mueve", texto: "`mueve`" },
      ],
      pista: ask.pista,
      acierto: ask.acierto,
      respuesta: () => v.pasa!,
    });
  g.paso(
    1,
    () => {
      salida.push(v.pasa!);
      poner({
        zonas: zonas(funcion(true), [ctor(v.pasa)]),
        enlaces: [
          { desde: "arg", hacia: "x" },
          { desde: "x", hacia: "ctor" },
        ],
        salida: [...salida],
      });
    },
    v.pasa === "mueve"
      ? "Llega como rvalue: gana el constructor que mueve."
      : "Llega como lvalue: gana el constructor que copia.",
  );
  for (const p of g.pasos.slice(desde)) p.codigo = codigo;
}

function correrViajes(
  viajes: readonly (readonly [
    Forma,
    Arg,
    Parameters<typeof grabarViaje>[4]?,
  ])[],
) {
  const estado: { foto: FotoFichas } = { foto: { zonas: [] } };
  const g = new Grabador<FotoFichas>(() => estado.foto);
  for (const [f, a, ask] of viajes) grabarViaje(g, estado, f, a, ask);
  return g.pasos;
}

export const pasosIngenuas = () =>
  correrViajes([
    ["valor", "lvalue"],
    ["valor", "rvalue"],
    [
      "const",
      "rvalue",
      {
        pregunta:
          "`x` es `const R&`, y el argumento era un temporal. ¿Qué imprime?",
        pista: "`Caja(R&&)` no acepta un `const`.",
        acierto:
          "`copia`: `const T&` acepta todo y olvida que era un temporal.",
      },
    ],
    ["fijo", "rvalue"],
    ["fijo", "lvalue"],
  ]);

export const pasosForward = () =>
  correrViajes([
    ["mal", "lvalue"],
    [
      "mal",
      "rvalue",
      {
        pregunta: "Sin `forward`, con un temporal. ¿Qué imprime?",
        pista: "Dentro, `x` tiene nombre.",
        acierto: "`copia`: `T` guardó que era un rvalue, y nadie lo usó.",
      },
    ],
    ["bien", "lvalue"],
    [
      "bien",
      "rvalue",
      {
        pregunta: "Con `std::forward<T>(x)` y `T` = `R`. ¿Qué imprime?",
        pista: "Si `T` no es una referencia, `forward` da un rvalue.",
        acierto:
          "`mueve`: `forward` convierte solo si el argumento era un rvalue.",
      },
    ],
  ]);

export const pasosLibre = (forma: Forma, arg: Arg) =>
  correrViajes([[forma, arg]]);

const LLAMADAS_F = [
  { codigo: "f(r);", arg: "lvalue", texto: "r" },
  { codigo: "f(R{});", arg: "rvalue", texto: "R{}" },
  { codigo: "f(k);", arg: "const", texto: "k" },
  { codigo: "f(std::move(r));", arg: "rvalue", texto: "std::move(r)" },
] as const;

export const CODIGO_COLAPSO = [
  "template <typename T>",
  "void f(T&& x);",
  "",
  "R r;",
  "const R k;",
  ...LLAMADAS_F.map((l) => l.codigo),
];

export function pasosColapso() {
  let foto: FotoFichas = {
    zonas: [
      { id: "z-a", titulo: "Argumento", fichas: [] },
      { id: "z-t", titulo: "T se deduce", fichas: [] },
      { id: "z-r", titulo: "T&& queda", fichas: [] },
    ],
  };
  const g = new Grabador<FotoFichas>(() => foto);
  const ver = (k: number) => {
    const l = LLAMADAS_F[k]!;
    const t = deducirT(l.arg);
    const queda = colapsar(t);
    foto = {
      zonas: [
        {
          id: "z-a",
          titulo: "Argumento",
          fichas: [
            {
              id: "a",
              titulo: l.texto,
              lineas: [ARGS[l.arg].nota.split(":")[0]!],
            },
          ],
        },
        {
          id: "z-t",
          titulo: "T se deduce",
          fichas: [{ id: "t", titulo: `T = ${t}`, estado: "nueva" }],
        },
        {
          id: "z-r",
          titulo: "T&& queda",
          fichas: [
            {
              id: "r",
              titulo: `${t} &&`,
              lineas: [`colapsa en ${queda}`],
              estado: "gana",
            },
          ],
        },
      ],
      enlaces: [
        { desde: "a", hacia: "t" },
        { desde: "t", hacia: "r" },
      ],
    };
  };
  g.paso(
    5,
    () => ver(0),
    "Con un lvalue, `T` guarda la referencia. `R& &&` no se puede escribir a mano, pero sale al sustituir: basta un `&` para que quede `&`.",
  );
  g.pregunta(6, {
    pregunta: "`f(R{})`. ¿Qué es `T`?",
    opciones: [
      { id: "R", texto: "`R`" },
      { id: "R&", texto: "`R&`" },
      { id: "R&&", texto: "`R&&`" },
    ],
    pista: "Con un rvalue, `T` no lleva referencia.",
    acierto: "`R` a secas. Así queda guardado que era un rvalue.",
    respuesta: () => deducirT("rvalue"),
  });
  g.paso(6, () => ver(1), "`R` más `&&` da `R&&`.");
  g.paso(7, () => ver(2), "El `const` también queda guardado en `T`.");
  g.paso(
    8,
    () => ver(3),
    "`std::move(r)` es un rvalue, aunque `r` tenga nombre.",
  );
  return g.pasos;
}

export interface Firma {
  id: string;
  codigo: string;
  formaExacta: boolean;
  deduce: boolean;
}

export const FIRMAS: readonly Firma[] = [
  { id: "f", codigo: "void f(T&& x)", formaExacta: true, deduce: true },
  {
    id: "g",
    codigo: "void g(std::vector<T>&& v)",
    formaExacta: false,
    deduce: true,
  },
  { id: "h", codigo: "void h(auto&& x)", formaExacta: true, deduce: true },
  { id: "k", codigo: "void k(int&& x)", formaExacta: false, deduce: false },
  {
    id: "meter",
    codigo: "Cola<T>::meter(T&& v)",
    formaExacta: true,
    deduce: false,
  },
  {
    id: "poner",
    codigo: "Cola<T>::poner(U&& v)",
    formaExacta: true,
    deduce: true,
  },
  {
    id: "fijar",
    codigo: "Cola<T>::fijar(const U&& v)",
    formaExacta: false,
    deduce: true,
  },
];

export const esReenvio = (f: Firma) => f.formaExacta && f.deduce;

export const CODIGO_SENALES = [
  "template <typename T> void f(T&& x);",
  "template <typename T> void g(std::vector<T>&& v);",
  "void h(auto&& x);",
  "void k(int&& x);",
  "",
  "template <typename T>",
  "struct Cola {",
  "    void meter(T&& v);",
  "    template <typename U> void poner(U&& v);",
  "    template <typename U> void fijar(const U&& v);",
  "};",
];
const LINEA_FIRMA: Record<string, number> = {
  f: 0,
  g: 1,
  h: 2,
  k: 3,
  meter: 7,
  poner: 8,
  fijar: 9,
};

const PREGUNTADAS: Record<string, { pista: string; acierto: string }> = {
  g: {
    pista: "Mira la forma: ¿es `T&&` a secas?",
    acierto:
      "Referencia a rvalue: `T` se deduce, pero la forma no es exactamente `T&&`.",
  },
  meter: {
    pista: "`T` se fijó al escribir `Cola<int>`. ¿Se deduce en la llamada?",
    acierto: "Referencia a rvalue: `T` ya se fijó con la clase.",
  },
  fijar: {
    pista: "Un `const` cambia la forma.",
    acierto: "Referencia a rvalue: `const U&&` no es de reenvío.",
  },
};

export function pasosSenales() {
  const clasificadas: { f: Firma; ultima: boolean }[] = [];
  const zona = (id: string, titulo: string, reenvio: boolean) => ({
    id,
    titulo,
    fichas: clasificadas
      .filter((c) => esReenvio(c.f) === reenvio)
      .map((c) => ({
        id: c.f.id,
        titulo: c.f.codigo,
        estado: c.ultima ? ("nueva" as const) : ("base" as const),
      })),
  });
  const g = new Grabador<FotoFichas>(() => ({
    zonas: [
      zona("z-r", "Referencia de reenvío", true),
      zona("z-v", "Referencia a rvalue", false),
    ],
  }));
  for (const f of FIRMAS) {
    const duda = PREGUNTADAS[f.id];
    if (duda)
      g.pregunta(LINEA_FIRMA[f.id]!, {
        pregunta: `\`${f.codigo}\`. ¿Qué es?`,
        opciones: [
          { id: "reenvio", texto: "Referencia de reenvío" },
          { id: "rvalue", texto: "Referencia a rvalue" },
        ],
        pista: duda.pista,
        acierto: duda.acierto,
        respuesta: () => (esReenvio(f) ? "reenvio" : "rvalue"),
      });
    g.paso(
      LINEA_FIRMA[f.id]!,
      () => {
        for (const c of clasificadas) c.ultima = false;
        clasificadas.push({ f, ultima: true });
      },
      esReenvio(f)
        ? "Forma exacta, y el tipo se deduce aquí: acepta cualquier cosa."
        : "Le falta una de las dos señales.",
    );
  }
  return g.pasos;
}

export const CODIGO_DOS_VECES = [
  "template <typename T>",
  "void guarda_dos(T&& x) {",
  "    a.push_back(std::forward<T>(x));",
  "    b.push_back(std::forward<T>(x));",
  "}",
  "",
  'guarda_dos(std::string("otra cadena larga…"));',
];

export function guardarDos(arg: Arg, largo: number) {
  const a = largo;
  const b = arg === "rvalue" ? 0 : largo;
  return { a, b };
}

export function pasosDosVeces() {
  const largo = 42;
  const final = guardarDos("rvalue", largo);
  let x = largo;
  let a: number | undefined;
  let b: number | undefined;
  const ficha = (id: string, titulo: string, n: number | undefined): Ficha => ({
    id,
    titulo,
    lineas: [n === undefined ? "sin nada" : `${n} letras`],
    estado: n === 0 ? "error" : n === undefined ? "apagada" : "base",
  });
  const g = new Grabador<FotoFichas>(() => ({
    zonas: [
      { id: "z-x", titulo: "Argumento", fichas: [ficha("x", "x", x)] },
      {
        id: "z-v",
        titulo: "Vectores",
        fichas: [ficha("a", "a.back()", a), ficha("b", "b.back()", b)],
      },
    ],
  }));
  g.paso(
    6,
    () => {},
    "Llega un temporal de 42 letras, así que `forward` dará un rvalue.",
  );
  g.paso(
    2,
    () => {
      a = final.a;
      x = final.b;
    },
    "El primer `forward` mueve: `a` se lleva las letras y `x` queda vaciado.",
  );
  g.pregunta(3, {
    pregunta: "El segundo `forward`. ¿Cuántas letras recibe `b`?",
    opciones: [
      { id: "0", texto: "0" },
      { id: "42", texto: "42" },
    ],
    pista: "`x` ya entregó lo que tenía.",
    acierto:
      "0, medido con libc++. La norma solo promete un objeto válido de valor sin especificar.",
    respuesta: () => String(final.b),
  });
  g.paso(
    3,
    () => {
      b = final.b;
    },
    "Reenvía solo en el último uso.",
  );
  return g.pasos;
}

export type Capitulo =
  "ingenuas" | "colapso" | "senales" | "forward" | "dos-veces";

export function pasosDe(c: Capitulo): {
  pasos: readonly PasoFichas[];
  codigo: readonly string[];
} {
  if (c === "ingenuas") return { pasos: pasosIngenuas(), codigo: [] };
  if (c === "colapso") return { pasos: pasosColapso(), codigo: CODIGO_COLAPSO };
  if (c === "senales") return { pasos: pasosSenales(), codigo: CODIGO_SENALES };
  if (c === "forward") return { pasos: pasosForward(), codigo: [] };
  return { pasos: pasosDosVeces(), codigo: CODIGO_DOS_VECES };
}
