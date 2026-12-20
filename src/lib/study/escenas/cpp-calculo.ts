import { Mesa } from "./cpp-mesa";
import type { Ficha, FotoFichas, PasoFichas } from "./cpp-fichas";
import { Grabador, type Fallo } from "./cpp-traza";

export const POLINOMIO = 0xedb88320;

export const ronda = (c: number) =>
  (c & 1 ? POLINOMIO ^ (c >>> 1) : c >>> 1) >>> 0;

export function crearTabla() {
  return Array.from({ length: 256 }, (_, i) => {
    let c = i;
    for (let k = 0; k < 8; k++) c = ronda(c);
    return c;
  });
}

export function crc32(texto: string) {
  const tabla = crearTabla();
  let c = 0xffffffff;
  for (const ch of texto)
    c = (tabla[(c ^ ch.charCodeAt(0)) & 0xff]! ^ (c >>> 8)) >>> 0;
  return (c ^ 0xffffffff) >>> 0;
}

export const hex = (n: number) => `0x${n.toString(16).padStart(8, "0")}`;

export type Lugar =
  "variable-constexpr" | "tamano-array" | "static-assert" | "variable-normal";

export function dondeCorre(lugar: Lugar, conocido: boolean) {
  if (lugar === "variable-normal")
    return conocido ? ("sin-garantia" as const) : ("ejecucion" as const);
  return conocido ? ("compilacion" as const) : ("error" as const);
}

export const NO_CONSTANTE = (n: string) =>
  `constexpr variable '${n}' must be initialized by a constant expression`;

export type Palabra = "const" | "constexpr" | "constinit";
export interface Declaracion {
  palabra: Palabra;
  valor: "0" | "leer()";
  cambia: boolean;
}

export const NO_ASIGNA =
  "cannot assign to variable 'n' with const-qualified type 'const int'";
export const SIN_INICIAL = "variable does not have a constant initializer";
export const CONSTEVAL_NO =
  "call to consteval function 'mascara' is not a constant expression";

export function juzgar(d: Declaracion): string | undefined {
  if (d.palabra === "constexpr" && d.valor !== "0") return NO_CONSTANTE("n");
  if (d.palabra === "constinit" && d.valor !== "0") return SIN_INICIAL;
  if (d.palabra !== "constinit" && d.cambia) return NO_ASIGNA;
  return undefined;
}

export const textoDeclaracion = (d: Declaracion) =>
  `${d.palabra} int n = ${d.valor};${d.cambia ? " ++n;" : ""}`;

const moverFichas = (estado: { si: Ficha[]; no: Ficha[] }, d: Declaracion) => {
  const e = juzgar(d);
  const apagar = (l: Ficha[]) =>
    l.map((f) => ({ ...f, estado: "base" as const }));
  estado.si = apagar(estado.si);
  estado.no = apagar(estado.no);
  (e ? estado.no : estado.si).push({
    id: textoDeclaracion(d),
    titulo: textoDeclaracion(d),
    estado: e ? "error" : "nueva",
    etiqueta: e ? "no compila" : "compila",
  });
  return e;
};

export function pasoDeclaracion(
  d: Declaracion,
  estado: { si: Ficha[]; no: Ficha[] },
): { foto: FotoFichas; texto: string } {
  const e = moverFichas(estado, d);
  return {
    foto: {
      zonas: [
        { id: "z-si", titulo: "Compila", fichas: [...estado.si] },
        { id: "z-no", titulo: "No compila", fichas: [...estado.no] },
      ],
      ...(e && {
        fallo: { id: "palabra", titulo: e, norma: "[dcl.constinit]" },
      }),
    },
    texto: e
      ? `\`${d.palabra}\` no deja pasar eso.`
      : d.cambia
        ? "`constinit` fija cómo empieza y deja cambiarla después."
        : d.valor === "0"
          ? "El valor se conoce al compilar."
          : "`const` no habla de compilación: solo dice que no vas a cambiarla.",
  };
}

