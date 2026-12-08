import { expect, test } from "bun:test";
import {
  alAzar,
  comparacionesInsercion,
  conInversiones,
  contarOrden,
  leerListas,
  medirCruce,
  medirEntradas,
  medirMemoria,
  pasosCruce,
  pasosEntradas,
  pasosMemoria,
  peorCaso,
  trazarAuxiliar,
  trazarEncima,
  trazarEscala,
  trazarInvarianteMezcla,
  trazarLista,
  trazarMezcla,
  trazarMontones,
  trazarNiveles,
  trazarOrden,
  trazarPruebaOrden,
} from "./merge-sort";

const EJEMPLO = [38, 27, 43, 3, 9, 82, 10, 5];
const valores = (r: readonly { valor: number }[]) => r.map((c) => c.valor);
const ordenado = (a: readonly number[]) =>
  a.every((v, k) => k === 0 || a[k - 1]! <= v);

test("the merge of the lesson: its fronts, its picks and its 4 comparisons", () => {
  const pasos = trazarMezcla([2, 5, 6], [1, 3, 4]);
  const frentes = pasos
    .filter((p) => p.fase === "compara")
    .map((p) => [p.izq[p.i], p.der[p.j]]);
  expect(frentes).toEqual([
    [2, 1],
    [2, 3],
    [5, 3],
    [5, 4],
  ]);
  const fin = pasos.at(-1)!;
  expect(fin.comparaciones).toBe(4);
  expect(valores(fin.r)).toEqual([1, 2, 3, 4, 5, 6]);
});

test("what is left over is copied without comparing", () => {
  const pasos = trazarMezcla([2, 5, 6], [1, 3, 4]);
  const resto = pasos.find((p) => p.fase === "resto")!;
  const antes = pasos[pasos.indexOf(resto) - 1]!;
  expect(resto.comparaciones).toBe(antes.comparaciones);
  expect(valores(resto.r).slice(-2)).toEqual([5, 6]);
});

test("a tie goes to the left list", () => {
  const fin = trazarMezcla([4], [4]).at(-1)!;
  expect(fin.r.map((c) => c.lado)).toEqual(["izq", "der"]);
});

test("merging costs at most n − 1 comparisons, and alternation reaches it", () => {
  const alterna = trazarMezcla([3, 27, 38, 43], [5, 9, 10, 82]).at(-1)!;
  expect(alterna.comparaciones).toBe(7);
  const seguidas = trazarMezcla([1, 2, 3, 4], [5, 6, 7, 8]).at(-1)!;
  expect(seguidas.comparaciones).toBe(4);
});

test("the invariant holds at every arrival of a correct merge", () => {
  for (const [izq, der] of [
    [
      [2, 5, 6],
      [1, 3, 4],
    ],
    [
      [1, 1, 9],
      [1, 8],
    ],
    [[7], [1, 2, 3]],
  ] as const) {
    const pasos = trazarMezcla(izq, der);
    expect(pasos.every((p) => p.cumple)).toBe(true);
  }
});

test("unsorted lists break the invariant and the result", () => {
  const pasos = trazarMezcla([5, 2, 6], [1, 3, 4]);
  expect(pasos.some((p) => !p.cumple)).toBe(true);
  expect(pasos.at(-1)!.ordenado).toBe(false);
});

test("each mistake fails the way the class says", () => {
  const pegar = trazarMezcla([2, 5, 6], [1, 3, 4], { variante: "pegar" }).at(
    -1,
  )!;
  expect(valores(pegar.r)).toEqual([2, 5, 6, 1, 3, 4]);
  expect(pegar.ordenado).toBe(false);
  expect(pegar.comparaciones).toBe(0);
  const sinResto = trazarMezcla([2, 5, 6], [1, 3, 4], {
    variante: "sin-resto",
  }).at(-1)!;
  expect(valores(sinResto.r)).toEqual([1, 2, 3, 4]);
  expect(sinResto.faltan).toEqual([5, 6]);
});

test("a question holds a comparison before its pick is shown", () => {
  const pasos = trazarMezcla([2, 5], [1, 3], { preguntar: "todas" });
  const p = pasos.find((x) => x.pregunta)!;
  expect(p.fase).toBe("compara");
  expect(p.r.length).toBe(0);
  expect(p.pregunta!.opciones).toContain(p.pregunta!.respuesta);
  expect(p.pregunta!.respuesta).toBe("1 de der");
  expect(pasos.filter((x) => x.pregunta).length).toBe(
    pasos.at(-1)!.comparaciones,
  );
});

