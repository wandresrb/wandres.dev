import { Mesa, opciones, type Capitulo } from "./cpp-mesa";

export const PAQUETE = [
  { valor: "7", tipo: "int" },
  { valor: '"dos"', tipo: "const char*" },
  { valor: "3.0", tipo: "double" },
];

export function indexar(k: number) {
  return k < PAQUETE.length ? PAQUETE[k]! : undefined;
}

export const ERROR_INDICE = "invalid index 3 for pack 'xs' of size 3";
export const ERROR_BORRADA =
  "call to deleted function 'enviar': usa enviar(int): la red solo lleva enteros";
export const ERROR_PAQUETE = "pack declaration outside of template";
export const ERROR_LEER =
  "ambiguous reference to placeholder '_', which is defined multiple times";

export class Bloque {
  declaradas = 0;
  declarar() {
    this.declaradas += 1;
  }
  leer() {
    return this.declaradas === 1 ? "ok" : "ambiguo";
  }
}

const cartaClang = (id: string, texto: string, bien: boolean) => ({
  id,
  titulo: bien ? "clang lo acepta" : "error de clang",
  lineas: [texto],
  estado: bien ? ("gana" as const) : ("error" as const),
});

function borrar(): Capitulo {
  const m = new Mesa([
    ["sobre", "Las dos funciones"],
    ["clang", "clang++ -std=c++2c"],
  ]);
  const codigo = [
    "void enviar(int);",
    'void enviar(double) = delete("usa enviar(int): la red solo lleva enteros");',
    "",
    "enviar(1.5);",
  ];
  m.g.paso(
    [0, 1],
    () => {
      m.poner("sobre", { id: "i", titulo: "enviar(int)", lineas: ["existe"] });
      m.poner("sobre", {
        id: "d",
        titulo: "enviar(double)",
        lineas: ["borrada"],
        estado: "apagada",
      });
    },
    "`= delete` prohíbe una función, como viste en RAII. El error decía solo que estaba borrada. Ahora puede decir por qué.",
  );
  m.g.pregunta(3, {
    pregunta: "`enviar(1.5)`. ¿Qué función elige la sobrecarga?",
    opciones: opciones([
      ["doble", "`enviar(double)`, y eso no compila"],
      ["entero", "`enviar(int)`, convirtiendo 1.5"],
    ]),
    respuesta: () => "doble",
    pista: "Una función borrada sigue siendo candidata.",
    acierto: "Gana la que encaja mejor, aunque esté borrada.",
  });
  m.g.paso(
    3,
    () => {
      m.marcar("d", { estado: "error", etiqueta: "elegida" });
      m.poner("clang", cartaClang("e", "call to deleted function", false));
      m.salida = [`error: ${ERROR_BORRADA}`];
    },
    "Error real, con tu mensaje dentro.",
  );
  return m.capitulo(codigo);
}

function ignorar(): Capitulo {
  const m = new Mesa([
    ["bloque", "Este bloque"],
    ["clang", "clang++ -std=c++2c"],
  ]);
  const b = new Bloque();
  const codigo = [
    "auto _ = std::scoped_lock(m);",
    "auto [a, _, c] = std::tuple{1, 2, 3};",
    'std::println("{}", _);',
  ];
  const carta = (k: number, t: string) =>
    m.poner("bloque", { id: `v${k}`, titulo: "_", lineas: [t] });
  m.g.paso(
    0,
    () => {
      b.declarar();
      carta(1, "existe por su efecto");
    },
    "A veces una variable existe solo por su efecto, como una guardia. Ponerle nombre no sirve de nada. El borrador deja llamarla `_`.",
  );
  m.g.pregunta(1, {
    pregunta: "Otra `_` en el mismo bloque. ¿Compila?",
    opciones: opciones([
      ["si", "Sí: se puede repetir"],
      ["no", "No: ya existe ese nombre"],
    ]),
    respuesta: () => "si",
    pista: "Es para lo que no piensas usar.",
    acierto: "Declarar varias veces no es un error.",
  });
  m.g.paso(
    1,
    () => {
      b.declarar();
      carta(2, "del enlace estructurado");
    },
    "Compila, y ahora hay dos.",
  );
  m.g.pregunta(2, {
    pregunta: "Ahora hay dos `_`. Lees `_`. ¿Qué pasa?",
    opciones: opciones([
      ["ambiguo", "No compila: el nombre es ambiguo"],
      ["ultima", "Lee la última"],
    ]),
    respuesta: () => (b.leer() === "ambiguo" ? "ambiguo" : "ultima"),
    pista: "¿A cuál te refieres?",
    acierto:
      "Se puede declarar, no leer. Las variables `static` y los parámetros no entran en esta regla.",
  });
  m.g.paso(
    2,
    () => {
      m.poner("clang", cartaClang("e", "referencia ambigua", false));
      m.salida = [`error: ${ERROR_LEER}`];
    },
    "Error real: `_` sirve para declarar lo que no vas a leer.",
  );
  return m.capitulo(codigo);
}

