import { expect, test } from "bun:test";
import {
  ENTRADA_LECCION,
  MAPA,
  contarLineal,
  contarRegex,
  contarReinas,
  contarSinPoda,
  contarSuma,
  correrMapa,
  correrSuma,
  juzgarPoda,
  leerSuma,
  manoInicial,
  manoQuitar,
  manoTocar,
  aPasoMano,
  plantar,
  sinPodaMapa,
  trazarAzar,
  trazarEspacio,
  trazarMapa,
  trazarMedidaReinas,
  trazarRamasSuma,
  trazarRecuento,
  trazarRegex,
  trazarReinas,
  trazarSuma,
  type NodoCrudo,
} from "./vuelta-atras";

const lista = (v: readonly number[]) => `[${v.join(",")}]`;

test("four queens walk the twelve rows of the lesson's table", () => {
  const pasos = trazarReinas(4, { hasta: "primera" });
  expect(pasos.slice(1).map((p) => lista(p.reinas))).toEqual([
    "[0]",
    "[0,2]",
    "[0,2]",
    "[0,3]",
    "[0,3,1]",
    "[0,3,1]",
    "[0,3]",
    "[0]",
    "[1]",
    "[1,3]",
    "[1,3,0]",
    "[1,3,0,2]",
  ]);
  expect(pasos.at(-1)!.soluciones).toBe(1);
  expect(pasos[3]!.choques.length).toBe(4);
  expect(pasos[3]!.fase).toBe("sin-salida");
});

test("a failed column names the queen that attacks it", () => {
  const p = trazarReinas(4, {})[2]!;
  expect(p.reinas).toEqual([0, 2]);
  expect(p.choques.map((c) => c.col)).toEqual([0, 1]);
  expect(p.choques.every((c) => c.atacante[0] === 0)).toBe(true);
});

test("the full run counts what the lesson says", () => {
  const fin = trazarReinas(4, {}).at(-1)!;
  expect(fin.colocaciones).toBe(16);
  expect(fin.soluciones).toBe(2);
  expect(fin.reinas).toEqual([]);
  expect(contarSinPoda(4)).toBe(340);
  expect(contarReinas(4)).toEqual({ colocaciones: 16, soluciones: 2 });
  expect(contarReinas(5)).toEqual({ colocaciones: 53, soluciones: 10 });
  expect(contarReinas(8).colocaciones).toBe(2056);
  expect(contarSinPoda(8)).toBe(19_173_960);
  expect(contarSinPoda(5)).toBe(3905);
});

test("the first solution of five queens is the one the exercise gives", () => {
  const p = trazarReinas(5, { hasta: "primera" }).at(-1)!;
  expect(p.reinas).toEqual([0, 2, 4, 1, 3]);
});

test("undoing keeps the state: after a return the marks are the list", () => {
  for (const p of trazarReinas(5, {})) {
    expect(p.marcas).toBe(p.reinas.length);
    expect(p.fantasmas).toEqual([]);
  }
});

test("forgetting to undo leaves ghosts and loses the solutions", () => {
  const pasos = trazarReinas(4, { quitar: false });
  expect(pasos.at(-1)!.soluciones).toBeLessThan(2);
  expect(pasos.some((p) => p.fantasmas.length > 0)).toBe(true);
  expect(pasos.some((p) => p.marcas > p.reinas.length)).toBe(true);
});

test("a question hides its answer and the next step shows it", () => {
  const pasos = trazarReinas(4, { hasta: "primera", preguntar: true });
  const k = pasos.findIndex((p) => p.pregunta);
  const q = pasos[k]!.pregunta!;
  expect(pasos[k]!.reinas).toEqual([0]);
  expect(q.respuesta).toBe(String(pasos[k + 1]!.reinas[1]));
  expect(q.opciones).toContain(q.respuesta);
  const libres = pasos.filter((p) => p.pregunta)[1]!;
  expect(libres.reinas).toEqual([0, 2]);
  expect(libres.pregunta!.respuesta).toBe("0");
});

