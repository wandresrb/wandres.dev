import { describe, expect, test } from "bun:test";
import {
  CLAVES_ATAQUE,
  CLAVES_PERFECTA,
  MOD_OCHO,
  P,
  P_CHICO,
  P_PERFECTA,
  ataqueContra,
  construirTabla,
  contarChoques,
  fraccionSinChoques,
  guionDeSorteos,
  h,
  histogramaSuma,
  leerClaves,
  medirLargos,
  repartir,
  sacarDeSemilla,
  trazarAtaque,
  trazarBarrido,
  trazarBuscar,
  trazarConstruir,
  trazarContar,
  trazarCuadrado,
  trazarFuncion,
  trazarIdentidad,
  trazarInsertar,
  trazarLargo,
  trazarMismas,
  trazarPrueba,
  trazarRam,
  trazarReparto,
  trazarSorteo,
  trazarSuma,
  trazarTres,
  type Funcion,
} from "./hashing-universal";

const chico = (a: number, b: number): Funcion => ({
  a,
  b,
  p: P_CHICO,
  m: 5,
});

function preguntasValidas(pasos: readonly { pregunta?: unknown }[]) {
  for (const p of pasos) {
    const q = p.pregunta as
      { opciones: string[]; respuesta: string } | undefined;
    if (!q) continue;
    expect(q.opciones).toContain(q.respuesta);
    expect(new Set(q.opciones).size).toBe(q.opciones.length);
  }
}

describe("the fixed function", () => {
  test("the keys of the attack all fall in position 1", () => {
    expect(CLAVES_ATAQUE.every((x) => h(MOD_OCHO, x) === 1)).toBe(true);
  });

  test("inserting them costs n(n − 1)/2 real comparisons", () => {
    const pasos = trazarAtaque(CLAVES_ATAQUE);
    const fin = pasos.at(-1)!;
    expect(fin.total).toBe(66);
    expect(fin.mayor).toBe(12);
    preguntasValidas(pasos);
  });

  test("keys that spread well cost much less", () => {
    const fin = trazarAtaque([0, 1, 2, 3, 4, 5, 6, 7]).at(-1)!;
    expect(fin.total).toBe(0);
    expect(fin.texto).toContain("Busca");
  });

  test.each([
    [1, 0],
    [3, 2],
    [41, 7],
    [96, 96],
  ])("any function a=%i b=%i has a bucket of 13 keys", (a, b) => {
    const f = { a, b, p: P, m: 8 };
    const claves = ataqueContra(f, P);
    expect(claves.length).toBeGreaterThanOrEqual(13);
    expect(new Set(claves.map((x) => h(f, x))).size).toBe(1);
  });

  test("the sweep holds the answer back while it asks", () => {
    const pasos = trazarBarrido(3, 2);
    preguntasValidas(pasos);
    const q = pasos.findIndex((p) => p.pregunta);
    expect(pasos[q]!.cubetas.flat().length).toBe(0);
    expect(pasos[q + 1]!.cubetas.flat().length).toBe(P);
    expect(pasos.at(-1)!.mayor).toBeGreaterThanOrEqual(12);
  });
});

describe("the draw", () => {
  const fs = guionDeSorteos(7, 5);

  test("the same keys scatter once the function is drawn", () => {
    const pasos = trazarSorteo(CLAVES_ATAQUE, fs, false);
    preguntasValidas(pasos);
    expect(pasos[0]!.mayor).toBe(12);
    const sorteados = pasos.filter((p) => p.fase === "sorteo");
    expect(sorteados.length).toBe(5);
    for (const p of sorteados) {
      expect(p.cubetas.flat().sort((x, y) => x - y)).toEqual(
        [...CLAVES_ATAQUE].sort((x, y) => x - y),
      );
      expect(p.mayor).toBeLessThan(12);
    }
  });

  test("an attacker who sees the draw breaks every one", () => {
    const pasos = trazarSorteo(CLAVES_ATAQUE, fs, true);
    for (const p of pasos.filter((q) => q.fase === "sorteo"))
      expect(p.mayor).toBe(12);
  });

  test("the seed gives real members of the family", () => {
    for (const f of fs) {
      expect(f.a).toBeGreaterThanOrEqual(1);
      expect(f.a).toBeLessThan(P);
      expect(f.b).toBeGreaterThanOrEqual(0);
      expect(f.b).toBeLessThan(P);
    }
  });
});

