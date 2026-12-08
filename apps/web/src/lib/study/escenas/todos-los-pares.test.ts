import { expect, test } from "bun:test";
import { leerAristas } from "./alg-grafo";
import { TRAMPA } from "./caminos-con-negativos";
import {
  CICLO_LEJOS,
  CICLO_MENOS,
  EJEMPLO,
  EJEMPLO_CAMBIADO,
  ANILLO,
  DEPENDENCIAS,
  camino,
  cicloNegativo,
  clausura,
  cuenta,
  floyd,
  floydDosMatrices,
  floydOrdenMalo,
  leerOrden,
  matrizDe,
  medirCubo,
  medirDensidad,
  mejorConIntermedios,
  porAristas,
  trazarCamino,
  trazarClausura,
  trazarCruz,
  trazarCuenta,
  trazarDensidad,
  trazarCubo,
  trazarDiagonal,
  trazarDosCasos,
  trazarFilas,
  trazarFloyd,
  trazarInvariante,
  trazarLlenado,
  trazarMatriz,
  trazarOrdenMalo,
  trazarPermitidos,
  trazarRenumerar,
  trazarSiguiente,
  trazarSubproblemas,
  type PasoTablero,
} from "./todos-los-pares";

const fijo = (texto: string) => {
  const l = leerAristas(texto, { dirigido: true, pesos: "si" });
  if (!l.ok) throw new Error(l.error);
  return l.grafo;
};

test("the lesson's graph gives the lesson's matrices, one per k", () => {
  const { fotos } = floyd(EJEMPLO);
  const x = null;
  expect(fotos.map((f) => f.d)).toEqual([
    [
      [0, 3, x, 7],
      [x, 0, -2, x],
      [2, x, 0, 1],
      [x, 4, x, 0],
    ],
    [
      [0, 3, x, 7],
      [x, 0, -2, x],
      [2, 5, 0, 1],
      [x, 4, x, 0],
    ],
    [
      [0, 3, 1, 7],
      [x, 0, -2, x],
      [2, 5, 0, 1],
      [x, 4, 2, 0],
    ],
    [
      [0, 3, 1, 2],
      [0, 0, -2, -1],
      [2, 5, 0, 1],
      [4, 4, 2, 0],
    ],
    [
      [0, 3, 1, 2],
      [0, 0, -2, -1],
      [2, 5, 0, 1],
      [4, 4, 2, 0],
    ],
  ]);
});

test("each k changes the cells the lesson names", () => {
  expect(floyd(EJEMPLO).cambios).toEqual([
    [[2, 1]],
    [
      [0, 2],
      [3, 2],
    ],
    [
      [0, 3],
      [1, 0],
      [1, 3],
      [3, 0],
    ],
    [],
  ]);
});

test("the run agrees with the exercises' worked numbers", () => {
  const a1 = fijo("0->1 4, 1->2 1, 2->3 -3, 3->0 5, 0->2 6");
  const { fotos } = floyd(a1);
  expect(fotos[2]!.d).toEqual([
    [0, 4, 5, null],
    [null, 0, 1, null],
    [null, null, 0, -3],
    [5, 9, 10, 0],
  ]);
  expect(floyd(a1).cambios[2]).toEqual([
    [0, 3],
    [1, 3],
  ]);
  const a = fijo("0->1 4, 1->2 -2, 2->3 3, 3->1 -2, 3->4 1, 4->0 2");
  expect(floyd(a).d.map((f, i) => f[i])).toEqual([0, -1, -1, -2, 0]);
  const b = fijo("0->1 4, 1->2 -2, 2->3 3, 3->1 -1, 3->4 1, 4->0 2");
  expect(floyd(b).d.map((f, i) => f[i])).toEqual([0, 0, 0, 0, 0]);
});

test("next reads the path of the worked example", () => {
  const { sig, d } = floyd(EJEMPLO);
  expect(sig[0]![3]).toBe(1);
  expect(sig[1]![3]).toBe(2);
  expect(sig[2]![3]).toBe(3);
  expect(camino(sig, 0, 3)).toEqual([0, 1, 2, 3]);
  expect(d[0]![3]).toBe(2);
  expect(camino(sig, 2, 2)).toEqual([2]);
});

test("a cell with no path has no route", () => {
  const { sig } = floyd(TRAMPA);
  expect(camino(sig, 1, 0)).toBeNull();
});

