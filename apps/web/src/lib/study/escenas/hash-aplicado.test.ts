import { describe, expect, test } from "bun:test";
import {
  contarLento,
  contarTramos,
  correrAtaque,
  correrRehash,
  cotaOrdenar,
  leerConObjetivo,
  medirEleccion,
  ordenarContando,
  trazarAtaque,
  trazarBucles,
  trazarElegir,
  trazarEscalera,
  trazarInvarianteTabla,
  trazarLento,
  trazarOrdenTabla,
  trazarPar,
  trazarPorClave,
  trazarPosiciones,
  trazarPruebaPar,
  trazarPunteros,
  trazarRangos,
  trazarRehash,
  trazarSumas,
  trazarTabla,
} from "./hash-aplicado";

const LECTURAS = [7, 2, 7, 5, 2, 7, 9, 5, 7];

describe("counting with a list", () => {
  test("every comparison is a step, and the total is the real scan", () => {
    const pasos = trazarLento(LECTURAS);
    expect(pasos.filter((p) => p.fase === "compara").length).toBe(14);
    expect(contarLento(LECTURAS)).toBe(14);
    expect(pasos.at(-1)!.comparaciones).toBe(14);
  });

  test("nine different readings cost the 36 pairs of the text", () => {
    expect(contarLento([1, 2, 3, 4, 5, 6, 7, 8, 9])).toBe(36);
  });

  test("the question gives the number of comparisons that really follow", () => {
    const pasos = trazarLento([7, 2, 5, 9, 2, 7]);
    const k = pasos.findIndex((p) => p.pregunta);
    expect(k).toBeGreaterThan(0);
    const siguientes = pasos.slice(k + 1);
    const fin = siguientes.findIndex((p) => p.fase !== "compara");
    expect(String(fin)).toBe(pasos[k]!.pregunta!.respuesta);
  });
});

describe("counting with a table", () => {
  const pasos = trazarTabla(LECTURAS);
  const final = pasos.at(-1)!;

  test("one query per reading, and the table of the text", () => {
    expect(final.consultas).toBe(9);
    expect(final.renglones).toEqual([
      { clave: 7, dato: 4 },
      { clave: 2, dato: 2 },
      { clave: 5, dato: 2 },
      { clave: 9, dato: 1 },
    ]);
    expect(final.lista).toEqual([7, 2, 5, 9]);
  });

  test("the invariant holds on every photo", () => {
    for (const a of [LECTURAS, [1, 1, 1], [4, 3, 2, 1], [0]])
      expect(trazarTabla(a).every((p) => p.cumple)).toBe(true);
  });

  test("a question shows nothing of what it asks", () => {
    for (const p of pasos.filter((x) => x.pregunta)) {
      expect(p.fase).toBe("lee");
      expect(p.pregunta!.opciones).toContain(p.pregunta!.respuesta);
    }
    expect(pasos.some((p) => p.pregunta)).toBe(true);
  });

  test("a set keeps membership and no data", () => {
    const f = trazarTabla(LECTURAS, { conjunto: true }).at(-1)!;
    expect(f.lista).toEqual([7, 2, 5, 9]);
    expect(f.renglones.every((r) => r.dato === 1)).toBe(true);
  });

  test("the proof stands on photos of the run", () => {
    const p = trazarInvarianteTabla(LECTURAS);
    expect(p.length).toBe(4);
    expect(p.every((x) => x.cumple)).toBe(true);
    expect(p.at(-1)!.recorrido).toBe(LECTURAS.length);
  });
});

describe("the order of a table", () => {
  test("walking the buckets is not the order of arrival", () => {
    const f = trazarOrdenTabla(LECTURAS).at(-1)!;
    expect(f.casillas!.m).toBe(8);
    expect(f.salida).toEqual([9, 2, 5, 7]);
    expect(f.lista).toEqual([9, 2, 5, 7]);
    expect(f.orden).toEqual([7, 2, 5, 9]);
  });

  test("small numbers come out sorted, by luck", () => {
    const f = trazarOrdenTabla([3, 1, 2]).at(-1)!;
    expect(f.salida).toEqual([1, 2, 3]);
  });

  test("growing moves the keys", () => {
    const a = [17, 1, 9, 25, 33, 41, 49];
    const f = trazarOrdenTabla(a).at(-1)!;
    expect(f.casillas!.m).toBe(16);
    expect(f.salida!.length).toBe(a.length);
  });

  test("the question is asked before the walk and its answer is the first key", () => {
    const pasos = trazarOrdenTabla(LECTURAS);
    const p = pasos.find((x) => x.pregunta)!;
    expect(p.pregunta!.respuesta).toBe("9");
    expect(p.lista).toEqual([7, 2, 5, 9]);
  });
});

