import { expect, test } from "bun:test";
import {
  RECURRENCIAS_ROTAS,
  casoMaestro,
  claseDe,
  contar,
  contarPorNivel,
  costoTotal,
  cruzan,
  ejecutarPotencia,
  esPotenciaDe,
  fraccion,
  llamadaQueSepara,
  medirPartes,
  mezclarContandoCruces,
  nivelesDe,
  rangos,
  trazarAbanico,
  trazarArbol,
  trazarBloques,
  trazarCarrera,
  trazarClases,
  trazarContar,
  trazarExponente,
  trazarForma,
  trazarHilos,
  trazarMaestro,
  trazarReceta,
  trazarRoto,
  trazarTotal,
  trazarUnaVez,
  uniforme,
  type Recurrencia,
} from "./divide-y-venceras";
import { inversiones } from "./insercion";

const EJEMPLO = [5, 2, 6, 1, 3, 4];

function recursivo(rec: Recurrencia, n: number): number {
  if (n <= 1) return 1;
  return (
    rec.paga(n) +
    rec.partes.reduce(
      (s, b) => s + recursivo(rec, Math.max(1, Math.floor(n / b))),
      0,
    )
  );
}

test("the recipe sorts, and each sort pays in its own phase", () => {
  for (const algoritmo of ["merge", "quick"] as const) {
    const fin = trazarReceta([5, 2, 9, 1, 7], algoritmo).at(-1)!;
    const orden = [...fin.piezas].sort((x, y) => x.pos - y.pos);
    expect(orden.map((p) => p.valor)).toEqual([1, 2, 5, 7, 9]);
    expect(new Set(fin.piezas.map((p) => p.grupo))).toEqual(new Set([0]));
  }
  const merge = trazarReceta([5, 2, 9, 1], "merge");
  expect(merge[1]!.enDividir).toBe(0);
  expect(merge.at(-1)!.enCombinar).toBeGreaterThan(0);
  const quick = trazarReceta([5, 2, 9, 1], "quick");
  expect(quick[1]!.enDividir).toBe(3);
  expect(quick.at(-1)!.enCombinar).toBe(0);
});

test("the recipe's question comes before the pieces come together", () => {
  for (const algoritmo of ["merge", "quick"] as const) {
    const pasos = trazarReceta([5, 2, 9, 1], algoritmo);
    const k = pasos.findIndex((p) => p.pregunta);
    expect(pasos[k]!.fase).toBe("vencer");
    expect(pasos[k]!.piezas.some((p) => p.grupo !== 0)).toBe(true);
  }
});

test("a whole run pays only where the lesson says", () => {
  const a = [38, 27, 43, 3, 9, 82, 10, 5];
  const merge = contarPorNivel(a, "merge");
  const quick = contarPorNivel(a, "quick");
  const ordenado = [...a].sort((x, y) => x - y);
  expect(merge.ordenado).toEqual(ordenado);
  expect(quick.ordenado).toEqual(ordenado);
  expect(merge.dividir.every((v) => v === 0)).toBe(true);
  expect(merge.combinar.reduce((s, v) => s + v, 0)).toBeGreaterThan(0);
  expect(quick.combinar.every((v) => v === 0)).toBe(true);
  expect(trazarTotal(a, "merge").at(-1)!.combinar).toEqual(merge.combinar);
});

test("the lesson's multiplications", () => {
  expect(ejecutarPotencia(8, "a").multiplicaciones).toBe(7);
  expect(ejecutarPotencia(64, "a").multiplicaciones).toBe(63);
  expect(ejecutarPotencia(64, "b").multiplicaciones).toBe(6);
  expect(ejecutarPotencia(64, "bucle").multiplicaciones).toBe(63);
});

test("each multiplication joins two touching blocks, and they end as one", () => {
  for (const version of ["bucle", "a", "b"] as const) {
    for (const n of [2, 8, 64]) {
      const fin = trazarBloques(n, version).at(-1)!;
      expect(fin.bloques[0]).toEqual([0, n]);
      expect(fin.multiplicaciones).toBe(
        ejecutarPotencia(n, version).multiplicaciones,
      );
      if (version !== "b") expect(fin.bloques).toHaveLength(1);
    }
  }
});

test("potencia_b only copies: its right halves are never computed", () => {
  const fin = trazarBloques(8, "b").at(-1)!;
  expect(fin.copias).toEqual([1, 2, 3, 4, 5, 6, 7]);
  expect(fin.bloques).toHaveLength(1);
  expect(trazarBloques(8, "a").at(-1)!.copias).toEqual([]);
});