function indice(): Capitulo {
  const m = new Mesa([
    ["paquete", "Ts... xs"],
    ["sale", "Lo que devuelve"],
  ]);
  const codigo = [
    "template <class... Ts>",
    "auto primero(Ts... xs) { return xs...[0]; }",
    "",
    "template <class... Ts>",
    "using Ultimo = Ts...[sizeof...(Ts) - 1];",
    "",
    'primero(7, "dos", 3.0);',
  ];
  m.g.paso(
    6,
    () => {
      PAQUETE.forEach((p, k) =>
        m.poner("paquete", {
          id: `p${k}`,
          titulo: `xs...[${k}]`,
          lineas: [`${p.valor}, ${p.tipo}`],
        }),
      );
    },
    "En cálculo en compilación, sacar el primer elemento de un paquete pedía recursión. Ahora hay sintaxis directa.",
  );
  m.g.pregunta(1, {
    pregunta: '¿Qué devuelve `primero(7, "dos", 3.0)`?',
    opciones: opciones([
      ["7", "7"],
      ["3.0", "3.0"],
    ]),
    respuesta: () => indexar(0)!.valor,
    pista: "Se cuenta desde 0.",
    acierto: "`xs...[k]` elige un valor. `Ts...[k]` elige un tipo.",
  });
  m.g.paso(
    1,
    () => {
      m.marcar("p0", { estado: "gana" });
      m.poner("sale", {
        id: "r",
        titulo: indexar(0)!.valor,
        estado: "gana",
      });
      m.salida = ["primero=7"];
    },
    "Salida real de `pequenas.cpp`.",
  );
  m.g.paso(
    4,
    () => {
      m.marcar("p0", { estado: "base" });
      m.marcar("p2", { estado: "gana" });
      m.poner("sale", { id: "u", titulo: "Ultimo es double", estado: "gana" });
      m.salida = ["primero=7", "ultimo es double: true"];
    },
    "Lo mismo con tipos.",
  );
  return m.capitulo(codigo);
}

function enlaces(): Capitulo {
  const m = new Mesa([
    ["tupla", "std::tuple{1, 2, 3}"],
    ["clang", "clang++ -std=c++2c"],
  ]);
  const codigo = [
    "template <class T>",
    "void f(T t) {",
    "    auto [x, ...resto] = t;",
    "}",
    "",
    "f(std::tuple{1, 2, 3});",
  ];
  m.g.paso(
    5,
    () => {
      m.poner("tupla", { id: "x", titulo: "x", lineas: ["1"] });
    },
    "Dentro de una plantilla puedes partir una tupla, y dejar el resto en un paquete.",
  );
  m.g.pregunta(2, {
    pregunta:
      "`auto [x, ...resto] = t` con tres elementos. ¿Cuánto vale `sizeof...(resto)`?",
    opciones: opciones([
      ["2", "2"],
      ["3", "3"],
    ]),
    respuesta: () => "2",
    pista: "`x` se llevó uno.",
    acierto: "Salida real: `x=1 y quedan 2`.",
  });
  m.g.paso(
    2,
    () => {
      m.poner("tupla", {
        id: "r",
        titulo: "resto",
        lineas: ["2, 3"],
        estado: "nueva",
      });
      m.salida = ["x=1 y quedan 2"];
    },
    "Un paquete se queda con lo que sobra.",
  );
  m.g.pregunta(2, {
    pregunta: "Y fuera de una plantilla, en una función normal, ¿compila aquí?",
    opciones: opciones([
      ["no", "No: Apple clang 21 lo rechaza"],
      ["si", "Sí"],
    ]),
    respuesta: () => "no",
    pista: "Un paquete necesita una plantilla.",
    acierto: "Error real de esta máquina.",
  });
  m.g.paso(
    2,
    () => {
      m.poner("clang", cartaClang("e", "fuera de una plantilla", false));
      m.salida = [`error: ${ERROR_PAQUETE}`];
    },
    "Por eso el ejemplo va dentro de una plantilla.",
  );
  return m.capitulo(codigo);
}

function embed(): Capitulo {
  const m = new Mesa([
    ["archivo", "icono.bin"],
    ["array", "firma[]"],
  ]);
  const codigo = [
    "constexpr unsigned char firma[] = {",
    '    #embed "icono.bin" limit(4)',
    "};",
  ];
  m.g.paso(
    1,
    () => {
      m.poner("archivo", {
        id: "f",
        titulo: "8 bytes",
        lineas: ["89 50 4e 47 0d 0a 1a 0a"],
      });
    },
    "Para meter un archivo binario en un programa se generaba un archivo fuente con un array enorme. `#embed`, heredado de C23, es una directiva del preprocesador que lo expande a una lista de enteros.",
  );
  m.g.pregunta(1, {
    pregunta: "`limit(4)`. ¿Cuántos bytes entran en `firma`?",
    opciones: opciones([
      ["4", "4"],
      ["8", "Los 8"],
    ]),
    respuesta: () => "4",
    pista: "`limit` recorta.",
    acierto: "Hay también `prefix`, `suffix` e `if_empty`.",
  });
  m.g.paso(
    1,
    () => {
      m.poner("array", {
        id: "a",
        titulo: "4 bytes",
        lineas: ["89 50 4e 47"],
        estado: "gana",
      });
      m.salida = ["embed 4 bytes: 89 50 4e 47"];
    },
    "Salida real. Apple clang 21 lo acepta con un aviso de que es una extensión, y `__cpp_pp_embed` no está definida aquí.",
  );
  return m.capitulo(codigo);
}