describe("a pair with sum k", () => {
  const brutal = (
    a: readonly number[],
    k: number,
  ): readonly [number, number] | undefined => {
    for (let q = 0; q < a.length; q++)
      for (let p = 0; p < q; p++) if (a[p]! + a[q]! === k) return [p, q];
    return undefined;
  };

  test("the worked example of the text", () => {
    const pasos = trazarPar([3, 8, 5, 1, 6], 9);
    expect(pasos.at(-1)!.par).toEqual([1, 3]);
    expect(pasos.at(-1)!.renglones).toEqual([
      { clave: 3, dato: 0 },
      { clave: 8, dato: 1 },
      { clave: 5, dato: 2 },
    ]);
  });

  test("searching first skips the value itself", () => {
    expect(trazarPar([5, 3, 7], 10).at(-1)!.par).toEqual([1, 2]);
    expect(trazarPar([5, 5], 10).at(-1)!.par).toEqual([0, 1]);
  });

  test("inserting first gives the same position twice", () => {
    expect(trazarPar([5, 3, 7], 10, { error: true }).at(-1)!.par).toEqual([
      0, 0,
    ]);
  });

  test("it agrees with trying every pair, and the invariant holds", () => {
    const azar = [
      [1, 2, 3],
      [4, -4, 0, 9],
      [2, 2, 2],
      [10, 1, 8, 3, 6],
    ];
    for (const a of azar)
      for (let k = -5; k < 14; k++) {
        const pasos = trazarPar(a, k);
        expect(pasos.at(-1)!.par).toEqual(brutal(a, k));
        expect(pasos.every((p) => p.cumple)).toBe(true);
      }
  });

  test("the proof ends on the pair, or says there is none", () => {
    expect(trazarPruebaPar([3, 8, 5, 1, 6], 9).some((p) => p.par)).toBe(true);
    expect(trazarPruebaPar([1, 2], 50).some((p) => p.par)).toBe(false);
  });
});

describe("two pointers", () => {
  const A = [1, 3, 4, 6, 8, 11];

  test("the sums of the text, in order", () => {
    const sumas = trazarPunteros(A, 10)
      .filter((p) => p.fase === "mira")
      .map((p) => p.suma);
    expect(sumas).toEqual([12, 9, 11, 9, 10]);
  });

  test("every move keeps the pair inside on a sorted array", () => {
    for (let k = 4; k < 20; k++)
      expect(trazarPunteros(A, k).every((p) => p.cumple)).toBe(true);
  });

  test("on an unsorted array a pair can be thrown away", () => {
    const pasos = trazarPunteros([5, 1, 9, 2], 10);
    expect(pasos.some((p) => !p.cumple)).toBe(true);
  });

  test("the answer must be read through the original positions", () => {
    const f = trazarPosiciones([8, 3, 5, 1, 6], 9).at(-1)!;
    expect(f.a).toEqual([1, 3, 5, 6, 8]);
    expect(f.par).toEqual([0, 4]);
    expect(f.origen).toEqual([3, 1, 2, 4, 0]);
  });
});

describe("stretches with sum k", () => {
  const A = [2, 1, 3, -3, 3, 1];

  test("the worked example, row by row", () => {
    const pasos = trazarSumas(A, 3).filter((p) => p.fase === "cuenta");
    expect(pasos.map((p) => p.s)).toEqual([2, 3, 6, 3, 6, 7]);
    expect(pasos.map((p) => p.hallados.length)).toEqual([0, 1, 1, 1, 2, 0]);
    expect(pasos.map((p) => p.total)).toEqual([0, 1, 2, 3, 5, 5]);
  });

  test("it agrees with trying every stretch", () => {
    for (const a of [A, [1, -1, 1, -1], [0, 0, 0], [5], [-2, 2, -2, 2, 4]])
      for (let k = -4; k < 7; k++)
        expect(trazarSumas(a, k).at(-1)!.total).toBe(contarTramos(a, k));
  });

  test("a set counts 4 and forgetting the empty sum counts 3", () => {
    expect(trazarSumas(A, 3, { modo: "conjunto" }).at(-1)!.total).toBe(4);
    expect(trazarSumas(A, 3, { modo: "sin-cero" }).at(-1)!.total).toBe(3);
  });

  test("each stretch found really sums k", () => {
    for (const p of trazarSumas(A, 3))
      for (const [de, a] of p.tramos)
        expect(A.slice(de, a).reduce((x, y) => x + y, 0)).toBe(3);
  });

  test("the stairs end with every prefix sum", () => {
    const f = trazarEscalera(A, 3).at(-1)!;
    expect(f.sumas).toEqual([0, 2, 3, 6, 3, 6, 7]);
  });
});

