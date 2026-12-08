import { expect, test } from "bun:test";
import { ascendente, barajado, descendente } from "./quicksort";
import {
  correrSeleccion,
  contarOrdenar,
  medirConsultas,
  medirConstante,
  medirLineal,
  nivelesCota,
  pasosConsultas,
  pasosConstante,
  pasosLineal,
  repartoDe,
  seleccionSegura,
  seleccionar,
  trazarAmbos,
  trazarCota,
  trazarEmbudo,
  trazarGarantia,
  trazarGrupos,
  trazarOrdenar,
  trazarPruebaSeleccion,
  trazarSeleccion,
} from "./seleccion";

test("the lesson's table comes out of the run", () => {
  const r = correrSeleccion([3, 7, 2, 9, 5, 1, 8], 5, "ultimo");
  expect(r.valor).toBe(7);
  expect(r.comparaciones).toBe(14);
  expect(
    r.rondas.map((x) => [x.lo, x.hi, x.pivote, x.p, x.comparaciones]),
  ).toEqual([
    [0, 6, 8, 5, 6],
    [0, 4, 1, 0, 4],
    [1, 4, 3, 2, 3],
    [3, 4, 7, 4, 1],
  ]);
});

test("the array stands where the lesson says after each partition", () => {
  const pasos = trazarSeleccion([3, 7, 2, 9, 5, 1, 8], 5);
  const partes = pasos.filter((p) => p.fase === "parte").map((p) => p.celdas);
  expect(partes).toEqual([
    [3, 7, 2, 5, 1, 8, 9],
    [1, 7, 2, 5, 3, 8, 9],
    [1, 2, 3, 5, 7, 8, 9],
    [1, 2, 3, 5, 7, 8, 9],
  ]);
  expect(pasos.at(-1)!.filas.map((f) => f.sigue)).toEqual([
    "izquierda",
    "derecha",
    "derecha",
    "encontrado",
  ]);
});

test("the worst case of the lesson costs 21 comparisons", () => {
  const r = correrSeleccion([9, 8, 7, 6, 5, 4, 3, 2, 1], 2, "ultimo");
  expect(r.rondas.map((x) => x.p)).toEqual([0, 8, 1]);
  expect(r.rondas.map((x) => x.comparaciones)).toEqual([8, 7, 6]);
  expect(r.comparaciones).toBe(21);
  expect(r.valor).toBe(2);
});

test("equal values go to the left of the pivot, as in quicksort", () => {
  const r = correrSeleccion([4, 8, 4, 2, 8, 4], 2, "ultimo");
  expect(r.rondas.map((x) => x.p)).toEqual([3, 0, 2, 1]);
  expect(r.valor).toBe(4);
});

test("a range of one value is a stop of its own, with no comparisons", () => {
  const a = [5, 9, 2, 7, 1, 8, 3, 6, 4, 0, 11];
  const r = correrSeleccion(a, 8, "ultimo");
  expect(r.rondas.map((x) => x.p)).toEqual([10, 0, 5, 8, 6, 7]);
  expect(r.rondas.at(-1)!.comparaciones).toBe(0);
  expect(r.comparaciones).toBe(31);
  expect(r.valor).toBe(7);
});

test("selecting agrees with sorting, repeats included", () => {
  for (let s = 1; s <= 200; s += 1) {
    const a = barajado(40, s).map((v) => v % 13);
    const ordenado = [...a].sort((x, y) => x - y);
    const k = 1 + (s % 40);
    expect(seleccionar(a, k)).toBe(ordenado[k - 1]!);
    expect(correrSeleccion(a, k, "azar", s).valor).toBe(ordenado[k - 1]!);
    expect(seleccionSegura(a, k).valor).toBe(ordenado[k - 1]!);
  }
});

test("the invariant holds on every step of a run", () => {
  for (const [a, k] of [
    [[3, 7, 2, 9, 5, 1, 8], 5],
    [[9, 8, 7, 6, 5, 4, 3, 2, 1], 2],
    [[4, 4, 1, 4, 2], 3],
  ] as const) {
    for (const p of trazarSeleccion(a, k)) {
      expect(p.enRango).toBe(true);
      expect(p.lo <= p.objetivo && p.objetivo <= p.hi).toBe(true);
    }
  }
});

