import { Mesa, opciones, type Capitulo } from "./cpp-mesa";

export type Semantica = "ignore" | "observe" | "enforce" | "quick_enforce";

export const SEMANTICAS: readonly {
  id: Semantica;
  texto: string;
  comprueba: boolean;
  manejador: boolean;
  termina: boolean;
}[] = [
  {
    id: "ignore",
    texto: "ignore",
    comprueba: false,
    manejador: false,
    termina: false,
  },
  {
    id: "observe",
    texto: "observe",
    comprueba: true,
    manejador: true,
    termina: false,
  },
  {
    id: "enforce",
    texto: "enforce",
    comprueba: true,
    manejador: true,
    termina: true,
  },
  {
    id: "quick_enforce",
    texto: "quick_enforce",
    comprueba: true,
    manejador: false,
    termina: true,
  },
];

export function llamar(sem: Semantica, b: number) {
  const s = SEMANTICAS.find((x) => x.id === sem)!;
  const salida = ["empieza"];
  const falla = s.comprueba && b === 0;
  if (falla && s.manejador) salida.push("manejador: b != 0");
  if (falla && s.termina) return { salida, codigo: 134, indefinido: false };
  salida.push("dividiendo");
  if (b === 0) {
    salida.push("dividiría entre cero: indefinido");
    salida.push("fin 0");
    return { salida, codigo: 0, indefinido: true };
  }
  salida.push(`fin ${10 / b}`);
  return { salida, codigo: 0, indefinido: false };
}

const DIVIDE = [
  "int divide(int a, int b)",
  "    pre(b != 0)",
  "{",
  '    std::println("dividiendo");',
  "    return a / b;",
  "}",
];

const AVISO =
  "**Esto es un modelo de P2900 y del borrador, no se ejecutó en ningún compilador**: Apple clang 21 no tiene contratos.";

function estado(): Capitulo {
  const m = new Mesa([
    ["sabe", "Se sabe"],
    ["nosabe", "No se sabe"],
  ]);
  const codigo = ["// A 31 de octubre de 2026"];
  m.g.paso(
    0,
    () => {
      m.poner("sabe", {
        id: "dis",
        titulo: "El DIS fue desaprobado",
        lineas: ["en octubre de 2026"],
      });
      m.poner("sabe", {
        id: "parte",
        titulo: "Son lo más disputado",
        lineas: ["del borrador"],
      });
      m.poner("nosabe", {
        id: "causa",
        titulo: "Si fueron la causa",
        lineas: [
          "se cree, pero los comentarios",
          "de los países no se publicaron",
        ],
        estado: "apagada",
      });
      m.poner("nosabe", {
        id: "siguen",
        titulo: "Si seguirán, y cómo",
        lineas: ["a esta fecha, nadie lo sabe"],
        estado: "apagada",
      });
    },
    "Lee esto antes de seguir. Lo que se enseña aquí es lo que dice el borrador de trabajo hoy, no una norma. Como contó lo nuevo de C++26, el comité se reúne en Búzios del 16 al 21 de noviembre de 2026, y esta clase se escribió antes.",
  );
  m.g.pregunta(0, {
    pregunta:
      "¿Alguno de los ejemplos con `pre`, `post` o `contract_assert` se compiló aquí?",
    opciones: opciones([
      ["no", "No: Apple clang 21 y Clang no los tienen"],
      ["si", "Sí"],
    ]),
    respuesta: () => "no",
    pista: "Solo GCC 16 los implementa, con `-fcontracts`.",
    acierto:
      "Es un modelo. Lo que sí seguirá sirviendo es la idea de fondo, que tiene décadas.",
  });
  m.g.paso(
    0,
    () => {
      m.salida = ["error: use of undeclared identifier 'contract_assert'"];
    },
    "Error real de esta máquina. En el ejercicio de la app construirás estas reglas a mano, en C++23.",
  );
  return m.capitulo(codigo);
}

