import { describe, expect, test } from "bun:test";
import {
  correrLineas,
  codigoDe,
  pasosCopia,
  pasosDe,
  type Capitulo,
} from "./cpp-raii";

const salida = (c: Capitulo) => pasosDe(c).pasos.at(-1)!.foto.salida;

describe("el intérprete contra clang", () => {
  test("return, throw and the end, in the order the program prints", () => {
    expect(salida("salidas")).toEqual(
      `paso(0)
abre a
cierra a
paso(1)
abre a
abre b
cierra b
cierra a
catch
paso(2)
abre a
abre b
abre c
trabajo
cierra c
cierra b
cierra a`.split("\n"),
    );
  });

  test("a throw leaves through no line that says so", () => {
    expect(salida("excepcion")).toEqual(["bien", "n * n", "catch"]);
  });

  test("an array destroys from the last element to the first", () => {
    expect(salida("elementos")).toEqual(
      "abre x,abre y,abre z,trabajo,cierra z,cierra y,cierra x".split(","),
    );
  });

  test("unwinding reaches the destructors before the catch", () => {
    expect(salida("desenrollar")).toEqual([
      "abre a",
      "abre c",
      "abre b",
      "cierra b",
      "cierra c",
      "catch",
      "cierra a",
    ]);
  });

  test("a block ends a guard, and a temporary ends at its semicolon", () => {
    expect(salida("alcance")).toEqual([
      "abre cerrojo",
      "saldo",
      "cierra cerrojo",
      "correo",
      "--",
      "abre cerrojo",
      "cierra cerrojo",
      "saldo",
    ]);
  });
});

test("an object never reached stays unbuilt and is never destroyed", () => {
  const pasos = pasosDe("salidas").pasos;
  const salidaUno = pasos.find((p) => p.foto.salida.at(-1) === "cierra a")!;
  const marco = pasos[pasos.indexOf(salidaUno) - 1]!.foto.pila.at(-1)!;
  expect(
    marco.cajas
      .filter((c) => c.estado === "sin-construir")
      .map((c) => c.nombre),
  ).toEqual(["b", "c"]);
});

test("an exception climbs through the frames it leaves", () => {
  const conExcepcion = pasosDe("desenrollar").pasos.filter(
    (p) => p.foto.excepcion,
  );
  const marcos = new Set(conExcepcion.map((p) => p.foto.excepcion!.marco));
  expect(marcos.size).toBeGreaterThanOrEqual(2);
  expect(pasosDe("desenrollar").pasos.at(-1)!.foto.excepcion).toBeUndefined();
});

test("each question's answer is what the program prints next", () => {
  for (const c of ["salidas", "desenrollar", "alcance"] as const) {
    const preguntas = pasosDe(c).pasos.flatMap((p) => p.predice ?? []);
    expect(preguntas.length).toBeGreaterThan(0);
    for (const p of preguntas)
      expect(p.opciones.map((o) => o.id)).toContain(p.respuesta);
  }
});

test("the student's function runs on the same rules", () => {
  const r = correrLineas([
    "objeto",
    "abre",
    "objeto",
    "cierra",
    "objeto",
    "throw",
    "objeto",
  ]);
  expect(r.salida).toEqual([
    "abre a",
    "abre b",
    "cierra b",
    "abre c",
    "cierra c",
    "cierra a",
    "catch",
  ]);
});

test("the student's lines are real C++ with matching lines", () => {
  const codigo = codigoDe(["objeto", "abre", "objeto", "return", "cierra"]);
  expect(codigo.slice(0, 7)).toEqual([
    "void f() {",
    '    Traza a("a");',
    "    {",
    '        Traza b("b");',
    "        return;",
    "    }",
    "}",
  ]);
  const { pasos } = correrLineas([
    "objeto",
    "abre",
    "objeto",
    "return",
    "cierra",
  ]);
  const nace = pasos.find((p) => p.foto.salida.at(-1) === "abre b")!;
  expect(codigo[nace.lineas[0]!]).toContain("Traza b");
});

test("two owners of one file: the second destructor is caught", () => {
  expect(pasosCopia().at(-1)!.foto.fallo?.id).toBe("doble-destruir");
});