test("each step discards only what lies outside the range", () => {
  const pasos = trazarSeleccion([3, 7, 2, 9, 5, 1, 8], 5);
  for (const p of pasos)
    for (const [id, fuera] of p.descartados.entries()) {
      const cel = p.posicion[id]!;
      expect(fuera).toBe(cel < p.lo || cel > p.hi);
    }
  const fin = pasos.at(-1)!;
  expect(fin.celdas[fin.objetivo]).toBe(7);
});

test("the questions never give away the step that answers them", () => {
  const pasos = trazarSeleccion([6, 1, 9, 3, 7, 2, 5, 8, 4], 3, true);
  const preguntas = pasos.filter((p) => p.pregunta);
  expect(preguntas.length).toBeGreaterThan(0);
  for (const [k, p] of pasos.entries()) {
    if (!p.pregunta) continue;
    expect(p.pregunta.opciones).toContain(p.pregunta.respuesta);
    expect(new Set(p.pregunta.opciones).size).toBe(p.pregunta.opciones.length);
    if (p.fase === "pivote") {
      expect(p.p).toBeUndefined();
      expect(pasos[k + 1]!.p).toBe(Number(p.pregunta.respuesta));
    }
  }
  const lados = preguntas.filter((p) => p.fase === "decide");
  expect(lados[0]!.pregunta!.respuesta).toBe("Por la izquierda");
});

test("sorting pays for every value and uses one", () => {
  const pasos = trazarOrdenar([23, 9, 41, 17, 88, 12, 30, 55, 14], 5);
  const fin = pasos.at(-1)!;
  expect(fin.celdas).toEqual([9, 12, 14, 17, 23, 30, 41, 55, 88]);
  expect(fin.celdas[fin.objetivo]).toBe(23);
  expect(fin.descartados.filter(Boolean).length).toBe(8);
  expect(fin.comparaciones).toBe(
    contarOrdenar([23, 9, 41, 17, 88, 12, 30, 55, 14]),
  );
  expect(pasos[0]!.pregunta!.respuesta).toBe("4");
});

test("going down both sides gives the same value at a higher price", () => {
  const a = [9, 4, 7, 1, 8, 3, 6, 2, 5];
  const pasos = trazarAmbos(a, 3);
  const fin = pasos.at(-1)!;
  expect(fin.celdas).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
  const solo = correrSeleccion(a, 3, "ultimo");
  const hallado = pasos.find((p) => p.fase === "hallado")!;
  expect(hallado.comparaciones).toBe(solo.comparaciones);
  expect(hallado.celdas[2]).toBe(solo.valor);
  expect(fin.comparaciones).toBeGreaterThan(solo.comparaciones);
});

test("the proof stands on real moments of the run", () => {
  const pasos = trazarPruebaSeleccion([3, 7, 2, 9, 5, 1, 8], 5);
  expect(pasos.length).toBe(5);
  const [inicio, izquierda, derecha] = pasos;
  expect([inicio!.lo, inicio!.hi]).toEqual([0, 6]);
  expect([izquierda!.lo, izquierda!.hi]).toEqual([0, 4]);
  expect([derecha!.lo, derecha!.hi]).toEqual([1, 4]);
  expect(pasos.every((p) => p.enRango)).toBe(true);
  expect(trazarPruebaSeleccion([1, 2], 2)[1]!.texto).toContain("Prueba otro");
});

test("a good pivot leaves at most three quarters of the range", () => {
  for (let s = 1; s <= 40; s += 1) {
    const r = correrSeleccion(barajado(500, s), 250, "azar", s);
    for (const x of r.rondas) {
      if (!x.buena) continue;
      const lado = Math.max(x.p - x.lo, x.hi - x.p);
      expect(lado).toBeLessThanOrEqual(0.75 * x.m);
    }
  }
});

test("half of the random pivots are good", () => {
  let buenas = 0;
  let total = 0;
  for (let s = 1; s <= 200; s += 1) {
    for (const x of correrSeleccion(barajado(2000, s), 1000, "azar", s)
      .rondas) {
      if (x.m < 16) continue;
      total += 1;
      if (x.buena) buenas += 1;
    }
  }
  expect(buenas / total).toBeGreaterThan(0.45);
  expect(buenas / total).toBeLessThan(0.55);
});

