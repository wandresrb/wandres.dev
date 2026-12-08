import { expect, test } from "bun:test";
import {
  FRASES,
  acierta,
  juzgarFrase,
  trazarMayor,
  trazarPrueba,
  trazarRusa,
} from "./invariante";

const llegadas = (a: number[]) =>
  trazarMayor(a, "correcta").filter((p) => p.fase === "llegada");

test("the correct loop keeps its invariant at every arrival", () => {
  const filas = llegadas([3, 8, 5, 9, 2]).map((p) => [p.i, p.m]);
  expect(filas).toEqual([
    [1, 3],
    [2, 8],
    [3, 8],
    [4, 9],
    [5, 9],
  ]);
  expect(llegadas([3, 8, 5, 9, 2]).every((p) => p.cumple)).toBe(true);
});

test("the termination function goes down at every arrival", () => {
  const quedan = llegadas([4, 1, 7]).map((p) => p.quedan);
  expect(quedan).toEqual([2, 1, 0]);
});

test("the colleague's loop passes positive arrays and fails negative ones", () => {
  expect(acierta([3, 1, 2], "desde-cero")).toBe(true);
  expect(acierta([5, 9], "desde-cero")).toBe(true);
  expect(acierta([-4, -7], "desde-cero")).toBe(false);
  expect(trazarMayor([-4, -7], "desde-cero").at(-1)!.m).toBe(0);
  expect(acierta([-4, -7], "correcta")).toBe(true);
});

test("the colleague's loop cannot prove its first arrival", () => {
  const primera = trazarMayor([3, 1], "desde-cero").find(
    (p) => p.fase === "llegada",
  )!;
  expect(primera.mayorVisto).toBeUndefined();
  expect(primera.cumple).toBe(false);
});

test("a question never gives its answer before the step that shows it", () => {
  const p = trazarMayor([3, 8, 5], "correcta", [1]).find((x) => x.pregunta)!;
  expect(p.i).toBe(1);
  expect(p.m).toBe(3);
  expect(p.pregunta!.respuesta).toBe("8");
  expect(p.pregunta!.opciones).toContain("8");
});

test("each false sentence fails the way the class says", () => {
  const a = [3, 8, 5, 9, 2];
  const por = (id: string) => FRASES.find((f) => f.id === id)!;
  expect(juzgarFrase(por("invariante"), a).siempre).toBe(true);
  expect(juzgarFrase(por("condicion"), a).valores.at(-1)).toBe(false);
  expect(juzgarFrase(por("objetivo"), a).valores[0]).toBe(false);
  expect(juzgarFrase(por("del-array"), a).siempre).toBe(true);
  expect(por("del-array").basta).toBe(false);
});

test("the Russian count stays x × y and p ends there", () => {
  for (const [x, y] of [
    [6, 5],
    [7, 12],
    [1, 1],
    [13, 0],
    [9, 31],
  ] as const) {
    const pasos = trazarRusa(x, y);
    for (const p of pasos) expect(p.cuenta).toBe(x * y);
    expect(pasos.at(-1)!.p).toBe(x * y);
    expect(pasos.at(-1)!.b).toBe(0);
  }
});

test("the lesson's table comes out of the run", () => {
  const filas = trazarRusa(6, 5)
    .filter((p) => p.fase === "llegada" || p.fase === "fin")
    .map((p) => [p.a, p.b, p.p]);
  expect(filas).toEqual([
    [6, 5, 0],
    [12, 2, 6],
    [24, 1, 6],
    [48, 0, 30],
  ]);
});

test("the proof stands on real moments of the run", () => {
  const [inicio, sube, queda, salida] = trazarPrueba([3, 8, 5, 9, 2]);
  expect(inicio!.i).toBe(1);
  expect(sube!.a[sube!.i]).toBe(8);
  expect(queda!.a[queda!.i]).toBe(5);
  expect(salida!.i).toBe(5);
  expect(trazarPrueba([1, 2])[2]!.texto).toContain("Prueba otro array");
});
