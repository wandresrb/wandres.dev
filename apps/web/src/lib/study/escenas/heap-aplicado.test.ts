import { expect, test } from "bun:test";
import { ascendente, barajado } from "./quicksort";
import {
  correrHeapsort,
  correrMezcla,
  correrTopK,
  cotaDosEnDos,
  cotaFases,
  cotaFiltro,
  cotaMezclaHeap,
  cotaOrdenar,
  leerListas,
  medirCache,
  medirMezcla,
  pasosBajadas,
  pasosFases,
  pasosFiltro,
  pasosMezcla,
  pasosSaltos,
  peorFlujo,
  trazarCabezas,
  trazarEstante,
  trazarPortero,
} from "./heap-aplicado";

const ordenados = (x: readonly number[]) => [...x].sort((p, q) => p - q);
const EJEMPLO = [4, 7, 2, 9, 5, 8];
const FLUJO = [4, 10, 3, 8, 6, 12, 1, 9];
const LISTAS = [[1, 4, 9], [2, 3], [], [5, 6, 7, 8]];

test("heapsort writes the lesson's two tables", () => {
  const r = correrHeapsort(EJEMPLO);
  expect(r.construir).toEqual([
    [4, 7, 8, 9, 5, 2],
    [4, 9, 8, 7, 5, 2],
    [9, 7, 8, 4, 5, 2],
  ]);
  expect(r.extraer).toEqual([
    { intercambio: [2, 7, 8, 4, 5, 9], bajado: [8, 7, 2, 4, 5, 9] },
    { intercambio: [5, 7, 2, 4, 8, 9], bajado: [7, 5, 2, 4, 8, 9] },
    { intercambio: [4, 5, 2, 7, 8, 9], bajado: [5, 4, 2, 7, 8, 9] },
    { intercambio: [2, 4, 5, 7, 8, 9], bajado: [4, 2, 5, 7, 8, 9] },
    { intercambio: [2, 4, 5, 7, 8, 9], bajado: [2, 4, 5, 7, 8, 9] },
  ]);
  expect(r.ordenado).toEqual([2, 4, 5, 7, 8, 9]);
});

test("heapsort sorts anything, and the exercise's heap comes out of it", () => {
  for (const a of [[1], [2, 1], [3, 3, 3], [5, -1, 5, 0], barajado(200, 3)])
    expect(correrHeapsort(a).ordenado).toEqual(ordenados(a));
  const r = correrHeapsort([5, 3, 9, 1, 7, 4, 6, 2]);
  expect(r.construir.at(-1)).toEqual([9, 7, 6, 2, 3, 4, 5, 1]);
  expect(r.extraer[0]!.bajado).toEqual([7, 3, 6, 2, 1, 4, 5, 9]);
});

test("each phase stays under the lesson's bound", () => {
  for (const n of [1000, 64000]) {
    const r = correrHeapsort(barajado(n, 5));
    expect(r.comparacionesConstruir).toBeLessThanOrEqual(
      cotaFases(n).construir,
    );
    expect(r.comparacionesExtraer).toBeLessThanOrEqual(cotaFases(n).extraer);
    expect(r.comparacionesExtraer).toBeGreaterThan(
      5 * r.comparacionesConstruir,
    );
  }
  const millon = cotaFases(1000000);
  expect(millon.construir).toBe(2000000);
  expect(Math.round(millon.extraer / 1e6)).toBe(40);
});

test("bajar with n instead of fin breaks the sort and moves a placed value", () => {
  const r = correrHeapsort(EJEMPLO, true);
  expect(r.ordenado).not.toEqual(ordenados(EJEMPLO));
  const pasos = trazarEstante(EJEMPLO, "error");
  expect(pasos.at(-1)!.movidos.length).toBeGreaterThan(0);
  expect(pasos.at(-1)!.a).toEqual(r.ordenado);
  const bien = trazarEstante(EJEMPLO, "completo");
  expect(bien.every((p) => p.movidos.length === 0)).toBe(true);
});

test("the shelf walks the real run, and its invariant holds at every turn", () => {
  const pasos = trazarEstante(barajado(12, 9), "completo");
  expect(pasos.at(-1)!.a).toEqual(ascendente(12));
  expect(new Set(pasos.at(-1)!.ids).size).toBe(12);
  for (const p of pasos.filter((x) => x.fase === "extrae")) {
    expect(p.heapBien).toBe(true);
    expect(p.estanteBien).toBe(true);
  }
  for (const [k, p] of pasos.entries())
    if (k > 0 && pasos[k - 1]!.pared < 12)
      for (let q = pasos[k - 1]!.pared; q < 12; q += 1)
        expect(p.a[q]).toBe(pasos[k - 1]!.a[q]!);
});

