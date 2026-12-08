import { expect, test } from "bun:test";
import { CAPITULOS_CARRERA, juzgar, logrosPar, pasosPar } from "./cpp-carreras";

test("the three cases of the definition", () => {
  expect(juzgar("lee0", "lee0").carrera).toBe(false);
  expect(juzgar("esc0", "esc1").carrera).toBe(false);
  expect(juzgar("push", "size").carrera).toBe(true);
  expect(juzgar("esc0", "lee0").carrera).toBe(true);
  expect(juzgar("esc0", "lee0", "cerrojo").carrera).toBe(false);
  expect(juzgar("esc0", "lee0", "atomico").carrera).toBe(false);
});

test("adjacent bit-fields are one location, and fields are not", () => {
  expect(juzgar("campoA", "campoB").carrera).toBe(false);
  expect(juzgar("bitA", "bitB").carrera).toBe(true);
});

test("a pair always ends in its verdict", () => {
  expect(pasosPar("push", "size").at(-1)!.texto).toContain("carrera de datos");
  expect(pasosPar("lee0", "lee0").at(-1)!.texto).toContain("Nadie escribe");
  for (const c of Object.values(CAPITULOS_CARRERA))
    expect(c().filter((p) => p.predice).length).toBeGreaterThan(0);
});

test("the bench marks each way out of the test", () => {
  expect(logrosPar("esc0", "lee0", "nada")).toEqual(["carrera"]);
  expect(logrosPar("esc0", "esc1", "nada")).toEqual(["distintas"]);
  expect(logrosPar("lee0", "lee0", "nada")).toEqual(["lecturas"]);
  expect(logrosPar("esc0", "lee0", "cerrojo")).toEqual(["ordenada"]);
});
