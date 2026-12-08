import { expect, test } from "bun:test";
import {
  CELDAS,
  compararAmbos,
  compararMayor,
  compararSeparado,
  cotaMayorMenor,
  entradaCoherente,
  estadoDe,
  leerBits,
  medirModelo,
  minimoPreguntas,
  peorBinaria,
  peorLineal,
  pesar,
  rematarAdivina,
  repartir,
  responderAdivina,
  sinPerder,
  tableroNuevo,
  trazarAdivina,
  trazarAntes,
  trazarBrecha,
  trazarConsulta,
  trazarCuenta,
  trazarEstrategia,
  trazarHojas,
  trazarModelo,
  trazarOrdenar,
  trazarParejas,
  trazarPesadas,
  trazarTorneo,
  unidadesDe,
  type Tablero,
} from "./cotas-inferiores";

test("counting answers gives the numbers of the text", () => {
  expect(minimoPreguntas(9, 3)).toBe(2);
  expect(minimoPreguntas(80, 3)).toBe(4);
  expect(minimoPreguntas(4, 2)).toBe(2);
  expect(minimoPreguntas(5, 2)).toBe(3);
  expect(trazarOrdenar(10).at(-1)!.q).toBe(22);
});

test("binary search reaches the bound for every size, measured", () => {
  for (let n = 1; n <= 300; n += 1)
    expect(peorBinaria(n)).toBe(minimoPreguntas(n + 1, 2));
  expect(peorLineal(1000)).toBe(1000);
  const fin = trazarBrecha(1000).at(-1)!;
  expect([fin.lineal, fin.binaria, fin.cota]).toEqual([1000, 10, 10]);
});

test("a step with a question does not show its answer", () => {
  const brecha = trazarBrecha(1000).find((p) => p.pregunta)!;
  expect(brecha.cota).toBeUndefined();
  const hojas = trazarHojas(5, 2).find((p) => p.pregunta)!;
  expect(hojas.q).toBe(0);
  expect(hojas.pregunta!.respuesta).toBe("3");
  const ejemplo = trazarAdivina(16, [3, 7, 11, 9, 8], [1]).find(
    (p) => p.pregunta,
  )!;
  expect(ejemplo.respuesta).toBeUndefined();
  expect(ejemplo.hi - ejemplo.lo + 1).toBe(12);
});

test("every outcome lands on one leaf, and two share one only when they must", () => {
  expect(repartir(4, 4)).toEqual([1, 1, 1, 1]);
  expect(repartir(5, 4).reduce((s, x) => s + x, 0)).toBe(5);
  for (let R = 2; R <= 27; R += 1)
    for (const k of [2, 3]) {
      const pasos = trazarHojas(R, k);
      const fin = pasos.at(-1)!;
      expect(fin.q).toBe(minimoPreguntas(R, k));
      expect(fin.choques).toBe(0);
      expect(pasos.at(-2)!.choques).toBeGreaterThan(0);
    }
});

test("each hidden number has its own history in the tree", () => {
  const historias = [0, 1, 2, 3].map((x) =>
    trazarConsulta(x).at(-1)!.camino.join(" "),
  );
  expect(new Set(historias).size).toBe(4);
  expect(trazarConsulta(2).at(-1)!.q).toBe(2);
  expect(trazarConsulta(0)[1]!.m).toBe(1);
});

test("the worked example of the guessing game, row by row", () => {
  const filas = trazarAdivina(16, [3, 7, 11, 9, 8])
    .filter((p) => p.fase === "responde")
    .map((p) => [p.si, p.no, p.respuesta, p.lo, p.hi]);
  expect(filas).toEqual([
    [4, 12, "no", 4, 15],
    [4, 8, "no", 8, 15],
    [4, 4, "sí", 8, 11],
    [2, 2, "sí", 8, 9],
    [1, 1, "sí", 8, 8],
  ]);
});

test("the guessing adversary forces ⌈log₂ n⌉ against every strategy", () => {
  const memo = new Map<number, number>();
  const juego = (lo: number, hi: number): number => {
    if (lo === hi) return 0;
    const visto = memo.get(hi - lo);
    if (visto !== undefined) return visto;
    let mejor = Infinity;
    for (let m = lo; m < hi; m += 1) {
      const r = responderAdivina(lo, hi, m);
      mejor = Math.min(mejor, 1 + juego(r.lo, r.hi));
    }
    memo.set(hi - lo, mejor);
    return mejor;
  };
  for (let n = 2; n <= 16; n += 1)
    expect(juego(0, n - 1)).toBe(minimoPreguntas(n, 2));
  expect(trazarEstrategia(16, "mitad").at(-1)!.q).toBe(4);
  expect(trazarEstrategia(16, "saltos").at(-1)!.q).toBe(5);
  expect(trazarEstrategia(16, "uno").at(-1)!.q).toBe(15);
  expect(trazarEstrategia(32, "mitad").at(-1)!.q).toBe(5);
});