test("the shelf's chapters start where the class needs them", () => {
  const idea = trazarEstante(EJEMPLO, "idea");
  expect(idea[0]!.a).toEqual([9, 7, 8, 4, 5, 2]);
  expect(idea.at(-1)!.a).toEqual([2, 4, 5, 7, 8, 9]);
  const construir = trazarEstante(EJEMPLO, "construir");
  expect(construir[0]!.a).toEqual(EJEMPLO);
  expect(construir.at(-1)!.a).toEqual([9, 7, 8, 4, 5, 2]);
  expect(construir.at(-1)!.pared).toBe(6);
});

test("a question never shows its answer on its step", () => {
  for (const pasos of [
    trazarEstante(EJEMPLO, "idea"),
    trazarEstante(EJEMPLO, "construir"),
    trazarPortero(FLUJO, 3, { tipo: "min", preguntas: "todas" }),
    trazarCabezas(LISTAS, "heap"),
  ])
    for (const p of pasos)
      if (p.pregunta) {
        expect(p.pregunta.opciones).toContain(p.pregunta.respuesta);
        expect(new Set(p.pregunta.opciones).size).toBeGreaterThan(1);
      }
  const q = trazarEstante(EJEMPLO, "idea").find(
    (p) => p.pregunta && p.fase === "mira",
  )!;
  expect(q.m).toBeUndefined();
});

test("top-k writes the lesson's table", () => {
  const r = correrTopK(FLUJO, 3);
  expect(r.estados).toEqual([
    [4],
    [4, 10],
    [3, 10, 4],
    [4, 10, 8],
    [6, 10, 8],
    [8, 10, 12],
    [8, 10, 12],
    [9, 10, 12],
  ]);
  expect(correrTopK([5, 1, 9, 3, 7, 8, 2], 3).heap).toEqual([7, 8, 9]);
  expect(correrTopK([12, 4, 15, 7, 9, 18, 3, 14, 10, 16], 5).heap).toEqual([
    12, 14, 15, 16, 18,
  ]);
});

test("the gate keeps the k largest at every value it finishes", () => {
  const flujo = barajado(12, 4);
  const pasos = trazarPortero(flujo, 4, { tipo: "min", preguntas: "no" });
  for (const p of pasos.filter((x) => x.fase !== "llega")) {
    expect(p.cumple).toBe(true);
    expect(p.heap.length).toBeLessThanOrEqual(4);
  }
  const fin = pasos.at(-1)!;
  expect(ordenados(fin.heap.map((id) => flujo[id]!))).toEqual([9, 10, 11, 12]);
  expect(fin.fuera.length).toBe(8);
});

test("a max-heap gate loses a value that belongs among the k largest", () => {
  const pasos = trazarPortero(FLUJO, 3, { tipo: "max", preguntas: "no" });
  expect(pasos.some((p) => p.fase === "descarta" && !p.cumple)).toBe(true);
  const fin = pasos.at(-1)!;
  expect(ordenados(fin.heap.map((id) => FLUJO[id]!))).not.toEqual([9, 10, 12]);
  expect(fin.hojas.length).toBeGreaterThan(0);
});

test("the lesson's bounds for the filter", () => {
  expect(cotaFiltro(400000, 16)).toBe(3600000);
  expect(cotaFiltro(400000, 300000)).toBe(14800000);
  expect(cotaOrdenar(400000)).toBe(7075713);
  expect(cotaFiltro(1000000, 16)).toBe(9000000);
  expect(cotaFiltro(1000000, 800000)).toBe(39000000);
  expect(cotaOrdenar(1000000)).toBe(18951425);
});

test("the measured filter never passes its bound, and the worst flow gets close", () => {
  const n = 4000;
  for (const k of [4, 16, 256, 3000]) {
    const peor = correrTopK(peorFlujo(n, k), k).comparaciones;
    expect(peor).toBeLessThanOrEqual(cotaFiltro(n, k));
    expect(peor).toBeGreaterThan(cotaFiltro(n, k) * 0.45);
    expect(correrTopK(barajado(n, 2), k).comparaciones).toBeLessThan(peor);
  }
});

test("each value of the filter costs what a chapter says, on real numbers", () => {
  const pasos = pasosFiltro(4000, "peor");
  const ultimo = pasos.at(-1)!;
  expect(ultimo.marcas.at(-1)).toBe(3000);
  expect(ultimo.series.map((s) => s.nombre)).toEqual([
    "Heap",
    "Ordenar",
    "Cota del heap",
  ]);
  const heap = ultimo.series[0]!.valores as number[];
  const orden = ultimo.series[1]!.valores as number[];
  expect(heap[0]).toBeLessThan(orden[0]!);
  expect(heap.at(-1)).toBeGreaterThan(orden.at(-1)!);
  expect(pasos.some((p) => p.pregunta)).toBe(true);
  const azar = pasosFiltro(4000, "azar").at(-1)!;
  expect((azar.series[0]!.valores as number[]).at(-1)).toBeLessThan(
    (azar.series[1]!.valores as number[]).at(-1)!,
  );
});

test("the merge writes the lesson's table", () => {
  const r = correrMezcla(LISTAS);
  expect(r.salida).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
  expect(r.cabezas).toEqual([
    [1, 2, 5],
    [2, 4, 5],
    [3, 4, 5],
    [4, 5],
    [5, 9],
    [6, 9],
    [7, 9],
    [8, 9],
    [9],
    [],
  ]);
  expect(r.mayorHeap).toBe(3);
});

