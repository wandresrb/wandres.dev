import { describe, expect, test } from "bun:test";
import {
  Adivinanza,
  buscar,
  maximoDeVueltas,
  minimoQueCumple,
  partir,
  primera,
  reglaRota,
  saltosEnLista,
  suma32,
} from "./busqueda-en-orden";
import {
  guionAdivinaFin,
  guionBordes,
  guionInvariante,
  guionPrimera,
  guionPrueba,
  guionRequisito,
} from "./busqueda-guiones";
import {
  capacidadMinima,
  guionBisect,
  guionCondicion,
  viajes,
} from "./busqueda-condicion";
import { guionMedio, menorFallo, mitad32, mitadSegura } from "./busqueda-medio";
import {
  costoOrdenar,
  guionCompensa,
  guionCosto,
  guionLineal,
} from "./busqueda-costo";

const A = [3, 8, 15, 22, 31, 40, 57];
const leer =
  (a: readonly number[]) =>
  (i: number): number | undefined =>
    a[i];

describe("búsqueda binaria", () => {
  test("finds every value and misses every gap", () => {
    for (let n = 0; n < 40; n++) {
      const a = Array.from({ length: n }, (_, i) => i * 2 + 1);
      for (let x = 0; x <= 2 * n + 1; x++) {
        const t = buscar(leer(a), n, x);
        if (x % 2 === 1 && x < 2 * n) {
          expect(t.final).toBe("encontrado");
          expect(a[t.indice!]).toBe(x);
        } else expect(t.final).toBe("vacio");
      }
    }
  });

  test("the trace of the class", () => {
    const t = buscar(leer(A), 7, 31);
    expect(t.vueltas.map((v) => [v.lo, v.hi, v.mid])).toEqual([
      [0, 7, 3],
      [4, 7, 5],
      [4, 5, 4],
    ]);
    expect(t.indice).toBe(4);
    const no = buscar(leer(A), 7, 33);
    expect(no.final).toBe("vacio");
    expect(no.vueltas.at(-1)).toMatchObject({ nuevoLo: 5, nuevoHi: 5 });
  });

  test("the rule holds on every turn of the correct search", () => {
    for (let x = 0; x < 60; x++)
      for (const v of buscar(leer(A), 7, x).vueltas)
        expect(reglaRota(A, x, v.nuevoLo, v.nuevoHi)).toBe(false);
  });

  test("lo ← mid never ends", () => {
    expect(buscar(leer(A), 7, 33, { loEnMid: true }).final).toBe("gira");
  });

  test("while lo ≤ hi reads out of the array or spins", () => {
    expect(buscar(leer(A), 7, 60, { conIgual: true }).final).toBe("fuera");
    expect(buscar(leer(A), 7, 33, { conIgual: true }).final).toBe("gira");
  });

  test("hi ← mid − 1 loses a value that is there", () => {
    const t = buscar(leer(A), 7, 31, { hiMenos1: true });
    expect(t.final).toBe("vacio");
    const v = t.vueltas.at(-1)!;
    expect(reglaRota(A, 31, v.nuevoLo, v.nuevoHi)).toBe(true);
  });

  test("the first position among repeats, and its three uses", () => {
    const a = [1, 3, 3, 3, 5];
    const t = primera(leer(a), 5, 3);
    expect(t.vueltas.map((v) => [v.lo, v.hi, v.mid])).toEqual([
      [0, 5, 2],
      [0, 2, 1],
      [0, 1, 0],
    ]);
    expect(t.indice).toBe(1);
    expect(primera(leer(a), 5, 4).indice! - t.indice!).toBe(3);
    expect(primera(leer(a), 5, 2).indice).toBe(1);
    expect(primera(leer(a), 5, 9).indice).toBe(5);
  });

  test("the worst case is ⌊log₂ n⌋ + 1, checked against every target", () => {
    for (let n = 1; n <= 300; n++) {
      const a = Array.from({ length: n }, (_, i) => i * 2 + 1);
      let peor = 0;
      for (let x = 0; x <= 2 * n; x++)
        peor = Math.max(peor, buscar(leer(a), n, x).vueltas.length);
      expect(peor).toBe(Math.floor(Math.log2(n)) + 1);
      expect(maximoDeVueltas(n)).toBe(peor);
    }
  });

  test("the numbers of the table", () => {
    expect(partir(7)).toEqual([7, 3, 1, 0]);
    expect([7, 1000, 1e6, 1e9].map(maximoDeVueltas)).toEqual([3, 10, 20, 30]);
  });

  test("a list pays about n hops for the middles", () => {
    const n = 1_000_000;
    const s = saltosEnLista(n);
    expect(s).toBeGreaterThan(n * 0.9);
    expect(s).toBeLessThan(n);
  });
});

