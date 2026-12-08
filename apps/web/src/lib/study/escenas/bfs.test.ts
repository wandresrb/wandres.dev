import { expect, test } from "bun:test";
import { aTexto, alternarArista, leerAristas, type Grafo } from "./alg-grafo";
import {
  EJEMPLO,
  EJEMPLO_PESOS,
  LABERINTO,
  aristasQueSaltan,
  caminosSimples,
  capasDe,
  compararPesos,
  contarCaminosRejilla,
  desplazamientosAlVaciar,
  estrella,
  leerLaberinto,
  medirLecturas,
  trazarAncho,
  trazarBfs,
  trazarCaminos,
  trazarCapas,
  trazarCrecer,
  trazarLaberinto,
  trazarLecturas,
  trazarLista,
  trazarPadres,
  trazarPesos,
  trazarPrueba,
  trazarVaciar,
  trazarVecinos,
  vecinosCasilla,
} from "./bfs";

const grafo = (texto: string): Grafo => {
  const l = leerAristas(texto);
  if (!l.ok) throw new Error(l.error);
  return l.grafo;
};
const ids = (cola: readonly { id: string }[]) => cola.map((e) => e.id);

test("the lesson's table comes out of the run", () => {
  const pasos = trazarBfs(EJEMPLO, "0", { detalle: "vertice" });
  const filas = pasos
    .filter((p) => p.fase === "atendido")
    .map((p) => [p.u, p.nuevos, ids(p.cola)]);
  expect(filas).toEqual([
    ["0", ["1", "2"], ["1", "2"]],
    ["1", ["3"], ["2", "3"]],
    ["2", ["4"], ["3", "4"]],
    ["3", ["5"], ["4", "5"]],
    ["4", [], ["5"]],
    ["5", [], []],
  ]);
  const fin = pasos.at(-1)!;
  expect(fin.dist).toEqual({
    "0": 0,
    "1": 1,
    "2": 1,
    "3": 2,
    "4": 2,
    "5": 3,
    "6": null,
    "7": null,
  });
  expect(fin.atendidos).toEqual(["0", "1", "2", "3", "4", "5"]);
  expect(fin.maxCola).toBe(2);
});

test("the third row: the 3 was already known and does not enter again", () => {
  const paso = trazarBfs(EJEMPLO, "0").find(
    (p) => p.fase === "ya-visto" && p.u === "2" && p.v === "3",
  )!;
  expect(paso.dist["3"]).toBe(2);
  expect(ids(paso.cola)).toEqual(["3"]);
});

test("the queue holds two neighbouring layers, the nearer one in front", () => {
  for (const g of [EJEMPLO, estrella(9), grafo("0-1, 1-2, 2-3, 3-0, 1-3, 2-4")])
    for (const p of trazarBfs(g, g.vertices[0]!)) {
      const d = p.cola.map((e) => e.d);
      expect([...d].sort((a, b) => a - b)).toEqual(d);
      if (d.length) expect(d.at(-1)! - d[0]!).toBeLessThanOrEqual(1);
    }
});

test("marking at the exit lets the 3 in twice, as the lesson says", () => {
  const pasos = trazarBfs(EJEMPLO, "0", {
    marcar: "al-sacar",
    detalle: "vertice",
  });
  const tras2 = pasos.find((p) => p.fase === "atendido" && p.u === "2")!;
  expect(ids(tras2.cola)).toEqual(["3", "3", "4"]);
  expect(pasos.at(-1)!.entradas).toBeGreaterThan(6);
  expect(trazarBfs(EJEMPLO, "0").at(-1)!.entradas).toBe(6);
});

test("marking at the exit can spoil a distance, and a right run cannot", () => {
  const triangulo = grafo("0-1, 0-2, 1-2");
  const mal = trazarBfs(triangulo, "0", { marcar: "al-sacar" }).at(-1)!;
  expect(mal.dist["2"]).toBe(2);
  expect(trazarBfs(triangulo, "0").at(-1)!.dist["2"]).toBe(1);
});

