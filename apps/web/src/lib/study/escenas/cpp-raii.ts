import { Memoria } from "./cpp-maquina";
import {
  Grabador,
  responderPorSalida,
  type FotoMemoria,
  type PasoTraza,
  type Pregunta,
} from "./cpp-traza";

export type PasoRaii = PasoTraza<FotoMemoria>;

type Predice = Pregunta & { acierto: string; siN?: number };

export type Instr = { linea: number; predice?: Predice } & (
  | { k: "objeto" | "temporal"; nombre: string; valor?: string }
  | { k: "imprime"; texto: string }
  | { k: "si"; n: number; entonces: "return" | "throw" }
  | { k: "return" }
  | { k: "throw"; tipo: string }
  | { k: "llama"; funcion: string; fin: number }
  | { k: "bloque"; cuerpo: readonly Instr[]; fin: number }
  | {
      k: "try";
      cuerpo: readonly Instr[];
      fin: number;
      tipo: string;
      atrapa: readonly Instr[];
      lineaCatch: number;
    }
  | { k: "fin" }
);

type Senal =
  { k: "return" | "throw"; linea: number; tipo?: string } | undefined;

const preguntaDe = (
  pregunta: string,
  opciones: readonly string[],
  pista: string,
  acierto: string,
  siN?: number,
): Predice => ({
  pregunta,
  opciones: opciones.map((id) => ({ id, texto: id.split("|").join(", ") })),
  pista,
  acierto,
  ...(siN !== undefined && { siN }),
});

function objetosDe(lista: readonly Instr[]): [string, string][] {
  return lista.flatMap((i) =>
    i.k === "objeto"
      ? [[i.nombre, i.valor ?? i.nombre] as [string, string]]
      : i.k === "bloque" || i.k === "try"
        ? objetosDe(i.cuerpo)
        : [],
  );
}

class Interprete {
  readonly m = new Memoria("main", ["abre", "cierra"]);
  readonly g = new Grabador(() => this.m.foto());
  n = 0;

  constructor(private funciones: Record<string, readonly Instr[]>) {}

  bloque(lista: readonly Instr[], fin: number): Senal {
    const { g, m } = this;
    const vivos: string[] = [];
    let senal: Senal;
    for (const i of lista) {
      if (i.predice && (i.predice.siN ?? this.n) === this.n)
        g.pregunta(i.linea, i.predice);
      senal = this.instr(i, vivos);
      if (senal) break;
    }
    const linea = senal?.linea ?? fin;
    for (const nombre of vivos.reverse())
      g.paso(
        linea,
        () => m.morir(nombre),
        senal?.k === "throw"
          ? `La excepción sale de este bloque, y \`${nombre}\` se destruye por el camino.`
          : `El bloque termina y \`${nombre}\` se destruye.`,
      );
    return senal;
  }