test("the level sums of potencia_a are the ones of the lesson", () => {
  expect(trazarBloques(8, "a").at(-1)!.porTamano).toEqual([
    [2, 4],
    [4, 2],
    [8, 1],
  ]);
});

test("the question of a block scene hides the count", () => {
  const p = trazarBloques(8, "a")[0]!;
  expect(p.multiplicaciones).toBe(0);
  expect(p.pregunta!.respuesta).toBe("7");
  expect(p.pregunta!.opciones).toContain("7");
  expect(trazarBloques(8, "b")[0]!.pregunta!.respuesta).toBe("3");
});

test("large powers are told in few steps, with the same result", () => {
  expect(trazarBloques(64, "a").length).toBeLessThan(10);
  expect(trazarBloques(64, "bucle").length).toBeLessThan(10);
});

test("the race ends where the lesson's table does", () => {
  const pasos = trazarCarrera(64);
  expect(pasos[0]!.filas.map((f) => f.total)).toEqual([63, 63, 6]);
  expect(pasos.map((p) => p.t)).toEqual([0, 6, 63]);
  expect(trazarCarrera(2).map((p) => p.t)).toEqual([0, 1]);
});

test("threads cross exactly on the inversions", () => {
  for (const a of [EJEMPLO, [3, 1, 3, 2], [1, 2, 3], [9, 7, 5]]) {
    const r = rangos(a);
    const cruces: [number, number][] = [];
    for (let i = 0; i < a.length; i++)
      for (let j = i + 1; j < a.length; j++)
        if (cruzan(r, i, j)) cruces.push([i, j]);
    expect(cruces).toEqual(inversiones(a));
  }
});

test("the walk over the threads looks at every pair and finds 8", () => {
  const fin = trazarHilos(EJEMPLO).at(-1)!;
  expect(fin.pares).toBe(15);
  expect(fin.visibles).toHaveLength(8);
  expect(trazarHilos([1, 2, 3, 4]).at(-1)!.visibles).toHaveLength(0);
  expect(trazarHilos([4, 3, 2, 1]).at(-1)!.visibles).toHaveLength(6);
});

test("a thread question hides its own crossings", () => {
  const pasos = trazarHilos(EJEMPLO, 2);
  const k = pasos.findIndex((p) => p.pregunta);
  expect(pasos[k]!.a[pasos[k]!.mirando!]).toBe(6);
  expect(pasos[k]!.foco).toEqual([]);
  expect(pasos[k]!.pregunta!.respuesta).toBe("3");
  expect(pasos[k + 1]!.foco).toHaveLength(3);
});

test("the three classes split the inversions of the lesson", () => {
  const fin = trazarClases(EJEMPLO).at(-1)!;
  expect(fin.cuentas).toEqual({ izq: 1, der: 0, cruzada: 7 });
  expect(claseDe(3, 0, 1)).toBe("izq");
  expect(claseDe(3, 3, 4)).toBe("der");
  expect(claseDe(3, 2, 3)).toBe("cruzada");
});

test("the merge counts 3 + 2 + 2 on the last merge of the lesson", () => {
  const { sacados, c } = mezclarContandoCruces([2, 5, 6], [1, 3, 4]);
  expect(c).toBe(7);
  expect(sacados.map((s) => s.suma)).toEqual([3, 0, 2, 2, 0, 0]);
});

test("the fan lights exactly what is left on the left", () => {
  const pasos = trazarAbanico(EJEMPLO);
  const fin = pasos.at(-1)!;
  expect(fin.c).toBe(7);
  expect(fin.sumandos).toEqual([3, 2, 2]);
  expect(fin.salida).toHaveLength(6);
  for (const p of pasos)
    if (p.fase === "der") expect(p.abanico.length).toBe(p.izq.length - p.i);
});

test("the fan's questions come before the value leaves", () => {
  const pasos = trazarAbanico(EJEMPLO);
  const conPregunta = pasos.filter((p) => p.pregunta);
  expect(conPregunta).toHaveLength(2);
  for (const p of conPregunta) {
    expect(p.fase).toBe("compara");
    expect(p.abanico).toEqual([]);
    expect(p.pregunta!.respuesta).toBe("2");
  }
});

