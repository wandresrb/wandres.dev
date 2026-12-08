import { expect, test } from "bun:test";
import {
  caminosHasta,
  contarEscalera,
  fotoMapa,
  leerMonedas,
  leerPalabras,
  mapaArbol,
  mapaEscalera,
  mapaMerge,
  mapaMonedas,
  mapaSubsecuencia,
  minimoConVentana,
  palindromoDosFilas,
  rellenarCelda,
  resolverPalindromo,
  trazarContar,
  trazarCrece,
  trazarEscaleraTabla,
  trazarLlamadas,
  trazarMapa,
  trazarMonedasTabla,
  trazarPalindromo,
  trazarUltimo,
  trazarVentana,
  trazarVuelta,
} from "./programacion-dinamica";

test("the stairs give the numbers of the lesson, measured with a counter", () => {
  const filas = [5, 10, 20, 30].map((n) => {
    const m = contarEscalera(n, false);
    return [m.resultado, m.llamadas];
  });
  expect(filas).toEqual([
    [8, 15],
    [89, 177],
    [10946, 21891],
    [1346269, 2692537],
  ]);
  expect(contarEscalera(30, true).llamadas).toBe(59);
  expect(contarEscalera(30, true).resultado).toBe(1346269);
  expect(contarEscalera(7, false).llamadas).toBe(41);
  expect(contarEscalera(7, true).llamadas).toBe(13);
  expect(contarEscalera(5, false).distintos).toBe(6);
});

test("the ways are really listed, and split by their last hop", () => {
  expect(caminosHasta(3)).toEqual([
    [1, 1, 1],
    [1, 2],
    [2, 1],
  ]);
  for (let n = 2; n <= 8; n++) {
    const todos = caminosHasta(n);
    expect(todos.length).toBe(contarEscalera(n, false).resultado);
    expect(todos.filter((c) => c.at(-1) === 1).length).toBe(
      caminosHasta(n - 1).length,
    );
    expect(todos.filter((c) => c.at(-1) === 2).length).toBe(
      caminosHasta(n - 2).length,
    );
    for (const c of todos) expect(c.reduce((a, b) => a + b, 0)).toBe(n);
  }
});

test("walking the ways writes each one down once", () => {
  const pasos = trazarContar(4);
  const final = pasos.at(-1)!;
  expect(final.hallados).toEqual(caminosHasta(4));
  expect(pasos.every((p) => p.peldano <= 4)).toBe(true);
  for (const p of pasos)
    expect(p.camino.reduce((a, b) => a + b, 0)).toBe(p.peldano);
});

test("the last hop holds a question that does not show its answer", () => {
  const pasos = trazarUltimo(5);
  const k = pasos.findIndex((p) => p.pregunta);
  expect(pasos[k]!.pregunta!.respuesta).toBe("3");
  expect(pasos[k]!.pregunta!.opciones).toContain("3");
  expect(pasos[k]!.desde2).toEqual([]);
  expect(pasos[k + 1]!.desde2!.length).toBe(3);
  expect(pasos.at(-1)!.rotulos[5]).toBe(8);
  expect(pasos[k]!.rotulos[5]).toBeUndefined();
});

test("every call lands on its rung, and memory stops the repeats", () => {
  const sin = trazarLlamadas(5, false);
  const final = sin.at(-1)!;
  expect(final.llamadas).toBe(15);
  expect(final.veces).toEqual([3, 5, 3, 2, 1, 1]);
  expect(final.veces.reduce((a, b) => a + b, 0)).toBe(15);

  const con = trazarLlamadas(5, true).at(-1)!;
  expect(con.llamadas).toBe(contarEscalera(5, true).llamadas);
  expect(con.notas).toEqual([undefined, undefined, 2, 3, 5, 8]);
  expect(con.lecturas.reduce((a, b) => a + b, 0)).toBe(2);
});

test("the question on a repeat answers with the real count of calls", () => {
  const sin = trazarLlamadas(5, false).find((p) => p.pregunta)!;
  expect(sin.pregunta!.respuesta).toBe("3");
  expect(sin.peldano).toBe(2);
  const con = trazarLlamadas(5, true).find((p) => p.pregunta)!;
  expect(con.pregunta!.respuesta).toBe("1");
});

test("the chart's marks are measured runs and the question holds the next one", () => {
  const pasos = trazarCrece("crece");
  const ultimo = pasos.at(-1)!;
  expect(ultimo.sin[3]).toBe(21891);
  expect(ultimo.sin.at(-1)).toBe(2692537);
  expect(ultimo.distintos.at(-1)).toBe(31);
  const q = pasos.find((p) => p.pregunta)!;
  expect(q.pregunta!.respuesta).toBe(q.pregunta!.opciones[1]!);
  expect(q.hasta).toBe(3);
  const g = trazarCrece("guardado");
  expect(g.at(-1)!.con.at(-1)).toBe(59);
});