function salidas(): Capitulo {
  const m = new Mesa([
    ["hoy", "Las salidas de C++23"],
    ["falta", "Lo que falta"],
  ]);
  const codigo = [
    "// Devuelve el elemento mayor. v no debe estar vacío.",
    "int mayor(std::span<const int> v);",
  ];
  m.g.paso(
    0,
    () => {
      m.poner("hoy", {
        id: "com",
        titulo: "Un comentario",
        lineas: ["ni el compilador ni una", "herramienta lo leen"],
      });
    },
    "La regla importante vive en un comentario, que puede quedar viejo. Si alguien pasa un vector vacío, seguramente sea comportamiento indefinido.",
  );
  m.g.pregunta(0, {
    pregunta: "`assert(!v.empty())`, compilado con `-DNDEBUG`. ¿Comprueba?",
    opciones: opciones([
      ["no", "No: desaparece"],
      ["si", "Sí"],
    ]),
    respuesta: () => "no",
    pista: "Es una macro de C.",
    acierto:
      "Una misma biblioteca puede comprobar o no según quién la compile. Además, va en el cuerpo: no es parte de la interfaz.",
  });
  m.g.paso(
    0,
    () => {
      m.poner("hoy", {
        id: "as",
        titulo: "assert",
        lineas: ["se va con NDEBUG"],
        estado: "error",
      });
      m.salida = [
        "Assertion failed: (!v.empty()), function mayor, file afirmar.cpp, line 6.",
        "-DNDEBUG: entré, con 0 elementos",
      ];
    },
    "Las dos corridas reales de `afirmar.cpp`: la misma llamada, con y sin esa bandera.",
  );
  m.g.paso(
    0,
    () => {
      m.poner("hoy", {
        id: "ex",
        titulo: "Lanzar una excepción",
        lineas: ["ningún catch arregla un bug"],
      });
      m.poner("hoy", {
        id: "si",
        titulo: "Un if que devuelve algo",
        lineas: ["esconde el bug"],
      });
    },
    "Lanzar convierte un error de programación en un fallo que alguien debe atrapar: lo viste en **errores y excepciones**. Un `if` sigue con un dato inventado.",
  );
  m.g.paso(
    0,
    () => {
      m.poner("falta", {
        id: "f",
        titulo: "Decirlo en la declaración",
        lineas: ["y que quien compila", "decida qué hacer"],
        estado: "gana",
      });
    },
    "Falta decir, en la propia declaración, qué exige la función y qué promete, y que quien compila decida qué hacer si no se cumple.",
  );
  return m.capitulo(codigo);
}

function partes(): Capitulo {
  const m = new Mesa([
    ["llama", "Quien llama"],
    ["funcion", "La función"],
  ]);
  const codigo = [
    "int raiz_entera(const int x)",
    "    pre(x >= 0)",
    "    post(r: r * r <= x);",
    "",
    "void ajusta(Cuenta& c, int monto) {",
    "    int antes = c.saldo();",
    "    c.mover(monto);",
    "    contract_assert(c.saldo() == antes + monto);",
    "}",
  ];
  m.g.paso(
    1,
    () => {
      m.poner("llama", {
        id: "pre",
        titulo: "Precondición",
        lineas: ["debe cumplirse al entrar"],
      });
    },
    `La idea viene de Bertrand Meyer y de Eiffel: **diseño por contrato**. Una función y quien la llama firman un acuerdo. ${AVISO}`,
  );
  m.g.paso(
    2,
    () => {
      m.poner("funcion", {
        id: "post",
        titulo: "Postcondición",
        lineas: ["se garantiza al salir"],
      });
    },
    "Es la obligación de la función, si recibió lo debido. En `post(r: ...)`, `r` es un nombre que eliges para el valor devuelto.",
  );
  m.g.paso(
    7,
    () => {
      m.poner("funcion", {
        id: "as",
        titulo: "Aserción",
        lineas: ["cierta en un punto del cuerpo"],
      });
    },
    "`contract_assert` va dentro del cuerpo, como una sentencia.",
  );
  m.g.pregunta(1, {
    pregunta: "`raiz_entera(-1)` no cumple `pre`. ¿Dónde está el bug?",
    opciones: opciones([
      ["quien", "En quien llamó"],
      ["funcion", "En la función"],
    ]),
    respuesta: () => "quien",
    pista: "La precondición es obligación de quien llama.",
    acierto:
      "Si no se cumple una postcondición, está en la función. Ya sabes dónde mirar.",
  });
  m.g.paso(
    1,
    () => {
      m.marcar("pre", { estado: "error", etiqueta: "bug de quien llama" });
    },
    "Esto distingue un contrato de `expected`: un fallo previsto es una respuesta legítima de la función, y un contrato incumplido es un programa con un error.",
  );
  return m.capitulo(codigo);
}

