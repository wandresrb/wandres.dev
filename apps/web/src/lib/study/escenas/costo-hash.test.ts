import { describe, expect, test } from "bun:test";
import { medir, reparto } from "./costo-hash";

describe("el costo medido de la tabla", () => {
  const duplicar = medir("duplicar");

  test("doubling rehashes at the load limit and moves every key", () => {
    expect(duplicar.filter((s) => s.recolocadas > 0).map((s) => s.n)).toEqual([
      7, 13, 25, 49, 97,
    ]);
    expect(duplicar.find((s) => s.n === 97)).toMatchObject({
      m: 256,
      recolocadas: 96,
    });
  });

  test("a single insertion costs O(n), the average stays flat", () => {
    expect(duplicar.at(-1)!.promedio).toBeLessThan(4);
    expect(Math.max(...duplicar.map((s) => s.costo))).toBeGreaterThan(96);
  });

  test("searching stays near one or two comparisons while the load is bounded", () => {
    expect(Math.max(...duplicar.map((s) => s.buscar))).toBeLessThan(2.5);
  });

  test("adding a constant number of buckets makes the average climb", () => {
    const sumar = medir("sumar");
    expect(sumar.filter((s) => s.recolocadas > 0).length).toBeGreaterThan(12);
    expect(sumar.at(-1)!.promedio).toBeGreaterThan(
      duplicar.at(-1)!.promedio * 2,
    );
    expect(sumar.at(-1)!.promedio).toBeGreaterThan(sumar[49]!.promedio);
  });

  test("a table that never grows has an unbounded load", () => {
    const fija = medir("fija");
    expect(fija.at(-1)!.m).toBe(8);
    expect(fija.some((s) => s.recolocadas > 0)).toBe(false);
    expect(fija.at(-1)!.buscar).toBeGreaterThan(6);
  });

  test("keys that all collide make searching linear even if the table grows", () => {
    const colisiones = medir("colisiones");
    const ultima = colisiones.at(-1)!;
    expect(ultima.m).toBe(256);
    expect(ultima.cubetas[0]).toHaveLength(100);
    expect(ultima.buscar).toBe(50.5);
  });

  test("every key stays in the table", () => {
    const ultima = duplicar.at(-1)!;
    expect(ultima.cubetas.flat().sort((a, b) => a - b)).toEqual(
      Array.from({ length: 100 }, (_, i) => i),
    );
  });

  test("the keys of a split land on the buckets the table computes", () => {
    const { cubeta, posicion, mayor } = reparto(48, 8);
    const ultima = medir("fija", 48).at(-1)!;
    expect(cubeta.every((b, i) => ultima.cubetas[b]!.includes(i))).toBe(true);
    expect(posicion[ultima.cubetas[0]![1]!]).toBe(1);
    expect(mayor).toBe(Math.max(...ultima.cubetas.map((c) => c.length)));
  });
});