describe("the worked example of the class", () => {
  test.each<[number, number, number[]]>([
    [3, 2, [0, 3, 4, 1, 0]],
    [7, 5, [2, 3, 0, 4, 1]],
  ])("a=%i b=%i gives the positions of the table", (a, b, esperado) => {
    expect([1, 6, 8, 11, 14].map((x) => h(chico(a, b), x))).toEqual(esperado);
  });

  test("the walk places each key where the function says", () => {
    const pasos = trazarFuncion(chico(3, 2), [1, 6, 8, 11, 14]);
    preguntasValidas(pasos);
    const fin = pasos.at(-1)!;
    expect(fin.cubetas[0]).toEqual([1, 14]);
    expect(fin.texto).toContain("1 y 14");
  });

  test("3 and 8 collide in 42 of the 272 functions", () => {
    const c = contarChoques(3, 8);
    expect(c.total).toBe(272);
    expect(c.choques).toBe(42);
  });

  test("every pair of keys collides the same number of times", () => {
    for (let x = 0; x < P_CHICO; x++)
      for (let y = x + 1; y < P_CHICO; y++)
        expect(contarChoques(x, y).choques).toBe(42);
  });

  test("each pair of the larger family keeps the promise too", () => {
    for (const [x, y] of [
      [1, 9],
      [0, 96],
      [8, 16],
    ] as const) {
      const c = contarChoques(x, y, P, 8);
      expect(c.choques / c.total).toBeLessThanOrEqual(1 / 8);
    }
  });

  test("the count walks row by row up to 42", () => {
    const pasos = trazarContar(3, 8);
    preguntasValidas(pasos);
    expect(pasos[0]!.hastaFila).toBe(0);
    expect(pasos.at(-1)!.hastaFila).toBe(16);
    expect(pasos.at(-1)!.texto).toContain("42");
  });

  test("pairs chosen to look bad give the same count", () => {
    const pasos = trazarMismas([
      [3, 8],
      [5, 10],
      [0, 16],
    ]);
    preguntasValidas(pasos);
    for (const p of pasos)
      expect(p.celdas.filter((c) => c.choca).length).toBe(42);
  });
});

describe("the proof", () => {
  const pasos = trazarPrueba(3, 8);

  test("r and s are never equal", () => {
    expect(pasos[0]!.celdas.every((c) => c.r !== c.s)).toBe(true);
  });

  test("each function lands on a pair of its own", () => {
    const pares = new Set(pasos[0]!.celdas.map((c) => `${c.r},${c.s}`));
    expect(pares.size).toBe(272);
  });

  test("a colliding function is one with equal remainders", () => {
    for (const c of pasos[0]!.celdas) expect(c.choca).toBe(c.r % 5 === c.s % 5);
  });

  test("at most (p − 1)/m values collide once r is fixed", () => {
    for (let r = 0; r < P_CHICO; r++) {
      let k = 0;
      for (let s = 0; s < P_CHICO; s++) if (s !== r && s % 5 === r % 5) k++;
      expect(k).toBeLessThanOrEqual(16 / 5);
    }
  });

  test("the walk moves to the plane and answers what it asked", () => {
    preguntasValidas(pasos);
    const q = pasos.findIndex((p) => p.pregunta);
    expect(pasos[q]!.vista).toBe("funciones");
    expect(pasos[q + 1]!.vista).toBe("pares");
    expect(pasos.at(-1)!.franjas).toBe(true);
  });
});

