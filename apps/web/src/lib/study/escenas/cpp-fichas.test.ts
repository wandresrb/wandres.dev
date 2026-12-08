import { expect, test } from "bun:test";
import { ANGOSTO, distribuirFichas, describirFichas } from "./cpp-fichas";

const foto = {
  zonas: [
    {
      id: "a",
      titulo: "Receta",
      fichas: [{ id: "r", titulo: "mayor", lineas: ["uno", "dos"] }],
    },
    {
      id: "b",
      titulo: "Símbolos",
      fichas: [
        { id: "x", titulo: "int", etiqueta: "nueva" },
        { id: "y", titulo: "double" },
      ],
    },
  ],
};

test("on a phone the zones go one under another and nothing leaves", () => {
  const ancho = distribuirFichas(foto, false);
  const angosto = distribuirFichas(foto, true);
  expect(new Set(ancho.zonas.map((z) => z.rect.y)).size).toBe(1);
  expect(new Set(angosto.zonas.map((z) => z.rect.x)).size).toBe(1);
  for (const r of angosto.fichas.values())
    expect(r.x + r.w).toBeLessThanOrEqual(ANGOSTO);
  const [z1, z2] = angosto.zonas;
  expect(z1!.rect.y + z1!.rect.h).toBeLessThan(z2!.rect.y);
});

test("a screen reader hears the state of every card", () => {
  expect(describirFichas(foto)).toContain("int, nueva");
});
