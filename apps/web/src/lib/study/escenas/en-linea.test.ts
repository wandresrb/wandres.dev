import { expect, test } from "bun:test";
import { dados } from "./quicksort";
import {
  COMPRAR,
  ALQUILAR,
  costoRegla,
  cortarFases,
  curvaOpt,
  elegirBelady,
  fallos,
  intercambiar,
  leerPeticiones,
  peorDelDia,
  proximoUso,
  razonesPorDia,
  simular,
  temporadas,
  trazarAdversarioCache,
  trazarAzar,
  trazarCirculo,
  trazarCorte,
  trazarFasesLru,
  trazarIntercambio,
  trazarJuegoCache,
  trazarLocalidad,
  trazarMismos,
  trazarPeor,
  trazarPolitica,
  trazarRegla,
  trazarTemporadas,
  trazarTraza,
  trazarTramosOpt,
  type Decision,
} from "./en-linea";

const EJEMPLO = "A B C A D B E A B".split(" ");
const CIRCULO = "A B C D A B C D A B C D".split(" ");

function optimoAFuerza(seq: readonly string[], k: number) {
  const ir = (pos: number, cache: readonly string[]): number => {
    if (pos === seq.length) return 0;
    const x = seq[pos]!;
    if (cache.includes(x)) return ir(pos + 1, cache);
    if (cache.length < k) return 1 + ir(pos + 1, [...cache, x]);
    return (
      1 +
      Math.min(
        ...cache.map((p) => ir(pos + 1, [...cache.filter((c) => c !== p), x])),
      )
    );
  };
  return ir(0, []);
}

const alAzar = (semilla: number, largo: number, paginas: number) => {
  const d = dados(semilla);
  return Array.from({ length: largo }, () => "ABCDEFGH"[d(paginas)]!);
};

test("the rule's table comes out of running it", () => {
  const filas = [3, 9, 10, 11, 30].map((d) => [
    d,
    costoRegla(10, d, 10),
    Math.min(d, 10),
  ]);
  expect(filas).toEqual([
    [3, 3, 3],
    [9, 9, 9],
    [10, 19, 10],
    [11, 19, 10],
    [30, 19, 10],
  ]);
});

test("the adversary's table is found by searching every d", () => {
  const filas = [1, 5, 10, 20].map((t) => {
    const p = peorDelDia(t, 10);
    return [t, p.pagas, p.opt, p.razon];
  });
  expect(filas).toEqual([
    [1, 10, 1, 10],
    [5, 14, 5, 2.8],
    [10, 19, 10, 1.9],
    [20, 29, 10, 2.9],
  ]);
});

test("the best day to buy is the price, and its ratio is 2 − 1/B", () => {
  for (const B of [2, 3, 10, 20]) {
    const todas = razonesPorDia(B, 2 * B + 5);
    const mejor = todas.reduce((a, b) => (b.razon < a.razon ? b : a));
    expect(mejor.t).toBe(B);
    expect(mejor.razon).toBeCloseTo(2 - 1 / B, 10);
  }
});

test("who knows the future pays min(d, B), renting or buying on day one", () => {
  expect(curvaOpt(4, 10)).toEqual([0, 1, 2, 3, 4]);
  expect(curvaOpt(12, 10).at(-1)).toBe(10);
  expect(curvaOpt(12, 10)[1]).toBe(10);
});

test("seasons from a seed are short, long and in between, and repeat", () => {
  const [a, b, c] = temporadas(7);
  expect(a).toBeLessThan(7);
  expect(b).toBeGreaterThan(14);
  expect(c).toBeGreaterThan(6);
  expect(temporadas(7)).toEqual(temporadas(7));
});

test("a season hides its end until it is over, and then measures you", () => {
  const dias = [4, 20, 12];
  const inicio = trazarTemporadas(dias, []);
  expect(inicio).toHaveLength(1);
  expect(inicio[0]!.niebla).toBe(true);
  expect(inicio[0]!.opt).toBeUndefined();
  expect(inicio[0]!.pregunta?.opciones).toEqual([ALQUILAR, COMPRAR]);

  const decisiones: Decision[] = ["a", "a", "c"];
  const pasos = trazarTemporadas(dias, decisiones);
  const revela = pasos.find((p) => p.fase === "revela")!;
  expect(revela.niebla).toBe(false);
  expect(revela.ultimo).toBe(4);
  expect(revela.tuya.at(-1)).toBe(12);
  expect(revela.opt!.at(-1)).toBe(4);
  expect(revela.filas[0]!.razon).toBe("3");
  expect(pasos.at(-1)!.pregunta).toBeDefined();
  expect(pasos.at(-1)!.temporada).toBe(2);
});