function escribir(): Capitulo {
  const m = new Mesa([
    ["reglas", "Lo que dice el borrador"],
    ["no", "Lo que no se puede"],
  ]);
  const codigo = [
    "int mayor(const std::span<const int> v)",
    "    pre(!v.empty())",
    "    post(r: r >= v.front());",
    "",
    "int pre = 3;         // compila: pre no es palabra reservada",
    "",
    "struct Forma {",
    "    virtual int lados() post(r: r > 0);   // mal formado",
    "};",
  ];
  m.g.paso(
    1,
    () => {
      m.poner("reglas", {
        id: "dec",
        titulo: "Parte de la declaración",
        lineas: ["por eso los ve quien llama"],
      });
    },
    `\`pre\` y \`post\` van después de los parámetros y antes del cuerpo. Dentro va una expresión que se convierte a \`bool\`, llamada **predicado**. A cada uno de los tres se le llama **aserción de contrato**. ${AVISO}`,
  );
  m.g.pregunta(4, {
    pregunta: "Tu código tiene una variable llamada `pre`. ¿Sigue compilando?",
    opciones: opciones([
      ["si", "Sí: solo significa algo en ese lugar"],
      ["no", "No: es palabra reservada"],
    ]),
    respuesta: () => "si",
    pista: "`contract_assert` sí es reservada. `pre` y `post`, no.",
    acierto:
      "`contract_assert` no se llama `assert` porque ese nombre ya es la macro de C.",
  });
  m.g.paso(
    4,
    () => {
      m.poner("reglas", {
        id: "pal",
        titulo: "pre y post",
        lineas: ["no son palabras reservadas"],
      });
    },
    "Una palabra reservada nueva, y dos nombres que solo significan algo ahí.",
  );
  m.g.paso(
    0,
    () => {
      m.poner("reglas", {
        id: "pri",
        titulo: "Primera declaración",
        lineas: ["debe llevarlos", "las demás pueden omitirlos"],
      });
      m.poner("no", {
        id: "del",
        titulo: "= delete, o = default",
        lineas: ["en su primera declaración"],
        estado: "error",
      });
    },
    "Una función con `pre` o `post` debe llevarlos en su primera declaración. Una función borrada, o `= default` en su primera declaración, no puede llevarlos.",
  );
  m.g.paso(
    7,
    () => {
      m.poner("no", {
        id: "vir",
        titulo: "Funciones virtuales",
        lineas: ["mal formado, según P2900"],
        estado: "error",
      });
    },
    "Las funciones virtuales no pueden llevarlos. Es una de las críticas principales, y hay propuestas nuevas, como P4427.",
  );
  return m.capitulo(codigo);
}

const zonasModo = [
  ["contrato", "pre(b != 0), con b = 0"],
  ["cuerpo", "El cuerpo"],
] as const;

function correrModo(m: Mesa, sem: Semantica) {
  const r = llamar(sem, 0);
  const s = SEMANTICAS.find((x) => x.id === sem)!;
  for (const id of ["p", "h", "c"]) if (m.esta(id)) m.quitar(id);
  m.poner("contrato", {
    id: "p",
    titulo: sem,
    lineas: [s.comprueba ? "comprueba: es falso" : "ni evalúa el predicado"],
    estado: s.comprueba ? "error" : "apagada",
  });
  if (s.manejador)
    m.poner("contrato", {
      id: "h",
      titulo: "manejador",
      lineas: ["avisa"],
      estado: "nueva",
    });
  m.poner("cuerpo", {
    id: "c",
    titulo: r.indefinido ? "a / b, con b = 0" : "no se entra",
    lineas: [
      r.indefinido ? "comportamiento indefinido" : "el programa termina",
    ],
    estado: r.indefinido ? "error" : "gana",
  });
  m.salida = r.salida;
  m.fallo = r.indefinido
    ? { id: "division", titulo: "División entre cero", norma: "[expr.mul]" }
    : undefined;
  return r;
}

