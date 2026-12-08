import { describe, expect, test } from "bun:test";
import { ArbolB, ArbolBMas, rangoEnB, type Evento } from "./b-tree";
import {
  MEDIOS,
  alcances,
  caminoBinario,
  compararEnPagina,
  ESCRITURA,
  escribirPaginas,
  KB,
  niveles,
  nivelesBinario,
  parejas,
} from "./b-tree-disco";
import { azar } from "./sondeo-medidas";

const FORMA = {
  claves: [20, 40],
  hijos: [{ claves: [5, 10] }, { claves: [25, 30] }, { claves: [50, 60, 70] }],
};

const forma = (a: ArbolB | ArbolBMas, id = a.raiz): unknown => {
  const n = a.nodo(id);
  return n.hijos.length
    ? [n.claves, ...n.hijos.map((h) => forma(a, h))]
    : n.claves;
};

describe("buscar lee un bloque por nivel", () => {
  test("30 y 45 leen dos bloques en el árbol del dibujo", () => {
    const a = ArbolB.con(3, FORMA);
    expect(a.comprobar()).toEqual([]);
    expect(a.buscar(30).hallada).toBe(true);
    expect(a.lecturas).toBe(2);
    a.ponerCero();
    const b = a.buscar(45);
    expect(b.hallada).toBe(false);
    expect(b.camino.map((v) => v.hijo)).toEqual([2, 0]);
    expect(a.lecturas).toBe(2);
  });

  test("las comparaciones dentro del nodo no suman lecturas", () => {
    const a = ArbolB.desde(
      255,
      Array.from({ length: 200 }, (_, i) => i),
    );
    a.buscar(150);
    expect(a.lecturas).toBe(1);
    expect(a.comparaciones).toBeGreaterThan(4);
  });
});

describe("insertar parte el nodo lleno", () => {
  test("7 en [5 10 15] sube el 10", () => {
    const a = ArbolB.con(3, {
      claves: [20],
      hijos: [{ claves: [5, 10, 15] }, { claves: [30, 40] }],
    });
    a.insertar(7);
    expect(forma(a)).toEqual([[10, 20], [5, 7], [15], [30, 40]]);
    expect(a.comprobar()).toEqual([]);
  });

  test("10 a 70 en orden da las formas del texto", () => {
    const a = new ArbolB(3);
    for (const c of [10, 20, 30]) a.insertar(c);
    expect(forma(a)).toEqual([10, 20, 30]);
    a.insertar(40);
    expect(forma(a)).toEqual([[30], [10, 20], [40]]);
    a.insertar(50);
    a.insertar(60);
    expect(forma(a)).toEqual([[30], [10, 20], [40, 50, 60]]);
    a.insertar(70);
    expect(forma(a)).toEqual([[30, 60], [10, 20], [40, 50], [70]]);
  });

  test("la partición en cascada hace nacer la raíz", () => {
    const a = ArbolB.con(3, {
      claves: [20, 40, 60],
      hijos: [
        { claves: [5, 10, 15] },
        { claves: [25] },
        { claves: [45] },
        { claves: [65] },
      ],
    });
    const eventos: Evento[] = [];
    a.insertar(7, (e) => eventos.push(e));
    expect(a.altura).toBe(3);
    expect(a.comprobar()).toEqual([]);
    const partir = eventos.filter((e) => e.tipo === "partir");
    expect(partir.map((e) => e.mediana)).toEqual([10, 40]);
    expect(partir.at(-1)!.nueva).toBe(true);
  });

  test("sin partir, el nodo crece y se lee por varias páginas", () => {
    const a = new ArbolB(3);
    a.sinPartir = true;
    for (let i = 0; i < 10; i++) a.insertar(i);
    expect(a.altura).toBe(1);
    expect(a.comprobar()).toContain("desborda");
    a.ponerCero();
    a.buscar(5);
    expect(a.lecturas).toBe(4);
  });
});

describe("mil operaciones al azar", () => {
  for (const max of [2, 3, 4, 5, 8]) {
    test(`con hasta ${max} claves dan lo mismo que un conjunto`, () => {
      const r = azar(max);
      const a = new ArbolB(max);
      const s = new Set<number>();
      for (let i = 0; i < 1000; i++) {
        const x = Math.floor(r() * 150);
        if (r() < 0.55) {
          expect(a.insertar(x)).toBe(!s.has(x));
          s.add(x);
        } else {
          expect(a.borrar(x)).toBe(s.has(x));
          s.delete(x);
        }
        expect(a.comprobar()).toEqual([]);
        expect(a.enOrden()).toEqual([...s].sort((p, q) => p - q));
      }
    });
  }
});

