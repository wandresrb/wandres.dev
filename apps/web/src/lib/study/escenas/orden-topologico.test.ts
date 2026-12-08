import { expect, test } from "bun:test";
import { aristaEntre, leerAristas, type Grafo } from "./alg-grafo";
import {
  ARRANQUE_VESTIR,
  CASA,
  CASA_CON_CICLO,
  DOS_PIEZAS,
  MAL_NUMERADO,
  MODULOS,
  NEGATIVOS,
  RUTA,
  VESTIR,
  VUELTA,
  cadenaMasLarga,
  cicloEntre,
  esOrden,
  haciaAtras,
  minimoHaciaAtras,
  moverA,
  ordenPorDfs,
  todosLosOrdenes,
  trazarAristas,
  trazarCierre,
  trazarGrados,
  trazarKahn,
  trazarRelajar,
  trazarRondas,
} from "./orden-topologico";

const grafo = (texto: string): Grafo => {
  const l = leerAristas(texto, { dirigido: true });
  if (!l.ok) throw new Error(l.error);
  return l.grafo;
};

const distancias = (g: Grafo, d: Readonly<Record<string, number | null>>) =>
  g.vertices.map((v) => d[v]);

test("a list is an order when every edge goes forward", () => {
  expect(esOrden(MODULOS, ["1", "2", "0", "3", "4"])).toBe(true);
  expect(esOrden(MODULOS, ["1", "0", "2", "3", "4"])).toBe(true);
  expect(esOrden(MODULOS, ["0", "1", "2", "3", "4"])).toBe(false);
  expect(esOrden(MODULOS, ["1", "2", "0", "3"])).toBe(false);
  expect(haciaAtras(MODULOS, ["4", "3", "0", "2", "1"]).length).toBe(5);
});

test("moving a piece shifts the ones in between", () => {
  expect(moverA(["a", "b", "c", "d"], "d", "b")).toEqual(["a", "d", "b", "c"]);
  expect(moverA(["a", "b", "c", "d"], "a", "c")).toEqual(["b", "c", "a", "d"]);
  expect(moverA(["a", "b"], "a", "a")).toEqual(["a", "b"]);
});

test("the dressing example starts broken and has a way out", () => {
  expect(new Set(ARRANQUE_VESTIR)).toEqual(new Set(VESTIR.vertices));
  expect(haciaAtras(VESTIR, ARRANQUE_VESTIR).length).toBeGreaterThan(2);
  expect(todosLosOrdenes(VESTIR).length).toBeGreaterThan(1);
});

test("a cycle always leaves an edge going back", () => {
  expect(minimoHaciaAtras(VUELTA)).toBe(1);
  expect(minimoHaciaAtras(VESTIR)).toBe(0);
  expect(todosLosOrdenes(VUELTA)).toEqual([]);
});

test("the lesson's graph has exactly two orders", () => {
  expect(todosLosOrdenes(MODULOS).map((o) => o.join(", "))).toEqual([
    "1, 0, 2, 3, 4",
    "1, 2, 0, 3, 4",
  ]);
});

test("every order listed is an order, and none is repeated", () => {
  const todos = todosLosOrdenes(VESTIR);
  for (const o of todos) expect(esOrden(VESTIR, o)).toBe(true);
  expect(new Set(todos.map((o) => o.join())).size).toBe(todos.length);
});

test("the lesson's run: postorder 4 3 0 2 1, order 1 2 0 3 4", () => {
  const pasos = trazarCierre(MODULOS);
  const post = pasos.find((p) => p.fase === "postorden")!;
  expect(post.lista).toEqual(["4", "3", "0", "2", "1"]);
  expect(haciaAtras(MODULOS, post.lista!).length).toBe(5);
  const f = pasos.at(-1)!;
  expect(f.lista).toEqual(["1", "2", "0", "3", "4"]);
  expect(f.vale).toBe(true);
  expect(f.arranques).toEqual(["0", "1"]);
});

test("the run asks before it shows", () => {
  const pasos = trazarCierre(MODULOS, "bien", true);
  const k = pasos.findIndex((p) => p.pregunta);
  expect(pasos[k]!.fase).toBe("sale");
  expect(pasos[k + 1]!.fase).toBe("postorden");
  expect(pasos[k + 1]!.pregunta).toBeDefined();
  for (const p of pasos)
    if (p.pregunta) expect(p.pregunta.opciones).toContain(p.pregunta.respuesta);
});

test("without inverting, every edge goes back", () => {
  const f = trazarCierre(MODULOS, "sin-invertir").at(-1)!;
  expect(f.lista).toEqual(["4", "3", "0", "2", "1"]);
  expect(f.vale).toBe(false);
});

