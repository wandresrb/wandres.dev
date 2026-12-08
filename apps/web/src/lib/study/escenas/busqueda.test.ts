import { expect, test } from "bun:test";
import {
  binariaContando,
  cifra,
  costoAl,
  equilibrio,
  horas,
  leerOperaciones,
  linealContando,
  mapaDe,
  medirConsultas,
  medirCostos,
  medirFlujo,
  medirUnaPorUna,
  ordenarContando,
  peorParaOrdenar,
  reparto,
  serieEquilibrio,
  trazarBisect,
  trazarCamion,
  trazarCarrera,
  trazarCinta,
  trazarConsultas,
  trazarEquilibrio,
  trazarMapa,
  trazarMonotonia,
  trazarPartir,
  trazarPilas,
  trazarPrueba,
  trazarRaiz,
  trazarRegla,
  trazarTira,
  type PasoPrimero,
} from "./busqueda";

const PILAS = [3, 6, 7, 11];
const consultadas = (pasos: readonly PasoPrimero[]) =>
  pasos.at(-1)!.consultas.map(([k]) => k);

test("merge sort sorts and counts its comparisons", () => {
  const a = [5, 2, 9, 2, 7];
  const { orden, comparaciones } = ordenarContando(a);
  expect([...orden].map((i) => a[i])).toEqual([2, 2, 5, 7, 9]);
  expect(comparaciones).toBeGreaterThan(0);
  expect(comparaciones).toBeLessThanOrEqual(7);
});

test("the worst input of merge sort costs what the text says", () => {
  expect(ordenarContando(peorParaOrdenar(300)).comparaciones).toBe(2189);
  expect(ordenarContando(peorParaOrdenar(500)).comparaciones).toBe(3989);
  expect(ordenarContando(peorParaOrdenar(1000)).comparaciones).toBe(8977);
  expect(ordenarContando(peorParaOrdenar(1024)).comparaciones).toBe(9217);
});

test("no permutation of six values costs more than the built worst one", () => {
  const permutar = (v: number[]): number[][] =>
    v.length < 2
      ? [v]
      : v.flatMap((x, i) =>
          permutar([...v.slice(0, i), ...v.slice(i + 1)]).map((r) => [x, ...r]),
        );
  const mayor = Math.max(
    ...permutar([0, 1, 2, 3, 4, 5]).map(
      (p) => ordenarContando(p).comparaciones,
    ),
  );
  expect(ordenarContando(peorParaOrdenar(6)).comparaciones).toBe(mayor);
});

test("searching above every value is the worst case of the binary search", () => {
  for (const n of [2, 7, 8, 300]) {
    const a = Array.from({ length: n }, (_, i) => i * 2);
    const veces = Array.from(
      { length: 2 * n + 1 },
      (_, x) => binariaContando(a, x - 1).comparaciones,
    );
    expect(medirCostos(n).binaria).toBe(Math.max(...veces));
  }
});

test("the costs of 300 pieces are measured, not written down", () => {
  expect(medirCostos(300)).toEqual({
    n: 300,
    ordenar: 2189,
    binaria: 9,
    lineal: 300,
  });
});

test("the break-even table of the text comes out of the run", () => {
  const c = medirCostos(300);
  expect(equilibrio(c)).toBe(8);
  expect(costoAl(c, 1)).toEqual({ lineal: 300, ordenado: 2198 });
  expect(costoAl(c, 7)).toEqual({ lineal: 2100, ordenado: 2252 });
  expect(costoAl(c, 8)).toEqual({ lineal: 2400, ordenado: 2261 });
  expect(costoAl(c, 100)).toEqual({ lineal: 30000, ordenado: 3089 });
  expect(equilibrio(medirCostos(1024))).toBe(10);
  expect(equilibrio(medirCostos(1000000))).toBe(19);
});

