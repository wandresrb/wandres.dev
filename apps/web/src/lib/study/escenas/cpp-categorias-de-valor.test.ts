import { describe, expect, test } from "bun:test";
import {
  CASOS,
  EXPRESIONES,
  FIRMAS,
  PROGRAMAS,
  TEMPORALES,
  categoriaDe,
  contar,
  correrLlamadas,
  pasosDe,
  pasosElision,
  pasosTemporal,
  probar,
  resolver,
  seAta,
  type Capitulo,
  type Caso,
  type CapituloTemporal,
  type Firma,
} from "./cpp-categorias-de-valor";

describe("el modelo contra clang", () => {
  const CLANG = `x | lvalue
*p | lvalue
v[0] | lvalue
obj.campo | lvalue
++i | lvalue
"hola" | lvalue
ref() | lvalue
42 | prvalue
x + 1 | prvalue
i++ | prvalue
std::string("a") | prvalue
val() | prvalue
std::move(x) | xvalue
rval() | xvalue
hacer().campo | xvalue
r | lvalue`.split("\n");

  test("each expression lands where decltype says", () => {
    expect(
      EXPRESIONES.map((e) => `${e.codigo} | ${categoriaDe(e.forma)}`),
    ).toEqual(CLANG);
  });

  const SOBRECARGAS: [readonly Firma[], readonly string[]][] = [
    [FIRMAS, ["int&", "const int&", "int&&", "int&&", "int&&", "int&"]],
    [
      ["int&", "const int&"],
      ["int&", "const int&", "const int&", "const int&", "const int&", "int&"],
    ],
  ];

  test("each set of overloads picks what the program prints", () => {
    expect(correrLlamadas(SOBRECARGAS[0]![0])).toEqual([...SOBRECARGAS[0]![1]]);
    expect(correrLlamadas(SOBRECARGAS[1]![0])).toEqual([...SOBRECARGAS[1]![1]]);
    expect(pasosDe("sobrecarga").at(-1)!.foto.salida).toEqual([
      ...SOBRECARGAS[0]![1],
    ]);
  });

  test("a reference binds as clang lets it", () => {
    expect(seAta("int&", "prvalue")).toBe(false);
    expect(seAta("const int&", "prvalue")).toBe(true);
    expect(seAta("int&&", "lvalue")).toBe(false);
    expect(seAta("int&", "lvalue", true)).toBe(false);
  });

  const ELISION: Partial<Record<Caso, readonly string[]>> = {
    prvalue: ["construye 1", "destruye 1"],
    nombrado: ["construye 2", "destruye 3"],
    "con-move": ["construye 3", "mueve 3", "destruye 3", "destruye 3"],
    condicional: [
      "construye 4",
      "construye 5",
      "mueve 4",
      "destruye 5",
      "destruye 4",
      "destruye 4",
    ],
    parametro: ["construye 6", "mueve 6", "destruye 6", "destruye 6"],
  };

  test("each return prints what the compiled class prints", () => {
    for (const [c, salida] of Object.entries(ELISION))
      expect(pasosElision(c as Caso).at(-1)!.foto.salida, c).toEqual([
        ...salida,
      ]);
  });

  test("Fijo compiles as a prvalue and not by name", () => {
    expect(pasosElision("fijo-prvalue").every((p) => !p.foto.fallo)).toBe(true);
    expect(pasosElision("fijo-nombre").at(-1)!.foto.fallo?.titulo).toContain(
      "call to deleted constructor",
    );
  });

  test("id leaves a dangling reference", () => {
    expect(pasosTemporal("funcion").at(-1)!.foto.fallo?.id).toBe("destruido");
  });

  test("the range for hangs in C++20 and prints in C++23", () => {
    const pasos = pasosTemporal("bucle");
    expect(pasos.some((p) => p.foto.fallo?.id === "destruido")).toBe(true);
    expect(pasos.at(-1)!.foto.salida).toEqual(["1", "2", "3"]);
  });
});

describe("los temporales", () => {
  test("a reference to the larger dangles, and the value does not", () => {
    const pasos = pasosTemporal("mayor");
    expect(pasos.some((p) => p.foto.fallo?.id === "destruido")).toBe(true);
    expect(pasos.at(-1)!.foto.fallo).toBeUndefined();
    expect(pasos.at(-1)!.foto.salida).toEqual(["2"]);
  });

  test("c_str leaves p dangling at the semicolon", () => {
    expect(pasosTemporal("punto-y-coma").at(-1)!.foto.fallo?.id).toBe(
      "destruido",
    );
  });

  test("direct binding extends the life to the end of the scope", () => {
    const pasos = pasosTemporal("alargar");
    expect(pasos.filter((p) => p.foto.fallo)).toEqual([]);
    expect(pasos.at(-1)!.foto.salida).toEqual(['"alarga"']);
  });
});

test("the counts agree with the table of the class", () => {
  const cuenta = (c: Caso) => contar(pasosElision(c).at(-1)!.foto.salida);
  expect(cuenta("prvalue")).toEqual({ construye: 1, copia: 0, mueve: 0 });
  expect(cuenta("nombrado")).toEqual({ construye: 1, copia: 0, mueve: 0 });
  expect(cuenta("con-move")).toEqual({ construye: 1, copia: 0, mueve: 1 });
  expect(cuenta("condicional")).toEqual({ construye: 2, copia: 0, mueve: 1 });
  expect(cuenta("parametro")).toEqual({ construye: 1, copia: 0, mueve: 1 });
});

test("the free chapter says when nothing accepts the call", () => {
  expect(probar(EXPRESIONES[8]!, ["int&"]).foto.fallo?.id).toBe("no-compila");
  expect(resolver(["int&&"], "lvalue")[0]!.estado).toBe("no-se-ata");
});

test("every question has an answer the model computed", () => {
  const caps = Object.keys(PROGRAMAS) as Exclude<Capitulo, "libre">[];
  const temp = Object.keys(TEMPORALES) as CapituloTemporal[];
  const casos = Object.keys(CASOS) as Caso[];
  const todas = [
    ...caps.flatMap((c) => pasosDe(c)),
    ...temp.flatMap((c) => pasosTemporal(c)),
    ...casos.flatMap((c) => pasosElision(c, true)),
  ].flatMap((p) => p.predice ?? []);
  expect(todas.length).toBeGreaterThanOrEqual(15);
  for (const p of todas)
    expect(
      p.opciones.map((o) => o.id),
      p.pregunta,
    ).toContain(p.respuesta);
});