export const INICIO_CERO = "0x0";
export const INICIO_PATRON = "0xaaaaaaaa";

function erroneo(): Capitulo {
  const m = new Mesa([
    ["hoy", "C++23"],
    ["borrador", "Borrador de C++26"],
  ]);
  const codigo = [
    "int lee() {",
    "    int x;",
    "    return x;",
    "}",
    "",
    "char b [[indeterminate]] [1 << 20];   // borrador: no compila aquí",
  ];
  m.g.paso(
    2,
    () => {
      m.poner("hoy", {
        id: "ub",
        titulo: "leer x sin valor",
        lineas: ["comportamiento indefinido"],
        estado: "error",
        etiqueta: "el compilador puede borrar código",
      });
    },
    "Ya lo viste: leer una local sin valor es indefinido, y lo que quedaba en la pila se filtra. Lo que sigue es **un modelo del borrador (P2795)**, sin compilar: Clang no lo tiene.",
  );
  m.g.pregunta(2, {
    pregunta: "En el borrador, ¿leer `x` deja de ser un fallo?",
    opciones: opciones([
      ["fallo", "No: sigue mal, pero el resultado queda acotado"],
      ["bien", "Sí: ya es correcto"],
    ]),
    respuesta: () => "fallo",
    pista: "Lo que cambia es qué puede suponer el compilador.",
    acierto:
      "Se llama comportamiento **erróneo**: la variable tiene un valor concreto y el compilador no usa el error para borrarte código.",
  });
  m.g.paso(
    2,
    () => {
      m.poner("borrador", {
        id: "er",
        titulo: "leer x sin valor",
        lineas: ["comportamiento erróneo"],
        estado: "nueva",
        etiqueta: "valor concreto, se recomienda avisar",
      });
    },
    "GCC 16 lo implementa. Clang no lo tiene en su tabla.",
  );
  m.g.paso(
    5,
    () => {
      m.poner("borrador", {
        id: "ind",
        titulo: "[[indeterminate]]",
        lineas: ["quien evita el costo lo pide"],
        estado: "base",
      });
    },
    "Quien necesita evitar el costo lo pide por escrito. El efecto práctico lo verás en contratos y seguridad.",
  );
  m.g.paso(
    2,
    () => {
      m.salida = [`zero ${INICIO_CERO}`, `pattern ${INICIO_PATRON}`];
    },
    "Lo más cercano que puedes pedir hoy: `-ftrivial-auto-var-init`. Salida real de `erroneo.cpp`, con los dos valores de esa bandera. No es la regla del borrador: es una bandera que da un valor concreto.",
  );
  return m.capitulo(codigo);
}

export const CAPITULOS_NUEVO26 = {
  borrar,
  ignorar,
  indice,
  enlaces,
  embed,
  erroneo,
} as const;
export type CapituloNuevo26 = keyof typeof CAPITULOS_NUEVO26;

export function probarIndice(k: number) {
  const m = new Mesa([
    ["paquete", "Ts... xs"],
    ["sale", "clang++ -std=c++2c"],
  ]);
  const r = indexar(k);
  const logros = new Set<string>();
  logros.add(
    !r
      ? "fuera"
      : k === 0
        ? "primero"
        : k === PAQUETE.length - 1
          ? "ultimo"
          : "medio",
  );
  m.g.paso(
    0,
    () => {
      PAQUETE.forEach((p, i) =>
        m.poner("paquete", {
          id: `p${i}`,
          titulo: `xs...[${i}]`,
          lineas: [p.valor],
          estado: i === k ? "gana" : "base",
        }),
      );
      m.poner(
        "sale",
        r
          ? {
              id: "r",
              titulo: r.valor,
              lineas: [`de tipo ${r.tipo}`],
              estado: "gana",
            }
          : cartaClang("e", "índice fuera del paquete", false),
      );
      if (!r) m.salida = [`error: ${ERROR_INDICE}`];
    },
    r
      ? `El elemento ${k} es ${r.valor}, y se elige al compilar.`
      : "No compila: el tamaño del paquete se conoce al compilar. Error real.",
  );
  return {
    ...m.capitulo([`return xs...[${k}];`]),
    logros,
  };
}
