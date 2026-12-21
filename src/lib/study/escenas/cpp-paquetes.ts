import { Mesa } from "./cpp-mesa";
import type { Ficha, FotoFichas, PasoFichas } from "./cpp-fichas";
import { Grabador, type Fallo } from "./cpp-traza";

export type Paquetes = Readonly<Record<string, readonly string[]>>;

function inicioDelPatron(texto: string, fin: number) {
  let hondo = 0;
  for (let i = fin - 1; i >= 0; i--) {
    const c = texto[i]!;
    if (c === ")" || c === ">") hondo += 1;
    else if (c === "(" || c === "<") {
      if (hondo === 0) return i + 1;
      hondo -= 1;
    } else if (c === "," && hondo === 0) return i + 1;
  }
  return 0;
}

export function expandir(texto: string, paquetes: Paquetes) {
  const nombres = Object.keys(paquetes);
  const tam = paquetes[nombres[0]!]!.length;
  let r = texto.replace(/sizeof\.\.\.\(\w+\)/g, String(tam));
  for (let k = r.indexOf("..."); k >= 0; k = r.indexOf("...")) {
    const inicio = inicioDelPatron(r, k);
    const patron = r.slice(inicio, k).trim();
    const copias = Array.from({ length: tam }, (_, j) =>
      patron.replace(/\w+/g, (n) =>
        Object.hasOwn(paquetes, n) ? paquetes[n]![j]! : n,
      ),
    );
    r = r.slice(0, inicio) + copias.join(", ") + r.slice(k + 3);
  }
  return r;
}

export const patronDe = (texto: string) => {
  const k = texto.indexOf("...");
  return texto.slice(inicioDelPatron(texto, k), k).trim();
};

export type FormaPliegue = "izq" | "der" | "izq-i" | "der-i";

export interface Pliegue {
  forma: FormaPliegue;
  op: string;
  inicial?: number;
}

const NEUTRO: Readonly<Record<string, string>> = {
  "&&": "true",
  "||": "false",
  ",": "void()",
};

export const SIN_RESPALDO = (op: string) =>
  `unary fold expression has empty expansion for operator '${op}' with no fallback value`;

const operar = (a: number, op: string, b: number) => {
  if (op === "-") return a - b;
  if (op === "+") return a + b;
  return op === "&&" ? Number(a && b) : Number(a || b);
};

export interface Reduccion {
  etapas: readonly string[];
  valor?: string;
  error?: string;
}

export function plegar(p: Pliegue, xs: readonly number[]): Reduccion {
  const izquierda = p.forma.startsWith("izq");
  const lista = xs.map(String);
  const conInicial = p.inicial !== undefined;
  if (conInicial) {
    if (izquierda) lista.unshift(String(p.inicial));
    else lista.push(String(p.inicial));
  }
  if (!lista.length) {
    const v = NEUTRO[p.op];
    return v
      ? { etapas: [v], valor: v }
      : { etapas: [], error: SIN_RESPALDO(p.op) };
  }
  const n = lista.map(Number);
  const etapas: string[] = [];
  let quedan = [...n];
  const escribir = (l: readonly number[]): string => {
    if (l.length === 1) return String(l[0]);
    if (izquierda) {
      const resto = l.slice(0, -1);
      const a = resto.length === 1 ? String(resto[0]) : `(${escribir(resto)})`;
      return `${a} ${p.op} ${l.at(-1)}`;
    }
    const resto = l.slice(1);
    const b = resto.length === 1 ? String(resto[0]) : `(${escribir(resto)})`;
    return `${l[0]} ${p.op} ${b}`;
  };
  while (quedan.length > 1) {
    etapas.push(escribir(quedan));
    quedan = izquierda
      ? [operar(quedan[0]!, p.op, quedan[1]!), ...quedan.slice(2)]
      : [...quedan.slice(0, -2), operar(quedan.at(-2)!, p.op, quedan.at(-1)!)];
  }
  const valor = String(quedan[0]);
  etapas.push(valor);
  return { etapas, valor };
}

const paqueteFichas = (nombre: string, xs: readonly string[]): Ficha[] =>
  xs.map((x, k) => ({ id: `e${k}`, titulo: `${nombre}[${k}]`, lineas: [x] }));

