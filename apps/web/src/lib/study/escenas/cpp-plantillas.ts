import type { FotoFichas, PasoFichas, Zona } from "./cpp-fichas";
import { Mesa } from "./cpp-mesa";
import { Grabador, responderPorSalida, type Fallo } from "./cpp-traza";

export type TipoT = "int" | "double" | "long";
export const TIPOS_T: readonly TipoT[] = ["int", "double", "long"];

export interface Llamada {
  a: string;
  b: string;
  explicito?: TipoT;
}

const tipoDe = (v: string): TipoT =>
  v.endsWith("L") ? "long" : v.includes(".") ? "double" : "int";

export const textoLlamada = (l: Llamada) =>
  `mayor${l.explicito ? `<${l.explicito}>` : ""}(${l.a}, ${l.b})`;

export const simbolo = (t: TipoT) => `${t} mayor<${t}>(${t}, ${t})`;

export type Deduccion =
  | { t: TipoT; conflicto?: undefined }
  | { t?: undefined; conflicto: readonly [TipoT, TipoT] };

export function deducir(l: Llamada): Deduccion {
  if (l.explicito) return { t: l.explicito };
  const [a, b] = [tipoDe(l.a), tipoDe(l.b)];
  return a === b ? { t: a } : { conflicto: [a, b] };
}

export const CONFLICTO = (a: TipoT, b: TipoT) =>
  `deduced conflicting types for parameter 'T' ('${a}' vs. '${b}')`;

const RECETA = {
  id: "receta",
  titulo: "mayor",
  lineas: ["template <typename T>", "T mayor(T a, T b)"],
  etiqueta: "es una receta: no genera código",
};

export class Instanciador {
  readonly usos = new Map<TipoT, number>();
  private ultima: TipoT | undefined;
  private llamada: Llamada | undefined;
  private fallo: Fallo | undefined;
  reusos = 0;
  conflictos = 0;
  arreglos = 0;

  foto(): FotoFichas {
    const l = this.llamada;
    const d = l && deducir(l);
    const lineas = !l
      ? []
      : l.explicito
        ? [`T = ${l.explicito}, escrito a mano`]
        : [
            `${l.a} propone ${tipoDe(l.a)}`,
            `${l.b} propone ${tipoDe(l.b)}`,
            d?.t ? `T = ${d.t}` : "T no puede ser los dos",
          ];
    const zonas: Zona[] = [
      { id: "z-receta", titulo: "Receta", fichas: [RECETA] },
      {
        id: "z-llamada",
        titulo: "Llamada",
        fichas: l
          ? [
              {
                id: "llamada",
                titulo: textoLlamada(l),
                lineas,
                estado: d?.t ? "base" : "error",
              },
            ]
          : [],
      },
      {
        id: "z-objeto",
        titulo: "Archivo objeto",
        fichas: [...this.usos].map(([t, n]) => ({
          id: `i-${t}`,
          titulo: `T ${simbolo(t)}`,
          lineas: [n === 1 ? "usada 1 vez" : `usada ${n} veces`],
          estado: t === this.ultima ? ("nueva" as const) : ("base" as const),
        })),
      },
    ];
    return {
      zonas,
      enlaces: d?.t ? [{ desde: "llamada", hacia: `i-${d.t}` }] : [],
      ...(this.fallo && { fallo: this.fallo }),
    };
  }

  llamar(l: Llamada) {
    this.llamada = l;
    this.ultima = undefined;
    this.fallo = undefined;
    const d = deducir(l);
    if (d.conflicto) {
      this.conflictos += 1;
      this.fallo = {
        id: "conflicto",
        titulo: CONFLICTO(...d.conflicto),
        norma: "[temp.deduct.call]",
      };
      return `\`${d.conflicto[0]}\` y \`${d.conflicto[1]}\` no coinciden. La deducción no convierte: no compila.`;
    }
    if (l.explicito && tipoDe(l.a) !== tipoDe(l.b)) this.arreglos += 1;
    const n = this.usos.get(d.t);
    this.usos.set(d.t, (n ?? 0) + 1);
    if (n) {
      this.reusos += 1;
      return `\`mayor<${d.t}>\` ya existe: se reutiliza y no se genera nada.`;
    }
    this.ultima = d.t;
    return `\`T\` es \`${d.t}\`: el compilador sustituye y genera \`mayor<${d.t}>\`.`;
  }