const DECLARACIONES: readonly (Declaracion & {
  pregunta?: { texto: string; pista: string; acierto: string };
})[] = [
  { palabra: "const", valor: "leer()", cambia: false },
  {
    palabra: "constexpr",
    valor: "leer()",
    cambia: false,
    pregunta: {
      texto: "`constexpr int n = leer();`. ¿Compila?",
      pista: "`leer()` solo se conoce al ejecutar.",
      acierto: "No: `constexpr` exige un valor calculado al compilar.",
    },
  },
  { palabra: "constinit", valor: "0", cambia: true },
  {
    palabra: "constinit",
    valor: "leer()",
    cambia: false,
    pregunta: {
      texto: "`constinit int n = leer();`. ¿Compila?",
      pista: "`constinit` exige que empiece sin código de arranque.",
      acierto:
        "No: se puede cambiar después, pero debe empezar con un valor conocido.",
    },
  },
  {
    palabra: "constexpr",
    valor: "0",
    cambia: true,
    pregunta: {
      texto: "`constexpr int n = 0; ++n;`. ¿Compila?",
      pista: "Una variable `constexpr` también es constante.",
      acierto: "No: `constexpr` en una variable incluye `const`.",
    },
  },
];

export const CODIGO_PALABRAS = DECLARACIONES.map(textoDeclaracion);

export function pasosPalabras() {
  const estado = { si: [] as Ficha[], no: [] as Ficha[] };
  let foto: FotoFichas = {
    zonas: [
      { id: "z-si", titulo: "Compila", fichas: [] },
      { id: "z-no", titulo: "No compila", fichas: [] },
    ],
  };
  const g = new Grabador<FotoFichas>(() => foto);
  DECLARACIONES.forEach((d, k) => {
    if (d.pregunta)
      g.pregunta(k, {
        pregunta: d.pregunta.texto,
        opciones: [
          { id: "si", texto: "Sí" },
          { id: "no", texto: "No" },
        ],
        pista: d.pregunta.pista,
        acierto: d.pregunta.acierto,
        respuesta: () => (juzgar(d) ? "no" : "si"),
      });
    g.paso(k, () => {
      const r = pasoDeclaracion(d, estado);
      foto = r.foto;
      return r.texto;
    });
  });
  return g.pasos;
}

export interface Celda {
  nombre: string;
  valor: string;
}

export class Indefinido extends Error {}

export class Evaluador {
  pasos = 0;
  monton = 0;

  private paso() {
    this.pasos += 1;
  }

  leer(a: readonly number[], i: number) {
    this.paso();
    if (i < 0 || i >= a.length)
      throw new Indefinido(
        `cannot refer to element ${i} of array of ${a.length} elements in a constant expression`,
      );
    return a[i]!;
  }

  dividir(a: number, b: number) {
    this.paso();
    if (b === 0) throw new Indefinido("division by zero");
    return Math.trunc(a / b);
  }

  sumar(a: number, b: number) {
    this.paso();
    const r = a + b;
    if (r > 2147483647 || r < -2147483648)
      throw new Indefinido(
        `value ${r} is outside the range of representable values of type 'int'`,
      );
    return r;
  }

  reservar() {
    this.paso();
    this.monton += 1;
  }

  liberar() {
    this.paso();
    this.monton -= 1;
  }

  terminar() {
    if (this.monton > 0)
      throw new Indefinido(
        "pointer to subobject of heap-allocated object is not a constant expression",
      );
  }
}

const zonasEval = (compilador: readonly Ficha[], binario: readonly Ficha[]) => [
  { id: "z-comp", titulo: "Dentro del compilador", fichas: compilador },
  { id: "z-bin", titulo: "En el binario", fichas: binario },
];

export const CODIGO_SUMA = [
  "constexpr int suma_hasta(int n) {",
  "    int s = 0;",
  "    for (int i = 1; i <= n; ++i) s += i;",
  "    return s;",
  "}",
  "",
  "static_assert(suma_hasta(4) == 10);",
];

export function correrSuma(n: number) {
  const e = new Evaluador();
  let s = 0;
  const huellas: { i: number; s: number; pasos: number }[] = [];
  for (let i = 1; i <= n; i = e.sumar(i, 1)) {
    s = e.sumar(s, i);
    huellas.push({ i, s, pasos: e.pasos });
  }
  return { s, huellas };
}