const fotoExpansion = (
  texto: string,
  xs: readonly string[],
  hechas: readonly string[],
  resultado?: string,
): FotoFichas => ({
  zonas: [
    {
      id: "z-p",
      titulo: "Paquete",
      fichas: xs.length
        ? paqueteFichas("xs", xs)
        : [{ id: "vacio", titulo: "vacío", estado: "apagada" }],
    },
    {
      id: "z-e",
      titulo: "Se escribe",
      fichas: [
        {
          id: "patron",
          titulo: texto,
          lineas: [`se repite: ${patronDe(texto) || texto}`],
        },
      ],
    },
    {
      id: "z-r",
      titulo: "El compilador genera",
      fichas: [
        ...hechas.map((h, k) => ({ id: `c${k}`, titulo: h })),
        ...(resultado !== undefined
          ? [
              {
                id: "fin",
                titulo: resultado || "(nada)",
                estado: "gana" as const,
              },
            ]
          : []),
      ],
    },
  ],
  enlaces: hechas.map((_, k) => ({ desde: `e${k}`, hacia: `c${k}` })),
});

function grabarExpansion(
  g: Grabador<FotoFichas>,
  e: { foto: FotoFichas },
  texto: string,
  xs: readonly string[],
  linea: number,
) {
  const final = expandir(texto, { xs });
  const copias = xs.map((x) => patronDe(texto).replace(/\bxs\b/g, x));
  e.foto = fotoExpansion(texto, xs, []);
  g.paso(
    linea,
    () => {},
    `El patrón es lo que queda a la izquierda de \`...\`: \`${patronDe(texto)}\`.`,
  );
  copias.forEach((_, k) =>
    g.paso(
      linea,
      () => {
        e.foto = fotoExpansion(texto, xs, copias.slice(0, k + 1));
      },
      `Una copia por elemento: \`${copias[k]}\`.`,
    ),
  );
  g.paso(
    linea,
    () => {
      e.foto = fotoExpansion(texto, xs, [], final);
    },
    `Queda \`${final}\`.`,
  );
}

const LISTA = ["a", "b"];

export const CODIGO_EXPANDIR = [
  "template <typename... Ts>",
  "void uno(Ts... xs) {",
  "    f(xs...);",
  "    f(xs + 1 ...);",
  "    g(h(xs)...);",
  "    g(h(xs...));",
  "    sizeof...(xs);",
  "}",
];

export function pasosExpandir() {
  const e: { foto: FotoFichas } = {
    foto: fotoExpansion("f(xs...)", LISTA, []),
  };
  const g = new Grabador<FotoFichas>(() => e.foto);
  grabarExpansion(g, e, "f(xs...)", LISTA, 2);
  grabarExpansion(g, e, "f(xs + 1 ...)", LISTA, 3);
  g.pregunta(4, {
    pregunta: "`g(h(xs)...)`, con `a` y `b`. ¿Qué genera?",
    opciones: [
      { id: "g(h(a), h(b))", texto: "`g(h(a), h(b))`" },
      { id: "g(h(a, b))", texto: "`g(h(a, b))`" },
    ],
    pista: "Los puntos están fuera de `h(...)`.",
    acierto: "Se repite `h(xs)`, entero.",
    respuesta: () => expandir("g(h(xs)...)", { xs: LISTA }),
  });
  grabarExpansion(g, e, "g(h(xs)...)", LISTA, 4);
  g.pregunta(5, {
    pregunta: "`g(h(xs...))`: los puntos entraron. ¿Qué genera?",
    opciones: [
      { id: "g(h(a), h(b))", texto: "`g(h(a), h(b))`" },
      { id: "g(h(a, b))", texto: "`g(h(a, b))`" },
    ],
    pista: "Ahora a la izquierda de `...` solo está `xs`.",
    acierto: "Se repite solo `xs`, y `h` se llama una vez.",
    respuesta: () => expandir("g(h(xs...))", { xs: LISTA }),
  });
  grabarExpansion(g, e, "g(h(xs...))", LISTA, 5);
  g.paso(
    6,
    () => {
      e.foto = fotoExpansion(
        "sizeof...(xs)",
        LISTA,
        [],
        expandir("sizeof...(xs)", { xs: LISTA }),
      );
    },
    "`sizeof...` no mide bytes: cuenta los elementos del paquete, al compilar.",
  );
  return g.pasos;
}

export const textoPliegue = (p: Pliegue) => {
  const i = p.inicial;
  if (p.forma === "izq") return `(... ${p.op} xs)`;
  if (p.forma === "der") return `(xs ${p.op} ...)`;
  if (p.forma === "izq-i") return `(${i} ${p.op} ... ${p.op} xs)`;
  return `(xs ${p.op} ... ${p.op} ${i})`;
};