test("the tree and merge sort never repeat, the stairs and the coins do", () => {
  const arbol = mapaArbol(4);
  expect(arbol.llamadas).toBe(15);
  expect(arbol.distintos).toBe(15);
  const merge = mapaMerge(8);
  expect(merge.llamadas).toBe(merge.distintos);
  const esc = mapaEscalera(5);
  expect(esc.llamadas).toBe(15);
  expect(esc.distintos).toBe(6);
});

test("the coins give the numbers of the lesson", () => {
  const sin = mapaMonedas(10, [1, 3, 4], false);
  expect(sin.resultado).toBe(8);
  expect(sin.llamadas).toBe(87);
  expect(sin.distintos).toBe(35);
  const con = mapaMonedas(10, [1, 3, 4], true);
  expect(con.resultado).toBe(8);
  expect(con.llamadas).toBe(41);
  expect(con.distintos).toBe(35);
  expect(con.golpes.filter((g) => g.tipo === "consulta").length).toBe(6);
  const otro = mapaMonedas(11, [1, 2, 5], false);
  expect(otro.llamadas).toBe(125);
  expect(otro.distintos).toBe(38);
});

test("a key that forgets j gives an impossible answer", () => {
  const bien = mapaSubsecuencia("abcb", "bdcab", "ij");
  const mal = mapaSubsecuencia("abcb", "bdcab", "i");
  expect(bien.resultado).toBe(3);
  expect(mal.resultado).toBe(4);
  expect(bien.golpes.some((g) => g.mal)).toBe(false);
  const primera = mal.golpes.find((g) => g.mal)!;
  expect(primera.id).toBe("1,1");
  expect(primera.leido).toBe(3);
  expect(primera.real).toBe(2);
});

test("the wrong key stops on its first wrong read", () => {
  const mapa = mapaSubsecuencia("abcb", "bdcab", "i");
  const pasos = trazarMapa(mapa);
  const q = pasos.find((p) => p.pregunta)!;
  expect(q.pregunta!.respuesta).toBe("No");
  expect(pasos.length).toBeLessThanOrEqual(16);
  expect(pasos.at(-1)!.hechos).toBe(mapa.golpes.length);
  const foto = fotoMapa(mapa, q.hechos);
  expect(foto.celdas.get("1,1")?.mal).toBe(true);
});

test("a map walks in few steps and its counts add up", () => {
  const mapa = mapaMonedas(10, [1, 3, 4], false);
  const pasos = trazarMapa(mapa);
  expect(pasos.length).toBeLessThanOrEqual(16);
  const foto = fotoMapa(mapa, pasos.at(-1)!.hechos);
  const total = [...foto.celdas.values()].reduce((a, c) => a + c.veces, 0);
  expect(total).toBe(87);
  expect(foto.celdas.size).toBe(35);
  const q = trazarMapa(mapaArbol(4)).find((p) => p.pregunta)!;
  expect(q.pregunta!.respuesta).toBe("No");
  expect(
    trazarMapa(mapaEscalera(5)).find((p) => p.pregunta)!.pregunta!.respuesta,
  ).toBe("Sí");
});

test("the stairs table is the lesson's strip", () => {
  const final = trazarEscaleraTabla(6, true).at(-1)!;
  expect(final.t).toEqual([1, 1, 2, 3, 5, 8, 13]);
  const sinBase = trazarEscaleraTabla(6, false).at(-1)!;
  expect(sinBase.t).toEqual([0, 0, 0, 0, 0, 0, 0]);
});

test("each cell reads only cells already filled", () => {
  for (const pasos of [
    trazarEscaleraTabla(9, true),
    trazarMonedasTabla(11, [1, 3, 5], true),
  ])
    for (const p of pasos)
      for (const l of p.lecturas) expect(p.t[l.desde]).not.toBeUndefined();
});

test("the coins table is the lesson's, with t[8] worked out", () => {
  const pasos = trazarMonedasTabla(11, [1, 3, 5], true);
  expect(pasos.at(-1)!.t).toEqual([0, 1, 2, 1, 2, 1, 2, 3, 2, 3, 2, 3]);
  const ocho = pasos.filter((p) => p.a === 8).at(-1)!;
  expect(ocho.lecturas.map((l) => [l.moneda, l.valor])).toEqual([
    [1, 3],
    [3, 1],
    [5, 1],
  ]);
  const q = pasos.find((p) => p.pregunta)!;
  expect(q.t[q.a!]).toBeUndefined();
  expect(q.pregunta!.respuesta).toBe(String(pasos.at(-1)!.t[q.a!]));
});

test("no base case leaves the whole table at infinity", () => {
  const t = trazarMonedasTabla(11, [1, 3, 5], false).at(-1)!.t;
  expect(t.every((v) => v === Infinity)).toBe(true);
});

test("an amount that cannot be paid stays at infinity", () => {
  const t = trazarMonedasTabla(7, [2, 4], true).at(-1)!.t;
  expect(t[7]).toBe(Infinity);
  expect(t[6]).toBe(2);
});

