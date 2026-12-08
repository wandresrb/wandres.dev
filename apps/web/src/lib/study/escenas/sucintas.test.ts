import { describe, expect, test } from "bun:test";
import {
  ArbolParentesis,
  ArrayDisperso,
  MANO,
  REAL,
  Rank,
  RankEmpaquetado,
  cambiarBit,
  comprimir,
  contarFormas,
  contarUnos,
  contarUnosMascara,
  formas,
  insertarBit,
  leerComprimido,
  mascara,
  memoriaDe,
  rankComprimido,
  rankUnoAUno,
  selectBinario,
  type NodoArbol,
} from "./sucintas";
import { azar } from "./sondeo-medidas";

import type { PasoS } from "./sucintas-foto";
import { guionComprimir, guionMinimo, guionProblema } from "./sucintas-guiones";
import { guionArbol, guionNavegar } from "./sucintas-guiones-arbol";
import {
  guionCostos,
  guionLlevar,
  guionPrecio,
  guionRompe,
  guionUsos,
} from "./sucintas-guiones-cierre";
import {
  guionConstante,
  guionExtra,
  guionPalabra,
  guionSelect,
} from "./sucintas-guiones-directorio";
import {
  guionConsultas,
  guionDisperso,
  guionPreguntas,
} from "./sucintas-guiones-rank";
import { apertura, cambiar, pedirRank, pedirSelect } from "./sucintas-libre";
import {
  medirDisco,
  medirInsercion,
  medirLecturas,
  medirTres,
} from "./sucintas-medidas";

const textoBits = (s: string) =>
  [...s.replaceAll(" ", "")].map((c) => Number(c));

const OCHO = textoBits("1 0 1 1 0 0 1 0");
const DIECISEIS = textoBits("1011 0010 1100 0001");

function aleatorios(n: number, semilla: number, p = 0.5) {
  const r = azar(semilla);
  return Array.from({ length: n }, () => (r() < p ? 1 : 0));
}

describe("contarUnos", () => {
  test("counts a whole 64-bit word", () => {
    expect(contarUnos(0, 0)).toBe(0);
    expect(contarUnos(0xffffffff, 0xffffffff)).toBe(64);
    expect(contarUnos(0b1011, 0b1)).toBe(4);
    expect(contarUnos(0x80000000, 0x80000000)).toBe(2);
  });

  test("the mask keeps exactly the lowest r bits", () => {
    expect(mascara(0)).toEqual({ bajo: 0, alto: 0 });
    expect(mascara(3)).toEqual({ bajo: 7, alto: 0 });
    expect(mascara(32)).toEqual({ bajo: 0xffffffff, alto: 0 });
    expect(mascara(33)).toEqual({ bajo: 0xffffffff, alto: 1 });
    expect(mascara(64)).toEqual({ bajo: 0xffffffff, alto: 0xffffffff });
    for (let r = 0; r <= 64; r++)
      expect(contarUnosMascara(0xffffffff, 0xffffffff, r)).toBe(r);
  });
});