test("the count walks one first queen at a time and adds up", () => {
  const pasos = trazarRecuento(4);
  expect(pasos.length).toBe(6);
  const fin = pasos.at(-1)!;
  expect(fin.colocaciones).toBe(16);
  expect(fin.vistos).toBe(fin.nodos.length);
  expect(pasos[2]!.reinas).toEqual([1, 3, 0, 2]);
  expect(pasos[2]!.soluciones).toBe(1);
  expect(fin.texto).toContain("340");
});

test("the search space grows by levels up to the lesson's sum", () => {
  const pasos = trazarEspacio(4);
  expect(pasos[0]!.texto).toContain("1820");
  expect(trazarEspacio(8)[0]!.texto).toContain("4\u00a0426\u00a0165\u00a0368");
  const fin = pasos.at(-1)!;
  expect(fin.nivel).toBe(4);
  expect(fin.texto).toContain("340");
  const q = pasos.find((p) => p.pregunta)!;
  expect(q.pregunta!.respuesta).toBe("64");
  expect(q.nivel).toBe(2);
});

test("a tree places every node between its children, and drops cuts when tight", () => {
  const { nodos } = trazarReinas(4, {}).at(-1)!;
  const con = plantar(nodos, 600);
  const sin = plantar(nodos, 100);
  expect(con.nodos.length).toBe(nodos.length);
  expect(sin.nodos.every((n) => n.tipo !== "cortado")).toBe(true);
  expect(con.hojas).toBe(46);
  const hijos = con.nodos.filter((n) => n.padre === 0);
  expect(con.nodos[0]!.x).toBe((hijos[0]!.x + hijos.at(-1)!.x) / 2);
});

test("siblings are drawn in their order whatever the order they were found", () => {
  const crudos: NodoCrudo[] = [
    {
      id: 0,
      padre: -1,
      nivel: 0,
      orden: 0,
      etiqueta: "",
      tipo: "raiz",
      ruta: [],
    },
    {
      id: 1,
      padre: 0,
      nivel: 1,
      orden: 1,
      etiqueta: "",
      tipo: "cortado",
      ruta: [1],
    },
    {
      id: 2,
      padre: 0,
      nivel: 1,
      orden: 0,
      etiqueta: "",
      tipo: "vivo",
      ruta: [0],
    },
  ];
  const { nodos } = plantar(crudos, 600);
  expect(nodos[2]!.x).toBeLessThan(nodos[1]!.x);
});

test("playing by hand counts tries, keeps cuts and walks back", () => {
  let m = manoInicial(4);
  m = manoTocar(m, 0);
  expect(m.lista).toEqual([0]);
  m = manoTocar(m, 0);
  expect(m.lista).toEqual([0]);
  expect(m.choque?.atacante).toEqual([0, 0]);
  m = manoTocar(m, 2);
  expect(aPasoMano(m).fase).toBe("sin-salida");
  m = manoQuitar(m);
  expect(m.lista).toEqual([0]);
  m = manoTocar(m, 3);
  m = manoTocar(m, 1);
  expect(m.lista).toEqual([0, 3, 1]);
  expect(m.colocaciones).toBe(4);
  expect(m.nodos.filter((n) => n.tipo === "vivo").length).toBe(4);
});

test("playing the whole first solution by hand ends on a solution", () => {
  let m = manoInicial(4);
  for (const c of [1, 3, 0, 2]) m = manoTocar(m, c);
  expect(m.soluciones).toBe(1);
  expect(aPasoMano(m).fase).toBe("solucion");
  m = manoQuitar(m);
  m = manoTocar(m, 2);
  expect(m.soluciones).toBe(1);
});