  get simbolos() {
    return [...this.usos.keys()].map(simbolo);
  }
}

const opciones = (l: readonly (readonly [string, string])[]) =>
  l.map(([id, texto]) => ({ id, texto }));

export const CODIGO_LLAMADAS = [
  "template <typename T>",
  "T mayor(T a, T b) { return a < b ? b : a; }",
  "",
  "int    x = mayor(1, 2);",
  "double y = mayor(1.5, 2.5);",
  "int    z = mayor(3, 4);",
];

export function pasosLlamadas() {
  const c = new Instanciador();
  const g = new Grabador(() => c.foto());
  g.paso(
    [0, 1],
    () => {},
    "Esto todavía no es una función: no hay ni un byte de código.",
  );
  g.paso(3, () => c.llamar({ a: "1", b: "2" }));
  g.paso(4, () => c.llamar({ a: "1.5", b: "2.5" }));
  g.pregunta(5, {
    pregunta: "`mayor(3, 4)`. ¿Cuántas funciones habrá en el archivo objeto?",
    opciones: opciones([
      ["2", "2"],
      ["3", "3"],
    ]),
    pista: "Cuenta los tipos distintos, no las llamadas.",
    acierto: "Dos: hay una instancia por cada `T` distinto.",
    respuesta: () => String(c.usos.size),
  });
  g.paso(5, () => c.llamar({ a: "3", b: "4" }));
  g.paso(
    [],
    () => {},
    "Tres llamadas, dos funciones. Es lo que lista `nm`, la herramienta que lee los símbolos de un archivo objeto.",
  );
  return g.pasos;
}

export const CODIGO_DEDUCCION = [
  "template <typename T>",
  "T mayor(T a, T b) { return a < b ? b : a; }",
  "",
  "mayor(1, 2.5);          // ¿?",
  "mayor<double>(1, 2.5);  // T es double; el 1 se convierte",
  "mayor<long>(1, 2);      // T es long",
];

export function pasosDeduccion() {
  const c = new Instanciador();
  const g = new Grabador(() => c.foto());
  g.pregunta(3, {
    pregunta: "`mayor(1, 2.5)`. ¿Qué hace el compilador?",
    opciones: opciones([
      ["convierte", "Convierte el `1` a `double`"],
      ["error", "No compila"],
      ["primero", "Usa el tipo del primer argumento"],
    ]),
    pista: "Cada argumento propone un `T`, y `T` es uno solo.",
    acierto: "No compila. La deducción no convierte tipos.",
    respuesta: () => (c.conflictos ? "error" : "convierte"),
  });
  g.paso(3, () => c.llamar({ a: "1", b: "2.5" }));
  g.paso(
    4,
    () => c.llamar({ a: "1", b: "2.5", explicito: "double" }),
    "Si escribes `T` a mano no hay nada que deducir, y el `1` se convierte como en cualquier función.",
  );
  g.pregunta(5, {
    pregunta: "`mayor<long>(1, 2)`. ¿Genera una función nueva?",
    opciones: opciones([
      ["si", "Sí: `T` es otro tipo"],
      ["no", "No: los argumentos son `int`"],
    ]),
    pista: "Lo que cuenta es `T`, se deduzca o se escriba.",
    acierto: "Sí. Escribir `<long>` instancia igual que deducirlo.",
    respuesta: () => (c.usos.has("long") ? "si" : "no"),
  });
  g.paso(5, () => c.llamar({ a: "1", b: "2", explicito: "long" }));
  return g.pasos;
}

export const CODIGO_PILA = [
  "template <typename T>",
  "class Pila {",
  "public:",
  "    void push(const T& v) { datos_.push_back(v); }",
  "    T& tope() { return datos_.back(); }",
  "    std::size_t tam() const { return datos_.size(); }",
  "    bool esta(const T& v) const {",
  "        for (const T& x : datos_)",
  "            if (x == v) return true;",
  "        return false;",
  "    }",
  "private:",
  "    std::vector<T> datos_;",
  "};",
  "",
  "struct SinIgual { int x; };",
  "Pila<SinIgual> p;",
  "p.push(SinIgual{1});",
  "p.esta(SinIgual{1});",
];