describe("what a key costs", () => {
  test("a number takes four operations", () => {
    const pasos = trazarRam(25);
    expect(pasos.at(-1)!.ops.length).toBe(4);
    expect(pasos.at(-1)!.c).toBe(h({ a: 3, b: 2, p: P, m: 8 }, 25));
  });

  test("a word takes three per letter, plus the last one", () => {
    expect(trazarRam("gato").at(-1)!.ops.length).toBe(13);
    expect(trazarRam("wandres").at(-1)!.ops.length).toBe(22);
  });
});

describe("what is gained", () => {
  test("the expected chain stays under (n − 1)/m for the attacker's keys", () => {
    const m = medirLargos(CLAVES_ATAQUE);
    expect(m.funciones).toBe(P * (P - 1));
    expect(m.cota).toBeCloseTo(11 / 8);
    for (const l of m.largos) expect(l).toBeLessThanOrEqual(m.cota);
  });

  test("the walk grows one key at a time", () => {
    const pasos = trazarLargo(CLAVES_ATAQUE);
    preguntasValidas(pasos);
    expect(pasos.at(-1)!.hasta).toBe(12);
    expect(pasos[0]!.hasta).toBe(0);
  });

  test("the histogram counts every function of the family", () => {
    const pasos = trazarReparto(CLAVES_ATAQUE);
    preguntasValidas(pasos);
    const serie = pasos.at(-1)!.series[0]!.valores as number[];
    expect(serie.reduce((s, v) => s + v, 0)).toBe(P * (P - 1));
    expect(pasos.at(-1)!.texto).toMatch(/\d/);
  });
});