test("at least half stay alive after each answer", () => {
  let [lo, hi] = [0, 63];
  for (const m of [5, 40, 12, 33, 20]) {
    const vivos = hi - lo + 1;
    const r = responderAdivina(lo, hi, m);
    expect((r.hi - r.lo + 1) * 2).toBeGreaterThanOrEqual(vivos);
    [lo, hi] = [r.lo, r.hi];
  }
});

test("answering early loses to a candidate still alive", () => {
  expect(rematarAdivina(8, 9, 8)).toBe(9);
  expect(rematarAdivina(8, 9, 9)).toBe(8);
  expect(rematarAdivina(8, 8, 8)).toBeUndefined();
});

test("the bits adversary beats any answer with a position left unread", () => {
  const noHay = leerBits(4, [0, 2], false);
  expect(noHay.acierta).toBe(false);
  expect(noHay.entrada).toEqual([0, 1, 0, 0]);
  const hay = leerBits(4, [0, 2], true);
  expect(hay.acierta).toBe(false);
  expect(hay.entrada).toEqual([0, 0, 0, 0]);
  expect(leerBits(4, [0, 1, 2, 3], false).acierta).toBe(true);
});

test("the coin game is forced to ⌈log₃ n⌉, and no strategy does better", () => {
  const memo = new Map<string, number>();
  const juego = (vivas: number, ligeras: number): number => {
    if (vivas === 1) return 0;
    const clave = `${vivas},${ligeras}`;
    const visto = memo.get(clave);
    if (visto !== undefined) return visto;
    memo.set(clave, Infinity);
    let mejor = Infinity;
    for (let a = 0; a <= vivas; a += 1)
      for (let b = 0; a + b <= vivas && b <= a; b += 1) {
        if (a - b > ligeras || a + b === 0) continue;
        const resto = vivas - a - b;
        const peor = Math.max(a, b, resto);
        if (peor === vivas) continue;
        mejor = Math.min(mejor, 1 + juego(peor, ligeras + vivas - peor));
      }
    memo.set(clave, mejor);
    return mejor;
  };
  for (let n = 2; n <= 27; n += 1)
    expect(juego(n, 0)).toBe(minimoPreguntas(n, 3));
});

test("the scale keeps the largest group, and a real coin decides when there is one", () => {
  const todas = [0, 1, 2, 3, 4, 5, 6, 7, 8];
  const r = pesar(todas, [0, 1, 2, 3], [4, 5, 6, 7]);
  expect(r.lado).toBe("izquierda");
  expect(r.vivas).toEqual([0, 1, 2, 3]);
  expect(pesar(todas, [0], [1]).lado).toBe("iguales");
  expect(pesar(todas, [0, 1, 2], [3, 4, 5], 4).lado).toBe("derecha");
});

test("the recipe finds any coin within the bound", () => {
  for (let n = 2; n <= 27; n += 1)
    for (let x = 0; x < n; x += 1) {
      const fin = trazarPesadas(n, x).at(-1)!;
      expect(fin.vivas).toEqual([x]);
      expect(fin.q).toBeLessThanOrEqual(minimoPreguntas(n, 3));
    }
});

const jugarAlAzar = (
  n: number,
  semilla: number,
  jugar: (t: Tablero, a: number, b: number) => Tablero,
  acabo: (t: Tablero) => boolean,
) => {
  let s = semilla;
  const azar = (m: number) => {
    s = (s * 48271) % 2147483647;
    return s % m;
  };
  let t = tableroNuevo(n);
  while (!acabo(t)) {
    const a = azar(n);
    const b = (a + 1 + azar(n - 1)) % n;
    t = jugar(t, a, b);
  }
  return t;
};

test("the largest needs n − 1 comparisons, whoever plays", () => {
  for (let semilla = 1; semilla <= 300; semilla += 1) {
    const n = 2 + (semilla % 9);
    const t = jugarAlAzar(
      n,
      semilla,
      (x, a, b) => compararMayor(x, a, b).tablero,
      (x) => sinPerder(x).length === 1,
    );
    expect(t.comparaciones).toBeGreaterThanOrEqual(n - 1);
    const entrada = entradaCoherente(t);
    expect(entrada[sinPerder(t)[0]!]).toBe(n);
  }
});

test("the obvious loop makes one loser per comparison", () => {
  for (const a of [
    [4, 9, 2, 7, 5, 8],
    [1, 2],
    [9, 7, 5, 3, 1],
  ]) {
    const pasos = trazarTorneo(a);
    const fin = pasos.at(-1)!;
    expect(fin.total).toBe(a.length - 1);
    expect(fin.perdio.filter(Boolean).length).toBe(a.length - 1);
    expect(a[fin.perdio.indexOf(false)]).toBe(Math.max(...a));
    for (const p of pasos.filter((x) => x.fase === "compara"))
      expect(p.perdio.filter(Boolean).length).toBe(p.total);
  }
});

test("answering too early is beaten by a live candidate, with its reasons", () => {
  const pasos = trazarAntes(16, [3, 7, 11]);
  const fin = pasos.at(-1)!;
  expect([fin.dicho, fin.rival]).toEqual([8, 11]);
  expect(pasos.find((p) => p.pregunta)!.rival).toBeUndefined();
  expect(trazarAntes(16, [7, 3, 1, 0]).at(-1)!.rival).toBeUndefined();
});