test("the funnel adds up, and the fixed pivot blows past 8n", () => {
  const azar = trazarEmbudo(1000, 500, "azar", 3);
  const fin = azar.at(-1)!;
  const suma = fin.rondas.reduce((s, x) => s + x.comparaciones, 0);
  expect(fin.total).toBe(suma);
  expect(fin.total).toBeLessThan(8 * 1000);

  const fijo = trazarEmbudo(30, 15, "ultimo", 1).at(-1)!;
  expect(fijo.total).toBe(344);
  expect(fijo.total).toBeGreaterThan(8 * 30);
  expect(fijo.rondas.every((x) => !x.buena || x.m < 4)).toBe(true);
  expect(trazarEmbudo(30, 15, "azar", 2).at(-1)!.total).toBeLessThan(344);
});

test("the recurrence pays 9/10 of the level above with groups of 5", () => {
  const niveles = nivelesCota(1000000, 5);
  expect(niveles[0]!.suma).toBe(1000000);
  expect(niveles[1]!.tamanos).toEqual([200000, 700000]);
  expect(niveles[1]!.suma).toBeCloseTo(900000, 3);
  expect(niveles[2]!.suma).toBeCloseTo(810000, 3);
  const total = niveles.reduce((s, x) => s + x.suma, 0);
  expect(total).toBeLessThan(10 * 1000000);
  expect(total).toBeGreaterThan(9 * 1000000);
});

test("with groups of 3 each level pays the same and the total grows with n", () => {
  const por = (n: number) =>
    nivelesCota(n, 3).reduce((s, x) => s + x.suma, 0) / n;
  const niveles = nivelesCota(1000000, 3);
  expect(niveles[1]!.suma).toBeCloseTo(1000000, 3);
  expect(niveles[5]!.suma).toBeCloseTo(1000000, 3);
  expect(por(1000000)).toBeGreaterThan(por(1000) + 5);
  expect(trazarCota(1000, 3).at(-1)!.total).toBeGreaterThan(
    trazarCota(1000, 5).at(-1)!.total,
  );
});

const VEINTE = [
  12, 3, 25, 7, 18, 30, 1, 22, 9, 15, 27, 5, 20, 11, 28, 2, 16, 24, 8, 13,
];

test("the 20 values of the lesson give the pivot 13", () => {
  const r = repartoDe(VEINTE, 5);
  expect(r.medianas).toEqual([12, 15, 20, 13]);
  expect(r.pivote).toBe(13);
  expect(r.menores).toBe(9);
  expect(r.mayores).toBe(10);
});

test("the short exercise pivot of 25 values is not the median and is safe", () => {
  const a = [
    14, 3, 8, 21, 6, 19, 2, 11, 25, 9, 4, 17, 23, 1, 12, 20, 7, 15, 5, 10, 24,
    13, 18, 22, 16,
  ];
  const r = repartoDe(a, 5);
  expect(r.medianas).toEqual([8, 11, 12, 10, 18]);
  expect(r.pivote).toBe(11);
  expect([r.menores, r.mayores]).toEqual([10, 14]);
});

test("every value in the safe blocks is on its side, on any input", () => {
  for (let s = 1; s <= 120; s += 1) {
    const n = 5 + (s % 26);
    for (const g of [3, 5, 7] as const) {
      const a = barajado(n, s);
      const r = repartoDe(a, g);
      for (const v of r.seguroMenor) expect(v).toBeLessThanOrEqual(r.pivote);
      for (const v of r.seguroMayor) expect(v).toBeGreaterThanOrEqual(r.pivote);
      expect(r.menores).toBeGreaterThanOrEqual(r.seguroMenor.length - 1);
      expect(r.mayores).toBeGreaterThanOrEqual(r.seguroMayor.length - 1);
    }
  }
});

test("a side of the lesson's 20 values is at most n minus its safe block", () => {
  const r = repartoDe(VEINTE, 5);
  expect(r.seguroMenor.length).toBe(6);
  expect(r.seguroMayor.length).toBe(9);
  const grande = repartoDe(barajado(100, 7), 5);
  expect(grande.seguroMenor.length).toBeGreaterThanOrEqual(30);
  expect(grande.seguroMayor.length).toBeGreaterThanOrEqual(30);
});

