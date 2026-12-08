import { expect, test } from "bun:test";
import { leerAristas, type Grafo } from "./alg-grafo";
import {
  FAMILIA,
  bfs,
  bruta,
  codificar,
  dijkstra,
  dosColores,
  dpll,
  existeCubierta,
  esCubierta,
  esIndependiente,
  fuera,
  instanciaColoreable,
  leerColorear,
  leerPesos,
  leerSuma,
  mayorIndependiente,
  mediaSuma,
  ordenarContando,
  repartir,
  transformar,
  trazarCodificar,
  trazarDigitos,
  trazarDos,
  trazarEncontrar,
  trazarEspejo,
  trazarFamilia,
  trazarFlecha,
  trazarPesosCosto,
  trazarResponde,
  trazarResuelve,
  trazarSuma,
  trazarTransforma,
  trazarVerificar,
  variable,
  verificar,
  type Ficha,
} from "./reduccion-y-np";

const grafo = (texto: string, dirigido = false): Grafo => {
  const l = leerAristas(texto, { dirigido, maxVertices: 12, maxAristas: 40 });
  if (!l.ok) throw new Error(l.error);
  return l.grafo;
};

const LECCION = grafo("0->1 3, 0->2 1, 2->1 1", true);
const CICLO5 = grafo("0-1, 1-2, 2-3, 3-4, 4-0");
const TRIANGULO = grafo("0-1, 1-2, 0-2");
const K4 = grafo("0-1, 0-2, 0-3, 1-2, 1-3, 2-3");

const fichas = (v: readonly number[]): Ficha[] =>
  v.map((valor, id) => ({ id, valor }));

test("two sums: pairs, sorting and pointers agree with brute force", () => {
  const pasos = trazarSuma([8, 3, 12, 5, 9, 1], 14);
  expect(pasos[0]!.totalPares).toBe(15);
  const fin = pasos.at(-1)!;
  expect(fin.hallado!.map((f) => f.valor).sort((a, b) => a - b)).toEqual([
    5, 9,
  ]);
  const pares = pasos.findLast((p) => p.fase === "salto")!;
  expect(pares.probados).toBe(13);
  expect(fin.libro.transformar).toBeGreaterThan(fin.libro.resolver);
  const sinPar = trazarSuma([2, 4, 6, 8], 7).at(-1)!;
  expect(sinPar.hallado).toBeUndefined();
  for (let s = 0; s < 40; s += 1) {
    const lista = [8, 3, 12, 5, 9, 1, 3];
    const hay = lista.some((a, i) =>
      lista.some((b, j) => i < j && a + b === s),
    );
    expect(Boolean(trazarSuma(lista, s).at(-1)!.hallado)).toBe(hay);
  }
});

test("sorting moves the pieces and counts comparisons", () => {
  const { pasadas, comparaciones } = ordenarContando(
    fichas([8, 3, 12, 5, 9, 1]),
  );
  expect(pasadas.at(-1)!.fichas.map((f) => f.valor)).toEqual([
    1, 3, 5, 8, 9, 12,
  ]);
  expect(pasadas.at(-1)!.comparaciones).toBe(comparaciones);
});

test("the 2000 numbers stay under the bounds of the text", () => {
  const m = mediaSuma();
  expect(m.pares).toBe(1_999_000);
  expect(m.comparaciones).toBeLessThanOrEqual(19_953);
  expect(m.pasos).toBe(1999);
});

test("a question never gives its answer away and has the answer as an option", () => {
  const todas = [
    ...trazarSuma([8, 3, 12, 5, 9, 1], 14),
    ...trazarTransforma(LECCION),
    ...trazarResponde(LECCION),
    ...trazarEspejo(CICLO5, ["0", "2", "3"]),
    ...trazarFlecha(CICLO5, 3),
    ...trazarFamilia("viajante"),
    ...trazarVerificar(CICLO5, { "0": 0, "1": 1, "2": 0, "3": 1, "4": 2 }),
    ...trazarDos(grafo("0-1, 1-2, 2-3, 3-0")),
    ...trazarCodificar(TRIANGULO, 2),
    ...trazarEncontrar(10),
    ...trazarDigitos(30),
    ...trazarPesosCosto(LECCION),
  ];
  const preguntas = todas.flatMap((p) => (p.pregunta ? [p.pregunta] : []));
  expect(preguntas.length).toBeGreaterThan(8);
  for (const q of preguntas) expect(q.opciones).toContain(q.respuesta);
  for (const q of preguntas)
    expect(new Set(q.opciones).size).toBe(q.opciones.length);
});