test("a single start leaves out what it does not reach", () => {
  const f = trazarCierre(MODULOS, "un-arranque").at(-1)!;
  expect(f.lista).toEqual(["0", "3", "4"]);
  expect(f.faltan).toEqual(["1", "2"]);
  expect(f.vale).toBe(false);
});

test("a cycle in another piece shows only with the loop", () => {
  const uno = trazarCierre(DOS_PIEZAS, "un-arranque").at(-1)!;
  expect(uno.fase).toBe("fin");
  expect(uno.ciclos).toEqual([]);
  expect(uno.faltan).toEqual(["3", "4", "5"]);
  const todos = trazarCierre(DOS_PIEZAS).at(-1)!;
  expect(todos.fase).toBe("ciclo");
  expect(todos.ciclos).toEqual([["3", "4", "5", "3"]]);
  expect(todos.lista).toBeNull();
});

test("a run stops at the first cycle", () => {
  const pasos = trazarCierre(DOS_PIEZAS);
  expect(pasos.filter((p) => p.fase === "ciclo").length).toBe(1);
  expect(pasos.filter((p) => p.fase === "postorden").length).toBe(0);
});

test("two ways in are not a cycle", () => {
  const g = grafo("0->1, 0->2, 1->3, 2->3");
  expect(ordenPorDfs(g).ciclo).toBeNull();
  expect(esOrden(g, ordenPorDfs(g).orden!)).toBe(true);
});

test("the proof walks every edge, and its end always closes first", () => {
  const pasos = trazarAristas(MODULOS);
  const miradas = pasos.filter((p) => p.fase === "arista");
  expect(miradas.map((p) => `${p.u}-${p.v}`).sort()).toEqual(
    MODULOS.aristas.map((a) => `${a.a}-${a.b}`).sort(),
  );
  for (const p of miradas) {
    expect(p.caso).not.toBe("abierto");
    expect(p.cierraV!).toBeLessThan(p.cierraU!);
  }
  expect(new Set(miradas.map((p) => p.caso))).toEqual(
    new Set(["sin-visitar", "cerrado"]),
  );
});

test("Kahn peels the graph: any vertex leaves at grade 0", () => {
  const pasos = trazarKahn(CASA);
  const f = pasos.at(-1)!;
  expect(f.fase).toBe("fin");
  expect(f.salida.length).toBe(CASA.vertices.length);
  expect(esOrden(CASA, f.salida)).toBe(true);
  for (const p of pasos.filter((x) => x.fase === "saca"))
    expect(p.grado[p.u!]).toBe(0);
});

test("Kahn subtracts each edge once: V + E of work", () => {
  const f = trazarKahn(CASA).at(-1)!;
  expect(f.restadas).toBe(CASA.aristas.length);
  expect(Object.values(f.grado).every((d) => d === 0)).toBe(true);
});

test("Kahn gives another valid order on the lesson's graph", () => {
  const { salida } = trazarKahn(MODULOS).at(-1)!;
  expect(salida).toEqual(["1", "0", "2", "3", "4"]);
  expect(salida).not.toEqual(ordenPorDfs(MODULOS).orden);
});

test("a student's choice changes the order, and it stays valid", () => {
  const base = trazarKahn(CASA).at(-1)!.salida;
  const elegido = trazarKahn(CASA, ["Per"]).at(-1)!.salida;
  expect(base[0]).toBe("Per");
  const otro = trazarKahn(CASA, ["Pla"]).at(-1)!.salida;
  expect(otro[0]).toBe("Pla");
  expect(esOrden(CASA, elegido)).toBe(true);
  expect(esOrden(CASA, otro)).toBe(true);
});

test("a choice that is not ready is ignored", () => {
  expect(trazarKahn(CASA, ["Pin"]).at(-1)!.salida[0]).not.toBe("Pin");
});

test("what the warm-up of the scene asks matches the run", () => {
  const pasos = trazarGrados(CASA);
  expect(pasos[0]!.pregunta?.respuesta).toBe("2");
  const k = pasos.findIndex((p) => p.fase === "saca" && p.pregunta);
  expect(pasos[k]!.u).toBe("Mur");
  expect(pasos[k]!.pregunta?.respuesta).toBe("3");
});

test("when no grade reaches 0, what is left holds a real cycle", () => {
  const f = trazarKahn(CASA_CON_CICLO).at(-1)!;
  expect(f.fase).toBe("atasco");
  expect(f.salida).toEqual(["Per", "Pla", "Cim"]);
  expect(f.quedan.length).toBe(5);
  expect(f.ciclo.length).toBeGreaterThan(2);
  expect(f.ciclo[0]).toBe(f.ciclo.at(-1));
  f.ciclo.forEach((v, k) => {
    if (k === 0) return;
    expect(aristaEntre(CASA_CON_CICLO, f.ciclo[k - 1]!, v)).toBeDefined();
  });
});