describe("el juego contra el array", () => {
  test("the exact middle always needs 4 of 15", () => {
    const j = new Adivinanza(Array.from({ length: 15 }, (_, i) => i));
    while (j.fin === undefined)
      j.preguntar(j.lo + Math.floor((j.hi - j.lo) / 2));
    expect(j.preguntas).toBe(4);
  });

  test("asking at the left end costs every cell", () => {
    const j = new Adivinanza(Array.from({ length: 15 }, (_, i) => i));
    while (j.fin === undefined) j.preguntar(j.lo);
    expect(j.preguntas).toBe(15);
  });

  test("the array keeps the bigger side and never lies", () => {
    const j = new Adivinanza(Array.from({ length: 15 }, (_, i) => i));
    expect(j.preguntar(2)).toBe("mayor");
    expect([j.lo, j.hi]).toEqual([3, 15]);
    expect(j.preguntar(12)).toBe("menor");
    expect([j.lo, j.hi]).toEqual([3, 12]);
  });

  test("the closing script replays the exact middle", () => {
    const pasos = guionAdivinaFin(9, 44);
    expect(pasos.at(-1)!.vueltas).toBe(4);
    expect(pasos.at(-1)!.texto).toContain("9");
  });
});

describe("el punto medio en 32 bits", () => {
  test("the real numbers of the failure", () => {
    expect(suma32(1_500_000_000, 1_600_000_000)).toBe(-1_194_967_296);
    expect(mitad32(1_500_000_000, 1_600_000_000)).toBe(-597_483_648);
    expect(mitadSegura(1_500_000_000, 1_600_000_000)).toBe(1_550_000_000);
  });

  test("the smallest array that breaks it", () => {
    expect(menorFallo()).toBe(2 ** 30 + 1);
    expect(mitad32(2 ** 30, 2 ** 30 + 1)).toBeLessThan(0);
    expect(mitad32(2 ** 30 - 1, 2 ** 30)).toBeGreaterThan(0);
  });

  test("the safe form never overflows", () => {
    for (const [lo, hi] of [
      [0, 2147483647],
      [2147483646, 2147483647],
      [1_000_000_000, 2_000_000_000],
    ] as const) {
      const m = mitadSegura(lo, hi);
      expect(m).toBeGreaterThanOrEqual(lo);
      expect(m).toBeLessThanOrEqual(hi);
    }
  });

  test("the script asks where the sum lands", () => {
    expect(guionMedio().some((p) => p.predice)).toBe(true);
  });
});

describe("buscar sin un array", () => {
  test("the smallest answer that meets the condition", () => {
    expect(minimoQueCumple(0, 100, (v) => v * v >= 50).indice).toBe(8);
  });

  test("the packages", () => {
    const pesos = [2, 3, 1, 4, 2];
    expect(viajes(pesos, 6)).toHaveLength(2);
    expect(viajes(pesos, 5)).toHaveLength(3);
    expect(capacidadMinima(pesos, 2)).toBe(6);
    expect(guionCondicion().at(-1)!.texto).toContain("6");
  });

  test("a thousand commits take about ten questions", () => {
    const pasos = guionBisect(637);
    const ultimo = pasos.at(-1)!;
    expect(ultimo.lo).toBe(637);
    expect(ultimo.preguntas).toBeLessThanOrEqual(10);
  });
});

describe("los guiones", () => {
  test("every asked step has an answer among its options", () => {
    const todos = [
      ...guionInvariante(),
      ...guionPrueba(),
      ...guionBordes(),
      ...guionPrimera(),
      ...guionRequisito(),
      ...guionCosto(),
      ...guionLineal(),
      ...guionCompensa(),
    ];
    const preguntas = todos.flatMap((p) => (p.predice ? [p.predice] : []));
    expect(preguntas.length).toBeGreaterThan(5);
    for (const q of preguntas)
      if (q.opciones)
        expect(q.opciones.map((o) => o.valor)).toContain(q.respuesta);
  });

  test("the failing runs of the edges chapter end as announced", () => {
    const finales = guionBordes()
      .filter((p) => p.fase === "gira" || p.fase === "fuera")
      .map((p) => p.fase);
    expect(finales).toEqual(["gira", "fuera"]);
    expect(guionBordes().some((p) => p.rota)).toBe(true);
  });

  test("the unsorted array hides a value in plain sight", () => {
    const fin = guionRequisito().find((p) => p.rota && p.fase === "nada");
    expect(fin?.x).toBe(1);
  });

  test("sorting costs what the merge really compares", () => {
    const c = costoOrdenar(1000);
    expect(c).toBeGreaterThan(8000);
    expect(c).toBeLessThan(1000 * Math.log2(1000));
  });
});
