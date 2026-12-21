import { Mesa, opciones, type Capitulo } from "./cpp-mesa";

export type Forma = "c" | "cc" | "mover" | "temporal" | "mover-const";

export interface Objeto {
  llamada: string;
  conNombre: boolean;
  esConst: boolean;
  dice: string;
}

export const FORMAS: Record<Forma, Objeto> = {
  c: {
    llamada: "c.valor()",
    conNombre: true,
    esConst: false,
    dice: "modificable",
  },
  cc: { llamada: "cc.valor()", conNombre: true, esConst: true, dice: "const" },
  mover: {
    llamada: "std::move(c).valor()",
    conNombre: false,
    esConst: false,
    dice: "a punto de morir",
  },
  temporal: {
    llamada: "Caja{}.valor()",
    conNombre: false,
    esConst: false,
    dice: "temporal",
  },
  "mover-const": {
    llamada: "std::move(cc).valor()",
    conNombre: false,
    esConst: true,
    dice: "temporal const",
  },
};

export const LISTA_FORMAS = Object.keys(FORMAS) as Forma[];

export function deducir(o: Objeto) {
  const t = `${o.esConst ? "const " : ""}Caja`;
  return o.conNombre ? `${t}&` : t;
}

export function devuelve(o: Objeto) {
  return `${o.esConst ? "const " : ""}std::string${o.conNombre ? "&" : "&&"}`;
}

const UNA = [
  "struct Caja {",
  "    std::string dato;",
  "    template <class Self>",
  "    auto&& valor(this Self&& self) {",
  "        return std::forward<Self>(self).dato;",
  "    }",
  "};",
];

const ZONAS = [
  ["llega", "Cómo llega"],
  ["deduce", "Qué deduce el compilador"],
  ["sale", "Qué devuelve"],
] as const;

function pintar(m: Mesa, f: Forma) {
  const o = FORMAS[f];
  m.poner("llega", {
    id: `o-${f}`,
    titulo: o.llamada,
    lineas: [o.dice],
    estado: "nueva",
  });
  m.poner("deduce", {
    id: `s-${f}`,
    titulo: `Self = ${deducir(o)}`,
    estado: "nueva",
  });
  m.poner("sale", { id: `r-${f}`, titulo: devuelve(o), estado: "nueva" });
  m.enlazar(`o-${f}`, `s-${f}`);
  m.enlazar(`s-${f}`, `r-${f}`);
}

function cuatro(): Capitulo {
  const m = new Mesa([
    ["c20", "En C++20"],
    ["c23", "En C++23"],
  ]);
  const codigo = [
    "std::string&        dato() &       { return dato_; }",
    "const std::string&  dato() const&  { return dato_; }",
    "std::string&&       dato() &&      { return std::move(dato_); }",
    "const std::string&& dato() const&& { return std::move(dato_); }",
  ];
  m.g.paso(
    [0, 1, 2, 3],
    () => {
      for (const [id, t] of [
        ["a", "&"],
        ["b", "const&"],
        ["c", "&&"],
        ["d", "const&&"],
      ] as const)
        m.poner("c20", { id, titulo: `dato() ${t}` });
    },
    "Un método que devuelve el texto que guarda una caja. Lo que va tras el paréntesis dice para qué forma sirve cada versión. Una caja llega como objeto modificable, como `const`, como temporal o como temporal `const`.",
  );
  m.g.pregunta([0, 1, 2, 3], {
    pregunta:
      "Si mañana hay que comprobar algo antes de devolver, ¿cuántos sitios tocas?",
    opciones: opciones([
      ["cuatro", "Cuatro"],
      ["uno", "Uno"],
    ]),
    respuesta: () => "cuatro",
    pista: "Cuenta los cuerpos.",
    acierto: "El mismo cuerpo, cuatro veces.",
  });
  m.g.paso(
    0,
    () => {
      m.poner("c23", {
        id: "uno",
        titulo: "this Self&& self",
        lineas: ["el objeto, como parámetro"],
        estado: "gana",
      });
      for (const id of ["a", "b", "c", "d"])
        m.marcar(id, { estado: "apagada" });
    },
    "El origen: `this` es un parámetro oculto. Cualquier otro parámetro se puede escribir como plantilla y dejar que se deduzca, el **reenvío perfecto** de plantillas. C++23 saca el objeto a la vista: se llama **parámetro objeto explícito**, y todos lo conocen como *deducing this*.",
  );
  return m.capitulo(codigo);
}