const MIEMBROS = [
  { id: "push", pide: [] as string[] },
  { id: "tope", pide: [] as string[] },
  { id: "tam", pide: [] as string[] },
  { id: "esta", pide: ["=="] },
];

export const OPERADORES_SIN_IGUAL: readonly string[] = [];
export const SIN_IGUAL =
  "invalid operands to binary expression ('const SinIgual' and 'const SinIgual')";

export function usarMiembro(id: string, operadores: readonly string[]) {
  const falta = MIEMBROS.find((m) => m.id === id)!.pide.find(
    (o) => !operadores.includes(o),
  );
  return falta ? { falta } : {};
}

export function pasosPerezosa() {
  const generados = new Set<string>();
  let existe = false;
  let rota: string | undefined;
  let fallo: Fallo | undefined;
  const foto = (): FotoFichas => ({
    zonas: [
      {
        id: "z-pila",
        titulo: "Pila<SinIgual>",
        fichas: existe
          ? MIEMBROS.map((m) => ({
              id: m.id,
              titulo: m.id,
              estado:
                m.id === rota
                  ? ("error" as const)
                  : generados.has(m.id)
                    ? ("nueva" as const)
                    : ("apagada" as const),
              etiqueta:
                m.id === rota
                  ? "su cuerpo no compila"
                  : generados.has(m.id)
                    ? "cuerpo generado"
                    : "solo declarada",
            }))
          : [],
      },
    ],
    ...(fallo && { fallo }),
  });
  const g = new Grabador(foto);
  g.pregunta(16, {
    pregunta: "`SinIgual` no tiene `==`, y `esta` lo usa. ¿Compila esta línea?",
    opciones: opciones([
      ["si", "Sí"],
      ["no", "No: el tipo no sirve"],
    ]),
    pista: "Crear la pila no llama a `esta`.",
    acierto:
      "Sí. El compilador crea la clase con sus declaraciones, y ningún cuerpo.",
    respuesta: () => (existe ? "si" : "no"),
  });
  g.paso(16, () => {
    existe = true;
    return "Hay cuatro funciones declaradas y ningún cuerpo generado.";
  });
  g.paso(17, () => {
    generados.add("push");
    return "Solo el cuerpo de `push` se genera, porque alguien lo usó.";
  });
  g.pregunta(18, {
    pregunta: "`p.esta(...)`. ¿Qué pasa ahora?",
    opciones: opciones([
      ["error", "Error en el cuerpo de `esta`"],
      ["falso", "Compila y devuelve `false`"],
    ]),
    pista: "Ahora sí hay que generar el cuerpo, y dentro hay un `==`.",
    acierto:
      "Error. Aparece la primera vez que alguien llama a `esta`, quizá meses después.",
    respuesta: () => (rota ? "error" : "falso"),
  });
  g.paso(8, () => {
    const { falta } = usarMiembro("esta", OPERADORES_SIN_IGUAL);
    if (!falta) return;
    rota = "esta";
    fallo = { id: "sin-igual", titulo: SIN_IGUAL, norma: "[temp.inst]" };
    return "Sin esa llamada el programa compila entero. La línea culpable es la que usa, no la que declara.";
  });
  return g.pasos;
}

export const CODIGO_CONTADORES = [
  "template <typename T>",
  "int siguiente() { static int n = 0; return ++n; }",
  "",
  "template <typename T>",
  "struct Caja {",
  "    Caja() { ++creadas; }",
  "    static inline int creadas = 0;",
  "};",
  "",
  "siguiente<int>();",
  "siguiente<int>();",
  "siguiente<double>();",
  "siguiente<int>();",
  "siguiente<double>();",
  "Caja<int> a, b;",
  "Caja<char> c;",
  "Caja<int> d;",
];