test("contar agrees with counting pair by pair", () => {
  const casos = [
    EJEMPLO,
    [4, 1, 3, 2, 5],
    [1, 2, 3],
    [9, 8, 7, 6],
    [3, 3, 1, 1],
    [2, 1],
  ];
  for (const a of casos) {
    const r = contar(a);
    expect(r.total).toBe(inversiones(a).length);
    expect(r.salida).toEqual([...a].sort((x, y) => x - y));
  }
});

test("the table of the lesson comes out of the run", () => {
  const { filas, total } = contar(EJEMPLO);
  expect(filas.map((f) => [f.izq, f.der, f.c, f.salida])).toEqual([
    [[2], [6], 0, [2, 6]],
    [[5], [2, 6], 1, [2, 5, 6]],
    [[3], [4], 0, [3, 4]],
    [[1], [3, 4], 0, [1, 3, 4]],
    [[2, 5, 6], [1, 3, 4], 7, [1, 2, 3, 4, 5, 6]],
  ]);
  expect(total).toBe(8);
});

test("a run keeps every slice sorted as it goes", () => {
  const pasos = trazarContar(EJEMPLO);
  expect(pasos.at(-1)!.actual).toEqual([1, 2, 3, 4, 5, 6]);
  expect(pasos.at(-1)!.total).toBe(8);
  expect(pasos.filter((p) => p.fase === "mezcla")).toHaveLength(5);
  for (const p of pasos) expect(new Set(p.orden).size).toBe(6);
});

test("forgetting c gives 0, and adding 1 falls short", () => {
  expect(contar(EJEMPLO, "sin-c").total).toBe(0);
  expect(contar(EJEMPLO, "suma-uno").total).toBe(4);
  expect(trazarContar(EJEMPLO, "suma-uno").at(-1)!.reales).toBe(8);
});

test("each pair is separated by exactly one call", () => {
  for (const a of [EJEMPLO, [7, 6, 5, 4, 3, 2, 1, 0]]) {
    const { llamadas } = contar(a);
    for (let i = 0; i < a.length; i++)
      for (let j = i + 1; j < a.length; j++) {
        const separan = llamadas.filter(
          (l) => l.lo <= i && i < l.mitad && l.mitad <= j && j < l.hi,
        );
        expect(separan).toHaveLength(1);
        expect(llamadaQueSepara(llamadas, i, j)).toBeGreaterThanOrEqual(0);
      }
  }
});

test("the calls receive what the table of merges counted", () => {
  const fin = trazarUnaVez(EJEMPLO).at(-1)!;
  expect(fin.cuentas.reduce((s, v) => s + v, 0)).toBe(8);
  const { filas } = contar(EJEMPLO);
  fin.llamadas.forEach((l, k) => {
    const fila = filas.find((f) => f.lo === l.lo && f.hi === l.hi)!;
    expect(fin.cuentas[k]).toBe(fila.c);
  });
});

test("the three trees of the lesson", () => {
  const trabajo = (a: number, b: number, c: number, n: number) =>
    nivelesDe(uniforme(a, b, c), n).map((l) => l.trabajo);
  expect(trabajo(2, 2, 1, 8)).toEqual([8, 8, 8, 8]);
  expect(trabajo(4, 2, 1, 8)).toEqual([8, 16, 32, 64]);
  expect(trabajo(2, 2, 2, 16)).toEqual([256, 128, 64, 32, 16]);
  expect(trabajo(3, 2, 1, 16)).toEqual([16, 24, 36, 54, 81]);
  const total = (a: number, b: number, c: number, n: number) =>
    costoTotal(nivelesDe(uniforme(a, b, c), n));
  expect(total(2, 2, 1, 8)).toBe(32);
  expect(total(4, 2, 1, 8)).toBe(120);
  expect(total(2, 2, 2, 16)).toBe(496);
  expect(total(3, 2, 1, 16)).toBe(211);
});

test("adding by levels agrees with plain recursion", () => {
  const casos: [Recurrencia, number][] = [
    [uniforme(2, 2, 1), 64],
    [uniforme(3, 2, 1), 32],
    [uniforme(1, 2, 0), 16],
    [uniforme(4, 4, 1), 64],
    [RECURRENCIAS_ROTAS.desiguales.rec, 36],
    [RECURRENCIAS_ROTAS["entre-dos"].rec, 16],
  ];
  for (const [rec, n] of casos)
    expect(costoTotal(nivelesDe(rec, n))).toBe(recursivo(rec, n));
});

