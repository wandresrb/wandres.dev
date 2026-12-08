import { expect, test } from "bun:test";
import { COMPILAR_S, COPIA_NS, pasosCompilar, pasosPrecio } from "./cpp-precio";

test("the bars are the measured ones, and the answer comes from them", () => {
  const pasos = pasosPrecio();
  expect(pasos.at(-1)!.foto.barras.map((b) => b.valor)).toEqual([
    COPIA_NS.puntero,
    COPIA_NS.unHilo,
    COPIA_NS.cuatroHilos,
  ]);
  expect(pasos.find((p) => p.predice)!.predice!.respuesta).toBe("mucho");
});

test("compile time grows with the table", () => {
  expect(
    pasosCompilar()
      .at(-1)!
      .foto.barras.map((b) => b.valor),
  ).toEqual([COMPILAR_S.e256, COMPILAR_S.e65536, COMPILAR_S.e1048576]);
});