test("the walk over the search count stops just before the crossing", () => {
  const pasos = trazarEquilibrio(300);
  const pregunta = pasos.find((p) => p.pregunta)!;
  expect(pregunta.q).toBe(7);
  expect(pregunta.pregunta!.respuesta).toBe("Gana ordenar");
  expect(pasos.map((p) => p.gana).at(0)).toBe("lineal");
  expect(pasos.at(-1)!.q).toBe(100);
  expect(pasos.at(-1)!.marcas).toBe(100);
  const serie = serieEquilibrio(medirCostos(300), 16);
  expect(serie.lineal[7]).toBe(2400);
  expect(serie.ordenado[7]).toBe(2261);
});

test("the break-even point follows log n", () => {
  const pasos = trazarRegla([100, 1000, 10000]);
  for (const p of pasos) {
    expect(Math.abs(p.eq - p.log2)).toBeLessThan(3);
  }
  expect(pasos.at(-1)!.filas).toHaveLength(3);
});

test("halving 300 takes 8 cuts and a last comparison", () => {
  const pasos = trazarPartir(300);
  const ultimo = pasos.at(-1)!;
  expect(ultimo.restos).toEqual([300, 150, 75, 37, 18, 9, 4, 2, 1]);
  expect(ultimo.comparaciones).toBe(9);
  expect(ultimo.fase).toBe("ordenar");
  expect(ultimo.costos.ordenar).toBe(2189);
  expect(pasos[0]!.pregunta?.respuesta).toBe("9");
});

test("the race keeps both counters honest", () => {
  const a = [31, 7, 58, 12, 90, 44, 3, 76];
  const pasos = trazarCarrera(a, 50);
  const fin = pasos.at(-1)!;
  expect(fin.lineal.comparaciones).toBe(8);
  expect(fin.lineal.acabado).toBe(true);
  expect(fin.lineal.hallado).toBe(false);
  expect(fin.pago).toBe(ordenarContando(a).comparaciones);
  expect(fin.binaria.comparaciones).toBeLessThanOrEqual(4);
  const apuesta = pasos.find((p) => p.pregunta)!;
  expect(apuesta.pregunta!.respuesta).toBe("Lineal");
  expect(pasos.filter((p) => p.fase === "busca").length).toBe(8);
});

test("the race sorts its lower row with the same values", () => {
  const a = [9, 4, 4, 1];
  const pasos = trazarCarrera(a, 4);
  const ordena = pasos.find((p) => p.fase === "ordena")!;
  const fila = a
    .map((_, i) => i)
    .sort((x, y) => ordena.lugar[x]! - ordena.lugar[y]!);
  expect(fila.map((i) => a[i])).toEqual([1, 4, 4, 9]);
  expect(pasos.at(-1)!.binaria.hallado).toBe(true);
  expect(pasos.at(-1)!.lineal.hallado).toBe(true);
  expect(pasos[0]!.lugar).toEqual([0, 1, 2, 3]);
});

test("the two ways of keeping the data cost what the text says", () => {
  expect(
    medirFlujo({ n: 500, inserciones: 500, busquedas: 5, inicio: "ordenado" }),
  ).toMatchObject({ conOrden: 375300, sinOrden: 5500, gana: "sin" });
  expect(
    medirFlujo({ n: 500, inserciones: 0, busquedas: 200, inicio: "suelto" }),
  ).toMatchObject({ conOrden: 5789, sinOrden: 100000, gana: "orden" });
  expect(
    medirFlujo({
      n: 1000,
      inserciones: 1000,
      busquedas: 10,
      inicio: "ordenado",
    }).conOrden,
  ).toBe(1500610);
  expect(
    medirFlujo({ n: 1000, inserciones: 0, busquedas: 100, inicio: "suelto" })
      .conOrden,
  ).toBe(9977);
});

test("the map has both winners, and its first stops are the text's cases", () => {
  const mapa = mapaDe("ordenado");
  const ganan = new Set(mapa.flat().map((c) => c.gana));
  expect(ganan).toEqual(new Set(["orden", "sin"]));
  const pasos = trazarMapa();
  expect(pasos[0]!.punto.conOrden).toBe(375300);
  expect(pasos[0]!.pregunta?.respuesta).toBe("Sin mantener el orden");
  expect(pasos[1]!.punto.conOrden).toBe(5789);
});