describe("Rank", () => {
  test("the examples of the lesson", () => {
    const r = new Rank(OCHO, MANO);
    expect(r.rank(4)).toBe(3);
    expect(r.rank(7)).toBe(4);
    expect(r.rank(6)).toBe(3);
    expect(r.select(2)?.posicion).toBe(3);
    expect(r.select(1)?.posicion).toBe(2);
  });

  test("the directory of the hand example", () => {
    const r = new Rank(DIECISEIS, MANO);
    expect([...r.absolutos]).toEqual([0, 4]);
    expect([...r.relativos]).toEqual([0, 3, 0, 2]);
    const t = r.traza(13);
    expect(t).toMatchObject({
      superbloque: 1,
      bloque: 3,
      resto: 1,
      absoluto: 4,
      relativo: 2,
      enPalabra: 0,
      total: 6,
    });
  });

  test("agrees with counting one by one, in both sizes", () => {
    for (const config of [MANO, REAL]) {
      const bits = aleatorios(4096, 7, 0.4);
      const r = new Rank(bits, config);
      let cuenta = 0;
      for (let i = 0; i <= bits.length; i++) {
        expect(r.rank(i)).toBe(cuenta);
        if (i < bits.length) cuenta += bits[i]!;
      }
      expect(r.unos).toBe(cuenta);
    }
  });

  test("rank needs three reads whatever the size", () => {
    for (const n of [1024, 4096, 65536]) {
      const r = new Rank(aleatorios(n, n), REAL);
      expect(r.traza(n - 1).lecturas).toBe(3);
    }
  });

  test("walking one by one costs i steps", () => {
    const uno = rankUnoAUno(OCHO, 7);
    expect(uno).toEqual({ valor: 4, pasos: 7 });
  });

  test("select inverts rank on the ones", () => {
    const bits = aleatorios(4096, 11, 0.3);
    const r = new Rank(bits, REAL);
    for (let j = 0; j < r.unos; j++) {
      const s = r.select(j)!;
      expect(bits[s.posicion]).toBe(1);
      expect(r.rank(s.posicion)).toBe(j);
    }
    expect(r.select(r.unos)).toBeUndefined();
  });

  test("select survives empty blocks", () => {
    const bits = new Array<number>(2048).fill(0);
    bits[3] = 1;
    bits[1900] = 1;
    const r = new Rank(bits, REAL);
    expect(r.select(0)?.posicion).toBe(3);
    expect(r.select(1)?.posicion).toBe(1900);
    expect(r.select(2)).toBeUndefined();
  });

  test("the directory search reads far less than a binary search on rank", () => {
    const r = new Rank(aleatorios(65536, 5), REAL);
    const j = Math.floor(r.unos * 0.7);
    const directo = r.select(j)!;
    const binario = selectBinario(r, j);
    expect(binario.posicion).toBe(directo.posicion);
    expect(directo.lecturas).toBeLessThan(binario.sondeos.length * 3);
  });

  test("the binary search traces the lesson's example", () => {
    const b = selectBinario(new Rank(OCHO, MANO), 2);
    expect(b.posicion).toBe(3);
    expect(b.sondeos.map((s) => [s.lo, s.hi, s.mid, s.cuenta])).toEqual([
      [0, 8, 4, 3],
      [0, 4, 2, 2],
      [3, 4, 3, 3],
    ]);
  });
});

describe("memory", () => {
  test("the sums of the lesson, for 6400 bits", () => {
    const m = memoriaDe(6400);
    expect(m.cadaPosicion).toBe(204_800);
    expect(m.cadaBloque).toBe(3200);
    expect(m.dosNiveles).toBe(13 * 32 + 100 * 9);
  });

  test("the packed directory settles at 3.125 %", () => {
    const m = memoriaDe(2048 * 1000);
    expect(m.empaquetado / m.n).toBeCloseTo(0.03125, 6);
  });

  test("the packed directory answers like the plain one", () => {
    const bits = aleatorios(8192, 3, 0.6);
    const p = new RankEmpaquetado(bits);
    const r = new Rank(bits, REAL);
    for (let i = 0; i <= bits.length; i += 7) {
      const t = p.traza(i);
      expect(t.valor).toBe(r.rank(i));
      expect(t.palabras).toBeLessThanOrEqual(8);
    }
    expect(p.traza(8192).valor).toBe(r.unos);
  });
});

describe("the count of shapes", () => {
  test("enumerates each binary tree once", () => {
    expect([1, 2, 3, 4, 5].map((n) => formas(n).length)).toEqual([
      1, 2, 5, 14, 42,
    ]);
    const claves = formas(4).map((f) => JSON.stringify(f));
    expect(new Set(claves).size).toBe(14);
  });

  test("the count agrees with the enumeration and grows like 4 to the n", () => {
    for (let n = 1; n <= 6; n++)
      expect(Number(contarFormas(n))).toBe(formas(n).length);
    const a = Number(contarFormas(30));
    const b = Number(contarFormas(29));
    expect(a / b).toBeGreaterThan(3.7);
    expect(a / b).toBeLessThan(4);
  });
});