test("at every k the matrix is the best path with those vertices in the middle", () => {
  for (const g of [EJEMPLO, EJEMPLO_CAMBIADO, ANILLO]) {
    floyd(g).fotos.forEach((f, k) => {
      expect(f.d).toEqual(mejorConIntermedios(g, k));
    });
  }
});

test("one matrix and two give the same photos", () => {
  expect(floyd(EJEMPLO).fotos.map((f) => f.d)).toEqual(
    floydDosMatrices(EJEMPLO),
  );
});

test("the order of the vertices changes the middle, not the end", () => {
  const base = floyd(EJEMPLO);
  const otro = floyd(EJEMPLO, [3, 1, 0, 2]);
  expect(otro.d).toEqual(base.d);
  expect(otro.fotos[3]!.d).not.toEqual(base.fotos[3]!.d);
});

test("with k inside, the example survives by luck and its renumbering fails", () => {
  expect(floydOrdenMalo(EJEMPLO).d).toEqual(floyd(EJEMPLO).d);
  const malo = floydOrdenMalo(EJEMPLO_CAMBIADO).d;
  const bueno = floyd(EJEMPLO_CAMBIADO).d;
  expect(bueno[0]![2]).toBe(2);
  expect(malo[0]![2]).toBe(7);
});

test("the wrong order's trace says which cell broke and why", () => {
  const fin = trazarOrdenMalo(EJEMPLO_CAMBIADO).at(-1)!;
  expect(fin.malas).toEqual([[0, 2]]);
  expect(fin.lee.length).toBe(1);
  expect(fin.texto).toContain("d[0][2]");
  expect(trazarOrdenMalo(EJEMPLO).at(-1)!.malas).toEqual([]);
});

test("the diagonal tells a negative cycle apart from a negative edge", () => {
  const d = (g: typeof EJEMPLO) => floyd(g).d.map((f, i) => f[i]!);
  expect(d(EJEMPLO).every((v) => v === 0)).toBe(true);
  expect(d(CICLO_MENOS).some((v) => v < 0)).toBe(true);
  expect(d(CICLO_LEJOS).some((v) => v < 0)).toBe(true);
  expect(cicloNegativo(EJEMPLO)).toBeNull();
  expect(cicloNegativo(CICLO_MENOS)).toEqual(["0", "1", "2"]);
  expect(cicloNegativo(CICLO_LEJOS)).toEqual(["2", "3", "4"]);
});

test("a negative cycle keeps lowering the matrix on one more round", () => {
  const pasos = trazarDiagonal(CICLO_MENOS);
  const otra = pasos.find((p) => p.fase === "otra-vuelta")!;
  const fin = floyd(CICLO_MENOS).d;
  expect(otra.d[0]![0]!).toBeLessThan(fin[0]![0]!);
  expect(pasos.some((p) => p.ciclo.length === 3)).toBe(true);
  expect(trazarDiagonal(EJEMPLO).some((p) => p.ciclo.length)).toBe(false);
});

test("a run looks at n³ cells, and only the improving ones change", () => {
  const pasos = trazarFloyd(EJEMPLO, { detalle: () => "mejoras" });
  expect(pasos.at(-1)!.miradas).toBe(64);
  expect(pasos.at(-1)!.d).toEqual(floyd(EJEMPLO).d);
  expect(pasos.filter((p) => p.fase === "mejora").length).toBe(7);
});

test("the cells of k's row and column are never tried one by one", () => {
  const pasos = trazarFloyd(EJEMPLO, { detalle: () => "celdas" });
  for (const p of pasos)
    if (p.celda && p.k !== null) {
      expect(p.celda[0]).not.toBe(p.k);
      expect(p.celda[1]).not.toBe(p.k);
    }
});

test("a question never shows what it asks", () => {
  const pasos = trazarFloyd(EJEMPLO, {
    detalle: () => "mejoras",
    preguntar: () => true,
  });
  const preguntas = pasos.filter((p) => p.pregunta);
  expect(preguntas.map((p) => p.pregunta!.respuesta)).toEqual([
    "1",
    "2",
    "4",
    "0",
  ]);
  const { fotos } = floyd(EJEMPLO);
  preguntas.forEach((p, k) => expect(p.d).toEqual(fotos[k]!.d));
});

