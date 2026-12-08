import { describe, expect, test } from "bun:test";
import {
  CLASES,
  Carrito,
  Vector,
  buscar,
  contarPrograma,
  cruceConstantes,
  medirBuscar,
  medirClase,
  medirLlamada,
  maximo,
  mitades,
  pasosClase,
  pasosConstantes,
  tablaEjemplo,
  tiempoDe,
  tresCostos,
} from "./crecimiento";
import { CAPITULOS_CRECIMIENTO, guionCrecimiento } from "./crecimiento-guiones";

describe("contar pasos", () => {
  test("the short program does more work than the long one", () => {
    expect(contarPrograma("r1", 500)).toBe(250_000);
    expect(contarPrograma("r2", 500)).toBe(509);
    expect(contarPrograma("r1", 5)).toBe(25);
    expect(contarPrograma("r2", 5)).toBe(14);
  });

  test("the same sum costs n with a loop and 1 with the formula", () => {
    expect(contarPrograma("bucle", 1000)).toBe(1000);
    expect(contarPrograma("formula", 1000)).toBe(1);
  });

  test("a recipe: n² + n + 2, and the big term is almost everything", () => {
    const t = tablaEjemplo(1000);
    expect(t.total).toBe(1_001_002);
    expect(t.lineas.map((l) => l.veces)).toEqual([1, 1000, 1_000_000, 1]);
  });

  test("halving 1024 takes 10 turns", () => {
    expect(mitades(1024).length).toBe(10);
    expect(mitades(1).length).toBe(0);
  });

  test("a line can hide a walk over the data", () => {
    expect(medirLlamada("contiene", 1000)).toBe(1000);
    expect(medirLlamada("borrar", 1000)).toBe(999);
    expect(medirLlamada("ordenar", 1024)).toBeLessThanOrEqual(1024 * 10);
    expect(medirLlamada("ordenar", 1024)).toBeGreaterThan(1024 * 4);
    expect(medirLlamada("leer", 1000)).toBe(1);
  });
});

describe("las curvas se miden", () => {
  test("the closed form of each class is what the loop counted", () => {
    for (const c of CLASES)
      for (const n of [1, 2, 7, 8, 64])
        expect(pasosClase(c.id, n)).toBe(medirClase(c.id, n));
  });

  test("doubling n: constant, plus one, double, more than double, four times", () => {
    const d = (id: (typeof CLASES)[number]["id"]) =>
      medirClase(id, 128) / medirClase(id, 64);
    expect(d("uno")).toBe(1);
    expect(medirClase("log", 128) - medirClase("log", 64)).toBe(1);
    expect(d("lineal")).toBe(2);
    expect(d("nlogn")).toBeGreaterThan(2);
    expect(d("cuadratica")).toBe(4);
  });

  test("100·n loses below 100 and wins above it", () => {
    expect(pasosConstantes(10)).toEqual({ a: 1000, b: 100 });
    expect(pasosConstantes(1000)).toEqual({ a: 100_000, b: 1_000_000 });
    expect(cruceConstantes()).toBe(100);
  });

  test("a machine ten times better does not rescue n²", () => {
    expect(tiempoDe(1e12)).toBe("17 minutos");
    expect(tiempoDe(1e12, 10)).toBe("2 minutos");
    expect(tiempoDe(2e7)).toBe("20 ms");
    expect(tiempoDe(1e18)).toBe("32 años");
    expect(tiempoDe(1024)).toBe("instantáneo");
    expect(tiempoDe(Infinity)).toBe("nunca");
  });
});

describe("cota y caso", () => {
  test("the maximum compares n − 1 times whatever the data", () => {
    const n = 50;
    const subiendo = Array.from({ length: n }, (_, k) => k);
    const bajando = [...subiendo].reverse();
    expect(maximo(subiendo)).toBe(49);
    expect(maximo(bajando)).toBe(49);
  });

  test("searching counts up to the value, or all of them", () => {
    expect(buscar([31, 7], 31).comparaciones).toBe(1);
    expect(buscar([7, 31], 31).comparaciones).toBe(2);
    expect(buscar([7, 8], 31)).toEqual({ comparaciones: 2, posicion: -1 });
  });

  test("best, worst and mean over every position", () => {
    expect(medirBuscar(1000)).toEqual({
      mejor: 1,
      peor: 1000,
      promedio: 500.5,
      noEsta: 1000,
    });
    expect(medirBuscar(200).promedio).toBe(100.5);
  });
});

describe("amortizado y espacio", () => {
  test("doubling copies everything once, then nothing", () => {
    const v = new Vector(8, 8);
    expect(v.agregar().copias).toBe(8);
    const resto = Array.from({ length: 7 }, () => v.agregar().copias);
    expect(resto.every((c) => c === 0)).toBe(true);
  });

  test("the total of a run does not depend on its values", () => {
    const corrida = () => {
      const v = new Vector(0, 1);
      return Array.from({ length: 64 }, () => v.agregar()).reduce(
        (s, c) => s + c.copias + 1,
        0,
      );
    };
    expect(corrida()).toBeLessThan(3 * 64);
  });

  test("the example of the class: 8 steps in 4 calls, the worst one 5", () => {
    const t = tresCostos();
    expect(t.map((f) => f.copias)).toEqual([4, 0, 0, 0]);
    expect(t.map((f) => f.escrituras)).toEqual([1, 1, 1, 1]);
  });

  test("keeping the total spends one number and saves the walks", () => {
    const sin = new Carrito(100, false);
    const con = new Carrito(100, true);
    for (let k = 0; k < 1000; k++) {
      sin.total();
      con.total();
    }
    expect(sin.casillas()).toBe(100);
    expect(con.casillas()).toBe(101);
    expect(sin.pasos).toBe(100_000);
    expect(con.pasos).toBe(1000);
  });
});

describe("los guiones", () => {
  test("every chapter opens without a question and asks at least once", () => {
    for (const c of CAPITULOS_CRECIMIENTO) {
      const g = guionCrecimiento(c);
      expect(g.length).toBeGreaterThan(1);
      expect(g[0]!.predice).toBeUndefined();
      expect(g.some((p) => p.predice)).toBe(true);
      for (const p of g)
        if (p.predice?.opciones)
          expect(
            p.predice.opciones.some((o) => o.valor === p.predice!.respuesta),
          ).toBe(true);
    }
  });
});