test("on a dense graph the wrong queue gets near one entry per edge", () => {
  const denso = grafo("0-1, 0-2, 0-3, 0-4, 1-2, 1-3, 1-4, 2-3, 2-4, 3-4");
  const fin = trazarBfs(denso, "0", { marcar: "al-sacar" }).at(-1)!;
  expect(fin.entradas).toBeGreaterThanOrEqual(denso.aristas.length);
  expect(trazarBfs(denso, "0").at(-1)!.entradas).toBe(5);
});

test("a question is asked on the state before its answer, and it has it", () => {
  const pasos = trazarBfs(EJEMPLO, "0", { preguntarEn: ["2"] });
  const p = pasos.find((x) => x.pregunta)!;
  expect(p.fase).toBe("saca");
  expect(ids(p.cola)).toEqual(["3"]);
  expect(p.pregunta!.respuesta).toBe("[3, 4]");
  expect(p.pregunta!.opciones).toContain("[3, 4]");
  expect(p.pregunta!.opciones).toContain("[3, 3, 4]");
});

test("the waves are the layers, and a question stands on the wave before", () => {
  const pasos = trazarCapas(EJEMPLO, "0", true);
  expect(capasDe(trazarBfs(EJEMPLO, "0").at(-1)!.dist)).toEqual([
    ["0"],
    ["1", "2"],
    ["3", "4"],
    ["5"],
  ]);
  expect(pasos.map((p) => p.frente).slice(0, 4)).toEqual([
    ["0"],
    ["1", "2"],
    ["3", "4"],
    ["5"],
  ]);
  const p = pasos.find((x) => x.pregunta)!;
  expect(p.frente).toEqual(["1", "2"]);
  expect(p.pregunta!.respuesta).toBe("3, 4");
  expect(pasos.at(-1)!.sinAlcanzar).toEqual(["6", "7"]);
});

test("BFS gives the length of the shortest of all the paths", () => {
  for (const texto of [
    "0-1, 0-2, 1-3, 2-3, 2-4, 3-5, 4-5, 6-7",
    "0-1, 1-2, 2-3, 3-4, 4-0, 1-3",
    "0-3, 3-5, 5-1, 1-2, 2-0, 4-5",
    "a-b, b-c, c-d, a-d, d-e",
  ]) {
    const g = grafo(texto);
    const s = g.vertices[0]!;
    const { dist } = trazarBfs(g, s).at(-1)!;
    for (const t of g.vertices) {
      const largos = caminosSimples(g, s, t).map((c) => c.length - 1);
      expect(dist[t]).toBe(largos.length ? Math.min(...largos) : null);
    }
  }
});

test("all the paths of the example are found, and the shortest ones", () => {
  const caminos = caminosSimples(EJEMPLO, "0", "5");
  expect(caminos.map((c) => c.join(""))).toEqual([
    "013245",
    "0135",
    "0235",
    "0245",
  ]);
});

test("the walk through the paths ends with the shortest", () => {
  const pasos = trazarCaminos(EJEMPLO, "0", "5");
  const fin = pasos.at(-1)!;
  expect(fin.mejor).toBe(3);
  expect(fin.total).toBe(caminosSimples(EJEMPLO, "0", "5").length);
  expect(pasos[pasos.length - 2]!.probados).toBe(fin.total);
  const nada = trazarCaminos(EJEMPLO, "0", "7").at(-1)!;
  expect(nada.total).toBe(0);
  expect(nada.mejor).toBeUndefined();
});

test("a grid has more paths than anyone can try", () => {
  expect(contarCaminosRejilla(2)).toBe(2);
  expect(contarCaminosRejilla(3)).toBe(12);
  expect(contarCaminosRejilla(4)).toBe(184);
  expect(contarCaminosRejilla(5)).toBe(8512);
});

test("each edge sits in two lists: 16 entries for 8 edges", () => {
  const pasos = trazarLista(EJEMPLO);
  const p = pasos.find((x) => x.pregunta)!;
  expect(p.pregunta!.respuesta).toBe("16");
  expect(pasos.at(-1)!.entradas).toBe(16);
});