  private instr(i: Instr, vivos: string[]): Senal {
    const { g, m } = this;
    switch (i.k) {
      case "objeto":
        g.paso(i.linea, () => m.nacer(i.nombre));
        vivos.push(i.nombre);
        return;
      case "temporal":
        m.declarar(i.nombre, "temporal", i.nombre);
        g.paso(
          i.linea,
          () => m.nacer(i.nombre),
          "Sin nombre: un objeto temporal.",
        );
        g.paso(
          i.linea,
          () => m.morir(i.nombre),
          "Se destruye en este mismo punto y coma.",
        );
        return;
      case "imprime":
        g.paso(i.linea, () => m.imprimir(i.texto));
        return;
      case "si":
        if (i.n !== this.n) {
          g.paso(i.linea, () => `n vale ${this.n}: no se cumple y sigue.`);
          return;
        }
        return this.instr(
          i.entonces === "return"
            ? { k: "return", linea: i.linea }
            : { k: "throw", tipo: "runtime_error", linea: i.linea },
          vivos,
        );
      case "return":
        g.paso(i.linea, () => "`return`: la función sale aquí.");
        return { k: "return", linea: i.linea };
      case "throw": {
        const marco = m.foto().pila.at(-1)!.id;
        g.paso(i.linea, () => {
          m.excepcion = { tipo: i.tipo, marco };
          return "`throw` lanza la excepción. La función sale por aquí, sin ningún `return`.";
        });
        return { k: "throw", linea: i.linea, tipo: i.tipo };
      }
      case "llama": {
        const cuerpo = this.funciones[i.funcion]!;
        g.paso(i.linea, () => {
          const texto = m.entrar(`${i.funcion}()`);
          for (const [n, v] of objetosDe(cuerpo)) m.declarar(n, "Traza", v);
          return `${texto} La pila ya guarda sitio para sus locales.`;
        });
        const senal = this.bloque(cuerpo, i.fin);
        g.paso(
          senal?.linea ?? i.fin,
          () => {
            const antes = m.foto().pila.at(-2)?.id;
            const texto = m.salir();
            if (m.excepcion && antes)
              m.excepcion = { ...m.excepcion, marco: antes };
            return texto;
          },
          senal?.k === "throw"
            ? "La función desaparece de la pila y la excepción sigue subiendo."
            : undefined,
        );
        return senal?.k === "throw" ? senal : undefined;
      }
      case "bloque":
        return this.bloque(i.cuerpo, i.fin);
      case "try": {
        const senal = this.bloque(i.cuerpo, i.fin);
        if (senal?.k !== "throw" || senal.tipo !== i.tipo) return senal;
        g.paso(i.lineaCatch, () => {
          m.excepcion = undefined;
          return "`catch` la recibe. Todo lo que había que destruir ya se destruyó.";
        });
        return this.bloque(i.atrapa, i.fin);
      }
      case "fin":
        return;
    }
  }
}

export type Capitulo =
  "excepcion" | "salidas" | "desenrollar" | "alcance" | "elementos";

const SALIDAS = [
  "void paso(int n) {",
  '    Traza a("a");',
  "    if (n == 0) return;",
  '    Traza b("b");',
  '    if (n == 1) throw std::runtime_error("mal");',
  '    Traza c("c");',
  '    std::println("trabajo");',
  "}",
  "",
  "int main() {",
  "    for (int n : {0, 1, 2}) {",
  '        std::println("paso({})", n);',
  "        try { paso(n); }",
  "        catch (const std::runtime_error&) {",
  '            std::println("catch");',
  "        }",
  "    }",
  "}",
];
const CUERPO_PASO: readonly Instr[] = [
  { k: "objeto", nombre: "a", linea: 1 },
  { k: "si", n: 0, entonces: "return", linea: 2 },
  { k: "objeto", nombre: "b", linea: 3 },
  {
    k: "si",
    n: 1,
    entonces: "throw",
    linea: 4,
    predice: preguntaDe(
      "`n` vale 1 y aquí se lanza. ¿Qué se imprime ahora?",
      ["cierra a|cierra b", "cierra b|cierra a", "catch"],
      "`b` nació después que `a`, y se sale de la pila por arriba.",
      "Primero `cierra b`, luego `cierra a`, y solo después `catch`.",
      1,
    ),
  },
  { k: "objeto", nombre: "c", linea: 5 },
  { k: "imprime", texto: "trabajo", linea: 6 },
  {
    k: "fin",
    linea: 7,
    predice: preguntaDe(
      "Llega al final con tres objetos vivos. ¿En qué orden se destruyen?",
      ["cierra a|cierra b|cierra c", "cierra c|cierra b|cierra a"],
      "Lo último que se creó puede depender de lo anterior.",
      "Al revés de como se construyeron.",
    ),
  },
];

export type Linea = "objeto" | "return" | "throw" | "abre" | "cierra";

