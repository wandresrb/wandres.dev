import { expect, test } from "vitest";
import { conEstado, estadoEnLaApp, type Practica } from "./practica-estado";

const base = { concepto: "c", vuelveA: "c", title: "t", enunciado: "e" };
const practicas: Practica[] = [
  { ...base, id: "a", exerciseId: "ej-a" },
  { ...base, id: "b", exerciseId: "ej-b" },
  { ...base, id: "c" },
];

test("marks only the practices whose exercise the account completed", () => {
  expect(
    conEstado(practicas, ["ej-b", "otro"]).map((p) => p.completado),
  ).toEqual([false, true, false]);
});

test("an account without completed exercises marks nothing", () => {
  expect(conEstado(practicas, []).some((p) => p.completado)).toBe(false);
});

test("the app state is pending, failed or done from the account's results", () => {
  const resultados = [
    { exerciseId: "ej-a", passed: false },
    { exerciseId: "ej-b", passed: true },
  ];
  expect(
    ["ej-a", "ej-b", "ej-c"].map((id) => estadoEnLaApp(id, resultados)),
  ).toEqual(["con-fallo", "logrado", "pendiente"]);
});