function capDeducir(): Capitulo {
  const m = new Mesa(ZONAS);
  m.g.paso(
    3,
    () => pintar(m, "c"),
    "`this Self&& self`: el objeto se llama `self`, y `Self` se deduce como en cualquier plantilla. La llamada no cambia. Un objeto con nombre y modificable da `Caja&`.",
  );
  m.g.pregunta(3, {
    pregunta: "`cc` tiene nombre y es `const`. ¿Qué es `Self`?",
    opciones: opciones([
      ["const Caja&", "`const Caja&`"],
      ["Caja&", "`Caja&`"],
      ["const Caja", "`const Caja`"],
    ]),
    respuesta: () => deducir(FORMAS.cc),
    pista: "Un objeto con nombre da una referencia, y el `const` se conserva.",
    acierto: "Salida real de `deducir.cpp`.",
  });
  m.g.paso(
    3,
    () => pintar(m, "cc"),
    "`auto&&` deja que esa forma pase a la salida.",
  );
  m.g.pregunta(3, {
    pregunta: "`std::move(c)` da un objeto a punto de morir. ¿Qué es `Self`?",
    opciones: opciones([
      ["Caja", "`Caja`, sin referencia"],
      ["Caja&", "`Caja&`"],
    ]),
    respuesta: () => deducir(FORMAS.mover),
    pista:
      "Es la misma regla de `T&&`: un valor que muere deduce el tipo sin referencia.",
    acierto: "`std::forward<Self>` conserva esa forma hasta la salida.",
  });
  m.g.paso(
    4,
    () => pintar(m, "mover"),
    "Devuelve `std::string&&`: quien lo reciba puede robar el texto.",
  );
  m.g.paso(
    4,
    () => pintar(m, "temporal"),
    "Un temporal llega igual. Con una sola función escribiste las cuatro.",
  );
  m.g.paso(
    4,
    () => {
      m.salida = ["hola! const", "hola! []"];
    },
    'Compilado y corrido: `c.valor() += "!"` modifica, y `std::move(c).valor()` roba. `c.dato` quedó vacío en esta biblioteca, pero un objeto movido queda válido con valor sin especificar: ese `[]` no es una promesa de la norma.',
  );
  return m.capitulo(UNA);
}

export const ERRORES = {
  campo: "invalid use of member 'n' in explicit object member function",
  virtual: "an explicit object parameter cannot appear in a virtual function",
  const: "explicit object member function cannot have 'const' qualifier",
  static: "an explicit object parameter cannot appear in a static function",
} as const;

function reglas(): Capitulo {
  const m = new Mesa([
    ["sigue", "Dentro del cuerpo"],
    ["no", "No puede ser"],
  ]);
  const codigo = [
    "struct Contador {",
    "    int n = 0;",
    "    void suma(this Contador& self, int k) {",
    "        self.n += k;",
    "        n += k;",
    "    }",
    "};",
    "",
    "struct Punto {",
    "    int x, y;",
    "    int suma(this Punto p) { return p.x + p.y; }",
    "};",
  ];
  m.g.paso(
    3,
    () => {
      m.poner("sigue", {
        id: "a",
        titulo: "self.n += k",
        lineas: ["compila"],
        estado: "gana",
      });
    },
    "Un método así no tiene `this`: se parece a una función libre con un primer argumento especial.",
  );
  m.g.pregunta(4, {
    pregunta: "¿Compila `n += k` en ese cuerpo?",
    opciones: opciones([
      ["no", "No: hay que escribir `self.n`"],
      ["si", "Sí: es lo mismo"],
    ]),
    respuesta: () => (ERRORES.campo.startsWith("invalid") ? "no" : "si"),
    pista: "`n` a secas significa `this->n`. ¿Hay `this`?",
    acierto: "No hay `this`, tampoco implícito.",
  });
  m.g.paso(
    4,
    () => {
      m.poner("sigue", {
        id: "b",
        titulo: "n += k",
        lineas: ["no compila"],
        estado: "error",
      });
      m.fallo = {
        id: "campo",
        titulo: ERRORES.campo,
        norma: "clang++ -std=c++23",
      };
    },
    "Es el error real de clang.",
  );
  m.g.paso(
    2,
    () => {
      m.fallo = undefined;
      m.poner(
        "no",
        { id: "v", titulo: "virtual" },
        { id: "s", titulo: "static" },
        { id: "c", titulo: "const o & detrás" },
      );
    },
    "Tampoco puede ser `virtual` ni `static`, ni llevar `const` o `&` detrás del paréntesis: esas marcas decían cómo era el `this` oculto, y ya no hay oculto.",
  );
  m.g.paso(
    10,
    () => {
      m.poner("sigue", {
        id: "p",
        titulo: "this Punto p",
        lineas: ["una copia", "Punto{3, 4}.suma() da 7"],
        estado: "nueva",
      });
    },
    "El parámetro tampoco tiene por qué ser una referencia: un tipo pequeño puede recibirse por valor.",
  );
  return m.capitulo(codigo);
}

