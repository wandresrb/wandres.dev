import { expect, test } from "bun:test";
import { leerNumeros } from "./alg-entrada";

test("reads numbers separated by commas or spaces, with either minus sign", () => {
  expect(leerNumeros("3, 8 −2,-7")).toEqual({
    ok: true,
    valores: [3, 8, -2, -7],
  });
});

test("says what is wrong instead of guessing", () => {
  expect(leerNumeros("").ok).toBe(false);
  expect(leerNumeros("3 x")).toEqual({
    ok: false,
    error: "«x» no es un número entero.",
  });
  expect(leerNumeros("500")).toEqual({
    ok: false,
    error: "Usa números entre -99 y 99.",
  });
  expect(leerNumeros("1 2 3", { largoMax: 2 }).ok).toBe(false);
});
