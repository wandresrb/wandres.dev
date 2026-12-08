import { expect, test } from "bun:test";
import {
  CountMin,
  HyperLogLog,
  celdaEjemplo,
  flujoCon,
  frecuencias,
  hash8,
  leerConsultas,
  leerNombres,
  leerReceta,
  medirAncho,
  medirFilas,
  medirMemoria,
  medirPocos,
  medirPrecision,
  medirRaros,
  medirReceta,
  rangoDe,
  trazarArmonica,
  trazarConsultas,
  trazarContadores,
  trazarCountMin,
  trazarEstimar,
  trazarRango,
  trazarRegistros,
  trazarRio,
  trazarUnion,
} from "./streaming";

const FLUJO = [10, 20, 10, 30, 10, 40, 20, 10];
const ANA = ["ana", "beto", "caro", "dani", "eva", "fer", "gabo", "ana"];

test("the exact set fills its fixed memory and leaves values out", () => {
  const pasos = trazarRio(
    [12, 7, 31, 7, 9, 44, 12, 58, 23, 7, 66, 31],
    "exacto",
  );
  const fin = pasos.at(-1)!;
  expect(fin.memoria).toEqual([12, 7, 31, 9, 44, 58]);
  expect(fin.fuera).toEqual([23, 66]);
  expect(fin.distintos).toBe(8);
  expect(pasos.filter((p) => p.pregunta).length).toBe(2);
});

test("forgetting to fit counts a returning value twice", () => {
  const fin = trazarRio(
    [12, 7, 31, 9, 44, 58, 23, 12, 66, 7, 12, 31],
    "olvidar",
  ).at(-1)!;
  expect(fin.distintos).toBe(8);
  expect(fin.dichos).toBe(11);
  expect(fin.memoria.length).toBe(6);
});

test("the counters never need more memory, and they only overshoot", () => {
  const flujo = [12, 7, 31, 7, 9, 44, 12, 58, 23, 7, 66, 31];
  const fin = trazarRio(flujo, "resumen").at(-1)!;
  expect(fin.memoria.length).toBe(6);
  expect(fin.memoria.reduce((s, c) => s! + c!, 0)).toBe(flujo.length);
  expect(fin.consulta).toEqual({ x: 7, real: 3, dice: 5 });
});

test("a step that asks has not done yet what it asks about", () => {
  for (const modo of ["exacto", "olvidar", "resumen"] as const) {
    const pasos = trazarRio([12, 7, 31, 9, 44, 58, 23, 12, 66, 7], modo);
    pasos.forEach((p, k) => {
      if (!p.pregunta) return;
      expect(p.pregunta.opciones).toContain(p.pregunta.respuesta);
      expect(pasos[k + 1]!.k).toBe(p.k);
    });
  }
});

test("the three hashes place each value where the worked example says", () => {
  const celdas = (x: number) => [0, 1, 2].map((f) => celdaEjemplo(f, x));
  expect(celdas(10)).toEqual([2, 3, 6]);
  expect(celdas(20)).toEqual([6, 5, 3]);
  expect(celdas(30)).toEqual([3, 0, 3]);
  expect(celdas(40)).toEqual([0, 6, 0]);
  expect(celdas(21)).toEqual(celdas(10));
});

test("the table ends with the rows of the worked example", () => {
  const fin = trazarCountMin(FLUJO).at(-1)!;
  expect(fin.tabla).toEqual([
    [1, 0, 4, 1, 0, 0, 2],
    [1, 0, 0, 4, 0, 2, 1],
    [1, 0, 0, 3, 0, 0, 4],
  ]);
  expect(fin.N).toBe(8);
  expect(fin.texto).toContain("celda 3");
});

