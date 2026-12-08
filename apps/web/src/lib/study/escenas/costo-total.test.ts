import { expect, test } from "bun:test";
import {
  agregarAlFinal,
  afirmar,
  claves,
  conCeros,
  contarBorrar,
  contarBucles,
  contarCompactar,
  contarDistintos,
  contarOrdenarYVecinos,
  contarRepetidos,
  frontera,
  juzgarCota,
  medirCaso,
  medirCurva,
  MARCAS_COTA,
  parteDeA,
  responderAdversario,
  todasLasEntradas,
  trazarAlgoritmos,
  trazarAmortiza,
  trazarBorrar,
  trazarBucles,
  trazarCarrera,
  trazarCompactar,
  trazarCondicion,
  trazarContraste,
  trazarCotas,
  trazarCurvas,
  trazarDistintos,
  trazarDondeCeros,
  trazarEntradas,
  trazarMedidaDistintos,
  trazarRepetidos,
  trazarTramos,
  type Externo,
  type Interno,
} from "./costo-total";

const CEROS = [0, 5, 0, 7, 0, 0, 2];

test("erasing the zeros moves what the lesson counts, turn by turn", () => {
  const fin = trazarBorrar(CEROS).at(-1)!;
  expect(fin.costos).toEqual([6, 4, 2, 1]);
  expect(contarBorrar(CEROS)).toBe(13);
  expect(fin.piezas.map((p) => p.v)).toEqual([5, 7, 2]);
});

test("each turn uses the length of its moment, and the mistake is another total", () => {
  const busquedas = trazarBorrar(CEROS).filter((p) => p.fase === "busca");
  expect(busquedas.map((p) => [p.largo, p.pos])).toEqual([
    [7, 0],
    [6, 1],
    [5, 2],
    [4, 2],
  ]);
  const fin = trazarBorrar(CEROS).at(-1)!;
  expect(fin.falsos).toEqual([6, 5, 4, 4]);
});

test("a question on erasing does not count the turn it asks about", () => {
  const p = trazarBorrar(CEROS, 2).find((x) => x.pregunta)!;
  expect(p.costos).toEqual([6]);
  expect(p.pregunta!.respuesta).toBe("4");
  expect(p.pregunta!.opciones).toContain("4");
});

test("compactar writes once per value that stays, in one pass", () => {
  const fin = trazarCompactar(CEROS).at(-1)!;
  expect(fin.escrituras).toBe(3);
  expect(fin.celdas).toEqual([5, 7, 2]);
  expect(contarCompactar(CEROS)).toBe(3);
});

test("the two numbers that open the class", () => {
  const a = conCeros(10000, 5000, "inicio");
  expect(contarBorrar(a)).toBe(37_497_500);
  expect(contarCompactar(a)).toBe(5000);
});

test("where the zeros are changes the total, not compactar", () => {
  expect(contarBorrar(conCeros(10000, 5000, "final"))).toBe(12_497_500);
  expect(contarBorrar(conCeros(10000, 5000, "mezclados"))).toBe(25_000_000);
  expect(conCeros(10, 5, "mezclados").filter((v) => v === 0).length).toBe(5);
  const fin = trazarDondeCeros().at(-1)!;
  expect(fin.lamina.series[0]!.valores.at(-1)).toBe(37_497_500);
  expect(fin.lamina.series.at(-1)!.valores.at(-1)).toBe(5000);
});

test("the race goes up about 100 times per step, and asks before showing it", () => {
  const pasos = trazarCarrera();
  expect(pasos.at(-1)!.borrar).toBe(37_497_500);
  const k = pasos.findIndex((p) => p.pregunta);
  expect(pasos[k]!.n).toBe(100);
  expect(pasos[k + 1]!.n).toBe(1000);
  expect(pasos[k + 1]!.borrar / pasos[k]!.borrar).toBeCloseTo(100, -1);
});

test("the triangle: 4 + 3 + 2 + 1 + 0, and 499 500 with a thousand", () => {
  const fin = trazarBucles("lineal", "resto", 5).at(-1)!;
  expect(fin.sumandos.map((s) => s.veces)).toEqual([4, 3, 2, 1, 0]);
  expect(fin.total).toBe(10);
  expect(contarBucles("lineal", "resto", 1000)).toBe(499_500);
});

test("the count for big n is the walk's, for every pair of loops", () => {
  const externos: Externo[] = ["lineal", "duplica"];
  const internos: Interno[] = [
    "uno",
    "tres",
    "contiene",
    "todo",
    "resto",
    "duplica",
  ];
  for (const e of externos)
    for (const i of internos)
      for (const n of [2, 3, 5, 8, 13, 16])
        expect(contarBucles(e, i, n)).toBe(trazarBucles(e, i, n).at(-1)!.total);
});