test("weights to steps: the sizes of the lesson", () => {
  const t = transformar(LECCION);
  expect(t.n).toBe(5);
  expect(t.aristas).toBe(5);
  expect(t.cadenas.find((c) => c.peso === 3)!.interiores.length).toBe(2);
  const grande = grafo("0->1 3, 0->2 1, 2->1 1, 1->3 2, 2->3 5", true);
  const g = transformar(grande);
  expect([g.n, g.aristas]).toEqual([11, 12]);
  expect(bfs(g, 0).dist[3]).toBe(4);
});

test("BFS on the chains gives Dijkstra's distances, and plain BFS does not", () => {
  const casos = [
    LECCION,
    grafo("0->1 2, 1->2 2, 0->2 5, 2->3 1, 1->3 6", true),
    grafo("0->1 4, 1->0 2, 1->2 1", true),
  ];
  for (const g of casos) {
    const d = dijkstra(g, 0).dist;
    const b = bfs(transformar(g), 0).dist;
    g.vertices.forEach((_, v) => {
      expect(b[v]).toBe(d[v] === Infinity ? -1 : d[v]!);
    });
  }
  expect(bfs(transformar(LECCION, true), 0).dist[1]).toBe(1);
  expect(dijkstra(LECCION, 0).dist[1]).toBe(2);
});

test("the transformation fires one edge at a time and ends with the full graph", () => {
  const pasos = trazarTransforma(LECCION);
  expect(pasos.at(-1)!.hechas.length).toBe(3);
  expect(pasos[0]!.hechas.length).toBe(0);
  const fin = trazarResponde(LECCION).at(-1)!;
  expect(fin.ruta).toEqual(["0", "2", "1"]);
  const error = trazarResponde(LECCION, true);
  expect(error.at(-1)!.comparacion!.some((f) => f.bfs !== f.real)).toBe(true);
  expect(fin.comparacion!.every((f) => f.bfs === f.real)).toBe(true);
});

test("growing the weights grows BFS and leaves Dijkstra alone", () => {
  const pasos = trazarPesosCosto(LECCION);
  const series = pasos.at(-1)!.series;
  const b = series[0]!.valores as number[];
  const d = series[1]!.valores as number[];
  expect(b.at(-1)!).toBeGreaterThan(1000 * b[0]!);
  expect(new Set(d).size).toBe(1);
});

test("a cover and the rest are an independent set, always", () => {
  const todos = CICLO5.vertices;
  for (let m = 0; m < 2 ** todos.length; m += 1) {
    const grupo = todos.filter((_, k) => m & (1 << k));
    expect(esCubierta(CICLO5, grupo)).toBe(
      esIndependiente(CICLO5, fuera(CICLO5, grupo)),
    );
  }
  expect(esCubierta(CICLO5, ["0", "2", "3"])).toBe(true);
  expect(esIndependiente(CICLO5, ["1", "4"])).toBe(true);
  expect(mayorIndependiente(CICLO5).length).toBe(2);
  expect(existeCubierta(CICLO5, 2).grupo).toBeUndefined();
  expect(existeCubierta(CICLO5, 2).probados).toBe(10);
  expect(esCubierta(CICLO5, existeCubierta(CICLO5, 3).grupo!)).toBe(true);
});

test("the eight-vertex graph of the exercise", () => {
  const g = grafo("0-1, 1-2, 2-3, 3-4, 4-5, 5-6, 6-7, 7-0, 0-4, 2-6");
  expect(mayorIndependiente(g).length).toBe(4);
  expect(existeCubierta(g, 3).grupo).toBeUndefined();
  expect(existeCubierta(g, 4).grupo).toBeDefined();
});

test("taking a vertex out of the cover breaks both sentences on the same edges", () => {
  const pasos = trazarEspejo(CICLO5, ["0", "2", "3"]);
  const rota = pasos.at(-1)!;
  expect(rota.cubierta).toBe(false);
  expect(rota.independiente).toBe(false);
  expect(rota.rotas.length).toBe(2);
});

