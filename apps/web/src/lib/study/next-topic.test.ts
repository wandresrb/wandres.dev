import { expect, test } from "bun:test";
import { nextLesson } from "./next-topic";

const order = ["a", "b", "c", "d"];

test("sin posición sigue la primera lección pendiente", () => {
  expect(nextLesson(order, new Set(["a"]))).toBe("b");
  expect(nextLesson(order, new Set())).toBe("a");
});

test("con posición sigue la primera pendiente después de ella", () => {
  expect(nextLesson(order, new Set(["a"]), "b")).toBe("c");
  expect(nextLesson(order, new Set(["a", "c"]), "b")).toBe("d");
});

test("la lección de la posición no es su propio siguiente", () => {
  expect(nextLesson(["a"], new Set(), "a")).toBeUndefined();
});

test("si después de la posición no queda nada, vuelve a lo pendiente de antes", () => {
  expect(nextLesson(order, new Set(["c", "d"]), "d")).toBe("a");
  expect(nextLesson(order, new Set(["a", "c", "d"]), "d")).toBe("b");
});

test("una posición que ya no está publicada se ignora", () => {
  expect(nextLesson(order, new Set(["a"]), "z")).toBe("b");
});

test("con todo aprobado no hay siguiente", () => {
  expect(nextLesson(order, new Set(order), "b")).toBeUndefined();
  expect(nextLesson([], new Set())).toBeUndefined();
});