export function correrContadores() {
  const n = new Map<string, number>();
  const creadas = new Map<string, number>();
  const salida: string[] = [];
  let foco: string | undefined;
  const ficha = (nombre: string, campo: string, v: number) => ({
    id: nombre,
    titulo: nombre,
    lineas: [`${campo} = ${v}`],
    estado: nombre === foco ? ("nueva" as const) : ("base" as const),
  });
  const g = new Grabador<FotoFichas & { salida: readonly string[] }>(() => ({
    zonas: [
      {
        id: "z-f",
        titulo: "Funciones generadas",
        fichas: [...n].map(([t, v]) =>
          ficha(`siguiente<${t}>`, "static int n", v),
        ),
      },
      {
        id: "z-c",
        titulo: "Clases generadas",
        fichas: [...creadas].map(([t, v]) => ficha(`Caja<${t}>`, "creadas", v)),
      },
    ],
    salida: [...salida],
  }));
  const siguiente = (t: string) => {
    const v = (n.get(t) ?? 0) + 1;
    n.set(t, v);
    foco = `siguiente<${t}>`;
    salida.push(`siguiente<${t}> ${v}`);
  };
  const crear = (t: string, k: number) => {
    creadas.set(t, (creadas.get(t) ?? 0) + k);
    foco = `Caja<${t}>`;
  };
  g.paso(
    9,
    () => siguiente("int"),
    "La primera llamada genera la función, y con ella su `n`.",
  );
  g.paso(10, () => siguiente("int"));
  g.pregunta(11, {
    pregunta: "`siguiente<double>()`. ¿Qué devuelve?",
    opciones: opciones([
      ["siguiente<double> 1", "1"],
      ["siguiente<double> 3", "3"],
    ]),
    pista: "`siguiente<double>` es otra función. ¿Tiene ya su `n`?",
    acierto: "1: es otra función, y por tanto otro `n`.",
  });
  g.paso(11, () => siguiente("double"));
  g.paso(12, () => siguiente("int"), "Cada contador sigue su propia cuenta.");
  g.paso(13, () => siguiente("double"));
  g.paso(
    14,
    () => crear("int", 2),
    "Dos objetos del mismo tipo comparten `creadas`.",
  );
  g.paso(
    15,
    () => crear("char", 1),
    "`Caja<char>` es otro tipo, sin relación con `Caja<int>`.",
  );
  g.pregunta(16, {
    pregunta: "Tras `Caja<int> d;`, ¿cuánto valen los dos contadores?",
    opciones: opciones([
      ["Caja<int> 3|Caja<char> 1", "3 y 1"],
      ["Caja<int> 4|Caja<char> 4", "4 y 4"],
      ["Caja<int> 2|Caja<char> 2", "2 y 2"],
    ]),
    pista: "Solo `a`, `b` y `d` son `Caja<int>`.",
    acierto: "3 y 1: un contador por instancia.",
  });
  g.paso(
    16,
    () => {
      crear("int", 1);
      salida.push(
        `Caja<int> ${creadas.get("int")}`,
        `Caja<char> ${creadas.get("char")}`,
      );
    },
    "Un contador compartido por todas tendría que vivir fuera de la plantilla, por ejemplo en una clase base normal.",
  );
  return { pasos: responderPorSalida(g.pasos), salida };
}

export const NO_EXISTE = "use of undeclared identifier 'no_existe'";
export const TAMPOCO =
  "member reference base type 'int' is not a structure or union";

export interface Expresion {
  codigo: string;
  depende: boolean;
  declarada?: boolean;
}

export const CON_NO_EXISTE: readonly Expresion[] = [
  { codigo: "no_existe(1);", depende: false, declarada: false },
  { codigo: "a.tampoco();", depende: true },
];
export const SIN_NO_EXISTE = CON_NO_EXISTE.slice(1);

export function primeraLectura(e: readonly Expresion[]) {
  const mala = e.find((x) => !x.depende && !x.declarada);
  return mala ? { error: NO_EXISTE } : {};
}

export function segundaLectura(e: readonly Expresion[], t: "int") {
  const mala = t === "int" && e.find((x) => x.codigo.startsWith("a."));
  return mala ? { error: TAMPOCO } : {};
}