test("no edge skips a layer, whatever you add", () => {
  expect(aristasQueSaltan(EJEMPLO, "0")).toBe(0);
  let g = EJEMPLO;
  for (const [u, v] of [
    ["0", "5"],
    ["1", "4"],
    ["6", "3"],
    ["2", "7"],
  ] as const) {
    g = alternarArista(g, u, v);
    expect(aristasQueSaltan(g, "0")).toBe(0);
  }
});

test("adding an edge brings a far vertex to a nearer layer", () => {
  const con = alternarArista(EJEMPLO, "0", "5");
  expect(trazarBfs(con, "0").at(-1)!.dist["5"]).toBe(1);
});

test("the proof stands on real vertices of the run", () => {
  const pasos = trazarPrueba(EJEMPLO, "0");
  const conV = pasos.filter((p) => p.v);
  expect(conV.every((p) => p.v === "5")).toBe(true);
  expect(pasos.some((p) => p.u === "3")).toBe(true);
  expect(pasos.at(-1)!.comprobados).toBe(6);
  expect(pasos.some((p) => p.pregunta)).toBe(true);
  const solo = trazarPrueba(grafo("0, 1"), "0");
  expect(solo.at(-1)!.comprobados).toBe(1);
});

test("following the parents gives the lesson's path", () => {
  const pasos = trazarPadres(EJEMPLO, "0", "5");
  expect(pasos.at(-1)!.camino).toEqual(["0", "1", "3", "5"]);
  expect(pasos.find((p) => p.pregunta)!.pregunta!.respuesta).toBe("1");
  expect(pasos.at(-1)!.padre["3"]).toBe("1");
  const lejos = trazarPadres(EJEMPLO, "0", "7").at(-1)!;
  expect(lejos.camino).toEqual([]);
  expect(lejos.alcanzable).toBe(false);
});

test("the path of fewest edges is not the cheapest one", () => {
  const r = compararPesos(EJEMPLO_PESOS, "0", "3");
  expect(r.bfs).toEqual({ camino: ["0", "3"], tramos: 1, minutos: 9 });
  expect(r.barato).toEqual({
    camino: ["0", "1", "2", "3"],
    tramos: 3,
    minutos: 6,
  });
  expect(trazarPesos(EJEMPLO_PESOS, "0", "3").at(-1)!.acierta).toBe(false);
});

test("with equal weights counting edges is summing weights", () => {
  const iguales = leerAristas("0-1 2, 1-2 2, 2-3 2, 0-3 2");
  if (!iguales.ok) throw new Error(iguales.error);
  const r = compararPesos(iguales.grafo, "0", "3");
  expect(r.bfs!.minutos).toBe(r.barato!.minutos);
  expect(trazarPesos(iguales.grafo, "0", "3").at(-1)!.acierta).toBe(true);
});

test("reads counted on the example: 20 and 48, and 24 and 64 at worst", () => {
  const pasos = trazarLecturas(EJEMPLO, "0");
  const fin = pasos.at(-1)!;
  expect([fin.lista, fin.matriz]).toEqual([20, 48]);
  expect([fin.peorLista, fin.peorMatriz]).toEqual([24, 64]);
  const uno = pasos.find((p) => p.pregunta)!;
  expect(uno.pregunta!.respuesta).toBe("8");
});

test("reads measured on a run match V + 2E and V²", () => {
  expect(medirLecturas(1000, 5000, 7)).toEqual({
    lista: 11000,
    matriz: 1000000,
  });
  const completo = medirLecturas(40, (40 * 39) / 2, 3);
  expect(completo).toEqual({ lista: 1600, matriz: 1600 });
});

test("doubling V multiplies the matrix by four on a sparse graph", () => {
  const pasos = trazarCrecer("dispersos");
  const fin = pasos.at(-1)!;
  const matriz = fin.series[1]!.valores as number[];
  expect(matriz[1]! / matriz[0]!).toBe(4);
  expect(pasos.find((p) => p.pregunta)!.pregunta!.respuesta).toBe("× 4");
  const densos = trazarCrecer("densos").at(-1)!;
  expect(densos.series[0]!.valores).toEqual(densos.series[1]!.valores);
});