function modos(): Capitulo {
  const m = new Mesa(zonasModo);
  m.g.paso(
    1,
    () => {
      m.salida = ["empieza"];
    },
    `La idea central: un contrato no dice qué pasa si se incumple. Lo decide una **semántica**, y el código no la elige: normalmente, una bandera al compilar. Misma función, misma llamada, cuatro veces. ${AVISO}`,
  );
  m.g.pregunta(1, {
    pregunta: "`ignore`, ignorar. ¿Se evalúa `b != 0`?",
    opciones: opciones([
      ["no", "No: ni siquiera se evalúa"],
      ["si", "Sí, pero no se actúa"],
    ]),
    respuesta: () => "no",
    pista: "Lo ignora todo.",
    acierto: "Sigue de largo.",
  });
  m.g.paso(
    4,
    () => {
      correrModo(m, "ignore");
    },
    "Entra, imprime `dividiendo` y divide entre cero. La salida viene de la versión a mano, `semanticas.cpp`, que imprime lo que haría sin dividir.",
  );
  m.g.pregunta(1, {
    pregunta:
      "`observe`, observar. El manejador avisa y vuelve. ¿Se entra al cuerpo?",
    opciones: opciones([
      ["si", "Sí: el programa sigue"],
      ["no", "No: `observe` protege el cuerpo"],
    ]),
    respuesta: () =>
      llamar("observe", 0).salida.includes("dividiendo") ? "si" : "no",
    pista: "Solo las semánticas terminales impiden seguir.",
    acierto: "Avisa de que te vas a estrellar, y deja que te estrelles.",
  });
  m.g.paso(
    4,
    () => {
      correrModo(m, "observe");
    },
    "`observe` no protege de nada: el código que sigue corre con una suposición falsa. Es la fila que más se malentiende.",
  );
  m.g.pregunta(1, {
    pregunta: "`enforce`, hacer cumplir. ¿Se imprime `dividiendo`?",
    opciones: opciones([
      ["no", "No: llama al manejador y termina"],
      ["si", "Sí"],
    ]),
    respuesta: () =>
      llamar("enforce", 0).salida.includes("dividiendo") ? "si" : "no",
    pista: "Termina si el manejador vuelve.",
    acierto: "El borrador recomienda que sea el modo por defecto.",
  });
  m.g.paso(
    1,
    () => {
      correrModo(m, "enforce");
    },
    "Cómo termina queda en manos de la implementación: `std::terminate`, `std::abort` u otra cosa.",
  );
  m.g.pregunta(1, {
    pregunta: "`quick_enforce`. ¿Llama al manejador?",
    opciones: opciones([
      ["no", "No: termina de inmediato"],
      ["si", "Sí"],
    ]),
    respuesta: () =>
      llamar("quick_enforce", 0).salida.some((l) => l.startsWith("manejador"))
        ? "si"
        : "no",
    pista: "Comprueba sin el costo de preparar el informe.",
    acierto: "`enforce` y `quick_enforce` se llaman semánticas **terminales**.",
  });
  m.g.paso(
    1,
    () => {
      correrModo(m, "quick_enforce");
    },
    "El borrador recomienda ofrecer compilar todo como `ignore` o todo como `enforce`. En GCC 16 se elige con `-fcontract-evaluation-semantic=`, cuyo manual enumera `ignored`, `observed`, `enforce` y `quick_enforce`.",
  );
  return m.capitulo(DIVIDE);
}

