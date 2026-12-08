import { Mesa, opciones, type Capitulo } from "./cpp-mesa";

export type Cambio = "NADA" | "CRUZADA" | "CON_Z";

export const CAMBIOS: readonly { id: Cambio; texto: string }[] = [
  { id: "NADA", texto: "Sin cambios" },
  { id: "CRUZADA", texto: "Cruza un nombre con su puntero" },
  { id: "CON_Z", texto: "Añade int z a Punto" },
];

export const P = { x: 3, y: 4, z: 5 };

export function filas(c: Cambio) {
  return c === "CRUZADA"
    ? ([
        ["x", "y"],
        ["y", "x"],
      ] as const)
    : ([
        ["x", "x"],
        ["y", "y"],
      ] as const);
}

export const imprimir = (c: Cambio) =>
  filas(c)
    .map(([nombre, campo]) => `${nombre}=${P[campo]}`)
    .join(" ");

const CODIGO = [
  "template <> struct Describe<Punto> {",
  "    static constexpr auto miembros =",
  '        std::tuple{Miembro{"x", &Punto::x}, Miembro{"y", &Punto::y}};',
  "};",
];

function puntero(): Capitulo {
  const m = new Mesa([
    ["p", "Punto p{3, 4}"],
    ["pm", "int Punto::* pm"],
  ]);
  const codigo = [
    "int Punto::* pm = &Punto::x;",
    "Punto p{3, 4};",
    "int a = p.*pm;",
  ];
  m.g.paso(
    0,
    () => {
      m.poner("p", { id: "x", titulo: "x", lineas: ["3"] });
      m.poner("p", { id: "y", titulo: "y", lineas: ["4"] });
      m.poner("pm", {
        id: "pm",
        titulo: "&Punto::x",
        lineas: ["el campo x", "de cualquier Punto"],
        estado: "nueva",
      });
    },
    "Esto sí compila, en C++23. Sin reflexión se acerca la idea con una tabla por tipo. La pieza es el **puntero a miembro**: `&Punto::x` no es una dirección, sino una forma de decir «el campo `x` de cualquier `Punto`».",
  );
  m.g.pregunta(2, {
    pregunta: "`p.*pm`. ¿Cuánto vale?",
    opciones: opciones([
      ["3", "3"],
      ["4", "4"],
    ]),
    respuesta: () => String(P.x),
    pista: "`pm` dice qué campo; `p`, de qué objeto.",
    acierto: "Se usa con `.*`.",
  });
  m.g.paso(
    2,
    () => {
      m.marcar("x", { estado: "gana" });
      m.salida = [`p.*pm ${P.x}`];
    },
    "Salida real de `a-mano.cpp`.",
  );
  return m.capitulo(codigo);
}

function tabla(): Capitulo {
  const m = new Mesa([
    ["tabla", "Describe<Punto>"],
    ["sale", "a_texto(Punto{3, 4})"],
  ]);
  const poner = (c: Cambio) => {
    for (const [nombre, campo] of filas(c))
      m.poner("tabla", {
        id: `t-${nombre}`,
        titulo: `"${nombre}"`,
        lineas: [`&Punto::${campo}`],
        estado: nombre === campo ? "base" : "error",
      });
  };
  m.g.paso(
    [1, 2],
    () => {
      poner("NADA");
      m.salida = [imprimir("NADA")];
    },
    "Una tupla de pares, nombre y puntero, armada en compilación. `std::apply` con un plegado la recorre. Eso es lo que harás en la app, y obliga a ver lo que genera la reflexión. Salida real.",
  );
  m.g.pregunta(2, {
    pregunta: 'Cruzas `"x"` con `&Punto::y`. ¿Qué imprime?',
    opciones: opciones([
      ["x=4 y=3", "`x=4 y=3`, y compila"],
      ["error", "No compila"],
    ]),
    respuesta: () => imprimir("CRUZADA"),
    pista: 'Para el compilador, `"x"` es solo texto.',
    acierto: "La tabla miente, y el compilador no lo sabe.",
  });
  m.g.paso(
    2,
    () => {
      m.quitar("t-x");
      m.quitar("t-y");
      poner("CRUZADA");
      m.salida = [imprimir("CRUZADA")];
    },
    "Salida real, con `-DCRUZADA`, sin un solo aviso con `-Wall -Wextra`.",
  );
  m.g.pregunta(2, {
    pregunta: "Añades `int z` a `Punto` y no tocas la tabla. ¿Y con reflexión?",
    opciones: opciones([
      ["distinto", "La tabla no imprime `z`; la reflexión sí"],
      ["igual", "Las dos dejan de compilar"],
    ]),
    respuesta: () => (imprimir("CON_Z").includes("z") ? "igual" : "distinto"),
    pista: "Una tabla es una copia, y nada la mantiene al día.",
    acierto:
      "La reflexión no solo ahorra escribir: elimina esa clase de error, porque la tabla sale de la declaración.",
  });
  m.g.paso(
    2,
    () => {
      m.quitar("t-x");
      m.quitar("t-y");
      poner("CON_Z");
      m.salida = [imprimir("CON_Z")];
    },
    "Salida real, con `-DCON_Z`: compila, y `z` no aparece.",
  );
  return m.capitulo(CODIGO);
}

export const CAPITULOS_TABLA = { puntero, tabla } as const;
export type CapituloTabla = keyof typeof CAPITULOS_TABLA;

export function probarTabla(c: Cambio) {
  const m = new Mesa([
    ["tabla", "Describe<Punto>"],
    ["sale", "Lo que imprimió"],
  ]);
  const logros = new Set<string>([c]);
  m.g.paso(
    0,
    () => {
      for (const [nombre, campo] of filas(c))
        m.poner("tabla", {
          id: nombre,
          titulo: `"${nombre}"`,
          lineas: [`&Punto::${campo}`],
          estado: nombre === campo ? "base" : "error",
        });
      if (c === "CON_Z")
        m.poner("tabla", {
          id: "z",
          titulo: "z",
          lineas: ["no está en la tabla"],
          estado: "error",
        });
      m.poner("sale", { id: "s", titulo: imprimir(c), estado: "gana" });
      m.salida = [imprimir(c)];
    },
    c === "NADA"
      ? "La tabla dice la verdad, por ahora."
      : "Compiló sin avisos. Salida real.",
  );
  return { ...m.capitulo(CODIGO), logros };
}
