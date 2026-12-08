import { Mesa, opciones, type Capitulo } from "./cpp-mesa";

export type Inst =
  { tipo: "leer" } | { tipo: "si-nulo" } | { tipo: "devolver" };

export interface Opciones {
  optimiza: boolean;
  conservaNulos: boolean;
}

export interface Resultado {
  quedan: readonly Inst[];
  borradas: readonly Inst[];
  hechos: readonly string[];
}

export const NO_NULO = "p no es nulo";

export function optimizar(insts: readonly Inst[], o: Opciones): Resultado {
  const hechos: string[] = [];
  const quedan: Inst[] = [];
  const borradas: Inst[] = [];
  for (const i of insts) {
    if (!o.optimiza) {
      quedan.push(i);
      continue;
    }
    if (i.tipo === "si-nulo" && hechos.includes(NO_NULO)) {
      borradas.push(i);
      continue;
    }
    if (i.tipo === "leer" && !o.conservaNulos) hechos.push(NO_NULO);
    quedan.push(i);
  }
  return { quedan, borradas, hechos };
}

export const LEE: readonly Inst[] = [
  { tipo: "leer" },
  { tipo: "si-nulo" },
  { tipo: "devolver" },
];
export const LEE_BIEN: readonly Inst[] = [
  { tipo: "si-nulo" },
  { tipo: "leer" },
  { tipo: "devolver" },
];

const TEXTO: Record<Inst["tipo"], string> = {
  leer: "int v = *p;",
  "si-nulo": "if (p == nullptr) return -1;",
  devolver: "return v;",
};

export const codigoLee = (insts: readonly Inst[]) => [
  "int lee(int* p) {",
  ...insts.map((i) => `    ${TEXTO[i.tipo]}`),
  "}",
];

export const ASM_LEE = ["ldr  w0, [x0]", "ret"];
export const ASM_LEE_CON_IF = [
  "cbz  x0, LBB0_2",
  "ldr  w0, [x0]",
  "ret",
  "mov  w0, #-1",
  "ret",
];
export const ASM_CRECE = ["mov  w0, #1", "ret"];
export const ASM_CRECE_U = ["cmn  w0, #1", "cset w0, ne", "ret"];
export const ASM_LIMPIA = [
  "cmp  w1, #1",
  "b.lt fin",
  "ubfiz x1, x1, #2, #32",
  "b    _bzero",
];
export const ASM_ESTA = ["mov  w0, #1", "ret"];

export const INT_MAX = 2147483647;
export const UINT_MAX = 4294967295;

export type Nivel = "-O0" | "-O2";

export function crece(tipo: "int" | "unsigned", nivel: Nivel) {
  if (tipo === "int" && nivel === "-O2") return 1;
  const x = tipo === "int" ? INT_MAX : UINT_MAX;
  const mas = tipo === "int" ? (x + 1) | 0 : (x + 1) % 2 ** 32;
  return mas > x ? 1 : 0;
}

const ZONAS = [
  ["codigo", "Tu código"],
  ["sabe", "Lo que asume el compilador"],
  ["sale", "Lo que sale con -O2"],
] as const;

const asm = (lineas: readonly string[], titulo = "ensamblador") => ({
  id: "asm",
  titulo,
  lineas,
  estado: "gana" as const,
});

function capCrece(): Capitulo {
  const codigo = [
    "bool crece(int x) { return x + 1 > x; }",
    "",
    "int main() {",
    '    std::printf("crece: %d\\n", crece(INT_MAX));',
    "}",
  ];
  const m = new Mesa(ZONAS);
  m.poner("codigo", { id: "f", titulo: "crece", lineas: ["x + 1 > x"] });
  m.g.paso(
    0,
    () => {},
    "Quieres saber si sumar 1 se pasa del máximo. Si `x + 1` no es mayor que `x`, algo se desbordó. `INT_MAX` es el `int` más grande.",
  );
  m.g.paso(
    3,
    () => {
      m.salida = [`clang++ -O0     crece: ${crece("int", "-O0")}`];
    },
    "Sin optimizar, el procesador suma, el valor da la vuelta a un número negativo y la comparación da falso. Parece que funciona.",
  );
  m.g.pregunta(3, {
    pregunta:
      "Compilas lo mismo con `-O2`, el nivel de optimización de producción. ¿Qué imprime?",
    opciones: opciones([
      ["0", "`crece: 0`: el mismo programa da lo mismo"],
      ["1", "`crece: 1`"],
    ]),
    respuesta: () => String(crece("int", "-O2")),
    pista:
      "La suma de un `int` que se sale de su rango tiene una regla especial en C++.",
    acierto:
      "Distinto resultado, mismo código. Eso se ve en esta Mac: otro compilador puede hacer otra cosa.",
  });
  m.g.paso(
    3,
    () => {
      m.salida = [
        ...m.salida!,
        `clang++ -O2     crece: ${crece("int", "-O2")}`,
      ];
    },
    "Es la salida real, con esos flags.",
  );
  m.g.paso(
    0,
    () => {
      m.poner("sabe", {
        id: "h",
        titulo: "x + 1 no se desborda",
        estado: "nueva",
      });
      m.poner("sale", asm(ASM_CRECE));
      m.marcar("f", { estado: "apagada", etiqueta: "borrada" });
    },
    "El compilador borró la suma y la comparación: devuelve 1 siempre. No es un fallo suyo. Desbordar un `int` es **comportamiento indefinido**, y razona como si nunca ocurriera.",
  );
  return m.capitulo(codigo);
}