test("a vertex that only hangs from a cycle is left too, off the cycle", () => {
  const g = grafo("a->b, b->c, c->a, c->d");
  const f = trazarKahn(g).at(-1)!;
  expect(f.quedan).toContain("d");
  expect(f.ciclo).not.toContain("d");
  expect(cicloEntre(g, f.quedan)).toEqual([...f.ciclo]);
});

test("people working at once: fewer rounds, down to the longest chain", () => {
  const rondas = (p: number) => trazarRondas(CASA, p).at(-1)!.rondas.length;
  expect(rondas(1)).toBe(8);
  expect(rondas(2)).toBe(6);
  expect(rondas(3)).toBe(5);
  expect(rondas(8)).toBe(5);
  expect(cadenaMasLarga(CASA)).toBe(5);
});

test("a round never takes more than its people, nor a task before its turn", () => {
  const f = trazarRondas(CASA, 2).at(-1)!;
  const hecha = new Map(f.rondas.flatMap((r, k) => r.map((v) => [v, k])));
  for (const r of f.rondas) expect(r.length).toBeLessThanOrEqual(2);
  for (const a of CASA.aristas)
    expect(hecha.get(a.a)!).toBeLessThan(hecha.get(a.b)!);
});

test("shortest paths: the lesson's table, row by row", () => {
  const pasos = trazarRelajar(NEGATIVOS, "0");
  const f = pasos.at(-1)!;
  expect(f.orden).toEqual(["0", "1", "2", "4", "3", "5"]);
  const tras = (u: string) =>
    distancias(
      NEGATIVOS,
      pasos.findLast((p) => p.u === u && p.fase === "relaja")!.dist,
    );
  expect(tras("0")).toEqual([0, 3, 5, null, null, null]);
  expect(tras("1")).toEqual([0, 3, -1, 9, null, null]);
  expect(tras("2")).toEqual([0, 3, -1, 1, 2, null]);
  expect(tras("4")).toEqual([0, 3, -1, 1, 2, 4]);
  expect(tras("3")).toEqual([0, 3, -1, 1, 2, 2]);
  expect(f.camino).toEqual(["0", "1", "2", "3", "5"]);
  expect(f.relajadas).toBe(NEGATIVOS.aristas.length);
});

test("the critical path: the lesson's table, row by row", () => {
  const pasos = trazarRelajar(RUTA, "0", { objetivo: "maximo" });
  const f = pasos.at(-1)!;
  expect(f.orden).toEqual(["0", "2", "4", "1", "3", "5"]);
  expect(distancias(RUTA, f.dist)).toEqual([0, 3, 2, 7, 8, 9]);
  expect(f.camino).toEqual(["0", "2", "4", "5"]);
  const empate = pasos.find((p) => p.u === "3" && p.v === "5")!;
  expect(empate.mejora).toBe(false);
  expect(empate.propuesto).toBe(9);
});

test("the questions of a run come from the run", () => {
  const pasos = trazarRelajar(RUTA, "0", {
    objetivo: "maximo",
    preguntar: true,
  });
  const k = pasos.findIndex(
    (_, n) => pasos[n + 1]?.u === "3" && pasos[n + 1]?.v === "5",
  );
  expect(pasos[k]!.pregunta?.respuesta).toBe("No");
  const minimo = trazarRelajar(NEGATIVOS, "0", { preguntar: true });
  const q = minimo.find((p) => p.pregunta)!.pregunta!;
  expect(q.respuesta).toBe("−1");
  expect(q.opciones).toContain("−1");
});

test("by vertex number, the source's first neighbour is never pushed", () => {
  const bien = trazarRelajar(MAL_NUMERADO, "2").at(-1)!;
  expect(bien.dist["1"]).toBe(5);
  const mal = trazarRelajar(MAL_NUMERADO, "2", {
    orden: MAL_NUMERADO.vertices,
  }).at(-1)!;
  expect(mal.orden).toEqual(["0", "1", "2"]);
  expect(mal.dist["1"]).toBe(9);
  expect(mal.correcta).toBe(false);
  expect(bien.correcta).toBe(true);
});

test("a vertex out of reach stays with nothing and pushes nothing", () => {
  const g = grafo("a->b 2, d->b 1, b->c 3");
  const pasos = trazarRelajar(g, "a");
  const f = pasos.at(-1)!;
  expect(f.dist["d"]).toBeNull();
  expect(f.dist["c"]).toBe(5);
  expect(pasos.filter((p) => p.fase === "salta").map((p) => p.u)).toEqual([
    "d",
  ]);
  expect(f.relajadas).toBe(2);
});