test("every question holds its answer among its options", () => {
  const todas: PasoTablero[] = [
    ...trazarFilas(EJEMPLO),
    ...trazarFilas(TRAMPA),
    ...trazarMatriz(EJEMPLO),
    ...trazarPermitidos(EJEMPLO, 0, 3),
    ...trazarDosCasos(EJEMPLO, 0, 3, 2),
    ...trazarDosCasos(EJEMPLO, 2, 1, 0),
    ...trazarFloyd(EJEMPLO, { preguntar: () => true }),
    ...trazarCruz(EJEMPLO, 1),
    ...trazarOrdenMalo(EJEMPLO_CAMBIADO),
    ...trazarSiguiente(EJEMPLO),
    ...trazarCamino(EJEMPLO, 0, 3),
    ...trazarRenumerar(EJEMPLO, [3, 1, 0, 2]),
    ...trazarDiagonal(CICLO_MENOS),
  ];
  const preguntas = todas.flatMap((p) => (p.pregunta ? [p.pregunta] : []));
  expect(preguntas.length).toBeGreaterThan(8);
  for (const p of preguntas) {
    expect(p.opciones).toContain(p.respuesta);
    expect(new Set(p.opciones).size).toBe(p.opciones.length);
  }
});

test("the table by runs: each Dijkstra writes a row, and a trap writes it wrong", () => {
  const bien = trazarFilas(EJEMPLO).at(-1)!;
  expect(bien.d).toEqual(floyd(EJEMPLO).d);
  expect(bien.malas).toEqual([]);
  const mal = trazarFilas(TRAMPA).at(-1)!;
  expect(mal.malas).toEqual([[0, 1]]);
  expect(mal.d[0]![1]).toBe(2);
});

test("the matrix is written edge by edge, in the row it leaves from", () => {
  const pasos = trazarMatriz(EJEMPLO);
  const pregunta = pasos.find((p) => p.pregunta)!;
  expect(pregunta.pregunta!.respuesta).toBe("d[0][3]");
  expect(pregunta.ocultas).toContainEqual([0, 3]);
  expect(pasos.at(-1)!.d).toEqual(matrizDe(EJEMPLO));
  expect(pasos.at(-1)!.ocultas).toEqual([]);
});

test("a cell falls when the vertex its path needs gets allowed", () => {
  const pasos = trazarPermitidos(EJEMPLO, 0, 3);
  const vistas = pasos.filter((p) => !p.pregunta).map((p) => p.d[0]![3]);
  expect(vistas).toEqual([7, 7, 7, 2, 2]);
  const q = pasos.find((p) => p.pregunta)!;
  expect(q.pregunta!.respuesta).toBe("Sí");
  expect(q.d[0]![3]).toBe(7);
  expect(pasos.at(-1)!.ruta).toEqual(["0", "1", "2", "3"]);
});

test("the two cases give what the next matrix holds", () => {
  const { fotos } = floyd(EJEMPLO);
  for (let k = 0; k < 4; k += 1)
    for (let i = 0; i < 4; i += 1)
      for (let j = 0; j < 4; j += 1)
        expect(trazarDosCasos(EJEMPLO, i, j, k).at(-1)!.d[i]![j]).toBe(
          fotos[k + 1]!.d[i]![j]!,
        );
  const pasos = trazarDosCasos(EJEMPLO, 0, 3, 2);
  expect(pasos.find((p) => p.pregunta)!.pregunta!.respuesta).toBe("2");
  expect(pasos.find((p) => p.fase === "con")!.rutaNueva).toEqual([
    "0",
    "1",
    "2",
    "3",
  ]);
});

test("k's cross stays the same through its round", () => {
  const pasos = trazarCruz(EJEMPLO, 2);
  const fin = pasos.at(-1)!;
  expect(fin.cambiadas.length).toBe(4);
  expect(fin.cambiadas.every(([i, j]) => i !== 2 && j !== 2)).toBe(true);
});

test("next is built by copying the first step towards k", () => {
  const pasos = trazarSiguiente(EJEMPLO);
  const q = pasos.find((p) => p.pregunta)!;
  expect(q.celda).toEqual([0, 3]);
  expect(q.pregunta!.respuesta).toBe("1");
  expect(pasos.at(-1)!.d).toEqual(floyd(EJEMPLO).sig);
});