test("renting until the season ends never asks past its last day", () => {
  const pasos = trazarTemporadas([2, 20, 12], ["a", "a"]);
  expect(pasos.map((p) => p.fase)).toEqual([
    "decide",
    "decide",
    "revela",
    "decide",
  ]);
  expect(pasos[2]!.filas[0]!.razon).toBe("1");
});

test("three seasons played end on the worst of them", () => {
  const pasos = trazarTemporadas([1, 2, 1], ["c", "a", "a", "a"]);
  expect(pasos.at(-1)!.fase).toBe("fin");
  expect(pasos.at(-1)!.texto).toContain("10 veces");
});

test("the rule's walk holds a question before its worst day", () => {
  const pasos = trazarRegla();
  const pregunta = pasos.find((p) => p.pregunta)!;
  expect(pregunta.hoy).toBe(9);
  expect(pregunta.pregunta!.respuesta).toBe("19");
  expect(pasos.at(-1)!.texto).toContain("1,9");
  expect(trazarRegla(17).some((p) => p.hoy === 17)).toBe(true);
});

test("the adversary's walk asks before it shows the best day", () => {
  const pasos = trazarPeor(10);
  const i = pasos.findIndex((p) => p.pregunta);
  expect(pasos[i]!.pregunta!.respuesta).toBe("Día 10");
  expect(pasos.slice(0, i + 1).some((p) => p.vistos?.[9] !== null)).toBe(false);
  expect(pasos.at(-1)!.vistos![9]).toBeCloseTo(1.9);
  expect(pasos.at(-1)!.vistos).not.toContain(null);
});

test("the same rule is three other problems with the same numbers", () => {
  const pasos = trazarMismos(10);
  expect(pasos).toHaveLength(3);
  for (const p of pasos) expect(p.tuya.at(-1)).toBe(19);
  expect(new Set(pasos.map((p) => p.vestido?.ejeX)).size).toBe(3);
});

test("LRU on the lesson's sequence: 7 misses, and these evictions", () => {
  const t = simular(EJEMPLO, 3, "lru");
  expect(fallos(t)).toBe(7);
  expect(t.flatMap((x) => (x.acierto ? [x.pos] : []))).toEqual([3, 8]);
  expect(t.map((x) => x.sale ?? "")).toEqual([
    "",
    "",
    "",
    "",
    "B",
    "C",
    "A",
    "D",
    "",
  ]);
  expect(t[3]!.cache).toEqual(["B", "C", "A"]);
  expect(t.at(-1)!.cache).toEqual(["E", "A", "B"]);
});

test("FIFO also makes 7, at other moments", () => {
  const t = simular(EJEMPLO, 3, "fifo");
  expect(fallos(t)).toBe(7);
  expect(t.flatMap((x) => (x.acierto ? [x.pos] : []))).toEqual([3, 5]);
});

test("Bélády makes 5, evicting what the lesson says", () => {
  const t = simular(EJEMPLO, 3, "belady");
  expect(fallos(t)).toBe(5);
  expect(t[4]!.sale).toBe("C");
  expect(t[6]!.sale).toBe("D");
  expect(t.at(-1)!.cache).toEqual(["A", "B", "E"]);
  expect(proximoUso(EJEMPLO, 4, "A")).toBe(3);
  expect(proximoUso(EJEMPLO, 4, "B")).toBe(1);
  expect(proximoUso(EJEMPLO, 4, "C")).toBe(Infinity);
});

test("Bélády is the best any plan can do", () => {
  for (let semilla = 1; semilla <= 60; semilla += 1) {
    const seq = alAzar(semilla, 10, 5);
    for (const k of [2, 3])
      expect(fallos(simular(seq, k, "belady"))).toBe(optimoAFuerza(seq, k));
  }
});

test("the circle of k + 1 pages: 12 of 12 for LRU, 6 for Bélády", () => {
  expect(fallos(simular(CIRCULO, 3, "lru"))).toBe(12);
  expect(fallos(simular(CIRCULO, 3, "belady"))).toBe(6);
});

