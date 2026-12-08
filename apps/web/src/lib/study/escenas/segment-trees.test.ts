import { describe, expect, test } from "bun:test";
import {
  Acumuladas,
  ArbolPerezoso,
  ArbolSegmentos,
  Bloques,
  Fenwick,
  OPERACIONES,
  VENTAS,
  VENTAS_16,
  arbolDeTramos,
  intervalo,
  juntarTramos,
  mejorTramo,
  medianaDe,
  recorrer,
  tramoHoja,
} from "./segment-trees";
import {
  medirMezcla,
  nodosDinamicos,
  peorCobertura,
  peorRango,
} from "./segment-trees-medidas";

const sumaDirecta = (v: readonly number[], a: number, b: number) =>
  v.slice(a, b).reduce((s, x) => s + x, 0);

describe("segment tree", () => {
  test("every node keeps the sum of its interval", () => {
    const t = new ArbolSegmentos(VENTAS);
    expect(t.t.slice(1)).toEqual([
      36, 16, 20, 8, 8, 6, 14, 5, 3, 7, 1, 4, 2, 6, 8,
    ]);
    for (let i = 1; i < 2 * t.n; i++) {
      const [l, r] = intervalo(i, t.n);
      expect(t.t[i]).toBe(sumaDirecta(VENTAS, l, r));
    }
  });

  test("building visits each inner node once, from the bottom up", () => {
    const pasos = new ArbolSegmentos(VENTAS).construir();
    expect(pasos.map((p) => p.nodo)).toEqual([7, 6, 5, 4, 3, 2, 1]);
    expect(pasos.at(-1)?.valor).toBe(36);
  });

  test("any range is answered right, recursive and iterative", () => {
    const t = new ArbolSegmentos(VENTAS_16);
    for (let a = 0; a < 16; a++)
      for (let b = a + 1; b <= 16; b++) {
        const real = sumaDirecta(VENTAS_16, a, b);
        expect(t.consultar(a, b).total).toBe(real);
        expect(t.consultarIterativa(a, b).at(-1)?.s).toBe(real);
      }
  });

  test("the nodes used cover the range exactly", () => {
    const n = 16;
    for (let a = 0; a < n; a++)
      for (let b = a + 1; b <= n; b++) {
        const cubiertos = recorrer(n, a, b)
          .filter((v) => v.caso === "dentro")
          .flatMap((v) => Array.from({ length: v.r - v.l }, (_, k) => v.l + k))
          .sort((x, y) => x - y);
        expect(cubiertos).toEqual(
          Array.from({ length: b - a }, (_, k) => a + k),
        );
      }
  });

  test("[1, 6) with 8 values uses the three nodes of the lesson", () => {
    const c = new ArbolSegmentos(VENTAS).consultar(1, 6);
    expect(c.usados.map((i) => intervalo(i, 8))).toEqual([
      [1, 2],
      [2, 4],
      [4, 6],
    ]);
    expect(c.total).toBe(17);
    expect(c.visitas).toHaveLength(9);
  });

  test("a change only walks the path to the root", () => {
    const t = new ArbolSegmentos(VENTAS);
    const pasos = t.actualizar(2, 1);
    expect(pasos.map((p) => [p.p, p.despues])).toEqual([
      [10, 1],
      [5, 2],
      [2, 10],
      [1, 30],
    ]);
    expect(t.consultar(0, 8).total).toBe(30);
  });

  test("the iterative trace matches the lesson", () => {
    const t = new ArbolSegmentos(VENTAS);
    const sumados = t
      .consultarIterativa(1, 6)
      .filter((p) => p.nodo !== undefined)
      .map((p) => p.nodo);
    expect(sumados).toEqual([9, 5, 6]);
  });
});

describe("operations", () => {
  test("minimum and maximum work like the sum", () => {
    const v = [2, 9, 1, 3, 8, 7, 9, 9];
    for (const nombre of ["minimo", "maximo"] as const) {
      const t = new ArbolSegmentos(v, nombre);
      const op = OPERACIONES[nombre];
      for (let a = 0; a < 8; a++)
        for (let b = a + 1; b <= 8; b++)
          expect(t.consultar(a, b).total).toBe(op.deVerdad(v.slice(a, b)));
    }
  });

  test("the median cannot be computed from its children", () => {
    const v = [2, 9, 1, 3, 8, 7, 9, 9];
    const t = new ArbolSegmentos(v, "mediana");
    expect(medianaDe(v)).toBe(7.5);
    expect(t.t[1]).toBe(6);
  });

  test("a neutral of 0 breaks the minimum", () => {
    const t = new ArbolSegmentos(VENTAS, "minimo");
    expect(t.consultar(1, 6).total).toBe(1);
    expect(t.consultar(1, 6, 0).total).toBe(0);
  });
});

