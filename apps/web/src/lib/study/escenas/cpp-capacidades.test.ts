import { expect, test } from "bun:test";
import {
  ALGORITMOS,
  CAPITULOS,
  CATEGORIAS,
  COTA_LISTA,
  CONTENEDORES,
  compila,
  peldano,
  probar,
  type CapituloGuiado,
} from "./cpp-capacidades";

const CLANG = `
forward_list find si
forward_list lower_bound si
forward_list reverse no
forward_list sort no
forward_list nth_element no
list find si
list lower_bound si
list reverse si
list sort no
list nth_element no
deque find si
deque lower_bound si
deque reverse si
deque sort si
deque nth_element si
vector find si
vector lower_bound si
vector reverse si
vector sort si
vector nth_element si`
  .trim()
  .split("\n");

test("the model refuses what clang refuses, pair by pair", () => {
  const modelo = CONTENEDORES.flatMap((c) =>
    ALGORITMOS.map((a) => `${c} ${a} ${compila(c, a) ? "si" : "no"}`),
  );
  expect(modelo).toEqual(CLANG);
});

test("the ladder is what the concepts said", () => {
  expect(peldano("forward_list")).toBe(0);
  expect(peldano("list")).toBe(1);
  expect(peldano("deque")).toBe(2);
  expect(peldano("vector")).toBe(3);
  expect(CATEGORIAS.string).toEqual(CATEGORIAS.vector!);
});

test("a list pays in steps, not in comparisons", () => {
  expect(COTA_LISTA).toEqual({ n: 1024, comparaciones: 10, avances: 2045 });
});

test("the bench marks its challenges", () => {
  expect(probar("list", "sort").logros).toEqual(["rechazo"]);
  expect(probar("forward_list", "find").logros).toEqual(["adelante"]);
  expect(probar("list", "lower_bound").logros).toEqual(["cara"]);
  expect(probar("deque", "sort").logros).toEqual(["salta"]);
  expect(probar("list", "sort").paso.foto.fallo?.titulo).toContain(
    "invalid operands",
  );
});

test("every chapter asks, and every question has a computed answer", () => {
  for (const c of Object.keys(CAPITULOS) as CapituloGuiado[]) {
    const preguntas = CAPITULOS[c]().flatMap((p) => p.predice ?? []);
    expect(preguntas.length, c).toBeGreaterThan(0);
    for (const p of preguntas)
      expect(
        p.opciones.map((o) => o.id),
        p.pregunta,
      ).toContain(p.respuesta);
  }
});