test("the invariant chapter walks the four parts on real arrivals", () => {
  const pasos = trazarInvarianteMezcla([2, 5, 6], [1, 3, 4]);
  expect(pasos[0]!.parte).toBe("Inicio");
  expect(pasos[0]!.r.length).toBe(0);
  expect(pasos.filter((p) => p.parte === "Conservación").length).toBe(3);
  expect(pasos.at(-2)!.parte).toBe("Salida");
  expect(pasos.at(-1)!.parte).toBe("Terminación");
  expect(pasos.every((p) => p.cumple)).toBe(true);
});

test("the piles tell the same run", () => {
  const a = trazarMontones([2, 5, 6], [1, 3, 4]);
  const b = trazarMezcla([2, 5, 6], [1, 3, 4]);
  expect(a.map((p) => p.fase)).toEqual(b.map((p) => p.fase));
  expect(valores(a.at(-1)!.r)).toEqual([1, 2, 3, 4, 5, 6]);
});

test("reading two lists: sorted, separated and bounded", () => {
  expect(leerListas("2 5 6; 1 3 4")).toEqual({
    ok: true,
    izq: [2, 5, 6],
    der: [1, 3, 4],
  });
  expect(leerListas("2 5 6").ok).toBe(false);
  expect(leerListas("5 2; 1").ok).toBe(false);
  expect(leerListas("5 2; 1", { ordenadas: false }).ok).toBe(true);
  expect(leerListas("1 2 3 4 5 6; 1 2 3 4 5").ok).toBe(false);
});

test("the seven merges of the lesson, in the order of the recursion", () => {
  const pasos = trazarOrden(EJEMPLO, { hojas: false });
  const mezclas = pasos
    .filter((p) => p.fase === "mezcla")
    .map((p) => p.mezcla!);
  expect(mezclas.map((m) => [m.izq, m.der])).toEqual([
    [[38], [27]],
    [[43], [3]],
    [
      [27, 38],
      [3, 43],
    ],
    [[9], [82]],
    [[10], [5]],
    [
      [9, 82],
      [5, 10],
    ],
    [
      [3, 27, 38, 43],
      [5, 9, 10, 82],
    ],
  ]);
  expect(mezclas.map((m) => m.comparaciones)).toEqual([1, 1, 3, 1, 1, 3, 7]);
  expect(pasos.at(-1)!.comparaciones).toBe(17);
  expect(pasos.at(-1)!.sumandos).toEqual([1, 1, 3, 1, 1, 3, 7]);
  expect(mezclas.at(-1)!.r).toEqual([3, 5, 9, 10, 27, 38, 43, 82]);
});

test("going down compares nothing", () => {
  const pasos = trazarOrden(EJEMPLO);
  for (const p of pasos.filter((x) => x.fase === "parte"))
    expect(p.comparaciones).toBe(p.sumandos.reduce((s, v) => s + v, 0));
  expect(pasos.find((p) => p.fase === "parte")!.comparaciones).toBe(0);
});

test("the tree finishes the left half before touching the right", () => {
  const pasos = trazarOrden(EJEMPLO, { hojas: false });
  const partes = pasos.filter((p) => p.fase === "parte").map((p) => p.foco);
  expect(partes.slice(0, 3)).toEqual(["0-8", "0-4", "0-2"]);
  expect(partes.indexOf("4-8")).toBeGreaterThan(partes.indexOf("2-4"));
  const fin = pasos.at(-1)!;
  expect(fin.fichas.every((f) => f.nivel === 0)).toBe(true);
  const porCol = [...fin.fichas].sort((a, b) => a.col - b.col);
  expect(ordenado(porCol.map((f) => f.valor))).toBe(true);
});

test("an odd length leaves one value less on the left", () => {
  const p = trazarOrden([5, 2, 9, 1, 7]).find((x) => x.fase === "parte")!;
  expect(p.nodos.map((n) => n.hi - n.lo)).toEqual([5, 2, 3]);
});

test("a question on the next merge is asked before it runs", () => {
  const pasos = trazarOrden(EJEMPLO, { hojas: false, preguntarEn: [2, 3] });
  const k = pasos.findIndex((p) => p.pregunta);
  const p = pasos[k]!;
  expect(p.sumandos.length).toBe(2);
  expect(p.pregunta!.respuesta).toBe("[27, 38] + [3, 43]");
  expect(p.pregunta!.opciones).toContain("[9] + [82]");
  expect(pasos[k + 1]!.fase).toBe("mezcla");
  expect(pasos.filter((x) => x.pregunta).length).toBe(2);
});