export const INDICE = { mal: "copia", bien: "mueve" } as const;

function indice(): Capitulo {
  const m = new Mesa([
    ["cadena", "La forma, paso a paso"],
    ["sale", "Al recibirlo"],
  ]);
  const codigo = [
    "template <class Self>",
    "auto&& mal(this Self&& self, std::size_t i) {",
    "    return std::forward<Self>(self).datos[i];",
    "}",
    "template <class Self>",
    "auto&& bien(this Self&& self, std::size_t i) {",
    "    return std::forward_like<Self>(self.datos[i]);",
    "}",
  ];
  m.g.paso(
    2,
    () => {
      m.poner(
        "cadena",
        {
          id: "t",
          titulo: "std::move(t)",
          lineas: ["a punto de morir"],
          estado: "nueva",
        },
        {
          id: "d",
          titulo: ".datos",
          lineas: ["a punto de morir"],
          estado: "nueva",
        },
      );
      m.enlazar("t", "d");
    },
    "Acceder a un campo de un objeto que va a morir da algo que también va a morir.",
  );
  m.g.pregunta(2, {
    pregunta:
      "`operator[]` de `std::vector` devuelve `T&`, aunque el vector esté a punto de morir. `T x = std::move(t).mal(0);`, ¿copia o mueve?",
    opciones: opciones([
      ["copia", "Copia"],
      ["mueve", "Mueve"],
    ]),
    respuesta: () => INDICE.mal,
    pista: "Mira qué tipo devuelve el último paso de la cadena.",
    acierto: "Sin ningún error ni aviso.",
  });
  m.g.paso(
    2,
    () => {
      m.poner("cadena", {
        id: "i",
        titulo: "[0]",
        lineas: ["T&: normal"],
        estado: "error",
        etiqueta: "aquí se pierde",
      });
      m.enlazar("d", "i", true);
      m.poner("sale", { id: "r", titulo: INDICE.mal, estado: "error" });
      m.salida = [INDICE.mal];
    },
    "Lo que parecía un movimiento se volvió una copia.",
  );
  m.g.paso(
    6,
    () => {
      m.marcar("i", {
        titulo: "forward_like<Self>",
        lineas: ["le da la forma de Self"],
        estado: "gana",
        etiqueta: undefined,
      });
      m.enlaces = [
        { desde: "t", hacia: "d" },
        { desde: "d", hacia: "i" },
      ];
      m.marcar("r", { titulo: INDICE.bien, estado: "gana" });
      m.salida = [INDICE.mal, INDICE.bien];
    },
    "`std::forward_like`, en `<utility>`: «devuelve este elemento con la misma forma con la que llegó `self`». Lo escribirás en el ejercicio de la app.",
  );
  return m.capitulo(codigo);
}