test("the formulas read as in the lesson", () => {
  expect(uniforme(2, 2, 1).formula).toBe("T(n) = 2T(n/2) + n");
  expect(uniforme(1, 2, 0).formula).toBe("T(n) = T(n/2) + 1");
  expect(uniforme(2, 2, 2).formula).toBe("T(n) = 2T(n/2) + n²");
});

test("the first tree asks, and then pours the levels in the ruler", () => {
  const pasos = trazarArbol(uniforme(2, 2, 1), 8);
  expect(pasos[0]!.pregunta!.respuesta).toBe("8");
  const suma = pasos.find((p) => p.fase === "suma")!;
  expect(suma.pregunta!.respuesta).toBe("32");
  expect(suma.regla).toBe(0);
  const fin = pasos.at(-1)!;
  expect(fin.regla).toBe(4);
  expect(fin.modo).toBe("silueta");
  expect(pasos[1]!.modo).toBe("arbol");
});

test("a shape asks for the next level and answers with the ratio", () => {
  expect(trazarForma(2, 2, 1, 8)[0]!.pregunta!.respuesta).toBe("igual");
  expect(trazarForma(4, 2, 1, 8)[0]!.pregunta!.respuesta).toBe("más");
  expect(trazarForma(2, 2, 2, 16)[0]!.pregunta!.respuesta).toBe("menos");
  expect(trazarForma(4, 2, 1, 8).at(-1)!.texto).toContain("Total 120");
  expect(trazarForma(3, 2, 1, 16).at(-1)!.texto).toContain("38 %");
});

test("the Master Theorem compares exactly", () => {
  expect(casoMaestro(2, 2, 1)).toMatchObject({
    caso: 2,
    costo: "Θ(n · log n)",
  });
  expect(casoMaestro(4, 2, 1)).toMatchObject({ caso: 1, costo: "Θ(n²)" });
  expect(casoMaestro(2, 2, 2)).toMatchObject({ caso: 3, costo: "Θ(n²)" });
  expect(casoMaestro(3, 2, 1)).toMatchObject({ caso: 1, costo: "Θ(n^1,585)" });
  expect(casoMaestro(1, 2, 0)).toMatchObject({ caso: 2, costo: "Θ(log n)" });
  expect(casoMaestro(8, 2, 3)).toMatchObject({ caso: 2 });
  expect(casoMaestro(9, 3, 2)).toMatchObject({ caso: 2 });
});

test("the verdict stays hidden until the question is answered", () => {
  const pasos = trazarMaestro(3, 2, 1, 16);
  expect(pasos[0]!.pregunta!.respuesta).toBe("Caso 1");
  expect(pasos[0]!.caso).toBeUndefined();
  expect(pasos[1]!.caso).toBe(1);
  expect(pasos.at(-1)!.texto).toContain("211");
});

test("where the theorem does not apply, the tree still counts", () => {
  const entre = trazarRoto("entre-dos");
  expect(entre.at(-1)!.niveles.map((l) => l.trabajo)).toEqual([
    64, 48, 32, 16, 16,
  ]);
  expect(entre[0]!.cocientes).toEqual(["3/4", "2/3", "1/2"]);
  const desiguales = trazarRoto("desiguales").at(-1)!;
  expect(desiguales.niveles[1]!.grupos.map((g) => g.tam)).toEqual([18, 12]);
  const media = trazarRoto("media");
  expect(media.at(-1)!.niveles[1]!.imposible).toBe(true);
  expect(media.at(-1)!.regla).toBe(0);
});

test("the factor at each doubling tends to the number of parts", () => {
  for (const a of [3, 4, 8]) {
    const { costos } = medirPartes(a);
    const f = costos.at(-1)! / costos.at(-2)!;
    expect(Math.abs(f - a)).toBeLessThan(0.02);
    expect(trazarExponente(a)[0]!.pregunta!.respuesta).toBe(String(a));
  }
  expect(trazarExponente(4)[0]!.otra.a).toBe(3);
  expect(trazarExponente(3)[0]!.otra.a).toBe(4);
});

test("small helpers", () => {
  expect(esPotenciaDe(64, 2)).toBe(true);
  expect(esPotenciaDe(1, 2)).toBe(true);
  expect(esPotenciaDe(12, 2)).toBe(false);
  expect(esPotenciaDe(27, 3)).toBe(true);
  expect(fraccion(3, 2)).toBe("3/2");
  expect(fraccion(4, 2)).toBe("2");
  expect(fraccion(2, 4)).toBe("1/2");
});