test("the operations a student types are read or refused", () => {
  expect(leerOperaciones("5 ?9, -3")).toEqual({
    ok: true,
    ops: [
      { tipo: "poner", v: 5 },
      { tipo: "buscar", v: 9 },
      { tipo: "poner", v: -3 },
    ],
  });
  expect(leerOperaciones("").ok).toBe(false);
  expect(leerOperaciones("hola").ok).toBe(false);
  expect(leerOperaciones("1 2 3 4 5 6 7 8").ok).toBe(false);
});

test("the tape shifts in one rack and appends in the other", () => {
  const pasos = trazarCinta(
    [20, 40, 60],
    [
      { tipo: "poner", v: 10 },
      { tipo: "poner", v: 50 },
      { tipo: "buscar", v: 99 },
    ],
  );
  const fin = pasos.at(-1)!;
  expect(fin.orden.map((p) => p.v)).toEqual([10, 20, 40, 50, 60]);
  expect(fin.suelto.map((p) => p.v)).toEqual([20, 40, 60, 10, 50]);
  expect(fin.costoOrden).toBe(9);
  expect(fin.costoSuelto).toBe(7);
  const pregunta = pasos.find((p) => p.pregunta)!;
  expect(pregunta.pregunta!.respuesta).toBe("3");
  expect(pregunta.orden.map((p) => p.v)).toEqual([20, 40, 60]);
});

test("hours and the strip of answers of the warehouse", () => {
  const filas = Array.from({ length: 11 }, (_, k) => horas(PILAS, k + 1));
  expect(filas).toEqual([27, 15, 10, 8, 8, 6, 5, 5, 5, 5, 4]);
  const tira = trazarTira(PILAS, 8);
  expect(tira.at(-1)!.consultas.map(([, si]) => si)).toEqual([
    false,
    false,
    false,
    true,
    true,
    true,
    true,
    true,
    true,
    true,
    true,
  ]);
  const pregunta = tira.find((p) => p.pregunta)!;
  expect(pregunta.mid).toBe(4);
  expect(tira.filter((p) => p.pregunta)).toHaveLength(1);
  expect(pregunta.pregunta!.respuesta).toBe("No");
});

test("the first-true search asks what the text says", () => {
  const pasos = trazarPilas(PILAS, 8);
  expect(consultadas(pasos)).toEqual([6, 3, 5, 4]);
  expect(pasos.at(-1)!.lo).toBe(4);
  expect(pasos.at(-1)!.hi).toBe(4);
  expect(pasos.at(-1)!.acierta).toBe(true);
  expect(pasos.filter((p) => p.pregunta).length).toBe(2);
});

test("the invariant holds on every photo of the correct search", () => {
  for (const p of trazarPilas(PILAS, 8)) {
    expect(p.cumple.hi).toBe(true);
    expect(p.cumple.bajoLo).toBe(true);
  }
});

test("the exercise of the topic gives the same queries", () => {
  const pasos = trazarPilas([30, 11, 23, 4, 20], 6);
  expect(consultadas(pasos)).toEqual([15, 23, 19, 21, 22]);
  expect(pasos.at(-1)!.lo).toBe(23);
});

test("hi ← mid − 1 throws the answer away, sometimes", () => {
  const conOcho = trazarPilas(PILAS, 8, "hi-menos-uno");
  expect(conOcho.at(-1)!.acierta).toBe(true);
  const conDiez = trazarPilas(PILAS, 10, "hi-menos-uno");
  expect(conDiez.at(-1)!.lo).toBe(2);
  expect(conDiez.at(-1)!.acierta).toBe(false);
  expect(conDiez.some((p) => !p.cumple.hi)).toBe(true);
});

test("lo ← mid gets stuck on an interval of two", () => {
  const fin = trazarPilas(PILAS, 8, "lo-sin-uno").at(-1)!;
  expect(fin.fase).toBe("atasco");
  expect(fin.hi - fin.lo).toBe(1);
});