function despliegue(): Capitulo {
  const m = new Mesa([
    ["semana", "El servicio"],
    ["registro", "El registro"],
  ]);
  const codigo = ["// miles de contratos recién escritos"];
  m.g.paso(
    0,
    () => {
      m.poner("semana", {
        id: "s",
        titulo: "En producción",
        lineas: ["miles de contratos nuevos"],
      });
    },
    "Tienes un servicio en producción, y miles de contratos recién escritos. Este caso explica por qué hay tantas semánticas.",
  );
  m.g.pregunta(0, {
    pregunta: "Si activas todos con `enforce` de golpe, ¿qué riesgo corres?",
    opciones: opciones([
      ["tumba", "El primer contrato mal escrito tumba el servicio"],
      ["nada", "Ninguno"],
    ]),
    respuesta: () => "tumba",
    pista: "Un contrato también puede estar mal.",
    acierto: "Primero se observa.",
  });
  m.g.paso(
    0,
    () => {
      m.marcar("s", { lineas: ["con observe"], estado: "nueva" });
      m.poner("registro", {
        id: "r",
        titulo: "Incumplimientos",
        lineas: ["se registran, y se sigue"],
      });
    },
    "Con `observe` registras los incumplimientos, y los corriges durante unas semanas.",
  );
  m.g.paso(
    0,
    () => {
      m.marcar("s", { lineas: ["con enforce"], estado: "gana" });
      m.marcar("r", { titulo: "Registro limpio", lineas: [], estado: "gana" });
    },
    "Cuando el registro esté limpio, pasas a `enforce`. Y en un bucle crítico, `quick_enforce` comprueba sin el costo de preparar el informe.",
  );
  return m.capitulo(codigo);
}

function manejador(): Capitulo {
  const m = new Mesa([
    ["objeto", "contract_violation"],
    ["sale", "Lo que escribes"],
  ]);
  const codigo = [
    "#include <contracts>",
    "",
    "void handle_contract_violation(const std::contracts::contract_violation& v) {",
    '    std::println("{}:{}: {}",',
    "                 v.location().file_name(),",
    "                 v.location().line(),",
    "                 v.comment());",
    "    std::contracts::invoke_default_contract_violation_handler(v);",
    "}",
  ];
  m.g.paso(
    2,
    () => {
      m.poner("objeto", {
        id: "o",
        titulo: "Qué pasó",
        lineas: ["kind(), semantic()", "detection_mode()"],
      });
    },
    `Bajo \`observe\` o \`enforce\`, un contrato incumplido llama al **manejador de violaciones**. \`kind()\` dice si fue \`pre\`, \`post\` o \`assert\`; \`semantic()\`, la semántica; \`detection_mode()\`, si dio falso o lanzó. ${AVISO}`,
  );
  m.g.pregunta(4, {
    pregunta: "¿Se puede reemplazar el manejador por defecto?",
    opciones: opciones([
      ["depende", "Depende de la implementación"],
      ["siempre", "Siempre"],
    ]),
    respuesta: () => "depende",
    pista: "Otra decisión que el borrador no fija.",
    acierto: "GCC lo permite.",
  });
  m.g.paso(
    4,
    () => {
      m.poner("objeto", {
        id: "d",
        titulo: "Dónde",
        lineas: ["location(), comment()", "is_terminating()"],
      });
      m.poner("sale", {
        id: "s",
        titulo: "archivo:línea: texto",
        estado: "gana",
      });
    },
    "`is_terminating()` dice si el programa va a terminar. `location()` y `comment()`, dónde y qué.",
  );
  return m.capitulo(codigo);
}

export function evaluaciones(veces: 0 | 1 | 2) {
  let contador = 0;
  for (let k = 0; k < veces; k++) contador += 1;
  return contador;
}

export const alLanzar = () => ({
  violacion: true,
  detection_mode: "evaluation_exception",
});