const usa = (cuerpo: readonly Expresion[], llamada: boolean) => [
  "template <typename T>",
  "void usa(T a) {",
  ...cuerpo.map((x) => `    ${x.codigo}`),
  "}",
  ...(llamada ? ["", "usa(1);"] : []),
];

export function pasosFases() {
  type Marca = {
    id: string;
    codigo: string;
    estado: "apagada" | "error" | "nueva";
    etiqueta: string;
  };
  let primera: Marca[] = [];
  let segunda: Marca[] = [];
  let fallo: Fallo | undefined;
  const g = new Grabador<FotoFichas>(() => ({
    zonas: [
      {
        id: "z-1",
        titulo: "Al leer la plantilla",
        fichas: primera.map((m) => ({ ...m, titulo: m.codigo })),
      },
      {
        id: "z-2",
        titulo: "Al instanciar con int",
        fichas: segunda.map((m) => ({ ...m, titulo: m.codigo })),
      },
    ],
    ...(fallo && { fallo }),
  }));
  const conCodigo = (k: number, codigo: readonly string[]) => {
    for (const p of g.pasos.slice(k)) p.codigo = codigo;
  };
  const lee = (e: readonly Expresion[]) => {
    const r = primeraLectura(e);
    primera = e.map((x, k) => ({
      id: `e${k}`,
      codigo: x.codigo,
      estado: x.depende ? "apagada" : "error",
      etiqueta: x.depende
        ? "depende de T: queda pendiente"
        : "no depende de T: se revisa ya",
    }));
    segunda = [];
    fallo = r.error
      ? { id: "fase-1", titulo: r.error, norma: "[temp.res]" }
      : undefined;
  };

  g.pregunta(2, {
    pregunta: "Nadie llama a `usa`. ¿Compila este archivo?",
    opciones: opciones([
      ["si", "Sí: una plantilla sin usar no genera nada"],
      ["no", "No"],
    ]),
    pista: "`no_existe` no tiene nada que ver con `T`.",
    acierto: "No. Lo que no depende de `T` se revisa al leer.",
    respuesta: () => (fallo ? "no" : "si"),
  });
  g.paso(
    2,
    () => lee(CON_NO_EXISTE),
    "Ningún `T` podría arreglar `no_existe`: error ahora mismo.",
  );
  const a = usa(CON_NO_EXISTE, false);
  conCodigo(0, a);

  const b = g.pasos.length;
  const sin = usa(SIN_NO_EXISTE, false);
  g.paso(
    2,
    () => lee(SIN_NO_EXISTE),
    "Sin esa línea compila. `a.tampoco()` queda pendiente, porque algún `T` podría tener ese miembro.",
  );
  conCodigo(b, sin);

  const c = g.pasos.length;
  const con = usa(SIN_NO_EXISTE, true);
  g.pregunta(5, {
    pregunta: "`usa(1)`. ¿Compila ahora?",
    opciones: opciones([
      ["si", "Sí: ya pasó la primera lectura"],
      ["no", "No: `int` no tiene miembros"],
    ]),
    pista: "Ahora `T` es `int`. ¿Qué es `a.tampoco()` con un `int`?",
    acierto: "No: `T` ya es un tipo real, y la línea pendiente se revisa.",
    respuesta: () => (fallo ? "no" : "si"),
  });
  g.paso(
    2,
    () => {
      const r = segundaLectura(SIN_NO_EXISTE, "int");
      segunda = [
        {
          id: "e0b",
          codigo: "a.tampoco();",
          estado: "error",
          etiqueta: "con T = int",
        },
      ];
      fallo = r.error
        ? { id: "fase-2", titulo: r.error, norma: "[temp.res]" }
        : undefined;
    },
    "La segunda lectura tiene un `T` de verdad.",
  );
  conCodigo(c, con);
  return g.pasos;
}

export interface Unidad {
  nombre: string;
  cuerpo: boolean;
  pide: boolean;
}