describe("borrar", () => {
  test("pide una clave al hermano a través del padre", () => {
    const a = ArbolB.con(3, FORMA);
    a.borrar(5);
    a.borrar(10);
    expect(a.comprobar()).toEqual([]);
    expect(forma(a)).toEqual([[25, 40], [20], [30], [50, 60, 70]]);
  });

  test("funde hermanos y el árbol pierde altura", () => {
    const a = ArbolB.con(3, {
      claves: [30],
      hijos: [{ claves: [10] }, { claves: [50] }],
    });
    a.borrar(10);
    expect(forma(a)).toEqual([30, 50]);
    expect(a.altura).toBe(1);
  });
});

describe("el B+tree", () => {
  const ORDEN = [10, 20, 30, 70, 60, 50, 40];

  test("el dibujo del texto: guías arriba, todo abajo", () => {
    const a = ArbolBMas.desde(3, ORDEN);
    expect(forma(a)).toEqual([
      [30, 60],
      [10, 20],
      [30, 40, 50],
      [60, 70],
    ]);
    expect(a.hojas().map((h) => h.claves)).toEqual([
      [10, 20],
      [30, 40, 50],
      [60, 70],
    ]);
  });

  test("un rango baja una vez y sigue por las hojas", () => {
    const a = ArbolBMas.desde(3, ORDEN);
    const r = a.rango(20, 60);
    expect(r.claves).toEqual([20, 30, 40, 50, 60]);
    expect(r.hojas.length).toBe(3);
    expect(a.lecturas).toBe(r.bajada.length + 2);
  });

  test("mil claves al azar: hojas en orden y rango igual a filtrar", () => {
    const r = azar(3);
    const a = new ArbolBMas(4);
    const s = new Set<number>();
    for (let i = 0; i < 1000; i++) {
      const x = Math.floor(r() * 3000);
      a.insertar(x);
      s.add(x);
    }
    const orden = [...s].sort((p, q) => p - q);
    expect(a.hojas().flatMap((h) => h.claves)).toEqual(orden);
    expect(a.rango(500, 900).claves).toEqual(
      orden.filter((x) => x >= 500 && x <= 900),
    );
    expect(a.contiene(orden[7]!)).toBe(true);
  });

  test("el mismo rango en un B-tree sube y baja más", () => {
    const claves = Array.from({ length: 60 }, (_, i) => i);
    const b = ArbolB.desde(3, claves);
    const mas = ArbolBMas.desde(3, claves);
    const c = rangoEnB(b, 10, 40);
    expect(c.claves).toEqual(claves.slice(10, 41));
    const r = mas.rango(10, 40);
    expect(c.lecturas.length).toBeGreaterThan(
      r.bajada.length + r.hojas.length - 1,
    );
  });
});

describe("las cuentas del disco", () => {
  test("las cifras del texto", () => {
    expect(nivelesBinario(1e9)).toBe(30);
    expect((30 * MEDIOS.memoria.lectura) / 1000).toBe(3);
    expect((30 * MEDIOS.disco.lectura) / 1e6).toBe(300);
    expect(parejas(16 * KB, 8, 8)).toBe(1024);
    expect(parejas(4 * KB, 8, 8)).toBe(256);
  });

  test("niveles para mil millones", () => {
    expect(niveles(100, 1e9)).toBe(5);
    expect(niveles(50, 1e9)).toBe(6);
    expect(niveles(1024, 1e9)).toBe(3);
    expect(alcances(100, 1e9)).toEqual([99, 9999, 999999, 99999999, 1e10 - 1]);
  });

  test("un árbol real llena lo que dice la cuenta", () => {
    const a = ArbolB.desde(
      9,
      Array.from({ length: 900 }, (_, i) => i),
    );
    expect(a.altura).toBeGreaterThanOrEqual(niveles(10, 900));
  });

  test("la búsqueda binaria de un camino es real", () => {
    const c = caminoBinario(1_000_000_000, 123_456_789, 64);
    expect(c.length).toBeLessThanOrEqual(30);
    expect(c.at(-1)!.posicion).toBe(123_456_789);
    expect(compararEnPagina(1000, 417).length).toBeLessThanOrEqual(10);
  });

  test("seguidas salta una vez, dispersas casi siempre", () => {
    const s = escribirPaginas(ESCRITURA.disco, 1000, "seguidas", 5000);
    const d = escribirPaginas(ESCRITURA.disco, 1000, "dispersas", 5000);
    expect(s.saltos).toBe(1);
    expect(d.saltos).toBeGreaterThan(990);
    expect(d.ns / s.ns).toBeGreaterThan(50);
  });
});