describe("compression", () => {
  const bits = textoBits("1110 0000 0011 1111 0000");

  test("runs rebuild the strip", () => {
    const c = comprimir(bits);
    expect(c.primero).toBe(1);
    expect(c.rachas).toEqual([3, 7, 6, 4]);
    bits.forEach((b, i) => expect(leerComprimido(c, i).valor).toBe(b));
  });

  test("reading has to walk the runs before it", () => {
    const c = comprimir(bits);
    expect(leerComprimido(c, 0).rachas).toBe(1);
    expect(leerComprimido(c, 19).rachas).toBe(4);
  });

  test("a long run takes one byte per 255 bits", () => {
    const c = comprimir(new Array<number>(600).fill(1));
    expect(c.rachas).toEqual([255, 0, 255, 0, 90]);
    expect(leerComprimido(c, 599).valor).toBe(1);
    expect(rankComprimido(c, 600).valor).toBe(600);
  });

  test("rank on the runs agrees with the bits", () => {
    const c = comprimir(bits);
    const r = new Rank(bits, MANO);
    for (let i = 0; i <= bits.length; i++)
      expect(rankComprimido(c, i).valor).toBe(r.rank(i));
  });
});

describe("ArrayDisperso", () => {
  const presente = textoBits("0100 1100 0000 1000");
  const d = new ArrayDisperso(presente, [40, 70, 10, 90]);

  test("the lesson's lookups", () => {
    expect(d.leer(5)).toEqual({ valor: 10, indice: 2 });
    expect(d.leer(7)).toEqual({ valor: undefined, indice: undefined });
    expect(d.posicionDe(2)).toBe(5);
  });

  test("the size must match the ones", () => {
    expect(() => new ArrayDisperso(presente, [1])).toThrow();
  });
});

describe("ArbolParentesis", () => {
  const hoja = (nombre: string): NodoArbol => ({ nombre, hijos: [] });
  const leccion: NodoArbol = {
    nombre: "a",
    hijos: [{ nombre: "b", hijos: [hoja("d")] }, hoja("c")],
  };

  test("writes the lesson's bits", () => {
    const t = new ArbolParentesis(leccion);
    expect(t.bits).toEqual([1, 1, 1, 0, 0, 1, 0, 0]);
    expect(t.nombres).toEqual(["a", "b", "d", "c"]);
    expect(t.eventos.map((e) => e.nodo).join("")).toBe("abddbcca");
  });

  test("finds each node's pair, parent and children", () => {
    const t = new ArbolParentesis(leccion);
    expect(t.cierre(0).posicion).toBe(7);
    expect(t.cierre(1).posicion).toBe(4);
    expect(t.cierre(2).posicion).toBe(3);
    expect(t.cierre(5).posicion).toBe(6);
    expect(t.padre(0).posicion).toBeUndefined();
    expect(t.padre(2).posicion).toBe(1);
    expect(t.padre(5).posicion).toBe(0);
    expect(t.hijos(0).posiciones).toEqual([1, 5]);
    expect(t.hijos(1).posiciones).toEqual([2]);
    expect(t.hijos(2).posiciones).toEqual([]);
  });

  test("names a node with rank and finds it with select", () => {
    const t = new ArbolParentesis(leccion);
    t.nombres.forEach((nombre, k) => {
      const p = t.posicion(k);
      expect(t.nodoEn(p)).toBe(nombre);
    });
  });

  test("every open has one close and the depth never goes negative", () => {
    const rama: NodoArbol = {
      nombre: "r",
      hijos: [leccion, hoja("x"), { nombre: "y", hijos: [hoja("z")] }],
    };
    const t = new ArbolParentesis(rama);
    let prof = 0;
    t.bits.forEach((b, p) => {
      prof += b ? 1 : -1;
      expect(prof).toBeGreaterThanOrEqual(0);
      expect(t.exceso(p)).toBe(prof);
    });
    expect(prof).toBe(0);
    expect(t.bits.length).toBe(2 * t.nombres.length);
  });
});

describe("a change on a built strip", () => {
  const bits = aleatorios(4096, 13, 0.5);
  const r = new Rank(bits, REAL);

  test("a flip rewrites the sums after it and no earlier one", () => {
    const pronto = cambiarBit(r, 10);
    const tarde = cambiarBit(r, 4000);
    expect(pronto.absolutos).toBe(7);
    expect(tarde.absolutos).toBe(0);
    expect(pronto.total).toBeGreaterThan(tarde.total);
  });

  test("an insert rewrites the words after it too", () => {
    const pronto = insertarBit(r, 10, 1);
    const tarde = insertarBit(r, 4000, 1);
    expect(pronto.palabras).toBeGreaterThan(50);
    expect(tarde.palabras).toBeLessThan(5);
    expect(pronto.tira.n).toBe(4097);
    expect(pronto.tira.rank(11)).toBe(r.rank(10) + 1);
    expect(pronto.tira.rank(4097)).toBe(r.unos + 1);
  });
});