export function codigoDe(lineas: readonly Linea[]) {
  const codigo = ["void f() {"];
  let hondo = 1;
  let objetos = 0;
  for (const l of lineas) {
    if (l === "cierra" && hondo > 1) hondo -= 1;
    const sangria = "    ".repeat(hondo);
    if (l === "objeto") {
      const n = String.fromCharCode(97 + objetos++);
      codigo.push(`${sangria}Traza ${n}("${n}");`);
    } else if (l === "return") codigo.push(`${sangria}return;`);
    else if (l === "throw") codigo.push(`${sangria}throw 1;`);
    else if (l === "abre") {
      codigo.push(`${sangria}{`);
      hondo += 1;
    } else if (l === "cierra" && lineas.length) codigo.push(`${sangria}}`);
  }
  while (hondo > 1) {
    hondo -= 1;
    codigo.push(`${"    ".repeat(hondo)}}`);
  }
  codigo.push(
    "}",
    "",
    "int main() {",
    "    try { f(); }",
    "    catch (int) {",
    '        std::println("catch");',
    "    }",
    "}",
  );
  return codigo;
}

function arbolDe(lineas: readonly Linea[]) {
  const pila: { lista: Instr[]; inicio: number }[] = [{ lista: [], inicio: 0 }];
  let objetos = 0;
  let linea = 1;
  const cerrar = () => {
    const { lista } = pila.pop()!;
    pila.at(-1)!.lista.push({ k: "bloque", cuerpo: lista, linea, fin: linea });
    linea += 1;
  };
  for (const l of lineas) {
    const actual = pila.at(-1)!.lista;
    if (l === "objeto")
      actual.push({
        k: "objeto",
        nombre: String.fromCharCode(97 + objetos++),
        linea: linea++,
      });
    else if (l === "return") actual.push({ k: "return", linea: linea++ });
    else if (l === "throw")
      actual.push({ k: "throw", tipo: "int", linea: linea++ });
    else if (l === "abre") {
      pila.push({ lista: [], inicio: linea });
      linea += 1;
    } else if (pila.length > 1) cerrar();
  }
  while (pila.length > 1) cerrar();
  return { cuerpo: pila[0]!.lista, fin: linea };
}

export function inicioLibre(texto: string): PasoRaii {
  return { texto, lineas: [], foto: new Memoria().foto() };
}

export function correrLineas(lineas: readonly Linea[]) {
  const { cuerpo, fin } = arbolDe(lineas);
  const it = new Interprete({ f: cuerpo });
  const main = fin + 2;
  it.bloque(
    [
      {
        k: "try",
        linea: main + 1,
        fin: main + 1,
        tipo: "int",
        lineaCatch: main + 2,
        cuerpo: [{ k: "llama", funcion: "f", linea: main + 1, fin }],
        atrapa: [{ k: "imprime", texto: "catch", linea: main + 3 }],
      },
    ],
    main + 5,
  );
  const codigo = codigoDe(lineas);
  return {
    pasos: it.g.pasos.map((p) => ({ ...p, codigo })),
    salida: it.m.foto().salida,
    fallos: it.m.fallos,
  };
}

const PROGRAMAS: Record<
  Capitulo,
  {
    codigo: readonly string[];
    apertura: string;
    correr: (it: Interprete) => void;
  }