test("a turn's question comes before that turn's cells", () => {
  const pasos = trazarBucles("lineal", "resto", 5, { preguntarFila: 2 });
  const p = pasos.find((x) => x.pregunta)!;
  expect(p.pregunta!.respuesta).toBe("2");
  expect(p.total).toBe(7);
});

test("one has two loops and is far cheaper than dos with one", () => {
  expect(contarBucles("lineal", "duplica", 1000)).toBe(10_000);
  expect(trazarContraste(16).at(-1)!.conMil!.dos).toBe(499_500);
  expect(trazarContraste(16)[0]!.pregunta!.respuesta).toBe("dos, con un bucle");
  expect(trazarContraste(4)[0]!.pregunta!.respuesta).toBe(
    "uno, con dos bucles",
  );
});

test("in a sum of stretches the largest term eats the other", () => {
  const pasos = trazarTramos();
  expect(parteDeA(pasos[0]!)).toBeCloseTo(33.3, 1);
  expect(parteDeA(pasos.at(-1)!)).toBeLessThan(0.11);
});

test("the growth table of the lesson", () => {
  expect(medirCurva(1000)).toEqual({
    n: 1000,
    log: 10,
    lineal: 1000,
    nlog: 10_000,
    cuadrado: 1_000_000,
  });
  const millon = medirCurva(1_000_000);
  expect(millon.log).toBe(20);
  expect(millon.nlog).toBe(20_000_000);
  expect(millon.cuadrado).toBe(1_000_000_000_000);
  expect(millon.cuadrado / millon.nlog).toBe(50_000);
  const p = trazarCurvas().find((x) => x.pregunta)!;
  expect(p.pregunta!.respuesta).toBe("50 000");
});

test("the same code gives the same answer on the three sets", () => {
  const a = [4, 8, 1, 9, 2, 4, 8, 7];
  for (const rep of ["array", "hash", "arbol"] as const)
    expect(contarDistintos(a, rep).distinto).toBe(6);
});

test("the balanced tree stays near log n on sorted keys", () => {
  const a = Array.from({ length: 1024 }, (_, i) => i);
  const { comparaciones } = contarDistintos(a, "arbol");
  expect(comparaciones).toBeLessThan(1024 * 12);
  expect(contarDistintos(a, "array").comparaciones).toBe((1024 * 1023) / 2);
});

test("the trace keeps every set consistent with its picture", () => {
  const a = [4, 8, 1, 9, 2, 4];
  const fin = trazarDistintos(a, "arbol").at(-1)!;
  expect(fin.vistos.nodos.map((n) => n.v)).toEqual([1, 2, 4, 8, 9]);
  expect(fin.comparaciones).toBe(fin.totales!.arbol);
  const hash = trazarDistintos(a, "hash").at(-1)!;
  expect(hash.vistos.cubetas.flat().sort((x, y) => x - y)).toEqual([
    1, 2, 4, 8, 9,
  ]);
  const p = trazarDistintos(a, "array", 3).find((x) => x.pregunta)!;
  expect(p.pregunta!.respuesta).toBe("3");
  expect(p.vistos.lista).toEqual([4, 8, 1]);
});

test("the shape of the three totals: n², n log n and n", () => {
  const fin = trazarMedidaDistintos().at(-1)!;
  const [array, arbol, hash] = fin.lamina.series.map((s) => s.valores.at(-1)!);
  expect(array).toBe((4096 * 4095) / 2);
  expect(arbol!).toBeLessThan(4096 * 13);
  expect(hash!).toBeLessThan(4096 * 3);
});

test("keys chosen against the table make it the worst of the three", () => {
  expect(new Set(claves(4096, "buenas")).size).toBe(4096);
  const malas = claves(1024, "malas");
  expect(contarDistintos(malas, "hash").comparaciones).toBe((1024 * 1023) / 2);
  const fin = trazarCondicion().at(-1)!;
  const [arbol, hash] = fin.lamina.series.map((s) => s.valores.at(-1)!);
  expect(hash!).toBeGreaterThan(arbol! * 50);
});

test("n appends on a doubling array add up to less than 3n", () => {
  const { costos } = agregarAlFinal(32);
  expect(costos.slice(0, 5)).toEqual([1, 2, 3, 1, 5]);
  expect(costos.reduce((s, c) => s + c, 0)).toBe(63);
  for (const n of [1, 7, 64, 1000]) {
    const total = agregarAlFinal(n).costos.reduce((s, c) => s + c, 0);
    expect(total).toBeLessThan(3 * n);
  }
  const fin = trazarAmortiza(32).at(-1)!;
  expect(fin.total).toBe(63);
  expect(fin.mayor).toBe(17);
});