test("the three versions of the prune give the lesson's table", () => {
  const e = ENTRADA_LECCION;
  const a = correrSuma(e, "a");
  const b = correrSuma(e, "b");
  const c = correrSuma(e, "c");
  expect([a.soluciones.length, a.llamadas.length]).toEqual([2, 9]);
  expect([b.soluciones.length, b.llamadas.length]).toEqual([2, 16]);
  expect([c.soluciones.length, c.llamadas.length]).toEqual([0, 7]);
  expect(a.llamadas.map((l) => l.elegidos.join("+"))).toEqual([
    "",
    "1",
    "1+3",
    "1+4",
    "1+6",
    "3",
    "3+4",
    "4",
    "6",
  ]);
  expect(a.soluciones).toEqual([
    [1, 6],
    [3, 4],
  ]);
  expect(juzgarPoda(a)).toBe("a-tiempo");
  expect(juzgarPoda(b)).toBe("tarde");
  expect(juzgarPoda(c)).toBe("pierde");
});

test("the exercise's numbers come out of the same model", () => {
  const e = { numeros: [2, 3, 5, 7, 8], objetivo: 10 };
  expect(correrSuma(e, "a").llamadas.length).toBe(13);
  expect(correrSuma(e, "a").soluciones.length).toBe(3);
  expect(correrSuma(e, "b").llamadas.length).toBe(32);
  expect(correrSuma(e, "c").llamadas.length).toBe(10);
  expect(correrSuma(e, "c").soluciones.length).toBe(0);
});

test("the cost of the prune depends on the input", () => {
  expect(
    correrSuma({ numeros: [9, 2, 14, 3, 7, 1], objetivo: 10 }, "a").llamadas
      .length,
  ).toBe(15);
  expect(
    correrSuma({ numeros: [1, 2, 3, 4, 5, 6], objetivo: 30 }, "a").llamadas
      .length,
  ).toBe(64);
  expect(contarSuma([8, 1, 6, 3, 9, 2], 7)).toBe(10);
  expect(contarSuma([1, 2, 1, 2, 1, 2], 100)).toBe(64);
});

test("the version with < marks the branches that reached the target", () => {
  const { nodos } = correrSuma(ENTRADA_LECCION, "c");
  expect(nodos.filter((n) => n.tipo === "perdido").length).toBeGreaterThan(0);
  expect(nodos.filter((n) => n.tipo === "exito")).toEqual([]);
});

test("stronger prunes keep every solution and never call more", () => {
  const e = { numeros: [1, 2, 3, 7, 9, 14], objetivo: 10 };
  const base = correrSuma(e, "a");
  const orden = correrSuma(e, "ordenada");
  const cota = correrSuma(e, "cota");
  expect(orden.soluciones.length).toBe(base.soluciones.length);
  expect(cota.soluciones.length).toBe(base.soluciones.length);
  expect(cota.llamadas.length).toBeLessThanOrEqual(orden.llamadas.length);
  expect(orden.llamadas.length).toBe(base.llamadas.length);
  expect(orden.comprobaciones).toBeLessThan(base.comprobaciones);
});

test("walking the calls reveals one call per step and asks before showing", () => {
  const pasos = trazarSuma(ENTRADA_LECCION, "a", true);
  expect(pasos.length).toBe(10);
  expect(pasos.at(-1)!.llamadasHechas).toBe(9);
  expect(pasos.at(-1)!.soluciones).toBe(2);
  const k = pasos.findIndex((p) => p.pregunta);
  expect(pasos[k + 1]!.elegidos).toEqual([1, 3]);
  expect(pasos[k]!.pregunta!.respuesta).toBe("0");
  for (let i = 1; i < pasos.length; i++)
    expect(pasos[i]!.vistos).toBeGreaterThan(pasos[i - 1]!.vistos - 1);
});

test("the version that uses < is asked about before it runs", () => {
  const pasos = trazarSuma(ENTRADA_LECCION, "c", true);
  expect(pasos[0]!.pregunta!.respuesta).toBe("0");
  expect(pasos.at(-1)!.soluciones).toBe(0);
});

test("whole branches add up to the run", () => {
  const e = { numeros: [9, 2, 14, 3, 7, 1], objetivo: 10 };
  const pasos = trazarRamasSuma(e);
  expect(pasos.at(-1)!.llamadasHechas).toBe(15);
  expect(pasos.at(-1)!.posibles).toBe(64);
  expect(pasos.at(-1)!.vistos).toBe(pasos.at(-1)!.nodos.length);
  expect(pasos.length).toBeLessThanOrEqual(8);
});

