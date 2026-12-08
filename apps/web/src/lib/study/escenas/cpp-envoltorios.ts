import { Mesa, opciones, type Capitulo } from "./cpp-mesa";

export const REBANADO = "Figura";
export const CLON = "Circulo";
export const TAM_VISTA = 16;
export const TAM_FUNCTION = 32;
export const ERROR_COPIA =
  "call to implicitly-deleted copy constructor of 'Dibujo'";

export type Forma = "valor" | "unique_ptr" | "clone" | "polymorphic";

export function copiar(f: Forma) {
  return {
    valor: { compila: true, tipo: REBANADO, comparte: false },
    unique_ptr: { compila: false, tipo: "", comparte: false },
    clone: { compila: true, tipo: CLON, comparte: false },
    polymorphic: { compila: true, tipo: CLON, comparte: false },
  }[f];
}

export type Envoltorio = "function_ref" | "function";
export type Uso = "llamar" | "guardar";

export function usar(e: Envoltorio, u: Uso) {
  return { cuelga: e === "function_ref" && u === "guardar" };
}

function optional_(): Capitulo {
  const m = new Mesa([
    ["c23", "C++23"],
    ["c26", "Borrador de C++26"],
  ]);
  const codigo = [
    "int* busca_23(std::string_view k);",
    "std::optional<int&> busca_26(std::string_view k);",
  ];
  m.g.paso(
    0,
    () => {
      m.poner("c23", {
        id: "p",
        titulo: "int*",
        lineas: ["«quizá una referencia»", "nullptr si no hay"],
      });
    },
    "Hasta C++23, para decir «quizá una referencia» había que devolver un puntero.",
  );
  m.g.pregunta(1, {
    pregunta: "`std::optional<int&>`, ¿copia el `int`?",
    opciones: opciones([
      ["no", "No: es una referencia, o nada"],
      ["si", "Sí"],
    ]),
    respuesta: () => "no",
    pista: "Dentro hay una referencia.",
    acierto: "Modelo del borrador, sin compilar: Apple clang 21 no lo tiene.",
  });
  m.g.paso(
    1,
    () => {
      m.poner("c26", {
        id: "o",
        titulo: "optional<int&>",
        lineas: ["«quizá una referencia»", "sin copiar nada"],
        estado: "nueva",
      });
    },
    "El mismo significado que el puntero, sin un `nullptr` que comprobar a mano.",
  );
  return m.capitulo(codigo);
}

function funcionRef(): Capitulo {
  const m = new Mesa([
    ["duena", "std::function"],
    ["vista", "std::function_ref (borrador)"],
  ]);
  const codigo = [
    "void para_cada(std::span<int> v, std::function_ref<void(int)> f);",
    "",
    "struct Boton { std::function_ref<void()> al_pulsar; };   // mal",
  ];
  m.g.paso(
    0,
    () => {
      m.poner("duena", {
        id: "f",
        titulo: "dueña",
        lineas: ["puede reservar memoria", `${TAM_FUNCTION} bytes en esta Mac`],
      });
    },
    "Una función recibe otra, la llama mientras dura y no la guarda. `std::function` es dueña de lo que envuelve: demasiado para eso.",
  );
  m.g.pregunta(0, {
    pregunta:
      "`std::function_ref` no es dueña de nada. ¿A qué tipo que ya conoces se parece?",
    opciones: opciones([
      ["vista", "A `string_view`: una vista"],
      ["dueno", "A `unique_ptr`: un dueño"],
    ]),
    respuesta: () => "vista",
    pista: "Guarda un puntero a lo de otro.",
    acierto: "Se copia sin costo. Existe desde hace años en LLVM y en Abseil.",
  });
  m.g.paso(
    0,
    () => {
      m.poner("vista", {
        id: "v",
        titulo: "vista",
        lineas: ["dos punteros", `${TAM_VISTA} bytes, escrita a mano`],
        estado: "nueva",
      });
      m.salida = ["total 5"];
    },
    "`std::function_ref` no existe aquí: esto es un modelo. Una versión a mano en C++23, en `envoltorios.cpp`, sí corrió y sumó bien. Los tamaños son de esta Mac.",
  );
  m.g.pregunta(2, {
    pregunta:
      "Guardas un `function_ref` en un campo, para llamarlo mucho después. ¿Qué pasa?",
    opciones: opciones([
      ["cuelga", "Vista colgante, si lo envuelto ya murió"],
      ["bien", "Nada: se copió lo envuelto"],
    ]),
    respuesta: () =>
      usar("function_ref", "guardar").cuelga ? "cuelga" : "bien",
    pista: "Hereda la regla de `string_view`.",
    acierto: "Por eso sirve como parámetro, y no como campo.",
  });
  m.g.paso(
    2,
    () => {
      m.marcar("v", { estado: "error", etiqueta: "colgante si se guarda" });
      m.fallo = {
        id: "colgante",
        titulo: "Un function_ref que sobrevive a lo que envuelve",
        norma: "[func.wrap.ref]",
      };
    },
    "Es la misma vista colgante que viste con `string_view`.",
  );
  return m.capitulo(codigo);
}

