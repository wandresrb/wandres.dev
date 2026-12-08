import { expect, test } from "bun:test";
import {
  ARCHIVO,
  ENTRADAS,
  EN_LA_CARPETA,
  FUENTES,
  PIEZAS,
  banderas,
  comandosDe,
  ejecutar,
  estandarDe,
  guion,
  produce,
  type Capitulo,
} from "./meson-proyecto";

const CAPITULOS: Capitulo[] = ["piezas", "carpeta", "aparte", "comodines"];

test("every piece of the file is on a line and explained", () => {
  const enLineas = ARCHIVO.flat().flatMap((t) => (t.pieza ? [t.pieza] : []));
  expect([...enLineas].sort()).toEqual(PIEZAS.map((p) => p.id).sort());
  for (const p of PIEZAS)
    expect(produce(p.id).lineas.length).toBeGreaterThan(0);
});

test("executable makes one command per source and one to link", () => {
  expect(comandosDe(FUENTES)).toEqual([
    "[1/3] Compiling C++ object saludo.p/main.cpp.o",
    "[2/3] Compiling C++ object saludo.p/saludo.cpp.o",
    "[3/3] Linking target saludo",
  ]);
  expect(produce("executable", ["a.cpp"]).lineas.length).toBe(2);
});

test("cpp_std reaches the compiler and its absence leaves the standard alone", () => {
  expect(banderas("c++23")).toContain("-std=c++23");
  expect(estandarDe(banderas("c++23"))).toBe("c++23");
  expect(banderas()).not.toContain("-std");
  expect(estandarDe(banderas())).toBe("propio");
  expect(produce("default-options", FUENTES, null).lineas[0]).not.toContain(
    "-std",
  );
});

test("Meson reads the list, not the folder, and a wildcard is not a file", () => {
  expect(EN_LA_CARPETA.length).toBe(4);
  const lista = ejecutar(FUENTES);
  expect(lista.comandos).toEqual(comandosDe(FUENTES));
  expect(ejecutar(["*.cpp"]).error).toBe(
    "meson.build:6:0: ERROR: File *.cpp does not exist.",
  );
});

test("the program and the memory of Ninja appear only when compiling", () => {
  const alCompilar = ENTRADAS.filter((e) => e.nace === "compilar").map(
    (e) => e.nombre,
  );
  expect(alCompilar).toEqual([".ninja_log", ".ninja_deps", "saludo"]);
});

test("every prediction has its answer among the options and comes from the model", () => {
  const respuestas = (cap: Capitulo) =>
    guion(cap)
      .filter((p) => p.predice)
      .map((p) => p.predice!.respuesta);
  for (const cap of CAPITULOS)
    for (const p of guion(cap)) {
      if (!p.predice) continue;
      expect(p.predice.opciones.map((o) => o.id)).toContain(
        p.predice.respuesta,
      );
    }
  expect(respuestas("piezas")).toEqual(["propio", "3"]);
  expect(respuestas("carpeta")).toEqual(["saludo"]);
  expect(respuestas("aparte")).toEqual(["cuatro"]);
  expect(respuestas("comodines")).toEqual(["lista", "error"]);
});