describe("what growing costs", () => {
  test("the numbers of the text", () => {
    const mil = correrRehash(1000);
    expect(mil.rehashes.map((r) => r.claves)).toEqual([
      6, 12, 24, 48, 96, 192, 384, 768,
    ]);
    expect(mil.rehashes.map((r) => r.capacidad).at(-1)).toBe(2048);
    expect(mil.reinserciones).toBe(1530);
    expect(mil.escrituras).toBe(2530);
    expect(correrRehash(1_000_000).reinserciones).toBe(1_572_858);
  });

  test("the exercise of the topic", () => {
    const r = correrRehash(2000);
    expect(r.reinserciones).toBe(3066);
    expect(r.escrituras).toBe(5066);
  });

  test("the table grows when the 7th key arrives, not the 6th", () => {
    expect(correrRehash(6).rehashes).toEqual([]);
    expect(correrRehash(7).rehashes.length).toBe(1);
  });

  test("reserving avoids every rehash", () => {
    const r = correrRehash(1000, true);
    expect(r.rehashes).toEqual([]);
    expect(r.escrituras).toBe(1000);
  });

  test("the sum is less than twice the last rehash", () => {
    const pasos = trazarRehash(1000);
    const f = pasos.at(-1)!;
    expect(f.series[1]!.valores.at(-1)).toBe(1530);
    expect(f.series[1]!.valores.at(-1)!).toBeLessThan(
      2 * f.series[0]!.valores.at(-1)!,
    );
  });

  test("writes per key stay flat as n grows", () => {
    const f = trazarPorClave().at(-1)!;
    const v = f.series[0]!.valores as number[];
    expect(v.length).toBe(4);
    for (const x of v) {
      expect(x).toBeGreaterThan(2);
      expect(x).toBeLessThan(3);
    }
  });
});

describe("table or sort", () => {
  test("the bound of the text", () => {
    expect(cotaOrdenar(200_000)).toBe(3_337_857);
    expect(cotaOrdenar(3000)).toBe(31_905);
    expect(cotaOrdenar(1)).toBe(0);
  });

  test("the counted sort sorts, under the bound", () => {
    const { ordenado, comparaciones } = ordenarContando([5, 1, 4, 2, 3, 3]);
    expect(ordenado).toEqual([1, 2, 3, 3, 4, 5]);
    expect(comparaciones).toBeLessThanOrEqual(cotaOrdenar(6));
  });

  test("the first case of the text: the table wins", () => {
    const m = medirEleccion(200_000, 500, false);
    expect(m.tabla.consultas).toBe(200_000);
    expect(m.tabla.final).toBe(0);
    expect(m.ordenar.agrupar).toBe(199_999);
    expect(m.ordenar.comparaciones).toBeLessThanOrEqual(3_337_857);
    expect(m.gana).toBe("tabla");
  });

  test("the second case: the sort does not lose, and saves the memory", () => {
    const m = medirEleccion(3000, 2990, true);
    expect(m.ordenar.agrupar).toBe(2999);
    expect(m.ordenar.comparaciones).toBeLessThanOrEqual(31_905);
    expect(m.tabla.final).toBeGreaterThan(0);
    expect(m.gana).toBe("ordenar");
  });

  test("a step hides the bars of the case it asks about", () => {
    const pasos = trazarElegir();
    const p = pasos.find((x) => x.pregunta)!;
    expect(p.hasta).toBe(0);
  });
});

describe("the hidden loop, measured", () => {
  test("all different costs n(n − 1)/2, and the table one query each", () => {
    const f = trazarBucles("todos").at(-1)!;
    const n = 8000;
    expect(f.series[0]!.valores.at(-1)).toBe((n * (n - 1)) / 2);
    expect(f.series[1]!.valores.at(-1)).toBe(n);
  });

  test("with few different values the list stays short", () => {
    const f = trazarBucles("pocos").at(-1)!;
    expect(f.series[0]!.valores.at(-1)!).toBeLessThan(10 * 8000);
  });
});

describe("an adversary", () => {
  test("20 000 keys in one bucket cost what the text says", () => {
    expect(correrAtaque(20_000, "atacante", false).comparaciones).toBe(
      199_990_000,
    );
  });

  test("a seed scatters the same keys", () => {
    expect(correrAtaque(20_000, "atacante", true).comparaciones).toBeLessThan(
      20_000,
    );
    expect(correrAtaque(20_000, "atacante", true).mayorCadena).toBeLessThan(12);
  });

  test("keys nobody chose stay cheap with the fixed hash", () => {
    expect(correrAtaque(20_000, "comunes", false).comparaciones).toBeLessThan(
      20_000,
    );
  });

  test("the steps carry both series", () => {
    const f = trazarAtaque(false).at(-1)!;
    expect(f.series.length).toBe(2);
    expect(f.series[0]!.valores.at(-1)).toBe(199_990_000);
  });
});

describe("a range", () => {
  test("the table looks at every key, the sorted array at few", () => {
    const pasos = trazarRangos([12, 40, 7, 18, 33, 25, 3, 16]);
    const f = pasos.at(-1)!;
    expect(f.miradas).toBe(8);
    expect([...f.lista].sort((x, y) => x - y)).toEqual([
      3, 7, 12, 16, 18, 25, 33, 40,
    ]);
    expect(f.hallados).toEqual([12, 16, 18]);
    expect(f.miradasOrdenado!).toBeLessThan(8);
  });
});

describe("reading the data", () => {
  test("values and k are split by a slash", () => {
    expect(leerConObjetivo("3, 8 5 / 9", { largoMin: 2 })).toEqual({
      ok: true,
      valores: [3, 8, 5],
      k: 9,
    });
  });

  test("a missing k is an error, and so is a bad value", () => {
    expect(leerConObjetivo("3, 8", {}).ok).toBe(false);
    expect(leerConObjetivo("3, x / 2", {}).ok).toBe(false);
    expect(leerConObjetivo("3, 4 / y", {}).ok).toBe(false);
  });
});