test("the arrow run answers what the direct search answers", () => {
  for (const k of [1, 2, 3, 4]) {
    const pasos = trazarFlecha(CICLO5, k);
    expect(pasos.some((p) => p.respuesta === "si")).toBe(k >= 3);
    expect(pasos[1]!.kDestino).toBe(5 - k);
  }
});

test("if one member falls, the walk goes back along real arrows and takes all", () => {
  for (const f of FAMILIA.problemas) {
    const pasos = trazarFamilia(f.id);
    expect(pasos.at(-1)!.caidos.length).toBe(FAMILIA.problemas.length);
    expect(pasos.at(-1)!.pIgualNp).toBe(true);
    for (let i = 1; i < pasos.length - 1; i += 1)
      for (const c of pasos[i]!.nuevos.filter(() => !pasos[i]!.cookLevin))
        expect(
          FAMILIA.flechas.some(
            ([a, b]) => a === c && pasos[i - 1]!.caidos.includes(b),
          ),
        ).toBe(true);
  }
  expect(trazarFamilia("sat")[1]!.caidos).toContain("sat");
});

test("the verifier does one comparison per border and stops at the first clash", () => {
  const bien = { "0": 0, "1": 1, "2": 0, "3": 1, "4": 2 };
  expect(verificar(CICLO5, bien)).toEqual({ valida: true, comparaciones: 5 });
  const mal = { ...bien, "1": 0 };
  expect(verificar(CICLO5, mal)).toEqual({ valida: false, comparaciones: 1 });
  const pasos = trazarVerificar(CICLO5, bien);
  expect(pasos.at(-1)!.comparaciones).toBe(5);
  expect(trazarVerificar(CICLO5, mal).at(-1)!.valido).toBe(false);
});

test("brute force finds a colouring when there is one", () => {
  expect(bruta(TRIANGULO, 3).coloracion).toBeDefined();
  expect(bruta(TRIANGULO, 2).coloracion).toBeUndefined();
  expect(bruta(TRIANGULO, 2).probadas).toBe(8);
  expect(bruta(K4, 3).probadas).toBe(81);
  expect(bruta(CICLO5, 3).coloracion).toBeDefined();
});

test("each region more costs brute force about three times; verifying barely moves", () => {
  const pasos = trazarEncontrar(12);
  const v = pasos.at(-1)!.series[0]!.valores as number[];
  const b = pasos.at(-1)!.series[1]!.valores as number[];
  expect(v[v.length - 1]!).toBe(24);
  expect(b.at(-1)! / b[0]!).toBeGreaterThan(100);
  for (let i = 1; i < b.length; i += 1)
    expect(b[i]!).toBeGreaterThan(b[i - 1]!);
  const n = 10;
  const inst = instanciaColoreable(n);
  expect(inst.aristas.length).toBe(2 * n);
  expect(bruta(inst, 3).coloracion).toBeDefined();
});

test("the numbers of the lesson for 30 and 60 regions", () => {
  const fin = trazarEncontrar(10).at(-1)!;
  expect(fin.extrapolado!.posibles30).toBe(3 ** 30);
  expect(fin.extrapolado!.dias30).toBeGreaterThan(2);
  expect(fin.extrapolado!.anios60).toBeGreaterThan(1e12);
});

test("two colours: forced neighbours, V + E work, and odd cycles clash", () => {
  const par = grafo("0-1, 1-2, 2-3, 3-4, 4-5, 5-0");
  const r = dosColores(par);
  expect(r.posible).toBe(true);
  expect(r.pasos).toBe(6 + 6);
  expect(dosColores(CICLO5).posible).toBe(false);
  expect(dosColores(TRIANGULO).choque).toBeDefined();
  const pasos = trazarDos(par);
  expect(verificar(par, pasos.at(-1)!.colores).valida).toBe(true);
  expect(trazarDos(CICLO5).at(-1)!.valido).toBe(false);
  for (const g of [par, CICLO5, TRIANGULO, K4])
    expect(dosColores(g).posible).toBe(Boolean(bruta(g, 2).coloracion));
});