test("the proof stands on moments of the run", () => {
  const [base, paso, baja, junto] = trazarPruebaOrden(EJEMPLO);
  expect(base!.fase).toBe("base");
  expect(paso!.fase).toBe("mezcla");
  expect(baja!.texto).toContain("8, 4, 2, 1");
  expect(junto!.fase).toBe("fin");
});

test("every level places the n values and the sum is the real one", () => {
  const pasos = trazarNiveles(EJEMPLO);
  const fin = pasos.at(-1)!;
  expect(fin.filas.map((f) => f.colocados)).toEqual([8, 8, 8]);
  expect(fin.filas.map((f) => f.comparaciones).reduce((s, v) => s + v)).toBe(
    17,
  );
  expect(fin.filas.length).toBe(3);
});

test("a level question comes before the rise of that level", () => {
  const pasos = trazarNiveles(EJEMPLO, true);
  const k = pasos.findIndex((p) => p.pregunta);
  expect(pasos[k]!.pregunta!.respuesta).toBe("8");
  expect(pasos[k + 1]!.filas.length).toBe(pasos[k]!.filas.length + 1);
});

test("the table of inputs of 8 values comes out of the runs", () => {
  expect(contarOrden([1, 2, 3, 4, 5, 6, 7, 8]).comparaciones).toBe(12);
  expect(contarOrden([8, 7, 6, 5, 4, 3, 2, 1]).comparaciones).toBe(12);
  expect(contarOrden(EJEMPLO).comparaciones).toBe(17);
  expect(contarOrden(peorCaso(8)).comparaciones).toBe(17);
  expect(comparacionesInsercion([1, 2, 3, 4, 5, 6, 7, 8])).toBe(7);
  expect(comparacionesInsercion(EJEMPLO)).toBe(22);
});

test("the worst case reaches n⌈log₂ n⌉ − 2^⌈log₂ n⌉ + 1", () => {
  for (const n of [2, 3, 5, 8, 13, 100, 1000]) {
    const l = Math.ceil(Math.log2(n));
    expect(contarOrden(peorCaso(n)).comparaciones).toBe(n * l - 2 ** l + 1);
    expect([...peorCaso(n)].sort((a, b) => a - b)).toEqual([
      ...Array(n).keys(),
    ]);
  }
  expect(contarOrden(peorCaso(1000)).comparaciones).toBe(8977);
});

test("no input of 1000 gets past the worst case", () => {
  for (let s = 1; s < 8; s++)
    expect(contarOrden(alAzar(1000, s)).comparaciones).toBeLessThanOrEqual(
      8977,
    );
});

test("an input can be built with an exact number of inversions", () => {
  const inv = (a: Int32Array) => {
    let c = 0;
    for (let i = 0; i < a.length; i++)
      for (let j = i + 1; j < a.length; j++) if (a[i]! > a[j]!) c += 1;
    return c;
  };
  for (const k of [0, 1, 10, 500, 4950]) {
    const a = conInversiones(100, k, 7);
    expect(inv(a)).toBe(k);
    expect([...a].sort((x, y) => x - y)).toEqual([...Array(100).keys()]);
  }
});

test("the scale counts real levels, up to a million", () => {
  const pasos = trazarEscala(1000);
  const fin = pasos.at(-1)!;
  expect(fin.niveles).toBe(10);
  expect(fin.filas.length).toBe(10);
  expect(fin.comparaciones).toBeLessThanOrEqual(8977);
  expect(fin.comparaciones).toBeGreaterThan(8000);
  const millon = trazarEscala(1_000_000).at(-1)!;
  expect(millon.niveles).toBe(20);
  expect(millon.comparaciones).toBeLessThan(20_000_000);
  expect(millon.comparaciones).toBeGreaterThan(18_000_000);
});

test("a tie to the left keeps the order; a tie to the right loses it", () => {
  const a = [3, 1, 3, 2, 1, 3];
  const bien = trazarOrden(a, { condicion: "<" }).at(-1)!;
  const mal = trazarOrden(a, { condicion: "≤" }).at(-1)!;
  expect(bien.cruces).toBe(0);
  expect(bien.empates).toBeGreaterThan(0);
  expect(mal.cruces).toBeGreaterThan(0);
  const clave = (p: typeof bien) =>
    [...p.fichas].sort((x, y) => x.col - y.col).map((f) => f.valor);
  expect(clave(bien)).toEqual([1, 1, 2, 3, 3, 3]);
  expect(clave(mal)).toEqual([1, 1, 2, 3, 3, 3]);
});

