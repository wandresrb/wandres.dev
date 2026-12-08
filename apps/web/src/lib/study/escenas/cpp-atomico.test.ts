import { expect, test } from "bun:test";
import { BancoAtomico, bancoResuelto } from "./cpp-atomico";

test("the worked run asks and the bench goes on from it", () => {
  const b = bancoResuelto();
  const preguntas = b.pasos.filter((p) => p.predice);
  expect(preguntas.map((p) => p.predice!.respuesta)).toEqual(["no", "si"]);
  expect(b.x.a).toBe(5);
  const nuevo = new BancoAtomico();
  expect(nuevo.hacer("cas")).toBe(true);
  nuevo.hacer("store");
  expect(nuevo.hacer("cas")).toBe(false);
});