test("the queue never goes over its widest moment, and a star is the worst", () => {
  expect(trazarAncho(EJEMPLO, "0").at(-1)!.maxCola).toBe(2);
  const fin = trazarAncho(estrella(9), "0").at(-1)!;
  expect(fin.maxCola).toBe(9);
  expect(fin.capaMayor).toBe(9);
  expect(fin.tamanos.length).toBe(10);
  const camino = trazarAncho(grafo("0-1, 1-2, 2-3"), "0").at(-1)!;
  expect(camino.maxCola).toBe(1);
});

test("emptying the star costs what the lesson says", () => {
  expect(desplazamientosAlVaciar(999)).toBe(498501);
  const pasos = trazarVaciar(5);
  const fin = pasos.at(-1)!;
  expect(fin.desplazamientos).toBe(4 + 3 + 2 + 1);
  expect(fin.array).toEqual([]);
  expect(fin.saltosCabeza).toBe(5);
  expect(pasos.find((p) => p.pregunta)!.pregunta!.respuesta).toBe("3");
  for (const p of pasos)
    expect(p.anillo.filter((x) => x !== null).length).toBe(p.array.length);
  expect(fin.medido999).toBe(498501);
});

test("a cell's neighbours are worked out on the spot", () => {
  const l = LABERINTO;
  expect(vecinosCasilla(l, "0,3")).toEqual(["1,3", "0,2"]);
  expect(vecinosCasilla(l, "1,1")).toEqual(["0,1", "1,0"]);
  const pasos = trazarVecinos(l, "0,3");
  expect(pasos.length).toBeGreaterThanOrEqual(4);
  expect(pasos.at(-1)!.vecinos).toEqual(["1,3", "0,2"]);
});

test("a maze is read from its drawing, with clear errors", () => {
  const l = leerLaberinto("#...\n..#.");
  expect(l.ok).toBe(true);
  if (l.ok) {
    expect([l.laberinto.filas, l.laberinto.columnas]).toEqual([2, 4]);
    expect(l.laberinto.muros.has("0,0")).toBe(true);
  }
  expect(leerLaberinto("#..\n#.")).toEqual({
    ok: false,
    error: "Todas las filas deben tener el mismo largo.",
  });
  expect(leerLaberinto("#?.")).toEqual({
    ok: false,
    error: "Usa solo # para los muros y . para lo libre.",
  });
});

test("the flood gives the fewest moves through the maze", () => {
  const pasos = trazarLaberinto(LABERINTO, "3,0", "0,3");
  const fin = pasos.at(-1)!;
  expect(fin.dist["0,3"]).toBe(6);
  expect(fin.camino.length).toBe(7);
  expect(fin.camino[0]).toBe("3,0");
  expect(fin.camino.at(-1)).toBe("0,3");
  expect(fin.libres).toBe(12);
  expect(fin.miradas).toBeLessThanOrEqual(4 * fin.libres);
  for (const p of pasos) {
    const d = p.cola.map((c) => p.dist[c]!);
    if (d.length) expect(d.at(-1)! - d[0]!).toBeLessThanOrEqual(1);
  }
});

test("a walled-in exit has no way, and the run says so", () => {
  const l = leerLaberinto("..#.\n..#.");
  if (!l.ok) throw new Error(l.error);
  const fin = trazarLaberinto(l.laberinto, "0,0", "0,3").at(-1)!;
  expect(fin.dist["0,3"]).toBeUndefined();
  expect(fin.camino).toEqual([]);
});

test("the examples read back as what they are", () => {
  expect(aTexto(EJEMPLO)).toBe("0-1, 0-2, 1-3, 2-3, 2-4, 3-5, 4-5, 6-7");
  expect(aTexto(estrella(3))).toBe("0-1, 0-2, 0-3");
});