test("the lesson's walks count what the lesson counts", () => {
  const lru = trazarPolitica(EJEMPLO, 3, "lru");
  expect(lru.at(-1)!.filas[0]!.fallos).toBe(7);
  const p = lru.find((x) => x.pregunta)!;
  expect(p.pregunta!.respuesta).toBe("B");
  expect(p.filas[0]!.paginas).toEqual(["B", "C", "A"]);

  const fifo = trazarPolitica(EJEMPLO, 3, "fifo");
  expect(fifo.at(-1)!.filas.map((f) => f.fallos)).toEqual([7, 7]);
  expect(fifo.find((x) => x.pregunta)!.pregunta!.respuesta).toBe("A");

  const belady = trazarPolitica(EJEMPLO, 3, "belady");
  expect(belady.at(-1)!.filas[0]!.fallos).toBe(5);
  const q = belady.find((x) => x.pregunta)!;
  expect(q.pregunta!.respuesta).toBe("C");
  expect(q.filas[0]!.notas).toEqual({ A: "en 3", B: "en 1", C: "nunca" });
});

test("you are the cache: the future stays hidden until the end", () => {
  const inicio = trazarJuegoCache(EJEMPLO, 3, []);
  const p = inicio.at(-1)!;
  expect(p.pos).toBe(4);
  expect(p.cinta.slice(5).every((x) => x === undefined)).toBe(true);
  expect(p.pregunta!.opciones).toEqual(["Sacar A", "Sacar B", "Sacar C"]);
  expect(p.filas).toHaveLength(1);

  const fin = trazarJuegoCache(EJEMPLO, 3, ["C", "D"]).at(-1)!;
  expect(fin.fase).toBe("revela");
  expect(fin.cinta).toEqual(EJEMPLO);
  expect(fin.filas.map((f) => f.fallos)).toEqual([5, 5]);
});

test("whatever you evict, the adversary makes you miss every time", () => {
  for (let intento = 0; intento < 30; intento += 1) {
    const d = dados(intento + 1);
    const decisiones: string[] = [];
    let pasos = trazarAdversarioCache(3, decisiones, false);
    while (pasos.at(-1)!.pregunta) {
      const cache = pasos.at(-1)!.filas[0]!.paginas;
      decisiones.push(cache[d(cache.length)]!);
      pasos = trazarAdversarioCache(3, decisiones, false);
    }
    const final = pasos.at(-1)!;
    expect(final.filas[0]!.fallos).toBe(12);
    expect(final.filas[1]!.fallos).toBeLessThanOrEqual(6);
    expect(final.datos.some((x) => x.valor.startsWith("≥ 3"))).toBe(true);
  }
});

test("the adversary against LRU writes the lesson's circle", () => {
  const final = trazarAdversarioCache(3, [], true).at(-1)!;
  expect(final.cinta).toEqual(CIRCULO);
  expect(final.filas.map((f) => f.fallos)).toEqual([12, 6]);
});

test("the exchange never adds a miss, whatever the sequence", () => {
  const vistos = new Set<number>();
  for (let semilla = 1; semilla <= 400; semilla += 1) {
    const seq = alAzar(semilla, 14, 5);
    for (const k of [2, 3]) {
      const planes = intercambiar(seq, k);
      if (!planes) continue;
      vistos.add(1);
      let o = 0;
      let c = 0;
      planes.original.forEach((t, i) => {
        o += t.acierto ? 0 : 1;
        c += planes.cambiado[i]!.acierto ? 0 : 1;
        expect(c).toBeLessThanOrEqual(o);
      });
    }
  }
  expect(vistos.size).toBe(1);
});

test("the exchange on the lesson's sequence saves one miss", () => {
  const planes = intercambiar(EJEMPLO, 3)!;
  expect(planes.q).toBe("B");
  expect(planes.p).toBe("C");
  expect(fallos(planes.original)).toBe(6);
  expect(fallos(planes.cambiado)).toBe(5);
  const pasos = trazarIntercambio(EJEMPLO, 3);
  expect(pasos.find((p) => p.pregunta)!.pregunta!.respuesta).toBe(
    "Solo el original",
  );
  expect(trazarIntercambio("A B A B".split(" "), 3)).toEqual([]);
});

test("the farthest page is the one Bélády names", () => {
  expect(elegirBelady(EJEMPLO, 4, ["A", "B", "C"])).toBe("C");
});

test("phases cut where the lesson cuts", () => {
  expect(cortarFases(EJEMPLO, 3)).toEqual([
    { ini: 0, fin: 4 },
    { ini: 4, fin: 7 },
    { ini: 7, fin: 9 },
  ]);
  const pasos = trazarCorte(EJEMPLO, 3);
  const p = pasos.find((x) => x.pregunta)!;
  expect(p.pos).toBe(4);
  expect(p.pregunta!.respuesta).toBe("Empieza otra");
});