describe("the perfect table", () => {
  const tabla = construirTabla(
    CLAVES_PERFECTA,
    P_PERFECTA,
    sacarDeSemilla(9, P_PERFECTA, [
      [3, 2],
      [1, 0],
    ]),
  );

  test("the worked example is the table of the class", () => {
    const n = tabla.filas.map((f) => f.claves.length);
    expect(n).toEqual([1, 1, 1, 1, 3, 1, 0, 0]);
    expect(tabla.filas[4]!.claves).toEqual([6, 14, 40]);
    expect(tabla.suma).toBe(14);
    expect(tabla.filas[4]!.celdas![5]).toBe(14);
    expect(tabla.filas[4]!.celdas![6]).toBe(6);
    expect(tabla.filas[4]!.celdas![4]).toBe(40);
  });

  test.each([1, 2, 3, 4, 5, 6, 7, 8])(
    "seed %i: every key is found and no other is",
    (semilla) => {
      const claves = [2, 9, 15, 22, 28, 33, 37, 44];
      const t = construirTabla(
        claves,
        P_PERFECTA,
        sacarDeSemilla(semilla, P_PERFECTA),
      );
      expect(t.suma).toBeLessThanOrEqual(32);
      for (let x = 0; x < P_PERFECTA; x++) {
        const fin = trazarBuscar(t, x).at(-1)!;
        expect(fin.encontrada).toBe(claves.includes(x));
        expect(fin.calculos).toBeLessThanOrEqual(2);
        expect(fin.comparaciones).toBeLessThanOrEqual(1);
      }
    },
  );

  test("searching 14 and 33 reads as in the class", () => {
    const a = trazarBuscar(tabla, 14, true);
    preguntasValidas(a);
    expect(a.at(-1)!.calculos).toBe(2);
    expect(a.at(-1)!.comparaciones).toBe(1);
    const b = trazarBuscar(tabla, 33).at(-1)!;
    expect(b.calculos).toBe(1);
    expect(b.comparaciones).toBe(0);
    expect(b.encontrada).toBe(false);
  });

  test("the walk rejects a bad first level and asks before it answers", () => {
    const pasos = trazarConstruir(
      [0, 8, 16, 24, 32, 40, 1, 2],
      P_PERFECTA,
      sacarDeSemilla(3, P_PERFECTA, [[1, 0]]),
    );
    preguntasValidas(pasos);
    expect(pasos.some((p) => p.fase === "rechazo")).toBe(true);
    expect(pasos.at(-1)!.fase).toBe("listo");
  });

  test("the worked walk leaves no step past the question without an answer", () => {
    const pasos = trazarConstruir(
      CLAVES_PERFECTA,
      P_PERFECTA,
      sacarDeSemilla(9, P_PERFECTA, [
        [3, 2],
        [1, 0],
      ]),
    );
    preguntasValidas(pasos);
    const q = pasos.find((p) => p.pregunta);
    expect(q?.suma).toBeUndefined();
    expect(pasos.at(-1)!.suma).toBe(14);
  });

  test("n² cells give at least half of the functions without collisions", () => {
    const f = fraccionSinChoques(CLAVES_PERFECTA, P_PERFECTA, 64);
    expect(f).toBeGreaterThanOrEqual(0.5);
    expect(fraccionSinChoques(CLAVES_PERFECTA, P_PERFECTA, 8)).toBeLessThan(
      0.01,
    );
  });

  test("the first try stops at the first draw with no collision", () => {
    const pasos = trazarCuadrado(
      CLAVES_PERFECTA,
      P_PERFECTA,
      false,
      sacarDeSemilla(5, P_PERFECTA),
    );
    preguntasValidas(pasos);
    expect(pasos.at(-1)!.m).toBe(64);
    expect(pasos.at(-1)!.choques).toBe(0);
  });

  test("n cells almost never give it", () => {
    const pasos = trazarCuadrado(
      CLAVES_PERFECTA,
      P_PERFECTA,
      true,
      sacarDeSemilla(5, P_PERFECTA),
    );
    expect(pasos.at(-1)!.m).toBe(8);
    expect(pasos.filter((p) => p.fase === "intento").length).toBe(8);
  });

  test("the sum of squares is the keys plus twice the pairs", () => {
    const pasos = trazarIdentidad(tabla);
    preguntasValidas(pasos);
    const fin = pasos.at(-1)!;
    expect(fin.suma).toBe(14);
    expect(fin.pares).toBe(3);
    expect(fin.suma).toBe(8 + 2 * fin.pares!);
  });

  test("the histogram of the first level keeps Markov's promise", () => {
    const m = histogramaSuma(CLAVES_PERFECTA, P_PERFECTA);
    expect(m.media).toBeLessThan(16);
    expect(m.aceptados / m.funciones).toBeGreaterThanOrEqual(0.5);
    const pasos = trazarSuma(CLAVES_PERFECTA, P_PERFECTA);
    preguntasValidas(pasos);
    expect(pasos.at(-1)!.texto).toContain("32");
  });

  test("a new key shows what the static table cannot do", () => {
    expect(trazarInsertar(tabla, 32).at(-1)!.resultado).toBe("rehacer");
    expect(trazarInsertar(tabla, 33).at(-1)!.resultado).toBe("vacia");
    expect(trazarInsertar(tabla, 19).at(-1)!.resultado).toBe("cabe");
    expect(trazarInsertar(tabla, 14).at(-1)!.resultado).toBe("esta");
  });
});

describe("the three tables", () => {
  test("the worst search falls from a chain to one comparison", () => {
    const pasos = trazarTres(CLAVES_ATAQUE);
    const v = pasos.at(-1)!.series[0]!.valores as number[];
    expect(v[0]).toBe(12);
    expect(v[1]!).toBeLessThan(12);
    expect(v[2]).toBe(1);
  });
});

describe("the student's keys", () => {
  test("they must be distinct and inside the range", () => {
    expect(leerClaves("1, 9, 17", 96)).toEqual({
      ok: true,
      valores: [1, 9, 17],
    });
    expect(leerClaves("4, 4", 96)).toMatchObject({ ok: false });
    expect(leerClaves("4, 200", 96)).toMatchObject({ ok: false });
    expect(leerClaves("uno", 96)).toMatchObject({ ok: false });
  });

  test("repartir keeps every key once", () => {
    const c = repartir([1, 9, 2], MOD_OCHO);
    expect(c[1]).toEqual([1, 9]);
    expect(c[2]).toEqual([2]);
  });
});