export const SEPARADA: readonly Unidad[] = [
  { nombre: "a", cuerpo: true, pide: false },
  { nombre: "b", cuerpo: false, pide: true },
];
export const EN_ENCABEZADO: readonly Unidad[] = [
  { nombre: "a", cuerpo: true, pide: true },
  { nombre: "b", cuerpo: true, pide: true },
];

const DOBLE = "int doble<int>(int)";

export function compilar(u: Unidad) {
  if (!u.pide) return [];
  return [u.cuerpo ? `T ${DOBLE}` : `U ${DOBLE}`];
}

export function enlazar(unidades: readonly Unidad[]) {
  const simbolos = unidades.flatMap(compilar);
  const definidos = simbolos.filter((s) => s.startsWith("T"));
  if (definidos.length) return { binario: [definidos[0]!] };
  return simbolos.length ? { indefinido: DOBLE } : { binario: [] };
}

export const CODIGO_SEPARADA = [
  "// h.hpp",
  "template <typename T> T doble(T x);",
  "",
  "// a.cpp",
  '#include "h.hpp"',
  "template <typename T> T doble(T x) { return x + x; }",
  "",
  "// b.cpp",
  '#include "h.hpp"',
  "int main() { return doble(2); }",
];
export const CODIGO_ENCABEZADO = [
  "// h.hpp",
  "template <typename T> T doble(T x) { return x + x; }",
  "",
  "// a.cpp",
  '#include "h.hpp"',
  "int a() { return doble(1); }",
  "",
  "// b.cpp",
  '#include "h.hpp"',
  "int main() { return doble(2) - a() - 2; }",
];

export function pasosEnlace() {
  let vistas: Unidad[] = [];
  let binario: readonly string[] | undefined;
  let fallo: Fallo | undefined;
  let conectar = false;
  const zonaDe = (u: Unidad): Zona => ({
    id: `z-${u.nombre}`,
    titulo: `${u.nombre}.o`,
    fichas: compilar(u).length
      ? compilar(u).map((s) => ({
          id: `${u.nombre}-doble`,
          titulo: s,
          estado: s.startsWith("U") ? ("error" as const) : ("nueva" as const),
          etiqueta: s.startsWith("U")
            ? "pendiente: otro debe darlo"
            : "definido aquí",
        }))
      : [
          {
            id: `${u.nombre}-nada`,
            titulo: "ningún doble",
            estado: "apagada" as const,
            etiqueta: "tiene el cuerpo, nadie pidió int",
          },
        ],
  });
  const g = new Grabador<FotoFichas>(() => ({
    zonas: [
      ...vistas.map(zonaDe),
      {
        id: "z-enlace",
        titulo: "Enlazador",
        fichas:
          binario === undefined && !fallo
            ? []
            : [
                {
                  id: "binario",
                  titulo: fallo ? "sin binario" : `T ${DOBLE}`,
                  estado: fallo ? ("error" as const) : ("gana" as const),
                  etiqueta: fallo
                    ? "nadie generó esa función"
                    : "se queda con una copia",
                },
              ],
      },
    ],
    enlaces: conectar
      ? vistas
          .filter((u) => compilar(u).length)
          .map((u) => ({
            desde: `${u.nombre}-doble`,
            hacia: "binario",
            roto: Boolean(fallo),
          }))
      : [],
    ...(fallo && { fallo }),
  }));
  const ver = (unidades: readonly Unidad[], lineas: number, nota: string) => {
    const u = unidades[vistas.length]!;
    g.paso(lineas, () => void vistas.push(u), nota);
  };
  const enlaza = (unidades: readonly Unidad[], nota: string) =>
    g.paso(
      [],
      () => {
        const r = enlazar(unidades);
        conectar = true;
        binario = r.binario;
        fallo = r.indefinido
          ? {
              id: "indefinido",
              titulo: `Undefined symbols: ${r.indefinido}`,
              norma: "enlazador",
            }
          : undefined;
      },
      nota,
    );

  ver(
    SEPARADA,
    5,
    "`a.cpp` tiene el cuerpo, pero nadie le pidió `doble<int>`: no genera nada.",
  );
  ver(
    SEPARADA,
    9,
    "`b.cpp` pide `doble<int>` y no ve el cuerpo: deja el símbolo pendiente.",
  );
  g.pregunta([], {
    pregunta: "Llega el enlazador. ¿Qué encuentra?",
    opciones: opciones([
      ["ok", "La plantilla de `a.cpp`, y genera `doble<int>`"],
      ["falla", "Nada: nadie generó `doble<int>`"],
    ]),
    pista: "El enlazador une símbolos. No sabe generar funciones.",
    acierto: "Nada. Cada archivo se compiló solo y ninguno generó la función.",
    respuesta: () => (fallo ? "falla" : "ok"),
  });
  enlaza(SEPARADA, "Compila sin error y falla al enlazar.");
  const k = g.pasos.length;
  g.paso(
    1,
    () => {
      vistas = [EN_ENCABEZADO[0]!];
      binario = undefined;
      fallo = undefined;
      conectar = false;
    },
    "Ahora el cuerpo va en el encabezado, y `a.cpp` lo ve y lo usa.",
  );
  ver(
    EN_ENCABEZADO,
    9,
    "`b.cpp` genera su propia copia: mismo trabajo, dos veces.",
  );
  enlaza(
    EN_ENCABEZADO,
    "El enlazador conserva una y descarta el resto. Ese trabajo repetido es una razón principal de que C++ compile lento.",
  );
  for (const p of g.pasos.slice(k)) p.codigo = CODIGO_ENCABEZADO;
  return g.pasos;
}