describe("the scripts", () => {
  const guiones: Record<string, () => PasoS[]> = {
    guionProblema,
    guionMinimo,
    guionComprimir,
    guionPreguntas,
    guionDisperso,
    guionConstante,
    guionPalabra,
    guionExtra,
    guionSelect,
    guionArbol,
    guionNavegar,
    guionPrecio,
    guionCostos,
    guionRompe,
    guionUsos,
    guionConsultas,
    guionLlevar,
  };

  for (const [nombre, guion] of Object.entries(guiones))
    test(`${nombre}: code, a stage and answerable questions on every step`, () => {
      for (const paso of guion()) {
        const p = paso.toque
          ? { ...paso, ...paso.toque.aplicar(paso.toque.inicial) }
          : paso.mando
            ? { ...paso, ...paso.mando.aplicar(paso.mando.inicial) }
            : paso;
        expect(p.codigo?.length ?? 0).toBeGreaterThan(0);
        expect(
          p.tira ??
            p.zoom ??
            p.palabra ??
            p.arbol ??
            p.formas ??
            p.casillas ??
            p.reparto ??
            p.filas ??
            p.tarjetas ??
            p.tabla ??
            p.medida,
        ).toBeDefined();
        const q = p.predice;
        if (q?.opciones)
          expect(q.opciones.map((o) => o.valor)).toContain(q.respuesta);
      }
    });

  test("the rank chapter adds up to the real rank", () => {
    const pasos = guionConstante();
    const ultimo = pasos.at(-1)!;
    const v = ultimo.mando!.aplicar(100);
    expect(v.zoom?.palabra?.length).toBe(64);
    expect(v.zoom?.resto).toBe(36);
  });
});

describe("the measures", () => {
  test("rank stays at three reads and select stays under its binary search", () => {
    const l = medirLecturas();
    expect(l.rank).toBe(3);
    expect(l.select).toBeLessThan(l.selectBinario / 3);
  });

  test("the three ways really trade size for reads", () => {
    const t = medirTres();
    expect(t.comprimido.bits).toBeLessThan(t.n);
    expect(t.comprimido.leidas).toBeGreaterThan(t.sucinta.leidas);
    expect(t.indice.bits).toBeGreaterThan(t.sucinta.bits);
    expect(t.sucinta.bits).toBeLessThan(t.n * 1.25);
  });

  test("an early insert costs more than a late one, and the disk breaks links", () => {
    const p = medirInsercion();
    expect(p[0]!.palabras).toBeGreaterThan(p.at(-1)!.palabras);
    const d = medirDisco();
    expect(d[0]!.punteroNs).toBeLessThan(d[0]!.sucintaNs);
    expect(d.at(-1)!.punteroNs).toBeGreaterThan(d.at(-1)!.sucintaNs);
  });
});

describe("the free strip", () => {
  test("the missing mask overcounts once a one lies past i", () => {
    const bits = [1, 1, 1, 1, 0, 0, 0, 0];
    const h = pedirRank(bits, 1, true);
    expect(h.bien).toBe(1);
    expect(h.valor).toBe(4);
    expect(pedirRank(bits, 1, false).valor).toBe(1);
  });

  test("a flip reports the counts it rewrites", () => {
    const bits = new Array<number>(24).fill(0);
    const h = cambiar(bits, 0);
    expect(bits[0]).toBe(1);
    expect(h.cuentas).toBe(3);
    expect(apertura(bits, "").tira?.bits.length).toBe(24);
  });

  test("a select past the last one says so", () => {
    expect(pedirSelect([1, 0, 1, 0], 2).posicion).toBeUndefined();
    expect(pedirSelect([1, 0, 1, 0], 1).posicion).toBe(2);
  });
});