test("reading the student's numbers", () => {
  expect(leerSuma("1, 3, 4, 6 : 7")).toEqual({
    ok: true,
    entrada: ENTRADA_LECCION,
  });
  expect(leerSuma("1 3 4").ok).toBe(false);
  expect(leerSuma("1, -3 : 7").ok).toBe(false);
  expect(leerSuma("1, 2, 3, 4, 5, 6, 7 : 7").ok).toBe(false);
  expect(leerSuma("1, 2 : 0").ok).toBe(false);
});

test("the map of the lesson has its six regions, eight borders and counts", () => {
  expect(MAPA.regiones.length).toBe(6);
  expect(MAPA.fronteras.length).toBe(8);
  expect(correrMapa(3)).toEqual({ colocaciones: 63, soluciones: 18 });
  expect(sinPodaMapa(3)).toBe(1092);
});

test("painting the map stops at the first colouring and then counts", () => {
  const pasos = trazarMapa(3);
  const fin = pasos.at(-1)!;
  expect(fin.fase).toBe("fin");
  expect(fin.colocaciones).toBe(63);
  const primera = pasos.at(-2)!;
  expect(primera.colores.every((c) => c >= 0)).toBe(true);
  for (const [a, b] of MAPA.fronteras)
    expect(primera.colores[a]).not.toBe(primera.colores[b]);
});

test("the map asks for a colour before painting it", () => {
  const pasos = trazarMapa(3, true);
  const k = pasos.findIndex((p) => p.pregunta);
  const s = pasos[k + 1]!;
  expect(pasos[k]!.colores[s.region]).toBe(-1);
  expect(pasos[k]!.pregunta!.respuesta).toBe(
    `Color ${s.colores[s.region]! + 1}`,
  );
});

test("two colours run out on the map and say so", () => {
  const fin = trazarMapa(2).at(-1)!;
  expect(fin.soluciones).toBe(0);
  expect(fin.colocaciones).toBe(correrMapa(2).colocaciones);
});

test("the measure of queens is counted, one size per step", () => {
  const pasos = trazarMedidaReinas();
  expect(pasos.length).toBe(5);
  const fin = pasos.at(-1)!;
  expect(fin.series[0]!.valores).toEqual([16, 53, 152, 551, 2056]);
  expect(fin.series[1]!.valores.at(-1)).toBe(19_173_960);
  expect(fin.hasta).toBe(5);
});

test("random inputs stay under the worst one, which is exactly 2ⁿ", () => {
  const fin = trazarAzar(12).at(-1)!;
  const peor = fin.series.find((s) => s.tono === "referencia")!.valores;
  const azar = fin.series.find((s) => s.tono === "heroe")!.valores;
  expect(peor.at(-1)).toBe(4096);
  azar.forEach((v, k) => expect(v!).toBeLessThanOrEqual(peor[k]!));
  expect(azar.at(-1)!).toBeLessThan(4096);
});

test("the same input measures the same", () => {
  expect(trazarAzar(10).at(-1)!.series).toEqual(trazarAzar(10).at(-1)!.series);
});

test("a nested pattern doubles on a text that fails, and the plain one does not", () => {
  const a = contarRegex("a".repeat(10)).pasos;
  const b = contarRegex("a".repeat(11)).pasos;
  expect(b).toBeGreaterThan(a * 1.9);
  expect(contarRegex("aaab").coincide).toBe(true);
  expect(contarRegex("aaa").coincide).toBe(false);
  expect(contarLineal("a".repeat(11)).pasos).toBe(
    contarLineal("a".repeat(10)).pasos + 1,
  );
  expect(contarLineal("aab").coincide).toBe(true);
});

test("the pattern's measure grows with the student's text", () => {
  const pasos = trazarRegex("aaaaaaaa");
  expect(pasos.length).toBeGreaterThan(2);
  const fin = pasos.at(-1)!;
  expect(fin.series.length).toBe(2);
  expect(fin.marcas.at(-1)).toBe(8);
});