test("the groups stand with their medians on one row, even a short group", () => {
  const pasos = trazarGrupos([9, 1, 5, 7, 3, 8, 2, 6], 5);
  const fin = pasos.at(-1)!;
  const filaDe = (v: number) => {
    const id = fin.a.indexOf(v);
    return fin.fila[id]!;
  };
  expect(filaDe(5)).toBe(2);
  expect(filaDe(6)).toBe(2);
  expect(new Set(fin.columna).size).toBe(2);
});

test("the group questions wait for the answer before showing it", () => {
  const pasos = trazarGrupos(VEINTE, 5);
  const preguntas = pasos.filter((p) => p.pregunta);
  expect(preguntas.map((p) => p.pregunta!.respuesta)).toEqual(["15", "13"]);
  for (const p of preguntas)
    expect(p.pregunta!.opciones).toContain(p.pregunta!.respuesta);
  const antes = pasos.find((p) => p.pregunta?.respuesta === "13")!;
  expect(antes.idPivote).toBeUndefined();
});

test("the guarantee is counted on the run, for each group size", () => {
  const cinco = trazarGarantia(VEINTE, 5);
  const fin = cinco.at(-1)!;
  expect(fin.menores).toBe(9);
  expect(fin.mayores).toBe(10);
  expect(cinco.some((p) => p.ver === "menor")).toBe(true);
  expect(cinco.some((p) => p.ver === "mayor")).toBe(true);
  expect(trazarGarantia(VEINTE, 3).at(-1)!.g).toBe(3);
});

test("quickselect costs about 3.4 n on the median, and sorting grows", () => {
  const filas = medirLineal(1);
  for (const f of filas.filter((x) => x.n >= 8000)) {
    expect(f.seleccionar / f.n).toBeGreaterThan(3.1);
    expect(f.seleccionar / f.n).toBeLessThan(3.7);
  }
  expect(filas.at(-1)!.ordenar / filas.at(-1)!.n).toBeGreaterThan(
    filas[0]!.ordenar / filas[0]!.n + 4,
  );
});

test("the query numbers of the lesson come out of the runs", () => {
  const filas = medirConsultas(100000);
  const una = filas[0]!;
  const cincuenta = filas.at(-1)!;
  expect(una.q).toBe(1);
  expect(cincuenta.q).toBe(50);
  expect(una.seleccionar).toBeGreaterThan(200000);
  expect(una.seleccionar).toBeLessThan(500000);
  expect(una.ordenar).toBeLessThanOrEqual(1568929 + 1);
  expect(cincuenta.seleccionar / 16900000).toBeGreaterThan(0.95);
  expect(cincuenta.seleccionar / 16900000).toBeLessThan(1.05);
  expect(cincuenta.ordenar).toBeLessThanOrEqual(1568979);
  expect(cincuenta.seleccionar / cincuenta.ordenar).toBeGreaterThan(10);
});

test("the guarantee has a high constant and survives the adversary", () => {
  const azar = medirConstante("azar");
  const orden = medirConstante("ordenado");
  const ultimaA = azar.at(-1)!;
  const ultimaO = orden.at(-1)!;
  expect(ultimaA.garantia).toBeGreaterThan(ultimaA.azar);
  expect(ultimaO.fijo).toBeGreaterThan(50 * ultimaO.garantia);
  expect(ultimaO.hibrido).toBeLessThan(ultimaO.fijo / 10);
  for (const f of orden) expect(f.garantia / f.n).toBeLessThan(30);
});

test("the guaranteed selection is linear: doubling n doubles the bill", () => {
  const a = seleccionSegura(barajado(8000, 1), 4000).comparaciones;
  const b = seleccionSegura(barajado(16000, 1), 8000).comparaciones;
  expect(b / a).toBeGreaterThan(1.6);
  expect(b / a).toBeLessThan(2.4);
  const peor = seleccionSegura(ascendente(8000), 4000).comparaciones;
  expect(peor).toBeLessThan(30 * 8000);
  expect(seleccionSegura(descendente(8000), 4000).valor).toBe(4000);
});

test("each measured chapter walks its marks and hides what it asks", () => {
  for (const pasos of [
    pasosLineal(1),
    pasosConsultas(10000),
    pasosConstante("ordenado"),
  ]) {
    expect(pasos.length).toBeGreaterThan(2);
    for (const p of pasos) {
      if (!p.pregunta) continue;
      expect(p.pregunta.opciones).toContain(p.pregunta.respuesta);
      expect(p.datos.some((d) => d.oculto)).toBe(true);
    }
  }
});