function encadenar(): Capitulo {
  const m = new Mesa([
    ["base", "Contador"],
    ["hija", "Ruidoso"],
  ]);
  const codigo = [
    "struct Contador {",
    "    int n = 0;",
    "    template <class Self>",
    "    Self& suma(this Self& self, int k) {",
    "        self.n += k;",
    "        return self;",
    "    }",
    "};",
    "struct Ruidoso : Contador {",
    '    Ruidoso& grita() { std::println("n = {}", n); return *this; }',
    "};",
    "Ruidoso r;",
    "r.suma(2).suma(3).grita();",
  ];
  m.poner("base", { id: "s", titulo: "suma", lineas: ["devuelve Self&"] });
  m.poner("hija", { id: "g", titulo: "grita" });
  m.g.paso(
    12,
    () => {},
    "Una clase base con métodos que devuelven el propio objeto tenía un problema: `suma(2)` devolvía la base, y ya no podías llamar a `grita`. La solución clásica, **CRTP**, era una plantilla que recibía a la derivada: `struct Derivada : Base<Derivada>`.",
  );
  m.g.pregunta(12, {
    pregunta:
      "`suma` está en `Contador`, y la llamas sobre un `Ruidoso`. ¿Qué es `Self`?",
    opciones: opciones([
      ["ruidoso", "`Ruidoso`: el tipo real con el que se llamó"],
      ["contador", "`Contador`: donde está escrita"],
    ]),
    respuesta: () => "ruidoso",
    pista: "`Self` se deduce del objeto de la llamada.",
    acierto: "Devuelve `Ruidoso&`, y `grita` se puede llamar.",
  });
  m.g.paso(
    12,
    () => {
      m.marcar("s", { lineas: ["devuelve Ruidoso&"], estado: "gana" });
      m.salida = ["n = 5"];
    },
    "Salida real. Tiene un precio.",
  );
  m.g.pregunta(4, {
    pregunta:
      "Si `Sombra : Contador` declara su propio `int n = 100`, y llamas a `s.suma(1)`, ¿cuál cambia?",
    opciones: opciones([
      ["hija", "El `n` de `Sombra`: queda 101"],
      ["base", "El de `Contador`"],
    ]),
    respuesta: () => "hija",
    pista: "`self.n` busca `n` en `Self`, y `Self` es `Sombra`.",
    acierto:
      "Y como `Self` es derivado, un campo `private` de la base no se ve desde `self`.",
  });
  m.g.paso(
    4,
    () => {
      m.salida = ["n = 5", "101 0"];
    },
    "`101 0`: el de `Sombra` y el de `Contador`, compilado aquí. Si el método usa un campo, debe contar con esto.",
  );
  return m.capitulo(codigo);
}

function lambda(): Capitulo {
  const m = new Mesa([["pila", "Llamadas a fib(3)"]]);
  const codigo = [
    "auto fib = [](this auto const& self, int n) -> int {",
    "    return n < 2 ? n : self(n - 1) + self(n - 2);",
    "};",
    "fib(10);",
  ];
  m.g.paso(
    0,
    () => {},
    "Una lambda no tiene nombre dentro de sí misma, y por eso no podía llamarse. Antes había que meterla en un `std::function`, con su costo, o pasarla como argumento a sí misma. Ahora puede recibirse.",
  );
  m.g.pregunta(3, {
    pregunta: "Una lambda es un objeto. ¿Qué es `self` aquí?",
    opciones: opciones([
      ["objeto", "La propia lambda"],
      ["copia", "Un `std::function` nuevo"],
    ]),
    respuesta: () => "objeto",
    pista: "Es el mismo truco: el objeto como primer parámetro.",
    acierto: "El objeto de la lambda, como en cualquier método.",
  });
  const fib = (n: number): number => (n < 2 ? n : fib(n - 1) + fib(n - 2));
  for (const n of [1, 2, 3])
    m.g.paso(
      1,
      () => {
        m.poner("pila", {
          id: `f${n}`,
          titulo: `fib(${n})`,
          lineas: [`da ${fib(n)}`],
          estado: "nueva",
        });
      },
      n < 2
        ? "`n < 2`: fin de la recursión."
        : `\`self(${n - 1}) + self(${n - 2})\`.`,
    );
  m.g.paso(
    3,
    () => {
      m.salida = [String(fib(10))];
    },
    "`fib(10)`, compilado aquí.",
  );
  return m.capitulo(codigo);
}

export const CAPITULOS_DEDUCIR = {
  cuatro,
  deducir: capDeducir,
  reglas,
  indice,
  encadenar,
  lambda,
} as const;
export type CapituloDeducir = keyof typeof CAPITULOS_DEDUCIR;

export function probarForma(f: Forma) {
  const m = new Mesa(ZONAS);
  m.g.paso(
    3,
    () => pintar(m, f),
    `\`${FORMAS[f].llamada}\`: \`Self\` es \`${deducir(FORMAS[f])}\`.`,
  );
  return m.capitulo(UNA);
}