> = {
  excepcion: {
    codigo: [
      "void revisar(int n) {",
      '    if (n < 0) throw std::runtime_error("negativo");',
      '    std::println("bien");',
      "}",
      "",
      "int cuadrado(int n) {",
      "    try {",
      "        revisar(n);",
      "    } catch (const std::runtime_error&) {",
      '        std::println("catch");',
      "        return 0;",
      "    }",
      '    std::println("n * n");',
      "    return n * n;",
      "}",
    ],
    apertura:
      "`cuadrado` se llama dos veces: con 3, y luego con -1. Sigue por dónde sale `revisar` en cada una.",
    correr(it) {
      for (const n of [3, -1]) {
        it.n = n;
        it.bloque([{ k: "llama", funcion: "cuadrado", linea: 5, fin: 14 }], 14);
      }
    },
  },
  elementos: {
    codigo: [
      "void f() {",
      '    Traza a[3] = {"x", "y", "z"};',
      '    std::println("trabajo");',
      "}",
    ],
    apertura: "Un array es un solo nombre con tres objetos dentro.",
    correr(it) {
      it.bloque([{ k: "llama", funcion: "f", linea: 0, fin: 3 }], 3);
    },
  },
  salidas: {
    codigo: SALIDAS,
    apertura:
      "Tres llamadas a la misma función, y cada una sale por un camino. Las cajas punteadas son el sitio que la pila guarda para objetos que aún no existen.",
    correr(it) {
      for (const n of [0, 1, 2]) {
        it.n = n;
        it.bloque(
          [
            { k: "imprime", texto: `paso(${n})`, linea: 11 },
            {
              k: "try",
              linea: 12,
              fin: 12,
              tipo: "runtime_error",
              lineaCatch: 13,
              cuerpo: [{ k: "llama", funcion: "paso", linea: 12, fin: 7 }],
              atrapa: [{ k: "imprime", texto: "catch", linea: 14 }],
            },
          ],
          15,
        );
      }
    },
  },
  desenrollar: {
    codigo: [
      "void h() {",
      '    Traza b("b");',
      "    throw 1;",
      "}",
      "",
      "void g() {",
      '    Traza a("a");',
      "    try {",
      '        Traza c("c");',
      "        h();",
      "    } catch (int) {",
      '        std::println("catch");',
      "    }",
      "}",
    ],
    apertura:
      "`g` llama a `h`, y `h` lanza. La excepción tiene que subir hasta el `catch` de `g`.",
    correr(it) {
      it.bloque([{ k: "llama", funcion: "g", linea: 5, fin: 13 }], 13);
    },
  },
  alcance: {
    codigo: [
      "void con_bloque() {",
      "    {",
      '        Traza guardia("cerrojo");',
      '        std::println("saldo");',
      "    }",
      '    std::println("correo");',
      "}",
      "",
      "void sin_nombre() {",
      '    Traza("cerrojo");',
      '    std::println("saldo");',
      "}",
    ],
    apertura:
      "Dos funciones: una abre un bloque a propósito, y a la otra se le olvidó el nombre del objeto.",
    correr(it) {
      it.bloque(
        [
          { k: "llama", funcion: "con_bloque", linea: 0, fin: 6 },
          { k: "imprime", texto: "--", linea: 7 },
          { k: "llama", funcion: "sin_nombre", linea: 8, fin: 11 },
        ],
        11,
      );
    },
  },
};