export function pasosEvaluador() {
  const { s: final, huellas } = correrSuma(4);
  let vars: Ficha[] = [];
  let bin: Ficha[] = [];
  const g = new Grabador<FotoFichas>(() => ({ zonas: zonasEval(vars, bin) }));
  const pinta = (i: number, s: number, pasos: number): Ficha[] => [
    { id: "i", titulo: `i = ${i}` },
    { id: "s", titulo: `s = ${s}`, estado: "nueva" },
    {
      id: "pasos",
      titulo: `${pasos} pasos`,
      estado: "apagada",
      etiqueta: "los cuenta el intérprete",
    },
  ];
  g.paso(
    6,
    () => {
      vars = [];
    },
    "Nadie ejecuta el programa. Un `static_assert` necesita ese valor ahora.",
  );
  g.paso(
    1,
    () => {
      vars = pinta(0, 0, 0);
    },
    "Dentro del compilador hay un intérprete de C++ que corre la función con el 4.",
  );
  huellas.slice(0, 2).forEach((h) =>
    g.paso(
      2,
      () => {
        vars = pinta(h.i, h.s, h.pasos);
      },
      `Vuelta con \`i\` = ${h.i}.`,
    ),
  );
  g.pregunta(2, {
    pregunta: "Faltan dos vueltas. ¿Cuánto valdrá `s` al final?",
    opciones: [
      { id: "6", texto: "6" },
      { id: "10", texto: "10" },
      { id: "4", texto: "4" },
    ],
    pista: "1 + 2 + 3 + 4.",
    acierto: "10, y el intérprete lo calcula con el mismo bucle.",
    respuesta: () => String(final),
  });
  const ultimo = huellas.at(-1)!;
  g.paso(
    2,
    () => {
      vars = pinta(ultimo.i, ultimo.s, ultimo.pasos);
    },
    "Un bucle normal: desde C++14 no hace falta recursión.",
  );
  g.paso(
    6,
    () => {
      vars = [];
      bin = [
        {
          id: "nada",
          titulo: "nada",
          estado: "apagada",
          etiqueta: "la prueba no deja código",
        },
      ];
    },
    "`static_assert` comprobó `10 == 10`. Es una prueba que corre cada vez que compilas, sin ejecutar el programa.",
  );
  return g.pasos;
}

export const CODIGO_TABLA = [
  "constexpr std::array<std::uint32_t, 256> crear_tabla() {",
  "    std::array<std::uint32_t, 256> t{};",
  "    for (std::uint32_t i = 0; i < 256; ++i) {",
  "        std::uint32_t c = i;",
  "        for (int k = 0; k < 8; ++k)",
  "            c = (c & 1) ? 0xEDB88320u ^ (c >> 1) : c >> 1;",
  "        t[i] = c;",
  "    }",
  "    return t;",
  "}",
  "",
  "inline constexpr auto TABLA = crear_tabla();",
  'static_assert(crc32("123456789") == 0xCBF43926u);',
];

export function pasosTabla() {
  const tabla = crearTabla();
  let vars: Ficha[] = [];
  let bin: Ficha[] = [];
  const g = new Grabador<FotoFichas>(() => ({ zonas: zonasEval(vars, bin) }));
  g.pregunta(11, {
    pregunta:
      "`TABLA` es una variable `constexpr`. ¿Quién calcula los 256 números?",
    opciones: [
      { id: "compilacion", texto: "El compilador" },
      { id: "ejecucion", texto: "El programa, al arrancar" },
    ],
    pista: "Una variable `constexpr` debe tener su valor al compilar.",
    acierto: "El compilador, en la máquina que compila.",
    respuesta: () => dondeCorre("variable-constexpr", true),
  });
  g.paso(11, () => {}, "Empieza el intérprete, con la misma cuenta que en C.");
  const inicio = 1;
  g.paso(
    3,
    () => {
      vars = [
        { id: "i", titulo: "i = 1" },
        { id: "c", titulo: `c = ${hex(inicio)}`, estado: "nueva" },
      ];
    },
    "La entrada 1 empieza con `c` en 1.",
  );
  let c = inicio;
  for (let k = 0; k < 8; k++) {
    c = ronda(c);
    const v = c;
    if (k > 1 && k < 7) continue;
    g.paso(
      5,
      () => {
        vars = [
          { id: "i", titulo: "i = 1" },
          { id: "k", titulo: `k = ${k}` },
          { id: "c", titulo: `c = ${hex(v)}`, estado: "nueva" },
        ];
      },
      k === 7
        ? "Ocho vueltas después, ese es el valor de la entrada 1."
        : "Si el bit bajo es 1, desplaza y mezcla con el polinomio. Si no, solo desplaza.",
    );
  }
  g.paso(
    6,
    () => {
      bin = [
        { id: "t1", titulo: `TABLA[1] = ${hex(tabla[1]!)}`, estado: "nueva" },
      ];
    },
    "Y así 256 veces.",
  );
  g.paso(
    11,
    () => {
      vars = [];
      bin = [0, 1, 2, 128, 255].map((i) => ({
        id: `t${i}`,
        titulo: `TABLA[${i}] = ${hex(tabla[i]!)}`,
      }));
    },
    "El binario trae los 256 números en su sección de datos de solo lectura (`__TEXT,__const`). No hay código de arranque ni llamada que olvidar.",
  );
  g.paso(
    12,
    () => {
      vars = [
        {
          id: "crc",
          titulo: `crc32 = ${hex(crc32("123456789"))}`,
          estado: "gana",
          etiqueta: "el valor estándar de CRC-32",
        },
      ];
    },
    "La prueba compiló y pasó.",
  );
  return g.pasos;
}