test("the question on a full array is asked before the copy is shown", () => {
  const pasos = trazarAmortiza(32);
  const k = pasos.findIndex((p) => p.pregunta);
  expect(pasos[k]!.n).toBe(4);
  expect(pasos[k]!.pregunta!.respuesta).toBe("5");
  expect(pasos[k + 1]!.costos.at(-1)).toBe(5);
});

test("the two inputs of the lesson", () => {
  expect(contarRepetidos([4, 4, 1, 9, 2]).comparaciones).toBe(1);
  expect(contarRepetidos([4, 8, 1, 9, 2]).comparaciones).toBe(10);
  expect(trazarRepetidos([4, 8, 1, 9, 2]).at(-1)!.comparaciones).toBe(10);
  expect(trazarRepetidos([4, 4, 1, 9, 2]).at(-1)!.resultado).toBe(true);
});

test("all the inputs of a size: best, worst, and a mean that needs a distribution", () => {
  const h = todasLasEntradas(5, 5);
  expect(h.arrays).toBe(3125);
  expect(h.mejor).toBe(1);
  expect(h.peor).toBe(10);
  expect(h.frecuencia.reduce((s, x) => s + x, 0)).toBe(3125);
  expect(h.frecuencia[10]).toBeGreaterThanOrEqual(120);
  expect(todasLasEntradas(5, 2).media).toBeLessThan(h.media);
  expect(trazarEntradas()[2]!.pregunta!.respuesta).toBe("Baja");
});

test("every cell of the lesson's table of bounds", () => {
  const ciertas = [
    ["mejor", "Θ", "1"],
    ["mejor", "O", "1"],
    ["mejor", "O", "n"],
    ["peor", "Θ", "n²"],
    ["peor", "O", "n²"],
    ["peor", "O", "n³"],
    ["peor", "Ω", "n"],
    ["peor", "Ω", "n²"],
  ] as const;
  for (const [c, t, g] of ciertas)
    expect(juzgarCota(c, t, g), `${c} ${t}(${g})`).toBe(true);
  expect(juzgarCota("mejor", "Ω", "n")).toBe(false);
  expect(juzgarCota("peor", "O", "n")).toBe(false);
  expect(juzgarCota("peor", "Θ", "n³")).toBe(false);
  expect(juzgarCota("peor", "Θ", "n")).toBe(false);
});

test("the measured cases are the functions of the lesson", () => {
  expect(medirCaso("mejor").every((c) => c === 1)).toBe(true);
  expect(medirCaso("peor").at(-1)).toBe((4096 * 4095) / 2);
});

test("a question on a bound holds the verdict", () => {
  for (const p of trazarCotas()) {
    expect(p.pregunta!.respuesta).toBe(p.cierta ? "Cierta" : "Falsa");
  }
});

test("a false O crosses its frontier inside the chart, a true one does not", () => {
  const f = medirCaso("peor");
  const ultima = MARCAS_COTA.length - 1;
  const falsa = { caso: "peor", tipo: "O", g: "n" } as const;
  const cierta = { caso: "peor", tipo: "O", g: "n³" } as const;
  expect(f[ultima]!).toBeGreaterThan(frontera(falsa, "arriba")[ultima]!);
  expect(f[ultima]!).toBeLessThan(frontera(cierta, "arriba")[ultima]!);
  expect(afirmar(falsa).cierta).toBe(false);
});

test("sorting first beats the two loops on the same task", () => {
  const a = Array.from({ length: 1024 }, (_, i) => 1023 - i);
  const { comparaciones, delOrden } = contarOrdenarYVecinos(a);
  expect(comparaciones).toBe(delOrden + 1023);
  expect(comparaciones).toBeLessThan(1024 * 12);
  const fin = trazarAlgoritmos().at(-1)!;
  const [dos, ordenar] = fin.lamina.series.map((s) => s.valores.at(-1)!);
  expect(dos!).toBeGreaterThan(ordenar! * 100);
});

test("leaving one value unseen always loses, and seeing them all wins", () => {
  const vistos = [0, 1, 2].map((celda) => ({ celda, valor: celda * 10 }));
  const r = responderAdversario(vistos, 4, 20);
  expect(r).toEqual({ acierta: false, celda: 3, valor: 21 });
  const todos = [0, 1, 2, 3].map((celda) => ({ celda, valor: celda }));
  expect(responderAdversario(todos, 4, 3)).toEqual({ acierta: true });
});