const fotoPliegue = (
  p: Pliegue,
  xs: readonly number[],
  etapa: number,
  r: Reduccion,
  salida: readonly string[],
): FotoFichas => ({
  zonas: [
    {
      id: "z-p",
      titulo: "Se escribe",
      fichas: [
        {
          id: "pl",
          titulo: textoPliegue(p),
          lineas: [`xs = ${xs.join(", ") || "vacío"}`],
        },
      ],
    },
    {
      id: "z-r",
      titulo: "Se agrupa y se reduce",
      fichas: r.etapas.slice(0, etapa + 1).map((t, k) => ({
        id: `et${k}`,
        titulo: t,
        estado: k === etapa ? ("nueva" as const) : ("apagada" as const),
      })),
    },
  ],
  salida: [...salida],
  ...(r.error && {
    fallo: {
      id: "vacio",
      titulo: r.error,
      norma: "[temp.variadic]",
    } satisfies Fallo,
  }),
});

export function correrPliegue(
  p: Pliegue,
  xs: readonly number[],
  duda?: { opciones: readonly string[]; pista: string; acierto: string },
) {
  const r = plegar(p, xs);
  const salida: string[] = [];
  let foto = fotoPliegue(p, xs, 0, { etapas: [] }, salida);
  const g = new Grabador<FotoFichas>(() => foto);
  if (duda)
    g.pregunta(0, {
      pregunta: `\`${textoPliegue(p)}\` con ${xs.join(", ") || "un paquete vacío"}. ¿Cuánto da?`,
      opciones: duda.opciones.map((id) => ({ id, texto: id })),
      pista: duda.pista,
      acierto: duda.acierto,
      respuesta: () => r.valor ?? "no compila",
    });
  if (r.error)
    g.paso(
      0,
      () => {
        foto = fotoPliegue(p, xs, 0, r, salida);
      },
      "Sin elementos y sin valor inicial, no hay nada que devolver: no compila.",
    );
  r.etapas.forEach((_, k) =>
    g.paso(
      0,
      () => {
        if (k === r.etapas.length - 1) salida.push(r.valor!);
        foto = fotoPliegue(p, xs, k, r, salida);
      },
      k === r.etapas.length - 1
        ? `Da ${r.valor}.`
        : "Se resuelve lo de adentro.",
    ),
  );
  return g.pasos;
}

const IZQ: Pliegue = { forma: "izq", op: "-" };
const DER: Pliegue = { forma: "der", op: "-" };

export const CODIGO_PLEGAR = [
  "template <typename... Ts> auto izq(Ts... xs) { return (... - xs); }",
  "template <typename... Ts> auto der(Ts... xs) { return (xs - ...); }",
  "",
  "izq(10, 3, 2);",
  "der(10, 3, 2);",
];

export function pasosPlegar() {
  const conLinea = (pasos: PasoFichas[], linea: number) =>
    pasos.map((p) => ({ ...p, lineas: [linea] }));
  return [
    ...conLinea(correrPliegue(IZQ, [10, 3, 2]), 3),
    ...conLinea(
      correrPliegue(DER, [10, 3, 2], {
        opciones: ["5", "9", "15"],
        pista:
          "Con los puntos a la derecha del paquete, se agrupa por la derecha.",
        acierto:
          "9, porque es `10 - (3 - 2)`. Con la suma daría igual; con la resta, no.",
      }),
      4,
    ),
  ];
}

export const CODIGO_VACIO = [
  "template <typename... Ts> auto a(Ts... xs) { return (xs + ...); }",
  "template <typename... Ts> auto b(Ts... xs) { return (0 + ... + xs); }",
  "template <typename... Ts> auto c(Ts... xs) { return (xs && ...); }",
  "",
  "a();",
  "b();",
  "c();",
];

export function pasosVacio() {
  return [
    ...correrPliegue({ forma: "der", op: "+" }, []).map((p) => ({
      ...p,
      lineas: [4],
    })),
    ...correrPliegue({ forma: "izq-i", op: "+", inicial: 0 }, []).map((p) => ({
      ...p,
      lineas: [5],
    })),
    ...correrPliegue({ forma: "der", op: "&&" }, [], {
      opciones: ["true", "false", "no compila"],
      pista: "`&&` tiene un valor neutro: el que no cambia el resultado.",
      acierto:
        "`true`. Solo `&&`, `||` y la coma tienen uno propio: `true`, `false` y `void()`.",
    }).map((p) => ({ ...p, lineas: [6] })),
  ];
}