test("the encoding has the sizes of the formula and the triangle's twelve clauses", () => {
  expect(variable(1, 1, 2)).toBe(4);
  const f = codificar(TRIANGULO, 2);
  expect(f.variables).toBe(6);
  expect(f.clausulas.length).toBe(12);
  expect(f.clausulas.map((c) => c.literales.join(" "))).toEqual([
    "1 2",
    "3 4",
    "5 6",
    "-1 -2",
    "-3 -4",
    "-5 -6",
    "-1 -3",
    "-2 -4",
    "-3 -5",
    "-4 -6",
    "-1 -5",
    "-2 -6",
  ]);
  for (const [g, k] of [
    [CICLO5, 3],
    [K4, 3],
    [TRIANGULO, 3],
  ] as const) {
    const [n, m] = [g.vertices.length, g.aristas.length];
    const c = codificar(g, k);
    expect(c.variables).toBe(n * k);
    expect(c.clausulas.length).toBe(n + (n * k * (k - 1)) / 2 + m * k);
  }
  const pasos = trazarCodificar(TRIANGULO, 2);
  expect(pasos.at(-1)!.visibles).toBe(12);
});

test("the solver agrees with brute force, and its answer is a colouring", () => {
  const casos: [Grafo, number][] = [
    [TRIANGULO, 2],
    [TRIANGULO, 3],
    [CICLO5, 2],
    [CICLO5, 3],
    [K4, 3],
    [grafo("0-1, 0-2, 0-3, 1-2, 1-3, 2-3, 3-4"), 3],
    [grafo("0-1, 1-2, 2-3, 3-0"), 2],
  ];
  for (const [g, k] of casos) {
    const r = dpll(codificar(g, k));
    expect(r.sat).toBe(Boolean(bruta(g, k).coloracion));
    if (r.sat) {
      const pasos = trazarResuelve(g, k);
      expect(verificar(g, pasos.at(-1)!.colores).valida).toBe(true);
    }
  }
  expect(trazarResuelve(TRIANGULO, 2).at(-1)!.sat).toBe(false);
  const f = trazarResuelve(TRIANGULO, 2);
  expect(f.some((p) => p.fase === "conflicto")).toBe(true);
  expect(f.some((p) => p.fase === "vuelve")).toBe(true);
});

test("reading the data of the scenes", () => {
  expect(leerPesos("0->1 7").ok).toBe(false);
  expect(leerPesos("1->2 2").ok).toBe(true);
  expect(leerPesos("0->1 6, 1->2 6, 2->3 6, 3->4 6").ok).toBe(false);
  expect(leerPesos("1->0 2").ok).toBe(false);
  expect(leerSuma("8, 3, 14")).toEqual({ ok: true, lista: [8, 3], s: 14 });
  expect(leerSuma("8, 14").ok).toBe(false);
  expect(leerSuma("8, x, 14").ok).toBe(false);
});

test("reading a graph and its k", () => {
  const l = leerColorear("0-1, 1-2, 0-2, k=3");
  expect(l.ok && l.k).toBe(3);
  expect(leerColorear("0-1, k=7").ok).toBe(false);
  expect(leerColorear("0-1").ok).toBe(false);
});

test("partition: the table answers like brute force and counts its cells", () => {
  const casos = [
    [3, 1, 1, 2, 2, 1],
    [1, 2, 5],
    [4, 4],
    [7, 3, 5, 1],
  ];
  for (const v of casos) {
    const total = v.reduce((a, b) => a + b, 0);
    let hay = false;
    for (let m = 0; m < 2 ** v.length; m += 1) {
      const s = v.reduce((a, x, k) => a + (m & (1 << k) ? x : 0), 0);
      if (2 * s === total) hay = true;
    }
    expect(repartir(v).posible).toBe(hay);
  }
  expect(repartir([1, 2, 3]).celdas).toBe(4 * 4);
});

test("a digit more multiplies the table by ten; the numbers of the lesson", () => {
  const pasos = trazarDigitos(30);
  const fin = pasos.at(-1)!;
  const techo = fin.series.find((s) => s.tono === "referencia")!;
  const peor = fin.series.find((s) => s.nombre.startsWith("Peor"))!;
  expect(peor.valores[1]).toBe(46_531);
  expect(peor.valores.at(-1)!).toBeCloseTo(4.65e17, -15);
  expect(new Set(techo.valores).size).toBe(1);
  const medidas = fin.series.find((s) => s.tono === "heroe")!.valores;
  const [a, b] = [medidas[2]!, medidas[3]!];
  expect(b / a).toBeGreaterThan(5);
  expect(b / a).toBeLessThan(20);
});
