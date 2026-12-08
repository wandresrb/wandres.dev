import { describe, expect, test } from "bun:test";
import {
  CUARTO,
  DUPLICAR,
  MITAD,
  UNO,
  VectorMedido,
  contarCopias,
  cruel,
  medir,
  medirFactor,
  monedas,
  potencias,
  suma8,
  gauss,
  sumar,
  multiplicar,
  capacidadInicial,
} from "./costo-vector";

describe("el costo medido del vector", () => {
  test("the table of the class", () => {
    expect(contarCopias(UNO, 8)).toBe(28);
    expect(contarCopias(DUPLICAR, 8)).toBe(7);
    expect(contarCopias(UNO, 16)).toBe(120);
    expect(contarCopias(DUPLICAR, 16)).toBe(15);
    expect(contarCopias(UNO, 1000)).toBe(499_500);
    expect(contarCopias(DUPLICAR, 1000)).toBe(1023);
    expect(contarCopias(UNO, 1_000_000)).toBe(499_999_500_000);
    expect(contarCopias(DUPLICAR, 1_000_000)).toBe(1_048_575);
  });

  test("the fast count is what the real vector does", () => {
    for (const regla of [DUPLICAR, UNO, suma8, multiplicar(1.5)]) {
      const v = new VectorMedido(regla);
      for (let i = 0; i < 300; i++) v.agregar(i);
      expect(contarCopias(regla, 300)).toBe(v.copias);
      expect(v.leer(299)).toBe(299);
      expect(v.leer(0)).toBe(0);
    }
  });

  test("adding 1000 at a time is 500 times worse than doubling", () => {
    const k = sumar(1000);
    expect(capacidadInicial(k)).toBe(1000);
    expect(contarCopias(k, 1_000_000)).toBe(499_500_000);
  });

  test("doubling stays under 3n for every n, and adding 8 does not", () => {
    expect(medir(DUPLICAR, 2000).every((m) => m.acumulado < 3 * m.n)).toBe(
      true,
    );
    expect(medir(suma8, 512).at(-1)!.acumulado).toBeGreaterThan(3 * 512);
  });

  test("the expensive call copies all and the next ones are cheap", () => {
    const m = medir(DUPLICAR, 33);
    expect(m[16]).toMatchObject({ n: 17, copias: 16, costo: 17 });
    expect(m.slice(17, 32).every((x) => x.costo === 1)).toBe(true);
    expect(m[32]).toMatchObject({ n: 33, copias: 32 });
  });

  test("a reservation avoids every copy", () => {
    expect(contarCopias({ tipo: "reserva", n: 100 }, 100)).toBe(0);
  });

  test("a factor pays about f / (f - 1) copies per value", () => {
    expect(medirFactor(2).copiasPorValor).toBeCloseTo(2, 0);
    expect(medirFactor(1.5).copiasPorValor).toBeCloseTo(3, 0);
    expect(Math.abs(medirFactor(1.1).copiasPorValor - 11)).toBeLessThan(0.6);
  });

  test("a factor leaves about 1 - 1 / f of the block free", () => {
    expect(medirFactor(2).espacioLibre).toBeCloseTo(0.5, 1);
    expect(medirFactor(1.5).espacioLibre).toBeCloseTo(0.33, 1);
    expect(medirFactor(1.1).espacioLibre).toBeCloseTo(0.09, 1);
  });
});

describe("encoger", () => {
  test("halving at one half copies on every operation", () => {
    const ops = cruel(MITAD, 24);
    expect(ops.every((o) => o.copias === 4)).toBe(true);
    expect(ops[0]).toMatchObject({ op: "agregar", capacidad: 8 });
    expect(ops[1]).toMatchObject({ op: "quitar", capacidad: 4 });
  });

  test("halving at one quarter copies once and then rests", () => {
    const ops = cruel(CUARTO, 24);
    expect(ops[0]!.copias).toBe(4);
    expect(ops.slice(1).every((o) => o.copias === 0)).toBe(true);
    expect(ops.at(-1)!.capacidad).toBe(8);
  });
});

describe("pagar por adelantado", () => {
  const pasos = monedas();

  test("nobody pays more than 3 and the savings never go negative", () => {
    for (const p of pasos) {
      expect(p.banco).toBeGreaterThanOrEqual(0);
      expect(p.pago).toBeLessThanOrEqual(3);
      expect(p.celdas.reduce((s, c) => s + c.monedas, 0)).toBe(p.banco);
    }
  });

  test("the savings are exactly what the copy needs", () => {
    const antes = pasos.findLast((p) => p.fase === "lleno")!;
    expect(antes.banco).toBe(8);
    expect(antes.celdas.filter((c) => c.valor !== null)).toHaveLength(8);
    const copia = pasos.find((p) => p.fase === "copia")!;
    expect(copia.vuelos).toHaveLength(4);
    expect(copia.banco).toBe(0);
  });
});

describe("las sumas", () => {
  test("pairing 1 to 7 makes rows of 8 and gives 28", () => {
    const { escalera, parejas } = gauss(8);
    expect(escalera).toHaveLength(28);
    expect(parejas).toHaveLength(28);
    const filas = new Map<number, number>();
    for (const c of parejas) filas.set(c.fila, (filas.get(c.fila) ?? 0) + 1);
    expect([...filas.values()]).toEqual([8, 8, 8, 4]);
    expect(new Set(parejas.map((c) => `${c.col},${c.fila}`)).size).toBe(28);
    expect(new Set(parejas.map((c) => c.id)).size).toBe(28);
  });

  test("the powers before the last add up to one less than it", () => {
    const { filas, juntas } = potencias(3);
    expect(filas).toHaveLength(15);
    const largo = (f: number) => juntas.filter((c) => c.fila === f).length;
    expect(largo(0)).toBe(8);
    expect(largo(1)).toBe(7);
  });
});
