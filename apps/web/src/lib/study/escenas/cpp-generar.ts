import { Mesa, opciones, type Capitulo } from "./cpp-mesa";
import {
  PUNTO,
  aSoa,
  definirAgregado,
  enMemoria,
  reflejaTipo,
  texto,
  type Campo,
} from "./cpp-reflexion";

const AVISO = "**Modelo del borrador, sin compilar.**";

export const REGISTRO: readonly Campo[] = [
  { nombre: "id", tipo: "int" },
  { nombre: "peso", tipo: "double" },
];

function agregado(): Capitulo {
  const m = new Mesa([
    ["specs", "Lo que describes"],
    ["clase", "La clase"],
  ]);
  const codigo = [
    "struct Registro;",
    "",
    "consteval {",
    "    std::meta::define_aggregate(^^Registro, {",
    '        std::meta::data_member_spec(^^int, {.name = "id"}),',
    '        std::meta::data_member_spec(^^double, {.name = "peso"}),',
    "    });",
    "}",
  ];
  const r = definirAgregado("Registro", REGISTRO, ["int", "double"]);
  m.g.paso(
    0,
    () => {
      m.poner("clase", {
        id: "c",
        titulo: "Registro",
        lineas: ["declarada, sin definir"],
        estado: "apagada",
      });
    },
    `Leer no es lo único. Se puede completar una clase declarada y sin definir. ${AVISO}`,
  );
  m.g.paso(
    4,
    () => {
      for (const s of REGISTRO)
        m.poner("specs", { id: s.nombre, titulo: `${s.tipo} ${s.nombre}` });
    },
    "`data_member_spec` describe un campo, con su tipo y opciones como `name` o `alignment`. `consteval { ... }` es un **bloque consteval**: un trozo de código que corre al compilar, en ese punto del archivo.",
  );
  m.g.pregunta(3, {
    pregunta: "Si `Registro` ya estuviera definida, ¿funcionaría?",
    opciones: opciones([
      ["no", "No: la clase debe estar incompleta"],
      ["si", "Sí: añade campos"],
    ]),
    respuesta: () =>
      definirAgregado("Registro", REGISTRO, ["Registro", "int", "double"]).error
        ? "no"
        : "si",
    pista: "Completa una clase, no la cambia.",
    acierto: "Y los tipos de los campos deben estar completos.",
  });
  m.g.paso(
    3,
    () => {
      m.marcar("c", { lineas: [r.texto!], estado: "gana" });
      m.salida = ["sizeof Registro 16"];
    },
    "Como haber escrito esa línea. El `sizeof` es de esa línea, escrita a mano y compilada en esta Mac. `define_aggregate` define campos, no métodos: inyectar funciones no está en este C++26.",
  );
  return m.capitulo(codigo);
}

function soa(): Capitulo {
  const m = new Mesa([
    ["aos", "Punto ps[3]"],
    ["soa", "PuntoSoa"],
  ]);
  const puntos = [
    [1, 4],
    [2, 5],
    [3, 6],
  ] as const;
  const mem = enMemoria(puntos);
  const r = aSoa(PUNTO, 3, "PuntoSoa");
  const codigo = [
    "// Lee los campos con nonstatic_data_members_of",
    "// y escribe un array por campo con define_aggregate.",
    r.texto!,
  ];
  m.g.paso(
    0,
    () => {
      m.poner("aos", {
        id: "a",
        titulo: mem.estructuras.join(" "),
        lineas: ["x y x y x y"],
      });
      m.salida = [mem.estructuras.join(" ")];
    },
    `En **localidad** viste que un array de \`Punto\` guarda \`x y x y x y\`. Salida real, leída de la memoria. ${AVISO}`,
  );
  m.g.pregunta(0, {
    pregunta: "Solo vas a recorrer las `x`. ¿Qué forma conviene?",
    opciones: opciones([
      ["soa", "`x x x y y y`"],
      ["aos", "`x y x y x y`"],
    ]),
    respuesta: () => "soa",
    pista: "Lo que recorres, junto.",
    acierto: "Se llama **estructura de arrays**.",
  });
  m.g.paso(
    2,
    () => {
      m.poner("soa", {
        id: "s",
        titulo: mem.arrays.join(" "),
        lineas: ["x x x y y y"],
        estado: "gana",
      });
      m.salida = [mem.estructuras.join(" "), mem.arrays.join(" ")];
    },
    "El ejemplo clásico de P2996 genera esta forma desde la primera: lee los campos y escribe un `std::array` por campo. Aquí esa estructura se escribió a mano.",
  );
  return m.capitulo(codigo);
}

function anotar(): Capitulo {
  const m = new Mesa([
    ["decl", "La declaración"],
    ["sale", "Lo que obtienes"],
  ]);
  const codigo = [
    "constexpr std::meta::info r = std::meta::substitute(^^std::vector, {^^int});",
    "typename [: r :] v;    // std::vector<int> v;",
    "",
    "struct Clave { const char* nombre; };",
    "struct Usuario {",
    '    [[=Clave{std::define_static_string("user_id")}]] int id;',
    "};",
    "std::meta::annotations_of(^^Usuario::id);",
  ];
  m.g.paso(
    0,
    () => {
      m.poner("decl", {
        id: "s",
        titulo: "substitute",
        lineas: [`std::vector, {${texto(reflejaTipo("int"))}}`],
      });
    },
    `\`std::meta::substitute\` instancia una plantilla con argumentos calculados. ${AVISO}`,
  );
  m.g.paso(
    1,
    () => {
      m.poner("sale", {
        id: "v",
        titulo: "std::vector<int> v;",
        estado: "gana",
      });
    },
    "Lo mismo que escribir el tipo, pero con argumentos que salieron de un cálculo.",
  );
  m.g.pregunta(5, {
    pregunta:
      "Una anotación `Clave` con el texto `user_id`. ¿Para qué le serviría a un serializador?",
    opciones: opciones([
      ["nombre", "Para que `id` se llame `user_id` en JSON"],
      ["cambio", "Para cambiar el tipo del campo"],
    ]),
    respuesta: () => "nombre",
    pista: "Son datos tuyos, puestos en la declaración.",
    acierto:
      "Las **anotaciones** (P3394, también C++26) dejan poner tus datos en una declaración. Un puntero a un literal no vale: por eso `std::define_static_string`.",
  });
  m.g.paso(
    7,
    () => {
      m.poner("decl", {
        id: "a",
        titulo: "Usuario::id",
        lineas: ['Clave{"user_id"}'],
        estado: "nueva",
      });
      m.poner("sale", {
        id: "j",
        titulo: '"user_id":1',
        lineas: ["lo que escribiría"],
        estado: "gana",
      });
    },
    "`std::meta::annotations_of(^^Usuario::id)` las lee.",
  );
  return m.capitulo(codigo);
}

export const CAPITULOS_GENERAR = { agregado, soa, anotar } as const;
export type CapituloGenerar = keyof typeof CAPITULOS_GENERAR;
