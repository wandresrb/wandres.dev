import { expect, test } from "bun:test";
import {
  FORMAS,
  TIPOS,
  clave,
  declarar,
  pasosDe,
  type Capitulo,
  type Tipo,
} from "./cpp-inicializacion";

const es = (tipo: Tipo, sufijo: string) =>
  clave(declarar(tipo, sufijo).resultado);

const CLANG: readonly [Tipo, string, string][] = [
  ["int", "{};", "0"],
  ["int", " = 3.5;", "3"],
  ["int", "(3.5);", "3"],
  ["int", "{3};", "3"],
  ["std::vector<int>", "(3, 5);", "[5 5 5]"],
  ["std::vector<int>", "{3, 5};", "[3 5]"],
  ["std::vector<int>", "(3);", "[0 0 0]"],
  ["std::vector<int>", "{3};", "[3]"],
  ["std::vector<int>", ";", "[]"],
  ["std::vector<int>", "{};", "[]"],
  ["Punto", "{1, 2};", "1 2"],
  ["Punto", "{.x = 1};", "1 0"],
  ["Punto", "{};", "0 0"],
  ["Config", "{};", "8080 3 false"],
  ["Config", ";", "8080 3 false"],
  ["Config", "{.puerto = 443};", "443 3 false"],
  ["Config", "{.reintentos = 5};", "8080 5 false"],
];

test("each form leaves what the compiled program prints", () => {
  for (const [tipo, sufijo, salida] of CLANG)
    expect(es(tipo, sufijo), `${tipo}${sufijo}`).toBe(salida);
});

test("empty parentheses declare a function, with every type", () => {
  for (const tipo of TIPOS) expect(es(tipo, "();")).toBe("funcion");
});

test("what clang rejects as narrowing, the model rejects", () => {
  const narrow =
    "type 'double' cannot be narrowed to 'int' in initializer list";
  expect(declarar("int", "{3.5};").resultado).toEqual({
    clase: "error",
    mensaje: narrow,
  });
  expect(es("std::vector<int>", "{3.5};")).toBe("error");
  expect(es("Punto", "{1.5, 2};")).toBe("error");
});

test("without initializer an int and a plain struct have no defined value", () => {
  expect(es("int", ";")).toBe("?");
  expect(es("Punto", ";")).toBe("? ?");
});

test("auto deduces int from a value and a list from `= {}`", () => {
  const tipo = (sufijo: string) => {
    const r = declarar("auto", sufijo).resultado;
    return r.clase === "objeto" ? r.campos[0]!.nombre : r.clase;
  };
  expect(tipo(" = 5;")).toBe("int");
  expect(tipo("{5};")).toBe("int");
  expect(tipo(" = {5};")).toBe("std::initializer_list<int>");
});

test("every form the student can pick has a result and a name", () => {
  for (const tipo of TIPOS)
    for (const sufijo of FORMAS[tipo]) {
      const t = declarar(tipo, sufijo);
      expect(t.forma.length).toBeGreaterThan(0);
      expect(clave(t.resultado).length).toBeGreaterThan(0);
    }
});

test("a question hides its result, and its answer comes from the model", () => {
  const capitulos: Exclude<Capitulo, "libre">[] = [
    "sin-valor",
    "formas",
    "estrechar",
    "trampas",
    "auto",
    "agregados",
  ];
  for (const c of capitulos) {
    const { pasos } = pasosDe(c);
    const preguntas = pasos.filter((p) => p.predice);
    expect(preguntas.length).toBeGreaterThan(0);
    for (const p of preguntas) {
      expect(p.predice!.opciones.map((o) => o.id)).toContain(
        p.predice!.respuesta,
      );
      expect(p.foto.pendiente).toBeDefined();
    }
  }
});