function limpia(): Capitulo {
  const codigo = [
    "void limpia(int* a, int n) {",
    "    for (int i = 0; i < n; ++i) a[i] = 0;",
    "}",
  ];
  const m = new Mesa(ZONAS);
  m.poner("codigo", {
    id: "f",
    titulo: "el bucle",
    lineas: ["a[i] = 0, n veces"],
  });
  m.g.paso(
    1,
    () => {},
    "Lo indefinido también es información para el optimizador. En una máquina de 64 bits, `i` es de 32.",
  );
  m.g.pregunta(1, {
    pregunta:
      "Si `i` pudiera dar la vuelta, ¿podría el compilador tratar `a[i]` como un puntero que avanza?",
    opciones: opciones([
      ["no", "No: tendría que recalcular el índice en cada vuelta"],
      ["si", "Sí: da igual"],
    ]),
    respuesta: () => "no",
    pista:
      "Si `i` saltara de positivo a negativo, `a[i]` saltaría hacia atrás.",
    acierto: "Pero `i` no da la vuelta: el contrato lo dice.",
  });
  m.g.paso(
    1,
    () => {
      m.poner("sabe", {
        id: "h",
        titulo: "i no da la vuelta",
        estado: "nueva",
      });
    },
    "Como el desbordamiento no ocurre, le basta un solo puntero de 64 bits.",
  );
  m.g.paso(
    1,
    () => {
      m.marcar("f", { estado: "apagada", etiqueta: "ya no hay bucle" });
      m.poner("sale", asm(ASM_LIMPIA));
    },
    "Y puede quitar el bucle: Apple clang 21 lo cambia por una llamada a `bzero`, que llena de ceros. Lo que te rompió `crece` es lo que hace rápida a `limpia`.",
  );
  return m.capitulo(codigo);
}

function sinSigno(): Capitulo {
  const codigo = [
    "bool crece(int x)        { return x + 1 > x; }",
    "bool crece_u(unsigned x) { return x + 1 > x; }",
  ];
  const m = new Mesa(ZONAS);
  m.poner("codigo", {
    id: "f",
    titulo: "crece_u",
    lineas: ["x + 1 > x, sin signo"],
  });
  m.g.paso(
    1,
    () => {},
    "Misma función con `unsigned`. Un entero **sin signo** tiene definido dar la vuelta, módulo 2 elevado a su número de bits.",
  );
  m.g.pregunta(1, {
    pregunta: "`crece_u(UINT_MAX)` con `-O2`, ¿qué da?",
    opciones: opciones([
      ["0", "0: la vuelta está definida, y hay que calcular"],
      ["1", "1: igual que con `int`"],
    ]),
    respuesta: () => String(crece("unsigned", "-O2")),
    pista: "Aquí la vuelta no rompe ningún contrato.",
    acierto: "Dar la vuelta aquí es una regla, no una falta.",
  });
  m.g.paso(
    1,
    () => {
      m.poner("sale", asm(ASM_CRECE_U));
      m.marcar("f", { estado: "gana", etiqueta: "se conserva" });
    },
    "Apple clang 21 genera una comparación real.",
  );
  m.g.paso(
    0,
    () => {
      m.poner("sabe", {
        id: "c2",
        titulo: "complemento a dos",
        lineas: ["formato fijado en C++20"],
      });
    },
    "Sorprende: C++20 obliga a guardar los enteros con signo en **complemento a dos**, y el desbordamiento sigue siendo indefinido. El formato en memoria está fijado. Lo indefinido es hacer la suma que se sale del rango.",
  );
  return m.capitulo(codigo);
}