test("the merge's exercise and its invariant", () => {
  const r = correrMezcla([[2, 8], [], [1, 3, 4], [5]]);
  expect(r.cabezas.slice(0, 3)).toEqual([
    [1, 2, 5],
    [2, 3, 5],
    [3, 5, 8],
  ]);
  const pasos = trazarCabezas(LISTAS, "heap");
  for (const p of pasos.filter(
    (x) => x.fase === "entra" || x.fase === "agotada",
  ))
    expect(p.cumple).toBe(true);
  expect(pasos.at(-1)!.salida.length).toBe(9);
  expect(Math.max(...pasos.map((p) => p.heap.length))).toBe(3);
});

test("comparing every head counts k − 1 for each value", () => {
  const pasos = trazarCabezas(LISTAS, "todas");
  expect(pasos.at(-1)!.salida.length).toBe(9);
  expect(pasos.at(-1)!.heap.length).toBe(0);
  const sale = pasos.filter((p) => p.fase === "mira");
  expect(sale[0]!.comparaciones).toBe(2);
});

test("the lesson's bounds for the merge", () => {
  expect(cotaMezclaHeap(32000, 64)).toBe(576000);
  expect(cotaMezclaHeap(60000, 2)).toBe(180000);
  expect(cotaDosEnDos(64, 500)).toBe(1039437);
  const m = medirMezcla(64, 500);
  expect(m.dosEnDos).toBe(1039437);
  expect(m.todas).toBeLessThanOrEqual(2016000);
  expect(m.todas).toBeGreaterThan(2000000);
  expect(m.heap).toBeLessThanOrEqual(576000);
  const dos = medirMezcla(2, 30000);
  expect(dos.dosEnDos).toBe(59999);
  expect(dos.heap).toBeLessThanOrEqual(180000);
});

test("the merge chart ends with the heap ahead at 64 lists", () => {
  const pasos = pasosMezcla();
  const fin = pasos.at(-1)!;
  expect(fin.marcas).toEqual([2, 4, 8, 16, 32, 64]);
  const [todas, dos, heap] = fin.series.map((s) => s.valores as number[]);
  expect(heap!.at(-1)).toBeLessThan(dos!.at(-1)!);
  expect(dos!.at(-1)).toBeLessThan(todas!.at(-1)!);
  expect(pasos.some((p) => p.pregunta?.respuesta === "El heap")).toBe(true);
});

test("the calls of bajar: the build is short, the extraction is tall", () => {
  const pasos = pasosBajadas(1);
  const { llamadas } = pasos.at(-1)!;
  const construir = llamadas!.filter((l) => l.etapa === "construir");
  const extraer = llamadas!.filter((l) => l.etapa === "extraer");
  expect(construir.length).toBe(31);
  expect(extraer.length).toBe(62);
  const media = (x: typeof construir) =>
    x.reduce((s, l) => s + l.niveles, 0) / x.length;
  expect(media(extraer)).toBeGreaterThan(2 * media(construir));
  expect(construir.filter((l) => l.niveles === 0).length).toBeGreaterThan(0);
});

test("the phases chart counts both phases at each n", () => {
  const fin = pasosFases(1).at(-1)!;
  const [extraer, construir] = fin.series.map((s) => s.valores as number[]);
  expect(construir!.length).toBe(fin.marcas.length);
  for (let k = 1; k < construir!.length; k += 1) {
    expect(construir![k]! / construir![k - 1]!).toBeGreaterThan(3.5);
    expect(construir![k]! / construir![k - 1]!).toBeLessThan(4.5);
    expect(extraer![k]!).toBeGreaterThan(4 * extraer![k - 1]!);
  }
});

test("a toy cache misses more under heapsort than under the other two", () => {
  const m = medirCache(1 << 14);
  expect(m.heapsort).toBeGreaterThan(1.5 * m.quicksort);
  expect(m.heapsort).toBeGreaterThan(1.5 * m.mergesort);
  const fin = pasosSaltos().at(-1)!;
  expect(fin.marcas).toEqual(["Merge sort", "Quicksort", "Heapsort"]);
  expect(pasosSaltos().some((p) => p.pregunta?.respuesta === "Heapsort")).toBe(
    true,
  );
});

test("the lists a student types are read and checked", () => {
  const bien = leerListas("1 4 9 / 2 3 / / 5 6 7 8");
  expect(bien).toEqual({ ok: true, listas: LISTAS });
  expect(leerListas("1 2").ok).toBe(false);
  expect(leerListas("3 1 / 2").ok).toBe(false);
  expect(leerListas("x / 2").ok).toBe(false);
  expect(leerListas("1 2 3 4 5 6 7 / 1").ok).toBe(false);
  expect(leerListas("1 2 3 4 5 6 / 1 2 3 4 5 6 / 1 2 3").ok).toBe(false);
});