test("the queries read what the worked example reads", () => {
  const pasos = trazarConsultas(FLUJO, [10, 20, 30, 21]);
  const min = pasos.filter((p) => p.fase === "min");
  expect(min.map((p) => p.leidas)).toEqual([
    [4, 4, 4],
    [2, 2, 3],
    [1, 1, 3],
    [4, 4, 4],
  ]);
  expect(min.map((p) => p.minimo)).toEqual([4, 2, 1, 4]);
  expect(min.map((p) => p.real)).toEqual([4, 2, 1, 0]);
});

test("the same hash on every row stops the minimum from correcting", () => {
  const min = trazarConsultas(FLUJO, [30], true).find((p) => p.fase === "min")!;
  expect(min.leidas).toEqual([3, 3, 3]);
  expect(min.minimo).toBe(3);
  expect(min.real).toBe(1);
});

test("one row of counters shows who fell in each cell", () => {
  const fin = trazarContadores(FLUJO).at(-1)!;
  expect(fin.fase).toBe("min");
  expect(fin.x).toBe(30);
  expect(fin.minimo).toBe(3);
  expect(fin.real).toBe(1);
  expect(fin.ocupantes[0]![3]).toEqual([20, 30, 20]);
});

test("Count-Min never undercounts, whatever the flow", () => {
  const flujo = flujoCon(5000, 400, 7);
  const cm = new CountMin(
    32,
    3,
    (f, x) => Math.abs((x * (2 * f + 3) + f * 7) ^ (x >> 3)) % 32,
  );
  for (const x of flujo) cm.sumar(x);
  for (const [x, f] of frecuencias(flujo))
    expect(cm.consulta(x)).toBeGreaterThanOrEqual(f);
});

test("the rank is the position of the first 1", () => {
  expect(rangoDe("00101101")).toBe(3);
  expect(rangoDe("101101")).toBe(1);
  expect(rangoDe("000100")).toBe(4);
  expect(rangoDe("000000")).toBe(7);
});

test("a duplicate leaves the record where it was", () => {
  const pasos = trazarRango(["ana", "beto", "caro", "dani", "eva", "ana"]);
  const fin = pasos.at(-1)!;
  expect(fin.R).toBe(4);
  expect(fin.estimacion).toBe(16);
  expect(fin.distintos).toBe(5);
});

test("the registers end as in the worked example", () => {
  const pasos = trazarRegistros(ANA);
  const finales = pasos.filter((p) => !p.pregunta && p.nombre);
  expect(finales.map((p) => p.registros.join(","))).toEqual([
    "1,0,0,0",
    "1,3,0,0",
    "1,3,2,0",
    "1,3,2,1",
    "2,3,2,1",
    "2,3,2,1",
    "2,3,2,1",
    "2,3,2,1",
  ]);
  expect(hash8("eva")).toBe("00011011");
});

test("the estimate of the worked example is 9.6, for 7 distinct", () => {
  const fin = trazarEstimar(ANA).at(-1)!;
  expect(fin.suma).toBeCloseTo(1.125, 9);
  expect(fin.estimacion).toBeCloseTo((0.673 * 16) / 1.125, 9);
  expect(fin.real).toBe(7);
});

test("the harmonic sum barely feels the lucky register", () => {
  const fin = trazarArmonica([1, 2, 2, 10]).at(-1)!;
  expect(fin.promedio).toBeCloseTo(258.5, 9);
  expect(fin.suma).toBeCloseTo(1.001, 3);
});

test("the union of two summaries is the summary of both flows", () => {
  const a = ["ana", "beto", "caro"];
  const b = ["caro", "dani", "eva"];
  const fin = trazarUnion(a, b).at(-1)!;
  expect(fin.union).toEqual(trazarRegistros([...a, ...b]).at(-1)!.registros);
  expect(fin.realUnion).toBe(5);
  expect(fin.realA + fin.realB).toBe(6);
});

test("the sizes of the HyperLogLog match the text", () => {
  const h = new HyperLogLog(14);
  expect(h.m).toBe(16384);
  expect(h.bytes).toBe(12288);
  expect(1.04 / Math.sqrt(h.m)).toBeCloseTo(0.008, 3);
});