test("the last cells are enough, for any coins", () => {
  for (const [c, monedas] of [
    [11, [1, 3, 5]],
    [13, [1, 4, 6]],
    [15, [2, 7]],
    [10, [1]],
  ] as const) {
    const lleno = trazarMonedasTabla(c, monedas, true).at(-1)!.t[c];
    expect(minimoConVentana(c, monedas)).toBe(lleno!);
  }
  const pasos = trazarVentana(11, [1, 3, 5]);
  expect(pasos.at(-1)!.vivas).toEqual([7, 11]);
  expect(pasos.every((p) => p.vivas![1] - p.vivas![0] + 1 <= 5)).toBe(true);
  for (const p of pasos)
    for (const l of p.lecturas) {
      expect(l.desde).toBeGreaterThanOrEqual(p.vivas![0] - 1);
    }
});

test("walking back gives coins that add up to the amount, as few as the table says", () => {
  for (const [c, monedas] of [
    [11, [1, 3, 5]],
    [13, [1, 4, 6]],
  ] as const) {
    const pasos = trazarVuelta(c, monedas);
    const final = pasos.at(-1)!;
    expect(final.usadas!.reduce((a, b) => a + b, 0)).toBe(c);
    expect(final.usadas!.length).toBe(final.t[c]!);
  }
});

test("the coins that cannot pay have no way back", () => {
  expect(trazarVuelta(7, [2, 4]).at(-1)!.usadas).toEqual([]);
});

test("the palindrome table is the lesson's", () => {
  const pasos = trazarPalindromo("bcab", "baja");
  const t = pasos.at(-1)!.t;
  expect(t[0]![3]).toBe(3);
  expect(t[1]![3]).toBe(1);
  expect(t.map((f, i) => f[i])).toEqual([1, 1, 1, 1]);
  const escritas = pasos.filter((p) => p.celda && !p.pregunta);
  expect(escritas.every((p) => p.correcta)).toBe(true);
  expect(pasos.at(-1)!.t[0]![3]).toBe(resolverPalindromo("bcab")[0]![3]);
  expect(resolverPalindromo("banana")[0]![5]).toBe(5);
});

test("filling with i going up reads empty cells and gives a wrong number", () => {
  const pasos = trazarPalindromo("bcab", "sube");
  expect(pasos.at(-1)!.t[0]![3]).toBe(2);
  const vacia = pasos.find((p) => p.lecturas.some((l) => l.vacia))!;
  expect(vacia.celda).toEqual([0, 1]);
  expect(pasos.at(-1)!.buenas).toBeLessThan(10);
});

test("the first cell in the wrong order is wrong only when the word asks it", () => {
  const pasos = trazarPalindromo("aa", "sube");
  expect(pasos.at(-1)!.t[0]![1]).toBe(2);
});

test("the question stands on the last cell and hides it", () => {
  const pasos = trazarPalindromo("bcab", "baja");
  const q = pasos.find((p) => p.pregunta)!;
  expect(q.celda).toEqual([0, 3]);
  expect(q.t[0]![3]).toBeUndefined();
  expect(q.pregunta!.respuesta).toBe("3");
});

test("a cell filled by hand uses what is on the table", () => {
  const s = "bcab";
  const n = s.length;
  const t = Array.from({ length: n }, () =>
    Array<number | undefined>(n).fill(undefined),
  );
  expect(rellenarCelda(s, t, 0, 3).valor).toBe(2);
  expect(rellenarCelda(s, t, 0, 3).vacias).toEqual([[1, 2]]);
  t[1]![2] = 1;
  expect(rellenarCelda(s, t, 0, 3).valor).toBe(3);
  expect(rellenarCelda(s, t, 2, 2).valor).toBe(1);
  expect(rellenarCelda(s, t, 2, 3).vacias).toEqual([
    [3, 3],
    [2, 2],
  ]);
});

test("two rows give the same answer as the whole table", () => {
  for (const s of ["bcab", "banana", "abba", "a", "abcde"])
    expect(palindromoDosFilas(s)).toBe(
      resolverPalindromo(s)[0]![s.length - 1]!,
    );
});

test("the inputs reject what does not fit the stage", () => {
  expect(leerMonedas("11, 1, 3, 5")).toEqual({
    ok: true,
    cantidad: 11,
    monedas: [1, 3, 5],
  });
  expect(leerMonedas("11").ok).toBe(false);
  expect(leerMonedas("99, 1").ok).toBe(false);
  expect(leerMonedas("10, 3, 3").ok).toBe(true);
  expect(leerPalabras("abcb bdcab", 2)).toEqual({
    ok: true,
    palabras: ["abcb", "bdcab"],
  });
  expect(leerPalabras("abc", 2).ok).toBe(false);
  expect(leerPalabras("añadir9", 1).ok).toBe(false);
});
