import { expect, test } from "bun:test";
import {
  CAPITULOS_BUFER,
  alcanzables,
  logrosBufer,
  nucleos,
} from "./cpp-bufer";

test("the buffers reach the four results, and a fence takes one away", () => {
  expect(alcanzables().size).toBe(4);
  expect(alcanzables(true)).toEqual(
    new Set(["r1=0, r2=1", "r1=1, r2=0", "r1=1, r2=1"]),
  );
});

test("the chapter ends with both on the old value", () => {
  const pasos = CAPITULOS_BUFER.dos();
  expect(pasos.find((p) => p.predice)!.predice!.respuesta).toBe("0");
  expect(CAPITULOS_BUFER.valla().length).toBe(8);
});

test("the bench marks how the run ended", () => {
  const correr = (l: readonly string[]) => {
    const m = nucleos();
    for (const x of l) m.aplicar(x);
    return logrosBufer(m);
  };
  expect(correr(["a0", "a1", "a0", "a1", "v0", "v1"])).toEqual(["viejos"]);
  expect(correr(["a0", "v0", "a1", "v1", "a0", "a1"])).toEqual(["nuevos"]);
  expect(correr(["a0", "a0", "v0", "a1", "a1", "v1"])).toEqual(["uno"]);
});