test("doubling the width halves the excess, near N / w", () => {
  const pasos = medirAncho(1);
  const medido = pasos.at(-1)!.series[0]!.valores as number[];
  const cota = pasos.at(-1)!.series[1]!.valores as number[];
  medido.forEach((v, k) => {
    expect(v / cota[k]!).toBeGreaterThan(0.6);
    expect(v / cota[k]!).toBeLessThan(1.3);
  });
});

test("the share above the bound stays under (1/e)^d and falls with d", () => {
  const fin = medirFilas(64, 1).at(-1)!;
  const medido = fin.series[0]!.valores as number[];
  const cota = fin.series[1]!.valores as number[];
  medido.forEach((v, k) => expect(v).toBeLessThanOrEqual(cota[k]!));
  expect(medido.at(-1)!).toBeLessThan(medido[0]!);
});

test("the recipe gives the numbers of the text and keeps its promise", () => {
  const fin = medirReceta(0.001, 0.01, 1).at(-1)!;
  expect(fin.w).toBe(2719);
  expect(fin.d).toBe(5);
  expect(fin.w * fin.d).toBe(13595);
  expect(fin.dentro).toBeGreaterThanOrEqual(0.99);
});

test("rare values get a larger relative error than frequent ones", () => {
  const v = medirRaros(1).at(-1)!.series[0]!.valores as number[];
  expect(v[0]!).toBeGreaterThan(v.at(-1)! * 10);
});

test("sixteen times the registers quarters the measured error", () => {
  const fin = medirPrecision(1).at(-1)!;
  const medido = fin.series[0]!.valores as number[];
  expect(medido[0]! / medido[2]!).toBeGreaterThan(2.5);
  expect(medido[0]! / medido[2]!).toBeLessThan(6);
  expect(medido[2]!).toBeLessThan(10);
});

test("the raw formula overshoots with few values, the correction does not", () => {
  const fin = medirPocos(1).at(-1)!;
  const real = fin.series.find((s) => s.nombre === "Real")!.valores;
  const cruda = fin.series.find((s) => s.nombre.startsWith("Cruda"))!.valores;
  const corregida = fin.series.find((s) => s.nombre === "Corregida")!.valores;
  expect(cruda[0]!).toBeGreaterThan(real[0]! * 10);
  expect(Math.abs(corregida[0]! - real[0]!)).toBeLessThan(1);
});

test("the summaries keep their memory while the exact set grows", () => {
  const pasos = medirMemoria(100000, 1);
  const fin = pasos.at(-1)!;
  const [exacto, cm, hll] = fin.series.map((s) => s.valores as number[]);
  expect(exacto![2]!).toBeGreaterThan(exacto![0]! * 10);
  expect(new Set(cm).size).toBe(1);
  expect(new Set(hll).size).toBe(1);
  expect(fin.errorDistintos).toBeLessThan(0.05);
});

test("what the student types is read or refused", () => {
  expect(leerConsultas("10, 20; 21")).toEqual({
    ok: true,
    flujo: [10, 20],
    consultas: [21],
  });
  expect(leerConsultas("10, 20").ok).toBe(false);
  expect(leerConsultas("10, x; 3").ok).toBe(false);
  expect(leerNombres("Ana, beto")).toEqual({
    ok: true,
    nombres: ["ana", "beto"],
  });
  expect(leerNombres("ana3").ok).toBe(false);
  expect(leerReceta("0,001; 0,01")).toEqual({
    ok: true,
    epsilon: 0.001,
    delta: 0.01,
  });
  expect(leerReceta("2; 0,01").ok).toBe(false);
});

test("the real hash of a name is stable and has eight bits", () => {
  expect(hash8("zoe")).toMatch(/^[01]{8}$/);
  expect(hash8("zoe")).toBe(hash8("zoe"));
});