export const CODIGO_IMPRIME = [
  "template <typename T, typename... R>",
  "void imprime(const T& primero, const R&... resto) {",
  '    std::print("{}", primero);',
  '    ((std::print(", {}", resto)), ...);',
  '    std::println("");',
  "}",
  "",
  'imprime(1, "dos", 3.5);',
];

export function correrImprime(args: readonly string[]) {
  const [primero, ...resto] = args;
  return [primero, ...resto.map((x) => `, ${x}`)].join("");
}

export function pasosImprime() {
  const args = ["1", "dos", "3.5"];
  let impreso = "";
  let deduccion: Ficha[] = [];
  let genera: Ficha[] = [];
  const g = new Grabador<FotoFichas>(() => ({
    zonas: [
      { id: "z-d", titulo: "Se deduce", fichas: deduccion },
      { id: "z-g", titulo: "El compilador genera", fichas: genera },
    ],
    salida: impreso ? [impreso] : [],
  }));
  g.paso(
    7,
    () => {
      deduccion = [
        { id: "t", titulo: "T = int", lineas: ["primero = 1"] },
        {
          id: "r",
          titulo: "R = char[4], double",
          lineas: ['resto = "dos", 3.5'],
        },
      ];
    },
    "`primero` se separa del paquete: eso exige al menos un argumento.",
  );
  g.paso(
    2,
    () => {
      impreso = args[0]!;
    },
    "Sin coma delante.",
  );
  g.pregunta(3, {
    pregunta:
      'El plegado sobre la coma, con `"dos"` y `3.5`. ¿Qué imprime después del `1`?',
    opciones: [
      { id: ", dos, 3.5", texto: "`, dos, 3.5`" },
      { id: ", 3.5, dos", texto: "`, 3.5, dos`" },
      { id: ", dos, 3.5,", texto: "`, dos, 3.5,`" },
    ],
    pista: "La coma evalúa de izquierda a derecha.",
    acierto: "De izquierda a derecha, y sin coma al final.",
    respuesta: () => correrImprime(args).slice(args[0]!.length),
  });
  g.paso(
    3,
    () => {
      genera = args.slice(1).map((x, k) => ({
        id: `p${k}`,
        titulo: `(std::print(", {}", ${k === 0 ? `"${x}"` : x}))`,
      }));
    },
    "El patrón se repite, y las repeticiones quedan unidas con comas.",
  );
  g.paso(
    3,
    () => {
      impreso = correrImprime(args);
    },
    "Si `resto` está vacío, el plegado sobre coma no hace nada.",
  );
  return g.pasos;
}

export type Expresion =
  | { id: string; texto: string; pliegue: Pliegue }
  | { id: string; texto: string; pliegue?: undefined };

const conPliegue = (id: string, pliegue: Pliegue): Expresion => ({
  id,
  texto: textoPliegue(pliegue),
  pliegue,
});

export const EXPRESIONES: readonly Expresion[] = [
  { id: "f", texto: "f(xs...)" },
  { id: "suma", texto: "f(xs + 1 ...)" },
  { id: "fuera", texto: "g(h(xs)...)" },
  { id: "dentro", texto: "g(h(xs...))" },
  conPliegue("izq", IZQ),
  conPliegue("der", DER),
  conPliegue("suma-sola", { forma: "der", op: "+" }),
  conPliegue("suma-0", { forma: "izq-i", op: "+", inicial: 0 }),
  conPliegue("y", { forma: "der", op: "&&" }),
];

export const PAQUETES: readonly (readonly number[])[] = [
  [],
  [10],
  [10, 3],
  [10, 3, 2],
];

export function correrExpresion(e: Expresion, xs: readonly number[]) {
  if (e.pliegue) return correrPliegue(e.pliegue, xs);
  const estado: { foto: FotoFichas } = { foto: { zonas: [] } };
  const g = new Grabador<FotoFichas>(() => estado.foto);
  grabarExpansion(g, estado, e.texto, xs.map(String), 0);
  return g.pasos;
}

export const CODIGO_REENVIAR = [
  "template <typename T, typename... Args>",
  "std::unique_ptr<T> crear(Args&&... args) {",
  "    return std::unique_ptr<T>(new T(std::forward<Args>(args)...));",
  "}",
  "",
  "auto p = crear<std::string>(5, 'x');",
];