test("LRU never misses more than k in a phase, nor evicts what the phase used", () => {
  for (let semilla = 1; semilla <= 200; semilla += 1) {
    const seq = alAzar(semilla, 12, 6);
    for (const k of [2, 3, 4]) {
      const t = simular(seq, k, "lru");
      for (const { ini, fin } of cortarFases(seq, k)) {
        const tramo = t.slice(ini, fin);
        expect(fallos(tramo)).toBeLessThanOrEqual(k);
        const usadas = new Set<string>();
        for (const x of tramo) {
          usadas.add(x.pagina);
          if (x.sale) expect(usadas.has(x.sale)).toBe(false);
        }
      }
    }
  }
});

test("Bélády misses at least once in each shifted stretch", () => {
  for (let semilla = 1; semilla <= 200; semilla += 1) {
    const seq = alAzar(semilla, 12, 6);
    for (const k of [2, 3, 4]) {
      const fases = cortarFases(seq, k);
      const opt = simular(seq, k, "belady");
      const lru = fallos(simular(seq, k, "lru"));
      for (let j = 0; j + 1 < fases.length; j += 1) {
        const tramo = opt.slice(fases[j]!.ini + 1, fases[j + 1]!.ini + 1);
        expect(fallos(tramo)).toBeGreaterThanOrEqual(1);
      }
      expect(lru).toBeLessThanOrEqual(k * fallos(opt) + k);
    }
  }
});

test("the walks over phases stand on the lesson's numbers", () => {
  const lru = trazarFasesLru(EJEMPLO, 3);
  expect(lru.at(-1)!.tramos.map((t) => t.nota)).toEqual([
    "3 de 3",
    "3 de 3",
    "1 de 3",
  ]);
  const opt = trazarTramosOpt(EJEMPLO, 3);
  expect(opt.at(-1)!.corridos.map((t) => t.nota)).toEqual(["3 ✕", "1 ✕"]);
  expect(trazarTramosOpt("A B A B".split(" "), 3)).toEqual([]);
});

test("reading a request list", () => {
  expect(leerPeticiones("3; a b c")).toEqual({
    ok: true,
    k: 3,
    secuencia: ["A", "B", "C"],
  });
  expect(leerPeticiones("2; ABCA")).toMatchObject({
    ok: true,
    secuencia: ["A", "B", "C", "A"],
  });
  expect(leerPeticiones("9; A B C")).toMatchObject({ ok: false });
  expect(leerPeticiones("A B C")).toMatchObject({ ok: false });
  expect(leerPeticiones("3; A 7 C")).toMatchObject({ ok: false });
  expect(leerPeticiones("3; A")).toMatchObject({ ok: false });
});

test("LRU falls off a cliff one page past its size", () => {
  const pasos = trazarCirculo(8);
  const final = pasos.at(-1)!;
  const lru = final.series[0]!.valores;
  const i = final.marcas.indexOf(9);
  expect(lru[i - 1]).toBeLessThan(5);
  expect(lru[i]).toBe(100);
  const razon = Number(
    final.datos
      .find((d) => d.nombre.startsWith("Razón"))!
      .valor.replace(",", "."),
  );
  expect(razon).toBeGreaterThan(6);
  expect(razon).toBeLessThanOrEqual(8.5);
});

test("with locality the measured ratio stays far below k", () => {
  for (const semilla of [7, 11, 42]) {
    const final = trazarLocalidad(semilla).at(-1)!;
    const [lru, , opt] = final.series;
    final.marcas.forEach((k, i) => {
      const razon = lru!.valores[i]! / opt!.valores[i]!;
      expect(razon).toBeGreaterThanOrEqual(1);
      if (Number(k) >= 16) expect(razon).toBeLessThan(Number(k) / 4);
    });
  }
});

test("the policy fitted to last week wins last week and loses on Monday", () => {
  for (const semilla of [7, 11, 42]) {
    const final = trazarTraza(semilla).at(-1)!;
    const [ajustada, lru] = final.series;
    expect(ajustada!.valores[0]!).toBeLessThan(lru!.valores[0]!);
    expect(ajustada!.valores[1]!).toBeGreaterThan(lru!.valores[1]! * 1.3);
  }
});

test("coins the adversary cannot see lower the ratio", () => {
  for (const semilla of [7, 42]) {
    const final = trazarAzar(semilla).at(-1)!;
    const [lru, azar] = final.series;
    const k = final.marcas.length - 1;
    expect(lru!.valores[k]!).toBeGreaterThan(25);
    expect(azar!.valores[k]!).toBeLessThan(8);
  }
});