export const CODIGO_FRONTERA = [
  "constexpr int cuadrado(int x) { return x * x; }",
  "",
  "constexpr int a = cuadrado(4);",
  "int arreglo[cuadrado(3)];",
  "int b = cuadrado(4);",
  "int c = cuadrado(leer());",
  "constexpr int y = cuadrado(leer());",
];

const FILAS: readonly {
  linea: number;
  lugar: Lugar;
  conocido: boolean;
  nombre: string;
  nota: string;
}[] = [
  {
    linea: 2,
    lugar: "variable-constexpr",
    conocido: true,
    nombre: "a",
    nota: "La variable exige una constante: corre en el compilador.",
  },
  {
    linea: 3,
    lugar: "tamano-array",
    conocido: true,
    nombre: "arreglo",
    nota: "El tamaño de un array también la exige.",
  },
  {
    linea: 4,
    lugar: "variable-normal",
    conocido: true,
    nombre: "b",
    nota: "Nadie la exige. Medido: con `-O0` el binario llama a `cuadrado`, y con `-O2` no. Es decisión del optimizador, no una garantía.",
  },
  {
    linea: 5,
    lugar: "variable-normal",
    conocido: false,
    nombre: "c",
    nota: "`leer()` no se conoce al compilar: es una llamada normal, y compila sin queja.",
  },
  {
    linea: 6,
    lugar: "variable-constexpr",
    conocido: false,
    nombre: "y",
    nota: "Exigir una constante a partir de un dato de ejecución no compila.",
  },
];

export function pasosFrontera() {
  const lugares = {
    compilacion: [] as Ficha[],
    "sin-garantia": [] as Ficha[],
    ejecucion: [] as Ficha[],
  };
  let fallo: Fallo | undefined;
  const g = new Grabador<FotoFichas>(() => ({
    zonas: [
      {
        id: "z-c",
        titulo: "Al compilar, siempre",
        fichas: [...lugares.compilacion],
      },
      {
        id: "z-s",
        titulo: "Sin garantía",
        fichas: [...lugares["sin-garantia"]],
      },
      { id: "z-e", titulo: "Al ejecutar", fichas: [...lugares.ejecucion] },
    ],
    ...(fallo && { fallo }),
  }));
  for (const f of FILAS) {
    const donde = dondeCorre(f.lugar, f.conocido);
    if (f.nombre === "b")
      g.pregunta(f.linea, {
        pregunta: "`int b = cuadrado(4);`. ¿Dónde corre?",
        opciones: [
          { id: "compilacion", texto: "Al compilar: el 4 se conoce" },
          { id: "sin-garantia", texto: "Sin garantía" },
          { id: "ejecucion", texto: "Al ejecutar" },
        ],
        pista: "¿Hay algo en esa línea que exija una constante?",
        acierto: "Sin garantía: decide el lugar donde se usa, no la función.",
        respuesta: () => donde,
      });
    if (f.nombre === "c")
      g.pregunta(f.linea, {
        pregunta: "`int c = cuadrado(leer());`. ¿Compila?",
        opciones: [
          { id: "ejecucion", texto: "Sí, y corre al ejecutar" },
          { id: "error", texto: "No: es una función `constexpr`" },
        ],
        pista: "`constexpr` en una función es un permiso.",
        acierto: "Sí. Con un dato de ejecución es una función normal.",
        respuesta: () => donde,
      });
    g.paso(
      f.linea,
      () => {
        if (donde === "error")
          fallo = {
            id: "no-constante",
            titulo: NO_CONSTANTE(f.nombre),
            norma: "[expr.const]",
          };
        else
          lugares[donde].push({
            id: f.nombre,
            titulo: CODIGO_FRONTERA[f.linea]!,
          });
      },
      f.nota,
    );
  }
  return g.pasos;
}