function valor(): Capitulo {
  const m = new Mesa([
    ["hoy", "Dibujo con unique_ptr"],
    ["nuevo", "Borrador: polymorphic"],
  ]);
  const codigo = [
    "struct Dibujo { std::unique_ptr<Figura> f; };",
    "Dibujo a{std::make_unique<Circulo>()};",
    "Dibujo b = a;",
    "",
    "std::polymorphic<Figura> c{Circulo{2.0}};   // borrador",
    "std::polymorphic<Figura> d = c;",
  ];
  m.g.paso(
    1,
    () => {
      m.poner("hoy", {
        id: "a",
        titulo: "a",
        lineas: ["Circulo, en el montón"],
      });
    },
    "`std::unique_ptr` es un dueño que no se puede copiar, y su `const` no llega a lo apuntado.",
  );
  m.g.pregunta(2, {
    pregunta: "`Dibujo b = a`. ¿Compila?",
    opciones: opciones([
      ["no", "No: hay que escribir la copia a mano"],
      ["si", "Sí"],
    ]),
    respuesta: () => (copiar("unique_ptr").compila ? "si" : "no"),
    pista: "`unique_ptr` no se copia.",
    acierto: "Error real de `envoltorios.cpp`.",
  });
  m.g.paso(
    2,
    () => {
      m.poner("hoy", {
        id: "b",
        titulo: "b",
        lineas: ["no compila"],
        estado: "error",
      });
      m.salida = [`error: ${ERROR_COPIA}`];
    },
    "Al guardar un `unique_ptr`, la clase perdió su copia.",
  );
  m.g.paso(
    2,
    () => {
      m.marcar("b", {
        lineas: [`clone(): ${copiar("clone").tipo}`],
        estado: "gana",
      });
      m.salida = [`copia por valor: ${REBANADO}`, `clone: ${CLON}`];
    },
    "Lo viste en polimorfismo: copiar por valor rebana, y a mano se resuelve con `clone()`. Las dos líneas son salida real.",
  );
  m.g.pregunta(5, {
    pregunta: "`polymorphic<Figura> d = c`. ¿Qué es la copia?",
    opciones: opciones([
      ["circulo", "Otro `Circulo`, sin rebanar"],
      ["figura", "Una `Figura` rebanada"],
      ["misma", "La misma figura, compartida"],
    ]),
    respuesta: () =>
      copiar("polymorphic").tipo === CLON ? "circulo" : "figura",
    pista: "Se comporta como un valor, y conserva el tipo real.",
    acierto: "Modelo del borrador, sin compilar: Apple clang 21 no lo tiene.",
  });
  m.g.paso(
    5,
    () => {
      m.poner("nuevo", {
        id: "c",
        titulo: "c",
        lineas: ["Circulo, en el montón"],
      });
      m.poner("nuevo", {
        id: "d",
        titulo: "d",
        lineas: ["otro Circulo"],
        estado: "gana",
      });
      m.salida = [];
    },
    "Ni comparte, como `shared_ptr`, ni rebana. `std::indirect<T>` hace lo mismo para un solo tipo: guarda un `T` en el montón, copiarlo copia el `T`, y en un objeto `const` lo que devuelve también es `const`.",
  );
  m.g.paso(
    5,
    () => {
      m.poner("nuevo", {
        id: "m",
        titulo: "c, tras moverlo",
        lineas: ["valueless_after_move()"],
        estado: "apagada",
      });
    },
    "Los dos pueden quedarse sin valor, pero solo después de haber sido movidos: `valueless_after_move()` lo dice.",
  );
  return m.capitulo(codigo);
}

export const CAPITULOS_ENVOLTORIOS = {
  optional: optional_,
  funcion: funcionRef,
  valor,
} as const;
export type CapituloEnvoltorios = keyof typeof CAPITULOS_ENVOLTORIOS;

export function probarEnvoltorio(e: Envoltorio, u: Uso) {
  const m = new Mesa([
    ["caso", "El caso"],
    ["sale", "Qué pasa"],
  ]);
  const r = usar(e, u);
  const logros = new Set<string>();
  logros.add(
    r.cuelga
      ? "cuelga"
      : e === "function_ref"
        ? "barato"
        : u === "guardar"
          ? "guarda"
          : "sobra",
  );
  m.g.paso(
    0,
    () => {
      m.poner("caso", {
        id: "c",
        titulo: `std::${e}`,
        lineas: [
          u === "llamar" ? "se llama mientras dura" : "se guarda en un campo",
        ],
      });
      m.poner("sale", {
        id: "s",
        titulo: r.cuelga ? "vista colgante" : "funciona",
        estado: r.cuelga ? "error" : "gana",
        lineas: [
          r.cuelga
            ? "lo envuelto ya murió"
            : e === "function"
              ? "es dueña de lo que envuelve"
              : "sin costo, y sin dueño",
        ],
      });
      if (r.cuelga)
        m.fallo = {
          id: "colgante",
          titulo: "Un function_ref que sobrevive a lo que envuelve",
          norma: "[func.wrap.ref]",
        };
    },
    r.cuelga
      ? "Para guardar hace falta ser dueño."
      : e === "function" && u === "llamar"
        ? "Funciona, pero paga un dueño que no necesita."
        : "Es la pieza justa.",
  );
  return {
    ...m.capitulo([
      u === "llamar"
        ? `void para_cada(span<int> v, std::${e}<void(int)> f);`
        : `struct Boton { std::${e}<void()> al_pulsar; };`,
    ]),
    logros,
  };
}
