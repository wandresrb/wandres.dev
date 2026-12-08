import { describe, expect, test } from "bun:test";
import {
  ArrayContado,
  ListaContada,
  guionCosto,
  medirBinaria,
  medirExtremos,
  medirPosiciones,
} from "./costo-lista";

describe("el costo medido de la lista", () => {
  test("the counted structures keep the same values", () => {
    const a = new ArrayContado(5);
    const l = new ListaContada(5);
    a.insertar(2, 99);
    l.insertar(2, 99);
    expect(a.valores).toEqual([0, 1, 99, 2, 3, 4]);
    expect(l.valores()).toEqual([0, 1, 99, 2, 3, 4]);
  });

  test("reading costs one count in an array and i jumps in a list", () => {
    const m = medirPosiciones(100, 10);
    expect(m.leerArray.every((v) => v === 1)).toBe(true);
    expect(m.leerLista[8]).toBe(80);
  });

  test("inserting by position crosses at the middle", () => {
    const m = medirPosiciones(100, 10);
    const cruce = m.posiciones.findIndex(
      (_, k) => m.insertarArray[k]! < m.insertarLista[k]!,
    );
    expect(m.posiciones[cruce]).toBe(60);
  });

  test("with the node in hand the position stops mattering", () => {
    const m = medirPosiciones(100, 10);
    expect(new Set(m.conNodo)).toEqual(new Set([2]));
  });

  test("binary search on a list pays for its jumps", () => {
    const m = medirBinaria([100, 1000]);
    expect(m.array[1]).toBeLessThan(12);
    expect(m.lista[1]).toBeGreaterThan(900);
  });

  test("a double list removes its last node in constant work", () => {
    const m = medirExtremos([10, 100]);
    expect(m.borrarUltimoSimple[1]).toBeGreaterThan(90);
    expect(m.borrarUltimoDoble[0]).toBe(m.borrarUltimoDoble[1]);
  });

  test("every asked step has its answer among its options", () => {
    for (const capitulo of ["array", "doble", "elegir"] as const) {
      const pasos = guionCosto(capitulo);
      expect(pasos.length).toBeGreaterThan(2);
      for (const p of pasos)
        if (p.predice)
          expect(p.predice.opciones.map((o) => o.valor)).toContain(
            p.predice.respuesta,
          );
    }
  });
});