export const CODIGO_UB = [
  "constexpr int indice(const int* p, int i) { return p[i]; }",
  "constexpr int a[3] = {1, 2, 3};",
  "",
  "constexpr int x = indice(a, 7);",
  "constexpr int d = 1 / 0;",
  "constexpr int m = 2147483647 + 1;",
  "constexpr int z = indice(a, 2);",
];

const intentar = (f: (e: Evaluador) => number) => {
  try {
    return { valor: f(new Evaluador()) };
  } catch (err) {
    if (err instanceof Indefinido) return { nota: err.message };
    throw err;
  }
};

export const CASOS_UB = {
  indice: () => intentar((e) => e.leer([1, 2, 3], 7)),
  division: () => intentar((e) => e.dividir(1, 0)),
  desborde: () => intentar((e) => e.sumar(2147483647, 1)),
  bien: () => intentar((e) => e.leer([1, 2, 3], 2)),
};

export function pasosUb() {
  let ficha: Ficha[] = [];
  let fallo: Fallo | undefined;
  const g = new Grabador<FotoFichas>(() => ({
    zonas: [{ id: "z-i", titulo: "El intérprete", fichas: ficha }],
    ...(fallo && { fallo }),
  }));
  const caso = (
    linea: number,
    titulo: string,
    r: { valor?: number; nota?: string },
    texto: string,
  ) =>
    g.paso(
      linea,
      () => {
        ficha = [
          {
            id: "c",
            titulo,
            lineas: [r.nota ? "error de compilación" : `vale ${r.valor}`],
            estado: r.nota ? "error" : "gana",
          },
        ];
        fallo = r.nota
          ? { id: "ub", titulo: r.nota, norma: "[expr.const]" }
          : undefined;
      },
      texto,
    );
  g.pregunta(3, {
    pregunta: "En ejecución, esta lectura daría un valor raro. ¿Y al compilar?",
    opciones: [
      { id: "raro", texto: "El mismo valor raro" },
      { id: "error", texto: "Error de compilación" },
    ],
    pista: "El intérprete conoce el tamaño de `a`.",
    acierto: "Error: aquí no hay resultado raro.",
    respuesta: () => (CASOS_UB.indice().nota ? "error" : "raro"),
  });
  caso(
    3,
    "indice(a, 7)",
    CASOS_UB.indice(),
    "El intérprete comprueba lo que en ejecución nadie comprueba.",
  );
  caso(4, "1 / 0", CASOS_UB.division(), "Dividir por cero tampoco pasa.");
  caso(
    5,
    "2147483647 + 1",
    CASOS_UB.desborde(),
    "Ni desbordar un entero con signo.",
  );
  caso(
    6,
    "indice(a, 2)",
    CASOS_UB.bien(),
    "Dentro del array, todo bien. Un `static_assert` sobre una función así prueba que **ese** camino no tiene comportamiento indefinido.",
  );
  return g.pasos;
}

export const CODIGO_MEMORIA = [
  "constexpr int suma_vector() {",
  "    std::vector<int> v{1, 2, 3};",
  "    int s = 0;",
  "    for (int x : v) s += x;",
  "    return s;",
  "}",
  "static_assert(suma_vector() == 6);",
  "",
  "constexpr std::vector<int> v{1, 2};",
];