export const CODIGO_VALORES = [
  "template <typename T, std::size_t N>",
  "class PilaFija {",
  "    T datos_[N];",
  "    std::size_t tam_ = 0;",
  "};",
  "",
  "PilaFija<int, 16> p;",
  "PilaFija<int, 32> q;",
  "PilaFija<int, 16> r;",
];
export const tamanoPila = (n: number) => n * 4 + 8;

export function pasosValores() {
  const m = new Mesa([
    ["z-receta", "La receta"],
    ["z-tipos", "Tipos generados"],
  ]);
  m.poner("z-receta", {
    id: "receta",
    titulo: "PilaFija<T, N>",
    lineas: ["N es un valor conocido al compilar"],
    etiqueta: "no genera nada",
  });
  const usar = (n: number, linea: number) => {
    const id = `p${n}`;
    const hay = m.esta(id);
    if (!hay)
      m.poner("z-tipos", {
        id,
        titulo: `PilaFija<int, ${n}>`,
        lineas: [`sizeof ${tamanoPila(n)}`],
        estado: "nueva",
        etiqueta: "instancia nueva",
      });
    else m.marcar(id, { estado: "gana", etiqueta: "ya existía" });
    return linea;
  };
  m.g.paso(
    6,
    () => void usar(16, 6),
    "`N` forma parte del tipo. `T datos_[N]` son 64 bytes y `tam_` otros 8.",
  );
  m.g.paso(
    7,
    () => void usar(32, 7),
    "Otro `N`, otro tipo: no se pueden asignar entre sí. `std::array<int, 4>` funciona así.",
  );
  m.g.pregunta(8, {
    pregunta: "`PilaFija<int, 16>` otra vez. ¿Se genera un tipo nuevo?",
    opciones: [
      { id: "no", texto: "No: ya existe" },
      { id: "si", texto: "Sí: uno por variable" },
    ],
    pista: "Hay una instancia por cada combinación de argumentos.",
    acierto: "No. Hay una instancia por cada tamaño, no por cada variable.",
    respuesta: () => (m.ficha("p16").etiqueta === "ya existía" ? "no" : "si"),
  });
  m.g.paso(8, () => void usar(16, 8), "`p` y `r` son del mismo tipo.");
  return m.g.pasos;
}

export const cuantosBytes = (v: number | string) =>
  typeof v === "string" ? v.length : 4;

export const CODIGO_ESPECIALIZAR = [
  "template <typename T>",
  "int cuantos_bytes(const T&) { return sizeof(T); }",
  "",
  "template <>",
  "int cuantos_bytes<std::string>(const std::string& s) { return s.size(); }",
  "",
  "cuantos_bytes(1);",
  'cuantos_bytes(std::string("abcde"));',
];