test("writing over the array loses values", () => {
  const pasos = trazarEncima([2, 5, 6], [1, 3, 4]);
  expect(pasos[1]!.pregunta).toBeDefined();
  const fin = pasos.at(-1)!;
  expect(fin.a).toEqual([1, 1, 1, 1, 3, 4]);
  expect([...fin.perdidos].sort((x, y) => x - y)).toEqual([2, 5, 6]);
  expect(fin.perdidos.length).toBeGreaterThan(0);
});

test("the spare array keeps every value and writes each one twice", () => {
  const pasos = trazarAuxiliar([2, 5, 6], [1, 3, 4]);
  const fin = pasos.at(-1)!;
  expect(fin.fase).toBe("vuelve");
  expect(valores(fin.r)).toEqual([1, 2, 3, 4, 5, 6]);
  expect(fin.escrituras).toBe(12);
  expect(pasos.at(-2)!.escrituras).toBe(6);
});

test("a list merges by changing links, without a new cell", () => {
  const pasos = trazarLista([2, 5, 6], [1, 3, 4]);
  const fin = pasos.at(-1)!;
  const orden: number[] = [];
  for (let n: number | null = fin.cabeza; n !== null; n = fin.sig[n] ?? null)
    orden.push(fin.nodos[n]!.valor);
  expect(orden).toEqual([1, 2, 3, 4, 5, 6]);
  expect(fin.comparaciones).toBe(4);
  expect(fin.cambios).toBe(5);
});

test("the memory of the copies peaks around 2n, and the stack at log n", () => {
  const m = medirMemoria(1024);
  expect(m.pico).toBeGreaterThanOrEqual(2048);
  expect(m.pico).toBeLessThanOrEqual(2 * 1024 + 16);
  expect(m.ultimaMezcla).toBe(2048);
  expect(m.marcos).toBe(11);
  expect(m.vivas.at(-1)).toBe(1024);
  const pasos = pasosMemoria(m);
  expect(pasos.some((p) => p.pregunta?.respuesta === "2048")).toBe(true);
  for (let k = 1; k < pasos.length; k++)
    expect(pasos[k]!.hasta).toBeGreaterThanOrEqual(pasos[k - 1]!.hasta);
});

test("the table for n = 1000 comes out of the runs", () => {
  const filas = medirEntradas(1000);
  const por = (id: string) => filas.find((f) => f.id === id)!;
  const azar = por("azar");
  expect(azar.insercion).toBeGreaterThan(230_000);
  expect(azar.insercion).toBeLessThan(270_000);
  expect(azar.mezcla).toBeLessThanOrEqual(8977);
  expect(azar.conviene).toBe("Merge sort");
  expect(por("reves").insercion).toBe(499_500);
  expect(por("reves").mezcla).toBeGreaterThan(4900);
  expect(por("reves").mezcla).toBeLessThan(5100);
  expect(por("ordenada").insercion).toBe(999);
  expect(por("ordenada").mezcla).toBe(4932);
  expect(por("ordenada").conviene).toBe("Inserción");
  const casi = por("casi");
  expect(casi.insercion).toBeGreaterThanOrEqual(999);
  expect(casi.insercion).toBeLessThanOrEqual(1009);
  expect(casi.mezcla).toBeGreaterThan(4900);
  expect(casi.mezcla).toBeLessThan(5000);
  expect(casi.conviene).toBe("Inserción");
  expect(pasosEntradas(filas).filter((p) => p.pregunta).length).toBe(4);
});

test("insertion loses once inversions pass n log n, roughly", () => {
  const filas = medirCruce(1000);
  expect(filas[0]!.inversiones).toBe(0);
  expect(filas[0]!.insercion).toBeLessThan(filas[0]!.mezcla);
  expect(filas.at(-1)!.inversiones).toBe(499_500);
  expect(filas.at(-1)!.insercion).toBeGreaterThan(filas.at(-1)!.mezcla);
  const cruza = filas.find((f) => f.insercion > f.mezcla)!;
  expect(cruza.inversiones).toBeGreaterThan(1000);
  expect(cruza.inversiones).toBeLessThan(40_000);
  const pasos = pasosCruce(filas);
  expect(pasos.at(-1)!.hasta).toBe(filas.length);
  expect(pasos.some((p) => p.pregunta)).toBe(true);
});
