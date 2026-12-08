import { expect, test } from "bun:test";
import { lecturasAjenas, pasosCopia, pasosResuelto } from "./cpp-spsc";

test("the questions read the queue", () => {
  const preguntas = pasosResuelto().flatMap((p) => p.predice ?? []);
  expect(preguntas.map((p) => p.respuesta)).toEqual(["false", "0"]);
});

test("a private copy spares most reads of the shared line", () => {
  expect(lecturasAjenas(3)).toEqual({ sin: 24, con: 4, head: 12, tail: 12 });
  const pasos = pasosCopia();
  expect(pasos.find((p) => p.predice)!.predice!.respuesta).toBe("con");
  expect(pasos.at(-1)!.foto.cuentas.at(-1)!.valor).toBe("4");
});