export function pasosEspecializar() {
  const m = new Mesa([
    ["z-recetas", "Recetas"],
    ["z-sale", "Llamadas"],
  ]);
  m.salida = [];
  m.poner(
    "z-recetas",
    { id: "gen", titulo: "cuantos_bytes<T>", lineas: ["sizeof(T)"] },
    { id: "esp", titulo: "cuantos_bytes<std::string>", lineas: ["s.size()"] },
  );
  const llamar = (
    id: string,
    titulo: string,
    receta: "gen" | "esp",
    v: number | string,
  ) => {
    m.marcar("gen", { estado: receta === "gen" ? "gana" : "base" });
    m.marcar("esp", { estado: receta === "esp" ? "gana" : "base" });
    m.poner("z-sale", {
      id,
      titulo,
      lineas: [`da ${cuantosBytes(v)}`],
      estado: "nueva",
    });
    m.enlazar(id, receta);
    m.salida!.push(String(cuantosBytes(v)));
  };
  m.g.paso(
    [3, 4],
    () => {},
    "Una **especialización completa** da el cuerpo para un tipo exacto.",
  );
  m.g.paso(
    6,
    () => llamar("a", "cuantos_bytes(1)", "gen", 1),
    "`int` no tiene receta propia: usa la general.",
  );
  m.g.pregunta(7, {
    pregunta: '`std::string("abcde")`. ¿Qué devuelve?',
    opciones: [
      { id: "5", texto: "5, la longitud" },
      { id: "24", texto: "`sizeof(std::string)`" },
    ],
    pista: "Hay una receta para ese tipo exacto.",
    acierto: "5: la especialización gana a la receta general.",
    respuesta: () => m.salida!.at(-1)!,
  });
  m.g.paso(7, () => llamar("b", "cuantos_bytes(string)", "esp", "abcde"));
  m.g.paso(
    7,
    () => {
      m.poner(
        "z-recetas",
        { id: "r", titulo: "Rasgo<T>", lineas: ["es_puntero = false"] },
        {
          id: "rp",
          titulo: "Rasgo<T*>",
          lineas: ["es_puntero = true"],
          etiqueta: "cubre una familia",
        },
      );
    },
    "Una plantilla de clase admite además **especialización parcial**, que cubre una familia de tipos: `Rasgo<int*>::es_puntero` es verdadero. Con esta técnica se construye `<type_traits>`: preguntas sobre tipos respondidas al compilar.",
  );
  m.g.paso(
    7,
    () => {
      m.poner("z-recetas", {
        id: "vb",
        titulo: "std::vector<bool>",
        lineas: ["un bit por elemento"],
        estado: "error",
        etiqueta: "v[0] no es un bool&",
      });
    },
    "El riesgo está en la biblioteca: esta especialización guarda bits. `v[0]` devuelve un objeto intermediario, y con `auto r = vb[0];`, `r` no es un `bool`.",
  );
  return m.g.pasos;
}

export type Capitulo =
  | "llamadas"
  | "deduccion"
  | "perezosa"
  | "contadores"
  | "fases"
  | "enlace"
  | "valores"
  | "especializar";

export function pasosDe(c: Capitulo): {
  pasos: readonly PasoFichas[];
  codigo: readonly string[];
} {
  if (c === "llamadas")
    return { pasos: pasosLlamadas(), codigo: CODIGO_LLAMADAS };
  if (c === "deduccion")
    return { pasos: pasosDeduccion(), codigo: CODIGO_DEDUCCION };
  if (c === "perezosa") return { pasos: pasosPerezosa(), codigo: CODIGO_PILA };
  if (c === "contadores")
    return { pasos: correrContadores().pasos, codigo: CODIGO_CONTADORES };
  if (c === "fases") return { pasos: pasosFases(), codigo: [] };
  if (c === "valores") return { pasos: pasosValores(), codigo: CODIGO_VALORES };
  if (c === "especializar")
    return { pasos: pasosEspecializar(), codigo: CODIGO_ESPECIALIZAR };
  return { pasos: pasosEnlace(), codigo: CODIGO_SEPARADA };
}