function predicado(): Capitulo {
  const m = new Mesa([
    ["regla", "Las reglas"],
    ["efecto", "En esta llamada"],
  ]);
  const codigo = [
    "void f(int n) pre(++n > 0);       // error: n es const aquí",
    "",
    "int g(int n) pre(cuenta() > 0);   // cuenta() sube un contador",
    "",
    "int siguiente(const int n)",
    "    post(r: r > n);",
  ];
  m.g.paso(
    0,
    () => {},
    `Un predicado parece una expresión normal, y tiene cuatro reglas propias. ${AVISO}`,
  );
  m.g.pregunta(0, {
    pregunta: "`pre(++n > 0)`. ¿Compila?",
    opciones: opciones([
      ["no", "No: dentro, `n` se ve como `const`"],
      ["si", "Sí: incrementa `n` antes de entrar"],
    ]),
    respuesta: () => "no",
    pista: "Una comprobación no debería cambiar el programa.",
    acierto: "Lo que nombra un predicado se ve como constante.",
  });
  m.g.paso(
    0,
    () => {
      m.poner("regla", { id: "c", titulo: "Lo que nombra es const" });
    },
    "Es una protección.",
  );
  m.g.pregunta(2, {
    pregunta: "`cuenta()` sube un contador. ¿Cuánto sube en cada comprobación?",
    opciones: opciones([
      ["nose", "No se puede contar con nada: 0, 1 o más"],
      ["uno", "Una vez"],
    ]),
    respuesta: () =>
      new Set([evaluaciones(0), evaluaciones(1), evaluaciones(2)]).size > 1
        ? "nose"
        : "uno",
    pista:
      "El borrador deja sin especificar si se evalúa, y permite repetirlo.",
    acierto:
      "Una implementación puede sustituirlo por algo equivalente sin efectos.",
  });
  m.g.paso(
    2,
    () => {
      m.poner("regla", {
        id: "v",
        titulo: "Puede no evaluarse",
        lineas: ["o evaluarse varias veces"],
      });
      m.poner("efecto", {
        id: "ve",
        titulo: `contador: ${evaluaciones(0)}, ${evaluaciones(1)} o ${evaluaciones(2)}`,
        estado: "nueva",
      });
    },
    "Si tu predicado escribe en un registro, no puedes contar con ello.",
  );
  m.g.pregunta(2, {
    pregunta: "Si `cuenta()` lanza una excepción, ¿qué pasa?",
    opciones: opciones([
      ["violacion", "Cuenta como incumplido"],
      ["verdad", "Se trata como verdadero"],
    ]),
    respuesta: () => (alLanzar().violacion ? "violacion" : "verdad"),
    pista: "Lanzar no es un caso aparte.",
    acierto: "`detection_mode()` da `evaluation_exception`.",
  });
  m.g.paso(
    2,
    () => {
      m.poner("regla", { id: "l", titulo: "Si lanza, cuenta como incumplido" });
      m.poner("efecto", {
        id: "le",
        titulo: alLanzar().detection_mode,
        estado: "error",
      });
    },
    "Es una violación más.",
  );
  m.g.paso(
    5,
    () => {
      m.poner("regla", {
        id: "p",
        titulo: "Un parámetro en post",
        lineas: ["debe ser const"],
      });
    },
    "Una postcondición habla del valor de salida. Si un parámetro se pudiera cambiar en el cuerpo, el predicado hablaría de otro valor.",
  );
  return m.capitulo(codigo);
}

function suposicion(): Capitulo {
  const m = new Mesa([
    ["assume", "[[assume(c)]]"],
    ["contrato", "contract_assert(c)"],
  ]);
  const codigo = ["[[assume(x > 0)]];", "contract_assert(x > 0);"];
  m.g.paso(
    0,
    () => {
      m.poner("assume", {
        id: "a",
        titulo: "si c es falso",
        lineas: ["comportamiento indefinido"],
        estado: "error",
      });
      m.poner("assume", {
        id: "a2",
        titulo: "para qué",
        lineas: ["informar al optimizador"],
      });
    },
    `Es fácil confundirlos, y hacen cosas opuestas. \`assume\` dice «confía en mí, y si miento, haz lo que quieras». ${AVISO}`,
  );
  m.g.pregunta(1, {
    pregunta: "Con `ignore`, ¿puede el compilador suponer que `c` es cierto?",
    opciones: opciones([
      ["no", "No: un contrato ignorado no autoriza nada"],
      ["si", "Sí, como con `assume`"],
    ]),
    respuesta: () => "no",
    pista:
      "Si generara suposiciones, añadir contratos podría empeorar un programa.",
    acierto: "No se evalúa, y no se usa para optimizar.",
  });
  m.g.paso(
    1,
    () => {
      m.poner("contrato", {
        id: "c",
        titulo: "si c es falso",
        lineas: ["depende de la semántica"],
      });
      m.poner("contrato", {
        id: "c2",
        titulo: "para qué",
        lineas: ["comprobar"],
      });
      m.poner("contrato", {
        id: "c3",
        titulo: "con ignore",
        lineas: ["sin efecto y sin suposición"],
        estado: "gana",
      });
    },
    "Un contrato también actúa al compilar: si una evaluación constante lo incumple bajo una semántica terminal, el programa está mal formado, y eso es un error de compilación. Lo que evalúes en compilación queda comprobado.",
  );
  return m.capitulo(codigo);
}

