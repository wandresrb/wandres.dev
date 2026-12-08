import { describe, expect, test } from "bun:test";
import {
  ArrayOrdenado,
  HeapCola,
  ListaSinOrden,
  guionColaFilas,
  guionCosto,
  intercalar,
  medirConstruir,
  niveles,
  ordenarCadaVez,
  peoresCasos,
  picos,
  pushAmortizado,
  type CapituloCosto,
  type Cola,
} from "./heap-costo";

const nuevas = (): Cola[] => [
  new ListaSinOrden(),
  new ArrayOrdenado(),
  new HeapCola(),
];

describe("the three representations", () => {
  test("keep the same promise", () => {
    const [a, b, c] = nuevas() as [Cola, Cola, Cola];
    const valores = [5, 2, 8, 1, 6, 3, 9, 7, 4];
    for (const v of valores) {
      a.push(v);
      b.push(v);
      c.push(v);
      expect(a.ver()).toBe(b.ver());
      expect(b.ver()).toBe(c.ver());
    }
    const salen = valores.map(() => [a.pop(), b.pop(), c.pop()]);
    for (const [x, y, z] of salen) {
      expect(x).toBe(y!);
      expect(y).toBe(z!);
    }
    expect(salen.map((s) => s[0])).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    expect(a.pop()).toBeUndefined();
    expect(c.pop()).toBeUndefined();
  });

  test("the cost of each one is where the class says", () => {
    const [lista, ordenado, heap] = nuevas();
    const l = picos(lista!, 1000);
    const o = picos(ordenado!, 1000);
    const h = picos(heap!, 1000);
    expect(l.push).toBe(1);
    expect(l.pop).toBeGreaterThan(900);
    expect(o.pop).toBe(1);
    expect(o.push).toBeGreaterThan(900);
    expect(h.ver).toBe(1);
    expect(h.push).toBeLessThan(40);
    expect(h.pop).toBeLessThan(40);
  });

  test("taking turns, the heap grows far slower than n × n", () => {
    const lento = intercalar(new ListaSinOrden(), 1000);
    const heap = intercalar(new HeapCola(), 1000);
    expect(lento).toBeGreaterThan((50 * heap) / 2);
    expect(intercalar(new ArrayOrdenado(), 1000)).toBeGreaterThan(heap);
    expect(ordenarCadaVez(200)).toBeGreaterThan(
      intercalar(new HeapCola(), 200),
    );
  });
});

describe("the numbers the class says aloud", () => {
  test("100.000 turns stay under 3 million swaps", () => {
    const heap = new HeapCola();
    intercalar(heap, 100_000);
    expect(heap.h.intercambios).toBeLessThan(3_000_000);
  });
});

describe("heights and worst cases", () => {
  test("a million values fit in 19 levels below the root", () => {
    expect(niveles(1)).toBe(0);
    expect(niveles(15)).toBe(3);
    expect(niveles(1_000_000)).toBe(19);
  });

  test("the worst push and pop walk the whole height", () => {
    expect(peoresCasos(15).push).toBe(4);
    const { push, pop } = peoresCasos(65_535);
    expect(push).toBe(16);
    expect(pop).toBeLessThanOrEqual(15);
    expect(pop).toBeGreaterThan(10);
  });

  test("growing by doubling stays near the height per push", () => {
    expect(pushAmortizado(4095)).toBeLessThan(15);
  });

  test("going down beats pushing one by one, and stays under n", () => {
    const n = 16_383;
    const v = Array.from({ length: n }, (_, k) => n - k);
    const { bajando, unoAUno } = medirConstruir(v);
    expect(bajando).toBeLessThan(n);
    expect(unoAUno).toBeGreaterThan(5 * n);
  });
});

describe("the scripts", () => {
  for (const c of [
    "altura",
    "operaciones",
    "construir",
    "cola",
    "cuando",
  ] as CapituloCosto[])
    test(`${c}: every step has a chart and a table that fits`, () => {
      const { pasos, tabla } = guionCosto(c);
      expect(pasos.length).toBeGreaterThan(2);
      for (const p of pasos) {
        expect(p.filas).toBeLessThanOrEqual(tabla.filas.length);
        for (const s of p.medida.series)
          expect(s.valores.length).toBe(p.medida.eje.length);
        if (p.predice?.opciones)
          expect(p.predice.opciones.map((o) => o.valor)).toContain(
            p.predice.respuesta,
          );
      }
    });

  test("the case for sorting once and for one scan name the simple option", () => {
    const { tabla } = guionCosto("cuando");
    expect(tabla.filas.map((f) => f[1])).toEqual([
      "heap",
      "ordenar una vez",
      "recorrer",
      "recorrer",
    ]);
  });

  test("the three rows of the promise answer the same", () => {
    const pasos = guionColaFilas("tres");
    const pop = pasos.find((p) => p.operacion === "pop()")!;
    expect(pop.devuelto).toBe(1);
    expect(pop.predice?.respuesta).toBe(1);
    const fin = pasos.at(-1)!;
    expect(fin.filas.map((f) => f.valores.length)).toEqual([4, 4, 4]);
    expect(fin.filas[0]!.ops).not.toBe(fin.filas[2]!.ops);
  });

  test("the two naive ways pay for different operations", () => {
    const pasos = guionColaFilas("urgencias");
    const ver = pasos.find((p) => p.operacion === "ver()")!;
    expect(ver.filas[0]!.ultima).toBe(1);
    expect(ver.filas[1]!.ultima).toBe(4);
    expect(pasos.some((p) => p.operacion === "push(7)" && p.paga === 0)).toBe(
      true,
    );
  });
});