function capLee(): Capitulo {
  const r = optimizar(LEE, { optimiza: true, conservaNulos: false });
  const codigo = codigoLee(LEE);
  const m = new Mesa(ZONAS);
  LEE.forEach((i, k) =>
    m.poner("codigo", {
      id: i.tipo,
      titulo: `línea ${k + 2}`,
      lineas: [TEXTO[i.tipo]],
    }),
  );
  m.g.paso(
    1,
    () => {
      m.marcar("leer", { estado: "nueva" });
    },
    "`*p` se ejecuta primero. Quien escribió esto creía tener una red de seguridad en la línea siguiente.",
  );
  m.g.pregunta(1, {
    pregunta:
      "Leer un puntero nulo es indefinido. Después de `*p`, ¿qué asume el compilador?",
    opciones: opciones([
      ["no-nulo", "Que `p` no es nulo"],
      ["nada", "Nada: lo sabrá al ejecutar"],
    ]),
    respuesta: () => (r.hechos.includes(NO_NULO) ? "no-nulo" : "nada"),
    pista: "Tú prometiste que nunca ejecutas algo indefinido.",
    acierto: "Si fuera nulo, habrías roto el contrato.",
  });
  m.g.paso(
    1,
    () => {
      m.poner("sabe", { id: "h", titulo: NO_NULO, estado: "nueva" });
    },
    "Es un hecho más, y lo usa en todo lo que viene después.",
  );
  m.g.pregunta(2, {
    pregunta: "Entonces, ¿qué pasa con `if (p == nullptr)`?",
    opciones: opciones([
      ["queda", "Se queda: tú lo escribiste"],
      ["borra", "Se borra: esa condición siempre es falsa"],
    ]),
    respuesta: () =>
      r.borradas.some((i) => i.tipo === "si-nulo") ? "borra" : "queda",
    pista: "Con `p` no nulo, ¿puede `p == nullptr` ser cierto?",
    acierto: "Es código muerto.",
  });
  m.g.paso(
    2,
    () => {
      m.marcar("si-nulo", { estado: "apagada", etiqueta: "borrado" });
      m.poner("sale", asm(ASM_LEE));
    },
    "Salida real de `clang++ -std=c++23 -O2 -S`: ni rastro de la comprobación. Cada paso fue correcto bajo el contrato; el efecto aparece al componerlos.",
  );
  m.g.paso(
    1,
    () => {},
    "Un optimizador no busca fastidiar: aplica pasos pequeños. Por eso probar no basta: con `-O0` se comporta de otra manera, y una versión futura puede optimizar lo que hoy no toca.",
  );
  return m.capitulo(codigo);
}

export interface Prueba {
  ifPrimero: boolean;
  conservaNulos: boolean;
}

export const banderas = (p: Prueba) =>
  `clang++ -std=c++23 -O2${p.conservaNulos ? " -fno-delete-null-pointer-checks" : ""}`;

export function probarLee(p: Prueba) {
  const insts = p.ifPrimero ? LEE_BIEN : LEE;
  const r = optimizar(insts, {
    optimiza: true,
    conservaNulos: p.conservaNulos,
  });
  const borrado = r.borradas.length > 0;
  const codigo = codigoLee(insts);
  const m = new Mesa(ZONAS);
  insts.forEach((i, k) =>
    m.poner("codigo", {
      id: i.tipo,
      titulo: `línea ${k + 2}`,
      lineas: [TEXTO[i.tipo]],
    }),
  );
  const iIf = insts.findIndex((i) => i.tipo === "si-nulo") + 1;
  m.g.paso(iIf, () => {}, `Compilas con \`${banderas(p)}\`.`);
  m.g.paso(
    iIf,
    () => {
      if (r.hechos.length)
        m.poner("sabe", { id: "h", titulo: NO_NULO, estado: "nueva" });
      m.marcar(
        "si-nulo",
        borrado
          ? { estado: "apagada", etiqueta: "borrado" }
          : { estado: "gana", etiqueta: "se conserva" },
      );
      m.poner("sale", asm(borrado ? ASM_LEE : ASM_LEE_CON_IF));
      m.salida = [`# ${banderas(p)}`];
    },
    borrado
      ? "La comprobación desapareció."
      : p.conservaNulos && !p.ifPrimero
        ? "La bandera le prohíbe usar esa suposición. Sigues leyendo antes de comprobar: si `p` es nulo, tu programa aún es incorrecto."
        : "Comprobar antes de leer: es la única forma que no depende de una bandera.",
  );
  const logros = new Set<string>();
  if (borrado) logros.add("borra");
  if (p.ifPrimero) logros.add("arregla");
  if (p.conservaNulos && !p.ifPrimero) logros.add("bandera");
  return { ...m.capitulo(codigo), logros };
}