export function correrMemoria() {
  const e = new Evaluador();
  e.reservar();
  const s = [1, 2, 3].reduce((a, b) => e.sumar(a, b), 0);
  e.liberar();
  e.terminar();
  const f = new Evaluador();
  f.reservar();
  let nota: string | undefined;
  try {
    f.terminar();
  } catch (err) {
    nota = (err as Error).message;
  }
  return { suma: s, nota };
}

export function pasosMemoria() {
  const r = correrMemoria();
  let comp: Ficha[] = [];
  let fallo: Fallo | undefined;
  const g = new Grabador<FotoFichas>(() => ({
    zonas: [
      { id: "z-m", titulo: "Montón del compilador", fichas: comp },
      { id: "z-b", titulo: "En el binario", fichas: [] },
    ],
    ...(fallo && { fallo }),
  }));
  g.paso(
    1,
    () => {
      comp = [
        {
          id: "v",
          titulo: "{1, 2, 3}",
          estado: "nueva",
          etiqueta: "reservado",
        },
      ];
    },
    "Desde C++20 una evaluación puede usar `new`, y por tanto `std::vector`.",
  );
  g.paso(
    4,
    () => {
      comp = [
        {
          id: "v",
          titulo: "{1, 2, 3}",
          estado: "apagada",
          etiqueta: "liberado",
        },
      ];
    },
    `El \`vector\` muere dentro de la evaluación, y \`s\` vale ${r.suma}.`,
  );
  g.pregunta(8, {
    pregunta: "`constexpr std::vector<int> v{1, 2};`. ¿Compila?",
    opciones: [
      { id: "si", texto: "Sí" },
      { id: "no", texto: "No" },
    ],
    pista: "Esa memoria tendría que sobrevivir hasta la ejecución.",
    acierto:
      "No: un puntero al montón del compilador no significa nada en tu programa.",
    respuesta: () => (r.nota ? "no" : "si"),
  });
  g.paso(
    8,
    () => {
      comp = [
        {
          id: "v2",
          titulo: "{1, 2}",
          estado: "error",
          etiqueta: "nadie lo liberó",
        },
      ];
      fallo = { id: "monton", titulo: r.nota!, norma: "[expr.const]" };
    },
    "Por eso el resultado que deba quedar en el binario se devuelve en un `std::array`.",
  );
  return g.pasos;
}

export const CODIGO_IF = [
  "template <typename T>",
  "std::string describe(T x) {",
  "    if constexpr (std::is_integral_v<T>)",
  '        return "entero " + std::to_string(x);',
  "    else",
  '        return "texto " + std::string(x);',
  "}",
];

export const NO_STRING =
  "no matching conversion for functional-style cast from 'int' to 'std::string'";

export function instanciar(constexpr: boolean, esEntero: boolean) {
  const entero = !constexpr || esEntero;
  const texto = !constexpr || !esEntero;
  const error = (entero && !esEntero) || (texto && esEntero);
  return { entero, texto, error };
}

export function pasosIf() {
  const salida: string[] = [];
  let ramas: Ficha[] = [];
  let fallo: Fallo | undefined;
  const g = new Grabador<FotoFichas>(() => ({
    zonas: [{ id: "z-r", titulo: "Ramas al instanciar", fichas: ramas }],
    salida: [...salida],
    ...(fallo && { fallo }),
  }));
  const rama = (
    id: string,
    titulo: string,
    viva: boolean,
    mal: boolean,
  ): Ficha => ({
    id,
    titulo,
    estado: !viva ? "apagada" : mal ? "error" : "gana",
    etiqueta: !viva
      ? "descartada: no se instancia"
      : mal
        ? "se instancia, y no compila"
        : "se instancia",
  });
  const con = (constexpr: boolean, esEntero: boolean) => {
    const r = instanciar(constexpr, esEntero);
    ramas = [
      rama(
        "e",
        '"entero " + std::to_string(x)',
        r.entero,
        r.entero && !esEntero,
      ),
      rama("t", '"texto " + std::string(x)', r.texto, r.texto && esEntero),
    ];
    fallo = r.error
      ? { id: "rama", titulo: NO_STRING, norma: "[stmt.if]" }
      : undefined;
  };
  const sin = CODIGO_IF.map((l) => l.replace("if constexpr", "if"));
  g.pregunta(2, {
    pregunta: "Con un `if` normal y `describe(4)`, ¿compila?",
    opciones: [
      { id: "si", texto: "Sí: la rama `else` nunca correría" },
      { id: "no", texto: "No" },
    ],
    pista:
      "Un `if` normal elige al ejecutar, y el cuerpo entero debe compilar para ese tipo.",
    acierto: "No: `std::string(4)` no existe, aunque esa rama nunca corra.",
    respuesta: () => (instanciar(false, true).error ? "no" : "si"),
  });
  g.paso(5, () => con(false, true), "Las dos ramas se instancian.");
  for (const p of g.pasos) p.codigo = sin;
  g.paso(
    2,
    () => con(true, true),
    "`if constexpr` elige al compilar: dentro de una plantilla, la otra rama no se instancia.",
  );
  g.paso(3, () => void salida.push("entero 4"), "`describe(4)`.");
  g.paso(
    2,
    () => con(true, false),
    '`describe("hola")`: `T` es `const char*`, y cae la otra rama.',
  );
  g.paso(
    5,
    () => void salida.push("texto hola"),
    "`std::is_integral_v<T>` es un rasgo de tipo: una constante que responde una pregunta sobre un tipo.",
  );
  return g.pasos;
}