export function pasosReenviar() {
  const m = new Mesa([
    ["z-p", "Paquetes"],
    ["z-g", "El compilador genera"],
  ]);
  m.salida = [];
  const paquetes = { Args: ["int", "char"], args: ["a0", "a1"] };
  const texto = "std::forward<Args>(args)...";
  const generado = expandir(texto, paquetes);
  m.g.paso(
    5,
    () => {
      m.poner(
        "z-p",
        { id: "t", titulo: "Args", lineas: paquetes.Args },
        { id: "v", titulo: "args", lineas: paquetes.args },
      );
    },
    "`crear<std::string>(5, 'x')`: dos argumentos, y por eso dos elementos en cada paquete.",
  );
  m.g.pregunta(2, {
    pregunta: "`std::forward<Args>(args)...`. ¿Qué genera?",
    opciones: [
      { id: generado, texto: `\`${generado}\`` },
      {
        id: "std::forward<int, char>(a0, a1)",
        texto: "`std::forward<int, char>(a0, a1)`",
      },
    ],
    pista: "Los puntos repiten todo el patrón que tienen a la izquierda.",
    acierto: "Empareja cada tipo con su valor.",
    respuesta: () => generado,
  });
  m.g.paso(
    2,
    () => {
      m.poner("z-g", {
        id: "c",
        titulo: "new std::string(...)",
        lineas: generado.split(", "),
        estado: "nueva",
      });
    },
    "Es el reenvío perfecto de plantillas, aplicado a un paquete: lo que hay dentro de `std::make_unique` y `vector::emplace_back`.",
  );
  m.g.paso(
    2,
    () => {
      m.marcar("c", { estado: "gana", etiqueta: "construye en su sitio" });
      m.salida!.push("xxxxx");
    },
    "El constructor de `std::string` recibe un 5 y una `'x'`, como si lo hubieras llamado tú.",
  );
  return m.g.pasos;
}

export const CODIGO_DEDUCIR = [
  "template <typename... Ts>",
  "auto suma(Ts... xs) {",
  "    return (0 + ... + xs);",
  "}",
  "",
  "suma(1, 2);",
  "suma(1, 2.5, 3);",
];

const tipoDe = (x: string) => (x.includes(".") ? "double" : "int");

export const instancia = (args: readonly string[]) => {
  const ts = args.map(tipoDe).join(", ");
  return `suma<${ts}>(${ts})`;
};

export function pasosDeducir() {
  const m = new Mesa([
    ["z-l", "Llamadas"],
    ["z-g", "Funciones generadas"],
  ]);
  m.salida = [];
  const llamar = (id: string, args: readonly string[], total: number) => {
    m.poner("z-l", {
      id,
      titulo: `suma(${args.join(", ")})`,
      lineas: [`Ts = ${args.map(tipoDe).join(", ")}`],
    });
    m.poner("z-g", { id: `g${id}`, titulo: instancia(args), estado: "nueva" });
    m.enlazar(id, `g${id}`);
    m.salida!.push(String(total));
  };
  m.g.paso(
    5,
    () => llamar("a", ["1", "2"], 1 + 2),
    "`Ts` son dos tipos, y se genera una función concreta con dos parámetros.",
  );
  m.g.pregunta(6, {
    pregunta: "`suma(1, 2.5, 3)`. ¿Qué usa el programa?",
    opciones: [
      { id: "nueva", texto: "Otra función, con tres parámetros" },
      { id: "misma", texto: "La misma, recorriendo una lista" },
    ],
    pista: "Nada recorre una lista en ejecución.",
    acierto:
      "Otra función: la plantilla se instancia para esa combinación exacta de tipos.",
    respuesta: () => (m.esta("gb") ? "nueva" : "misma"),
  });
  m.g.paso(
    6,
    () => llamar("b", ["1", "2.5", "3"], 1 + 2.5 + 3),
    "Por eso es seguro y se puede expandir en línea. Son las dos funciones que `nm` lista en el binario.",
  );
  return m.g.pasos;
}

export type Capitulo =
  "expandir" | "plegar" | "vacio" | "imprime" | "reenviar" | "deducir";

export function pasosDe(c: Capitulo): {
  pasos: readonly PasoFichas[];
  codigo: readonly string[];
} {
  if (c === "expandir")
    return { pasos: pasosExpandir(), codigo: CODIGO_EXPANDIR };
  if (c === "plegar") return { pasos: pasosPlegar(), codigo: CODIGO_PLEGAR };
  if (c === "vacio") return { pasos: pasosVacio(), codigo: CODIGO_VACIO };
  if (c === "reenviar")
    return { pasos: pasosReenviar(), codigo: CODIGO_REENVIAR };
  if (c === "deducir") return { pasos: pasosDeducir(), codigo: CODIGO_DEDUCIR };
  return { pasos: pasosImprime(), codigo: CODIGO_IMPRIME };
}