function atras(): Capitulo {
  const codigo = [
    "static const int t[4] = {1, 2, 3, 4};",
    "bool esta(int v) {",
    "    for (int i = 0; i <= 4; ++i)",
    "        if (t[i] == v) return true;",
    "    return false;",
    "}",
  ];
  const m = new Mesa(ZONAS);
  m.poner(
    "codigo",
    {
      id: "f",
      titulo: "la quinta vuelta",
      lineas: ["i == 4 lee t[4]", "fuera del array"],
    },
    { id: "r", titulo: "return false", lineas: ["tras el bucle"] },
  );
  m.g.paso(
    2,
    () => {},
    "También pasa hacia atrás. Este bucle tiene un `<=` de más: su quinta vuelta leería `t[4]`, que no existe.",
  );
  m.g.pregunta(3, {
    pregunta:
      "Llegar a `t[4]` sería indefinido. ¿Qué asume el compilador de las cuatro vueltas anteriores?",
    opciones: opciones([
      ["sale", "Que alguna encontró `v`, y el bucle salió antes"],
      ["nada", "Nada: lo que corre antes no se toca"],
    ]),
    respuesta: () => (ASM_ESTA[0] === "mov  w0, #1" ? "sale" : "nada"),
    pista:
      "Si un camino lleva con seguridad a algo indefinido, el compilador puede asumir que no se toma.",
    acierto: "Ese camino no se toma.",
  });
  m.g.paso(
    3,
    () => {
      m.poner("sabe", {
        id: "h",
        titulo: "t[4] nunca se lee",
        estado: "nueva",
      });
      m.marcar("f", { estado: "apagada", etiqueta: "no ocurre" });
      m.marcar("r", { estado: "apagada", etiqueta: "borrado" });
      m.poner("sale", asm(ASM_ESTA));
    },
    "`esta(99)` devuelve `true`: Apple clang 21 con `-O2` borró todo. Un programa que ejecuta algo indefinido no tiene requisitos, y eso incluye lo que hizo antes de llegar ahí. Otro compilador puede hacer otra cosa.",
  );
  return m.capitulo(codigo);
}

function erroneo(): Capitulo {
  const codigo = [
    "int main() {",
    "    int x;",
    '    std::printf("%d\\n", x + 1);',
    "}",
    "",
    "// C++26, sin compilar aquí",
    "char buffer [[indeterminate]] [1 << 20];",
  ];
  const m = new Mesa([
    ["hoy", "Hasta C++23"],
    ["borrador", "Borrador de C++26"],
  ]);
  m.g.paso(
    1,
    () => {
      m.poner("hoy", {
        id: "ub",
        titulo: "leer x sin valor",
        lineas: ["indefinido"],
        estado: "error",
      });
      m.salida = ["2    # clang++ -std=c++23 -O0, una ejecución en esta Mac"];
    },
    "Leer una local sin inicializar es indefinido hasta C++23, y un fallo de seguridad clásico: lo que quedaba en la pila se filtra. Ese 2 no significa nada; cualquier otra cosa sería igual de válida.",
  );
  m.g.pregunta(1, {
    pregunta:
      "El borrador de C++26 crea el comportamiento **erróneo** (P2795). Leer `x` sigue mal. ¿Qué pierde el compilador?",
    opciones: opciones([
      ["razonar", "Razonar «esto no ocurre» y borrar código alrededor"],
      ["compilar", "Compilar ese programa"],
    ]),
    respuesta: () => "razonar",
    pista: "El programa sigue compilando; lo que cambia es qué puede suponer.",
    acierto:
      "La variable tiene un valor concreto, se recomienda avisar y el programa puede terminar.",
  });
  m.g.paso(
    1,
    () => {
      m.poner("borrador", {
        id: "err",
        titulo: "leer x sin valor",
        lineas: ["erróneo"],
        estado: "nueva",
        etiqueta: "valor concreto",
      });
    },
    "Como dice Herb Sutter en su informe, el código gana esto solo con recompilar.",
  );
  m.g.paso(
    6,
    () => {
      m.poner("borrador", {
        id: "ind",
        titulo: "[[indeterminate]]",
        lineas: ["decido no inicializarlo:", "leerlo es indefinido"],
      });
    },
    "Si de verdad quieres evitar el costo de inicializar, por ejemplo en un búfer grande, lo pides con este atributo.",
  );
  m.g.paso(
    6,
    () => {},
    "A 31 de octubre de 2026, C++26 sigue sin publicarse y su votación de octubre salió mal. GCC 16 implementa esta parte y la tabla de Clang dice que todavía no. Esta mitad no se compiló aquí.",
  );
  return m.capitulo(codigo);
}

export const CAPITULOS_OPTIMIZADOR = {
  crece: capCrece,
  limpia,
  "sin-signo": sinSigno,
  lee: capLee,
  atras,
  erroneo,
} as const;

export type CapituloOptimizador = keyof typeof CAPITULOS_OPTIMIZADOR;