export const CODIGO_CONSTEVAL = [
  "consteval int mascara(int bits) { return (1 << bits) - 1; }",
  "",
  "int m = mascara(4);",
  "int n = mascara(leer());",
];

export const mascara = (bits: number) => (1 << bits) - 1;

export function pasosConsteval() {
  const m = new Mesa([
    ["z-si", "Compila"],
    ["z-no", "No compila"],
  ]);
  m.salida = [];
  m.g.paso(
    2,
    () => {
      m.poner("z-si", {
        id: "a",
        titulo: "mascara(4)",
        lineas: [`el compilador calcula ${mascara(4)}`],
        estado: "nueva",
      });
      m.salida!.push(String(mascara(4)));
    },
    "**`consteval`** (C++20) marca una función que **solo** puede correr en compilación. 4 se conoce, y en el programa queda un 15.",
  );
  m.g.pregunta(3, {
    pregunta: "`mascara(leer())`. ¿Qué pasa?",
    opciones: [
      { id: "error", texto: "Error de compilación" },
      { id: "ejecucion", texto: "Corre al ejecutar" },
    ],
    pista: "Cada llamada debe producir una constante.",
    acierto:
      "Error. Con `constexpr` correría al ejecutar; con `consteval`, no.",
    respuesta: () => (m.fallo ? "error" : "ejecucion"),
  });
  m.g.paso(
    3,
    () => {
      m.poner("z-no", {
        id: "b",
        titulo: "mascara(leer())",
        lineas: ["leer() no se conoce al compilar"],
        estado: "error",
      });
      m.fallo = {
        id: "consteval",
        titulo: CONSTEVAL_NO,
        norma: "[expr.const]",
      };
    },
    "Sirve para lo que no tiene sentido en ejecución. La cadena de formato de `std::format` se comprueba así: si `{}` no encaja con los argumentos, el error sale al compilar.",
  );
  return m.g.pasos;
}

export type Capitulo =
  | "evaluador"
  | "tabla"
  | "frontera"
  | "palabras"
  | "ub"
  | "memoria"
  | "if"
  | "consteval";

export function pasosDe(c: Capitulo): {
  pasos: readonly PasoFichas[];
  codigo: readonly string[];
} {
  if (c === "evaluador")
    return { pasos: pasosEvaluador(), codigo: CODIGO_SUMA };
  if (c === "tabla") return { pasos: pasosTabla(), codigo: CODIGO_TABLA };
  if (c === "frontera")
    return { pasos: pasosFrontera(), codigo: CODIGO_FRONTERA };
  if (c === "palabras")
    return { pasos: pasosPalabras(), codigo: CODIGO_PALABRAS };
  if (c === "consteval")
    return { pasos: pasosConsteval(), codigo: CODIGO_CONSTEVAL };
  if (c === "ub") return { pasos: pasosUb(), codigo: CODIGO_UB };
  if (c === "memoria") return { pasos: pasosMemoria(), codigo: CODIGO_MEMORIA };
  return { pasos: pasosIf(), codigo: CODIGO_IF };
}