test("the walk reads a row per hop and ends on the matrix's weight", () => {
  const pasos = trazarCamino(EJEMPLO, 0, 3);
  expect(pasos.at(-1)!.ruta).toEqual(["0", "1", "2", "3"]);
  expect(pasos.at(-1)!.texto).toContain("3 − 2 + 1 = 2");
  expect(pasos.find((p) => p.pregunta)!.pregunta!.respuesta).toBe(
    "siguiente[1][3]",
  );
  expect(trazarCamino(TRAMPA, 1, 0).at(-1)!.ruta).toEqual([]);
});

test("the renumbered run ends where the plain one does", () => {
  const pasos = trazarRenumerar(EJEMPLO, [3, 1, 0, 2]);
  expect(pasos.at(-1)!.d).toEqual(floyd(EJEMPLO).d);
  expect(pasos.find((p) => p.pregunta)!.pregunta!.respuesta).toBe("No");
});

test("an order must name every vertex once", () => {
  expect(leerOrden("3, 1 0 2", 4)).toEqual({ ok: true, orden: [3, 1, 0, 2] });
  expect(leerOrden("0, 0, 1, 2", 4).ok).toBe(false);
  expect(leerOrden("0, 1, 2", 4).ok).toBe(false);
  expect(leerOrden("0, 1, 2, 9", 4).ok).toBe(false);
});

test("the invariant holds at every k, against paths counted apart", () => {
  const pasos = trazarInvariante(EJEMPLO);
  expect(pasos.length).toBe(5);
  expect(pasos.every((p) => p.datos.at(-1)!.valor === "16 de 16")).toBe(true);
});

test("a sparse graph ends with every cell full", () => {
  const pasos = trazarLlenado(ANILLO);
  expect(pasos[0]!.datos[0]!.valor).toBe("12 de 36");
  expect(pasos.at(-1)!.datos[0]!.valor).toBe("36 de 36");
});

test("edges and vertices are two ways to the same answer", () => {
  const n = EJEMPLO.vertices.length;
  expect(porAristas(EJEMPLO).at(n - 2)).toEqual(floyd(EJEMPLO).d);
  const aristas = trazarSubproblemas(EJEMPLO, "aristas");
  const vertices = trazarSubproblemas(EJEMPLO, "vertices");
  expect(aristas.at(-1)!.d).toEqual(vertices.at(-1)!.d);
  expect(aristas.map((p) => p.d)).not.toEqual(vertices.map((p) => p.d));
});

test("who reaches whom is the matrix with yes and no", () => {
  const c = clausura(DEPENDENCIAS);
  const { d } = floyd(DEPENDENCIAS);
  c.forEach((f, i) =>
    f.forEach((v, j) => expect(v !== null).toBe(d[i]![j] !== null)),
  );
  expect(trazarClausura(DEPENDENCIAS).at(-1)!.d).toEqual(c);
});

test("the lesson's sums", () => {
  expect(cuenta(1000, 3000)).toMatchObject({
    floyd: 1_000_000_000,
    dijkstra: 40_000_000,
    bellman: 3_000_000_000,
  });
  expect(cuenta(1000, 900_000).dijkstra).toBe(9_010_000_000);
  expect(trazarCuenta(1000, 3000).at(-1)!.texto).toContain("Dijkstra");
  expect(trazarCuenta(1000, 900_000).at(-1)!.texto).toContain("Floyd-Warshall");
});

test("Floyd-Warshall takes exactly V³ steps, whatever the density", () => {
  const filas = medirCubo([10, 20, 40]);
  expect(filas.map((f) => f.disperso)).toEqual([1000, 8000, 64000]);
  expect(filas.map((f) => f.denso)).toEqual([1000, 8000, 64000]);
  expect(
    trazarCubo([10, 20, 40]).find((p) => p.pregunta)!.pregunta!.respuesta,
  ).toBe("× 8");
});

test("measured, Dijkstra wins sparse and Floyd-Warshall wins dense", () => {
  const filas = medirDensidad(40);
  const [disperso, denso] = [filas[0]!, filas.at(-1)!];
  expect(disperso.dijkstra).toBeLessThan(disperso.floyd);
  expect(denso.dijkstra).toBeGreaterThan(denso.floyd);
  expect(medirDensidad(40)).toEqual(filas);
  expect(trazarDensidad(40).find((p) => p.pregunta)!.pregunta!.respuesta).toBe(
    "Floyd-Warshall",
  );
});