describe("lazy marks", () => {
  test("a range update is right without reaching the leaves", () => {
    const t = new ArbolPerezoso(VENTAS);
    const e = t.sumarRango(2, 7, 5);
    expect(e.filter((x) => x.tipo === "aplica").map((x) => x.nodo)).toEqual([
      5, 6, 14,
    ]);
    const real = VENTAS.map((v, i) => (i >= 2 && i < 7 ? v + 5 : v));
    for (let a = 0; a < 8; a++)
      for (let b = a + 1; b <= 8; b++)
        expect(t.consultar(a, b).total).toBe(sumaDirecta(real, a, b));
  });

  test("a mark goes down only when a query enters", () => {
    const t = new ArbolPerezoso(VENTAS);
    t.sumarRango(2, 7, 5);
    expect(t.marca[5]).toBe(5);
    const c = t.consultar(3, 4);
    expect(c.eventos.some((x) => x.tipo === "baja" && x.nodo === 5)).toBe(true);
    expect(t.marca[5]).toBe(0);
    expect(t.t[10]).toBe(12);
    expect(c.total).toBe(6);
  });
});

describe("the simpler structures", () => {
  test("prefix sums: two reads, and a change rewrites the rest", () => {
    const p = new Acumuladas(VENTAS);
    expect(p.p).toEqual([0, 5, 8, 15, 16, 20, 22, 28, 36]);
    expect(p.consultar(2, 6)).toBe(14);
    const escrituras = p.actualizar(1, 10);
    expect(escrituras.map((e) => e.i)).toEqual([2, 3, 4, 5, 6, 7, 8]);
    expect(p.p.at(-1)).toBe(43);
  });

  test("blocks: whole blocks plus the loose ends", () => {
    const b = new Bloques(VENTAS_16, 4);
    const c = b.consultar(3, 14);
    expect(c.total).toBe(sumaDirecta(VENTAS_16, 3, 14));
    expect(c.piezas.map((x) => x.tipo)).toEqual([
      "suelta",
      "bloque",
      "bloque",
      "suelta",
      "suelta",
    ]);
    expect(b.consultar(5, 7).piezas).toHaveLength(2);
    expect(b.actualizar(9, 12)).toBe(2);
    expect(b.consultar(0, 16).total).toBe(
      sumaDirecta(VENTAS_16, 0, 16) + 12 - VENTAS_16[9]!,
    );
  });

  test("Fenwick: spans, prefixes and updates", () => {
    const f = new Fenwick(VENTAS);
    expect(f.tramo(6)).toEqual([4, 6]);
    expect(f.tramo(8)).toEqual([0, 8]);
    expect(f.prefijo(7).map((p) => p.i)).toEqual([7, 6, 4]);
    expect(f.prefijo(7).at(-1)?.s).toBe(28);
    expect(f.actualizar(2, -6).map((p) => p.i)).toEqual([3, 4, 8]);
    expect(f.prefijo(8).at(-1)?.s).toBe(30);
  });

  test("Fenwick answers every prefix", () => {
    const f = new Fenwick(VENTAS_16);
    for (let i = 1; i <= 16; i++)
      expect(f.prefijo(i).at(-1)?.s).toBe(sumaDirecta(VENTAS_16, 0, i));
  });
});

describe("best run", () => {
  const v = [-1, 2, -3, 4, 3, -2, 1, -5];

  test("the best run can cross between the two children", () => {
    const iz = v.slice(0, 4).map(tramoHoja).reduce(juntarTramos);
    const de = v.slice(4).map(tramoHoja).reduce(juntarTramos);
    expect(iz.mejor).toBe(4);
    expect(de.mejor).toBe(3);
    expect(juntarTramos(iz, de).mejor).toBe(7);
  });

  test("the four numbers match a direct search", () => {
    const t = arbolDeTramos(v);
    for (let i = 1; i < 16; i++) {
      const [l, r] = intervalo(i, 8);
      expect(t[i]?.mejor).toBe(mejorTramo(v.slice(l, r)));
    }
  });
});

describe("measures", () => {
  test("no range needs more than two nodes per level", () => {
    for (const n of [8, 16, 64, 256]) {
      const p = peorCobertura(n);
      const niveles = Math.log2(n);
      expect(p.usados).toBeLessThanOrEqual(2 * niveles);
      expect(p.visitas).toBeLessThanOrEqual(4 * niveles + 1);
      expect(p.usadosPorNivel).toBeLessThanOrEqual(2);
    }
  });

  test("the chosen worst range reaches the exhaustive worst", () => {
    for (const n of [8, 16, 64, 256])
      expect(peorRango(n).usados).toBe(peorCobertura(n).usados);
  });

  test("a million values stay under 80 visits", () => {
    const m = peorRango(2 ** 20);
    expect(m.visitas).toBeLessThanOrEqual(80);
    expect(m.visitas).toBeGreaterThan(60);
  });

  test("the mix moves the winner as changes grow", () => {
    const base = { n: 2 ** 16, operaciones: 400 };
    const sinCambios = medirMezcla({ ...base, cambios: 0 });
    const mitad = medirMezcla({ ...base, cambios: 0.5 });
    expect(sinCambios.acumuladas).toBeLessThan(sinCambios.arbol);
    expect(mitad.arbol).toBeLessThan(mitad.bloques);
    expect(mitad.bloques).toBeLessThan(mitad.acumuladas);
    expect(medirMezcla({ ...base, cambios: 0.5 })).toEqual(mitad);
  });

  test("sparse keys create few nodes", () => {
    const creados = nodosDinamicos(1000, 2 ** 30);
    expect(creados).toBeGreaterThan(1000);
    expect(creados).toBeLessThanOrEqual(1000 * 31);
  });
});