test("the adversary of both answers and stays coherent", () => {
  for (let semilla = 1; semilla <= 500; semilla += 1) {
    const n = 2 + (semilla % 9);
    let unidades = 2 * n - 2;
    const dichas: [number, number][] = [];
    const t = jugarAlAzar(
      n,
      semilla,
      (x, a, b) => {
        const j = compararAmbos(x, a, b);
        expect(j.concede).toBeLessThanOrEqual(2);
        if (j.concede === 2) expect(j.estados).toEqual(["N", "N"]);
        unidades -= j.concede;
        expect(unidadesDe(j.tablero)).toBe(unidades);
        dichas.push([j.ganador, j.perdedor]);
        return j.tablero;
      },
      (x) => unidadesDe(x) === 0,
    );
    expect(t.comparaciones).toBeGreaterThanOrEqual(cotaMayorMenor(n));
    const entrada = entradaCoherente(t);
    for (const [g, p] of dichas)
      expect(entrada[g]!).toBeGreaterThan(entrada[p]!);
    expect(new Set(entrada).size).toBe(n);
  }
});

test("no strategy beats the bound of both on small inputs", () => {
  const juego = (t: Tablero, n: number, memo: Map<string, number>): number => {
    if (unidadesDe(t) === 0) return 0;
    const clave = t.supera.map((f) => f.map(Number).join("")).join("|");
    const visto = memo.get(clave);
    if (visto !== undefined) return visto;
    let mejor = Infinity;
    for (let a = 0; a < n; a += 1)
      for (let b = a + 1; b < n; b += 1) {
        const j = compararAmbos(t, a, b);
        if (j.concede === 0) continue;
        mejor = Math.min(mejor, 1 + juego(j.tablero, n, memo));
      }
    memo.set(clave, mejor);
    return mejor;
  };
  for (const n of [2, 3, 4, 5])
    expect(juego(tableroNuevo(n), n, new Map())).toBe(cotaMayorMenor(n));
});

test("the grid of the rule says what the rule does", () => {
  const conEstados = (): Tablero => {
    let t = tableroNuevo(5);
    t = compararAmbos(t, 0, 1).tablero;
    t = compararAmbos(t, 2, 3).tablero;
    t = compararAmbos(t, 3, 0).tablero;
    return t;
  };
  const t = conEstados();
  expect(estadoDe(t, 4)).toBe("N");
  for (let a = 0; a < 5; a += 1)
    for (let b = 0; b < 5; b += 1) {
      if (a === b) continue;
      const j = compararAmbos(t, a, b);
      const [x, y] = j.estados;
      const celda = CELDAS[x]![y]!;
      expect(j.concede).toBeLessThanOrEqual(celda.concede);
    }
});

test("the worked example of the pairs, row by row", () => {
  const pasos = trazarParejas([3, 7, 1, 8, 5, 2]);
  const fin = pasos.at(-1)!;
  expect([fin.mayor, fin.menor, fin.total]).toEqual([8, 1, 7]);
  expect(fin.separado).toBe(9);
  expect(compararSeparado([3, 7, 1, 8, 5, 2])).toBe(9);
  const cortes = pasos.filter((p) => p.fase === "cierra").map((p) => p.total);
  expect(cortes).toEqual([1, 4, 7]);
});

test("pairs stay on the bound for any length, odd or even", () => {
  expect(cotaMayorMenor(100)).toBe(148);
  for (let n = 1; n <= 12; n += 1) {
    const a = Array.from({ length: n }, (_, i) => ((i * 7 + 3) % 13) - 4);
    const fin = trazarParejas(a).at(-1)!;
    expect(fin.total).toBe(cotaMayorMenor(n));
    expect(fin.mayor).toBe(Math.max(...a));
    expect(fin.menor).toBe(Math.min(...a));
    if (n >= 2) expect(compararSeparado(a)).toBe(2 * n - 3);
  }
});

test("pairs against the adversary spend the units exactly", () => {
  for (let n = 2; n <= 12; n += 1) {
    const pasos = trazarCuenta(n);
    const fin = pasos.at(-1)!;
    expect(fin.tablero.comparaciones).toBe(cotaMayorMenor(n));
    expect(unidadesDe(fin.tablero)).toBe(0);
    expect(fin.dobles).toBe(Math.floor(n / 2));
  }
});

test("sorting by comparisons stays above its bound and counting does not compare", () => {
  const m = medirModelo(7);
  expect(m.cota).toBe(13);
  expect(m.merge).toBe(14);
  expect(m.heap).toBeGreaterThan(m.merge);
  expect(m.conteoComparaciones).toBe(0);
  expect(m.conteoOperaciones).toBe(14);
  for (let n = 2; n <= 6; n += 1) {
    const x = medirModelo(n);
    expect(x.merge).toBeGreaterThanOrEqual(x.cota);
    expect(x.heap).toBeGreaterThanOrEqual(x.cota);
  }
  expect(trazarModelo(7).at(-1)!.vistos).toBe(4);
});