test("adding lo and hi overflows 32 bits and gives a negative mid", () => {
  const pilas = [1500000000, 2000000000];
  const fin = trazarPilas(pilas, 2, "suma").at(-1)!;
  expect(fin.fase).toBe("desborde");
  expect(fin.mid!).toBeLessThan(0);
  const bien = trazarPilas(pilas, 2).at(-1)!;
  expect(bien.lo).toBe(2000000000);
});

test("the proof stands on photos of the run", () => {
  const pasos = trazarPrueba(PILAS, 8);
  expect(pasos.map((p) => p.parte)).toEqual([
    "Inicio",
    "Conservación",
    "Conservación",
    "Salida",
    "Terminación",
  ]);
  expect(pasos[1]!.si).toBe(true);
  expect(pasos[2]!.si).toBe(false);
  expect(pasos[4]!.anchos).toEqual([10, 5, 2, 1, 0]);
});

test("parity changes several times and = 9 never holds", () => {
  const par = trazarMonotonia(PILAS, 8, "par").at(-1)!;
  expect(par.tira).toEqual([
    false,
    false,
    true,
    true,
    true,
    true,
    false,
    false,
    false,
    false,
    true,
  ]);
  expect(par.cambios).toBe(3);
  const nueve = trazarMonotonia(PILAS, 9, "igual").at(-1)!;
  expect(nueve.tira.every((v) => !v)).toBe(true);
  expect(nueve.acierta).toBe(false);
  expect(nueve.lo).toBe(11);
  const bueno = trazarMonotonia(PILAS, 8, "menor").at(-1)!;
  expect(bueno.cambios).toBe(1);
  expect(bueno.acierta).toBe(true);
});

test("on some piles parity makes the search miss the first yes", () => {
  const fin = trazarMonotonia([2, 5, 8], 8, "par").at(-1)!;
  expect(fin.primeroReal).not.toBe(fin.lo);
});

test("the truck of the text", () => {
  const pesos = [3, 2, 2, 4, 1, 4];
  expect(reparto(pesos, 6)).toEqual([
    [3, 2],
    [2, 4],
    [1, 4],
  ]);
  const pasos = trazarCamion(pesos, 3);
  expect(pasos[0]!.lo).toBe(4);
  expect(pasos[0]!.hi).toBe(16);
  expect(pasos.at(-1)!.consultas).toEqual([
    [10, true],
    [7, true],
    [5, false],
    [6, true],
  ]);
  expect(pasos.at(-1)!.lo).toBe(6);
});

test("the root of 1000 takes 10 queries and is the one before", () => {
  const pasos = trazarRaiz(1000);
  expect(pasos.at(-1)!.consultas).toHaveLength(10);
  expect(pasos.at(-1)!.lo).toBe(32);
});

test("a thousand commits take ten tests", () => {
  const pasos = trazarBisect(1000, 618);
  expect(pasos.at(-1)!.lo).toBe(618);
  expect(pasos.at(-1)!.consultas.length).toBeLessThanOrEqual(10);
});

test("queries grow with log R, whatever the answer", () => {
  expect(medirConsultas(11)).toBe(4);
  expect(medirConsultas(1000)).toBe(10);
  expect(medirConsultas(1000000000)).toBe(30);
  expect(medirUnaPorUna(1000)).toBe(1000);
  const pasos = trazarConsultas(4, 1000000000);
  const fin = pasos.at(-1)!;
  expect(fin.R).toBe(1000000000);
  expect(fin.consultas).toBe(30);
  expect(fin.total).toBe(120);
  expect(fin.unaPorUna).toBeNull();
  expect(pasos[0]!.unaPorUna).toBe(10);
});

test("linear search counts up to the value or the end", () => {
  expect(linealContando([4, 8, 2], 8).comparaciones).toBe(2);
  expect(linealContando([4, 8, 2], 9).comparaciones).toBe(3);
});

test("big numbers read as in the text", () => {
  expect(cifra(2189)).toBe("2189");
  expect(cifra(375300)).toBe("375 300");
});