function discusion(): Capitulo {
  const m = new Mesa([
    ["criticas", "Lo que se objeta"],
    ["posturas", "Lo que se propone"],
  ]);
  const codigo = ["// Propuestas del comité, a 31 de octubre de 2026"];
  m.g.paso(
    0,
    () => {
      m.poner("criticas", {
        id: "mezcla",
        titulo: "Se pueden mezclar",
        lineas: ["enforce en un archivo", "e ignore en otro"],
      });
    },
    "Estas objeciones son el motivo de que esto siga abierto. Una función puede evaluarse con `enforce` en un archivo y con `ignore` en otro: una biblioteca no puede estar segura de que sus contratos se comprueben.",
  );
  m.g.paso(
    0,
    () => {
      m.poner("criticas", {
        id: "ignorar",
        titulo: "Se pueden ignorar",
        lineas: ["P3911, por un comentario", "de Rumanía"],
      });
      m.poner("criticas", {
        id: "faltan",
        titulo: "Faltan piezas",
        lineas: ["las funciones virtuales"],
      });
    },
    "P3911 pide una forma fiable de que un contrato no se pueda ignorar.",
  );
  m.g.paso(
    0,
    () => {
      m.poner("posturas", {
        id: "4043",
        titulo: "P4043",
        lineas: ["aplazarlos a un vehículo", "posterior, como C++29"],
      });
      m.poner("posturas", {
        id: "4334",
        titulo: "P4334",
        lineas: ["un diseño más simple"],
      });
      m.poner("posturas", {
        id: "4433",
        titulo: "P4433",
        lineas: ["repetir la votación", "sin tocarlos"],
      });
    },
    "Hay posturas opuestas. Esta clase no toma partido, y no sabe cómo termina.",
  );
  m.g.pregunta(0, {
    pregunta: "Tu compilador es Apple clang. ¿Qué puedes hacer hoy?",
    opciones: opciones([
      [
        "separar",
        "Separar precondición, fallo previsto e invariante en tu diseño",
      ],
      ["usar", "Usar `pre` y `post`"],
    ]),
    respuesta: () => "separar",
    pista: "Aquí no compilan, y la tabla de MSVC tampoco los lista.",
    acierto:
      "Escríbelo con `assert` o con una macro propia que luego se pueda traducir.",
  });
  m.g.paso(0, () => {}, "Eso vale pase lo que pase con el borrador.");
  return m.capitulo(codigo);
}

export const CAPITULOS_CONTRATOS = {
  estado,
  salidas,
  partes,
  escribir,
  modos,
  despliegue,
  manejador,
  predicado,
  suposicion,
  discusion,
} as const;
export type CapituloContratos = keyof typeof CAPITULOS_CONTRATOS;

export function probarModo(sem: Semantica, b: number) {
  const m = new Mesa([
    ["contrato", `pre(b != 0), con b = ${b}`],
    ["cuerpo", "El cuerpo"],
  ]);
  const r = llamar(sem, b);
  const s = SEMANTICAS.find((x) => x.id === sem)!;
  const logros = new Set<string>();
  if (b !== 0 && s.comprueba) logros.add("limpio");
  if (b === 0 && sem === "observe") logros.add("estrella");
  if (b === 0 && sem === "quick_enforce") logros.add("rapido");
  m.g.paso(
    0,
    () => {
      if (b === 0) correrModo(m, sem);
      else {
        m.poner("contrato", {
          id: "p",
          titulo: sem,
          lineas: [
            s.comprueba ? "comprueba: es cierto" : "ni evalúa el predicado",
          ],
          estado: s.comprueba ? "gana" : "apagada",
        });
        m.poner("cuerpo", { id: "c", titulo: "a / b", estado: "gana" });
        m.salida = r.salida;
      }
    },
    b !== 0
      ? "Con `b` correcto, ninguna semántica cambia lo que hace el programa."
      : r.indefinido
        ? "Llegó a dividir entre cero."
        : "Terminó antes de entrar.",
  );
  return { ...m.capitulo(DIVIDE), logros };
}