const FUNCIONES: Record<string, readonly Instr[]> = {
  paso: CUERPO_PASO,
  revisar: [
    {
      k: "si",
      n: -1,
      entonces: "throw",
      linea: 1,
      predice: preguntaDe(
        "`n` vale -1 y aquí se lanza. ¿Qué se imprime ahora?",
        ["bien", "n * n", "catch"],
        "`throw` no vuelve a la línea siguiente: busca un `catch` hacia arriba.",
        "`catch`. Ni `bien` ni `n * n` corren: la función salió sin que ninguna línea lo diga.",
        -1,
      ),
    },
    { k: "imprime", texto: "bien", linea: 2 },
  ],
  cuadrado: [
    {
      k: "try",
      linea: 6,
      fin: 8,
      tipo: "runtime_error",
      lineaCatch: 8,
      cuerpo: [{ k: "llama", funcion: "revisar", linea: 7, fin: 3 }],
      atrapa: [
        { k: "imprime", texto: "catch", linea: 9 },
        { k: "return", linea: 10 },
      ],
    },
    { k: "imprime", texto: "n * n", linea: 12 },
    { k: "return", linea: 13 },
  ],
  f: [
    { k: "objeto", nombre: "a[0]", valor: "x", linea: 1 },
    { k: "objeto", nombre: "a[1]", valor: "y", linea: 1 },
    { k: "objeto", nombre: "a[2]", valor: "z", linea: 1 },
    { k: "imprime", texto: "trabajo", linea: 2 },
    {
      k: "fin",
      linea: 3,
      predice: preguntaDe(
        "El array termina. ¿Qué elemento se destruye primero?",
        ["cierra x", "cierra z"],
        "Un elemento puede depender del anterior, como un local.",
        "El último: un array destruye de atrás hacia delante.",
      ),
    },
  ],
  h: [
    { k: "objeto", nombre: "b", linea: 1 },
    {
      k: "throw",
      tipo: "int",
      linea: 2,
      predice: preguntaDe(
        "¿Qué se imprime primero: `catch` o los destructores?",
        ["cierra b", "catch"],
        "El cuerpo del `catch` corre cuando la pila ya está limpia.",
        "Los destructores: `catch` llega cuando ya no queda nada por destruir.",
      ),
    },
  ],
  g: [
    { k: "objeto", nombre: "a", linea: 6 },
    {
      k: "try",
      linea: 7,
      fin: 10,
      tipo: "int",
      lineaCatch: 10,
      cuerpo: [
        { k: "objeto", nombre: "c", linea: 8 },
        { k: "llama", funcion: "h", linea: 9, fin: 3 },
      ],
      atrapa: [{ k: "imprime", texto: "catch", linea: 11 }],
    },
  ],
  con_bloque: [
    {
      k: "bloque",
      linea: 1,
      fin: 4,
      cuerpo: [
        { k: "objeto", nombre: "guardia", valor: "cerrojo", linea: 2 },
        { k: "imprime", texto: "saldo", linea: 3 },
      ],
    },
    { k: "imprime", texto: "correo", linea: 5 },
  ],
  sin_nombre: [
    {
      k: "temporal",
      nombre: "cerrojo",
      linea: 9,
      predice: preguntaDe(
        "Este objeto no tiene nombre. ¿Cuándo se suelta el cerrojo?",
        [
          "abre cerrojo|cierra cerrojo|saldo",
          "abre cerrojo|saldo|cierra cerrojo",
        ],
        "Un objeto sin nombre no llega a la línea siguiente.",
        "Antes de `saldo`: un temporal muere en su punto y coma.",
      ),
    },
    { k: "imprime", texto: "saldo", linea: 10 },
  ],
};

export function pasosDe(capitulo: Capitulo) {
  const p = PROGRAMAS[capitulo];
  const it = new Interprete(FUNCIONES);
  it.g.paso([], () => p.apertura);
  p.correr(it);
  return { pasos: responderPorSalida(it.g.pasos), codigo: p.codigo };
}

export const CODIGO_COPIA = [
  'Archivo a("x.txt");',
  "Archivo b = a;",
  "// sale del bloque: b, y luego a",
];

export function pasosCopia() {
  const m = new Memoria();
  const g = new Grabador(() => m.foto());
  g.paso(
    [],
    () =>
      "Quitaste las dos líneas con `= delete`. La copia que genera el compilador copia cada campo.",
  );
  g.paso(
    0,
    () => {
      m.reservar("a.f_", "FILE", 152, "x.txt abierto");
      m.construir("a.f_", "abierto");
    },
    "`a` abre el archivo y guarda su `FILE*`.",
  );
  g.paso(
    1,
    () => m.puntero("b.f_", "FILE*", "=a.f_"),
    "La copia duplica el puntero, no el archivo. Hay un recurso y dos dueños.",
  );
  g.pregunta(2, {
    pregunta:
      "Al salir se destruyen `b` y `a`. ¿Cuántas veces se cierra el archivo?",
    opciones: [
      { id: "1", texto: "Una" },
      { id: "2", texto: "Dos" },
    ],
    pista: "Cada destructor llama a `fclose`, y hay dos objetos.",
    acierto: "Dos: uno por destructor.",
    respuesta: () => "2",
  });
  g.paso(
    2,
    () => m.destruir("b.f_"),
    "El destructor de `b` cierra el archivo.",
  );
  g.paso(
    2,
    () => m.destruir("a.f_"),
    "El de `a` cierra un archivo ya cerrado: es el mismo doble `free` que conoces de C.",
  );
  return g.pasos;
}
