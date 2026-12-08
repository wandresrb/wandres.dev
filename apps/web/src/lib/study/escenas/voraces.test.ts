import { expect, test } from "bun:test";
import { crearEntrada } from "./mochila";
import {
  EMPIEZA_ANTES,
  MAS_CORTA,
  PEDIDOS,
  TAREAS,
  VIAJE,
  aplicarRegla,
  chocan,
  compatibles,
  exactoMonedas,
  leerMonedas,
  leerPedidos,
  leerSistema,
  leerTareas,
  medirSala,
  optimos,
  pedidosDe,
  primeraDiferencia,
  tablaMonedas,
  topeDe,
  trazarCambio,
  trazarCanje,
  trazarCanjeTareas,
  trazarFin,
  trazarParecidos,
  trazarRegla,
  trazarResto,
  trazarRota,
  trazarTabla,
  trazarTareas,
  vorazMonedas,
} from "./voraces";

const porId = (ids: readonly string[]) =>
  PEDIDOS.filter((p) => ids.includes(p.id));

test("a booking may start the moment another ends", () => {
  const [a, b, c] = pedidosDe([
    [1, 3],
    [3, 5],
    [2, 4],
  ]);
  expect(chocan(a!, b!)).toBe(false);
  expect(chocan(a!, c!)).toBe(true);
  expect(compatibles([a!, b!])).toBe(true);
  expect(compatibles([a!, b!, c!])).toBe(false);
});

test("the lesson's eleven bookings have four at most, in 2048 subsets", () => {
  const o = optimos(PEDIDOS);
  expect(o.tamano).toBe(4);
  expect(o.revisados).toBe(2048);
  expect(o.soluciones).toContainEqual(["A", "D", "H", "K"]);
  for (const s of o.soluciones) expect(compatibles(porId(s))).toBe(true);
});

test("each rule gives what the lesson says", () => {
  expect(aplicarRegla(PEDIDOS, "fin")).toEqual(["A", "D", "H", "K"]);
  expect(aplicarRegla(EMPIEZA_ANTES, "inicio")).toEqual(["A"]);
  expect(optimos(EMPIEZA_ANTES).tamano).toBe(2);
  expect(aplicarRegla(MAS_CORTA, "corta")).toEqual(["B"]);
  expect(optimos(MAS_CORTA).tamano).toBe(2);
});

test("a rule's run ends on what the rule gives, against the best", () => {
  const pasos = trazarRegla(EMPIEZA_ANTES, "inicio", true);
  expect(pasos.at(-1)!.sala).toEqual(aplicarRegla(EMPIEZA_ANTES, "inicio"));
  expect(pasos.at(-1)!.referencia).toHaveLength(2);
  expect(pasos.at(-1)!.texto).toContain("contraejemplo");
  const pregunta = pasos.find((p) => p.pregunta)!;
  expect(pregunta.sala).toEqual([]);
  expect(pregunta.pregunta!.respuesta).toBe("A");
  expect(pregunta.pregunta!.opciones).toContain("A");
});

test("a rule never leaves two bookings that clash in the room", () => {
  for (const regla of ["inicio", "corta", "fin"] as const)
    for (const p of trazarRegla(PEDIDOS, regla))
      expect(compatibles(porId(p.sala))).toBe(true);
});

test("the finish-first run decides like the lesson's table", () => {
  const pasos = trazarFin(PEDIDOS, []);
  const filas = pasos
    .filter((p) => p.linea === "acepta" || p.linea === "rechaza")
    .map((p) => [p.foco, p.linea, p.libre]);
  expect(filas).toEqual([
    ["A", "acepta", 4],
    ["B", "rechaza", 4],
    ["C", "rechaza", 4],
    ["D", "acepta", 7],
    ["E", "rechaza", 7],
    ["F", "rechaza", 7],
    ["G", "rechaza", 7],
    ["H", "acepta", 11],
    ["I", "rechaza", 11],
    ["J", "rechaza", 11],
    ["K", "acepta", 16],
  ]);
  expect(pasos[0]!.libre).toBe(-Infinity);
  expect(pasos.at(-1)!.sala).toEqual(["A", "D", "H", "K"]);
});

test("a question of the finish-first run does not show its decision", () => {
  const pasos = trazarFin(PEDIDOS, [1, 3]);
  const preguntas = pasos.filter((p) => p.pregunta);
  expect(preguntas.map((p) => p.pregunta!.respuesta)).toEqual([
    "Rechaza",
    "Acepta",
  ]);
  for (const p of preguntas) {
    expect(p.sala).not.toContain(p.foco);
    expect(p.fuera).not.toContain(p.foco);
  }
});

test("what is left after a choice is the same problem, one smaller", () => {
  const pasos = trazarResto(PEDIDOS).filter((p) => p.linea === "resto");
  expect(pasos.map((p) => p.cuenta)).toEqual([
    { antes: 4, resto: 3 },
    { antes: 3, resto: 2 },
    { antes: 2, resto: 1 },
    { antes: 1, resto: 0 },
  ]);
  expect(pasos[0]!.corte).toBe(4);
});

test("the exchange turns any best solution into the rule's, staying valid", () => {
  const o = optimos(PEDIDOS);
  const g = aplicarRegla(PEDIDOS, "fin");
  for (const s of o.soluciones) {
    const pasos = trazarCanje(PEDIDOS, s, "todos");
    for (const p of pasos) {
      expect(p.valida).toBe(true);
      expect(p.s).toHaveLength(g.length);
    }
    expect(pasos.at(-1)!.s).toEqual(g);
  }
});

test("the exchange needs a to end no later than b, every time", () => {
  const pasos = trazarCanje(PEDIDOS, ["B", "D", "I", "K"], "todos");
  const huecos = pasos.filter((p) => p.linea === "compara");
  expect(huecos.map((p) => [p.a, p.b, p.hueco])).toEqual([
    ["A", "B", [4, 5]],
    ["H", "I", [11, 12]],
  ]);
});

test("a single exchange stops once the solution starts with a", () => {
  const pasos = trazarCanje(PEDIDOS, ["B", "D", "I", "K"], "uno");
  expect(pasos.at(-1)!.s).toEqual(["A", "D", "I", "K"]);
  expect(pasos.find((p) => p.pregunta)!.s).toEqual(["B", "D", "I", "K"]);
  expect(pasos.find((p) => p.pregunta)!.pregunta!.respuesta).toBe("No, nunca");
});

test("the exchange breaks with the wrong rule, on a real clash", () => {
  const corta = trazarRota(MAS_CORTA, "corta").at(-1)!;
  expect(corta.valida).toBe(false);
  expect(corta.choque).toEqual([4, 5]);
  const inicio = trazarRota(EMPIEZA_ANTES, "inicio").at(-1)!;
  expect(inicio.valida).toBe(false);
});

test("the exchange of a wrong rule says so when it does not break", () => {
  const datos = pedidosDe([
    [1, 2],
    [3, 4],
    [5, 6],
  ]);
  const fin = trazarRota(datos, "corta").at(-1)!;
  expect(fin.valida).toBe(true);
  expect(fin.texto).toContain("Prueba");
});

test("the room reads its data and refuses what cannot be", () => {
  expect(leerPedidos("0-10, 1-2 3-4")).toEqual({
    ok: true,
    pedidos: EMPIEZA_ANTES,
  });
  for (const malo of ["5-3, 1-2", "1-2", "1-2, 3", "1-30, 2-3"])
    expect(leerPedidos(malo).ok).toBe(false);
});

test("the short tasks fit four and the long ones two", () => {
  const [cortas, largas] = trazarTareas(TAREAS).at(-1)!.torres;
  expect(cortas!.bloques.map((b) => b.alto)).toEqual([1, 2, 3, 4]);
  expect(largas!.bloques.map((b) => b.alto)).toEqual([7, 3]);
});

test("swapping a long task for a short one keeps the count and frees hours", () => {
  const pasos = trazarCanjeTareas(TAREAS);
  const cambios = pasos.filter((p) => p.linea === "cambia");
  const antes = pasos[0]!.torres[0]!.bloques.length;
  for (const p of cambios) expect(p.torres[0]!.bloques.length).toBe(antes);
  const usadas = cambios.map((p) =>
    p.torres[0]!.bloques.reduce((s, b) => s + b.alto, 0),
  );
  expect(usadas).toEqual([4, 3]);
  const final = pasos.at(-1)!.torres[0]!.bloques.map((b) => b.alto);
  expect([...final].sort((a, b) => a - b)).toEqual([1, 2, 3, 4]);
});

test("the tasks read their data", () => {
  expect(leerTareas("10: 4, 2, 7, 1, 3, 5")).toEqual({
    ok: true,
    tareas: TAREAS,
  });
  for (const malo of ["4, 2", "0: 1, 2", "10: x", "10: 40"])
    expect(leerTareas(malo).ok).toBe(false);
});

test("no rule reaches 24 on the trip, and splitting beats them all", () => {
  const torres = trazarParecidos(VIAJE).at(-1)!.torres;
  expect(torres.map((t) => t.pie)).toEqual(["20", "21", "21", "24", "28,3"]);
  const partido = torres.at(-1)!.bloques;
  expect(partido.reduce((s, b) => s + b.alto, 0)).toBe(9);
  expect(partido.at(-1)!.partido).toBe(true);
});

test("a trip where a rule is right says it", () => {
  const e = crearEntrada(6, [
    [3, 9],
    [3, 9],
  ]);
  const pasos = trazarParecidos(e);
  expect(pasos.find((p) => p.linea === "exacta")!.texto).toContain("alcanzó");
});

test("the largest coin pays 14 with five, and the table with two", () => {
  expect(vorazMonedas([1, 7, 10], 14)).toEqual([10, 1, 1, 1, 1]);
  expect(exactoMonedas([1, 7, 10], 14)).toEqual([7, 7]);
  expect(tablaMonedas([1, 7, 10], 14)).toEqual([
    0, 1, 2, 3, 4, 5, 6, 1, 2, 3, 1, 2, 3, 4, 2,
  ]);
});

test("the first difference is the smallest counterexample", () => {
  expect(primeraDiferencia([1, 7, 10])).toBe(14);
  expect(primeraDiferencia([1, 5, 10, 25])).toBeUndefined();
  expect(primeraDiferencia([1, 3, 4])).toBe(6);
  expect(topeDe([1, 7, 10])).toBe(17);
  expect(topeDe([1, 5, 10, 25])).toBe(35);
});

test("past the bound there is no first failure", () => {
  const sistemas = [
    [1, 5, 10, 25],
    [1, 2, 5],
    [1, 7, 10],
    [1, 3, 4],
    [1, 6, 9],
    [1, 4, 5, 9],
  ];
  for (const m of sistemas) {
    const t = tablaMonedas(m, 400);
    const falla = t.findIndex((v, c) => vorazMonedas(m, c).length !== v);
    if (falla >= 0) expect(falla).toBeLessThan(topeDe(m));
    expect(primeraDiferencia(m)).toBe(falla >= 0 ? falla : undefined);
  }
});

test("the change run shows the rule first and the best after the question", () => {
  const pasos = trazarCambio([1, 7, 10], 14, true);
  const pregunta = pasos.findIndex((p) => p.pregunta);
  expect(pasos[pregunta]!.exacta).toBe(false);
  expect(pasos[pregunta]!.voraz).toBe(5);
  expect(pasos[pregunta]!.pregunta!.respuesta).toBe("Sí");
  expect(pasos.at(-1)!.exacta).toBe(true);
  expect(pasos.at(-1)!.resto).toBe(0);
});

test("the table's run stops on the counterexample, with its three options", () => {
  const pasos = trazarTabla([1, 7, 10]);
  const ultimo = pasos.at(-1)!;
  expect(ultimo.hasta).toBe(14);
  expect(ultimo.diferencia).toBe(14);
  expect(ultimo.opciones).toEqual([
    { moneda: 1, desde: 13, total: 5 },
    { moneda: 7, desde: 7, total: 2 },
    { moneda: 10, desde: 4, total: 5 },
  ]);
  expect(ultimo.deLaRegla).toBe(10);
  expect(ultimo.deLaTabla).toBe(7);
  const conPregunta = pasos.find((p) => p.pregunta)!;
  expect(conPregunta.hasta).toBe(13);
  expect(conPregunta.pregunta!.respuesta).toBe("2");
});

test("the table groups the cells that only add one coin", () => {
  const cuentas = trazarTabla([1, 7, 10])
    .filter((p) => p.linea === "celda")
    .map((p) => p.hasta);
  expect(cuentas).toEqual([1, 6, 7, 9, 10, 13, 14]);
});

test("a system without failures runs to its bound", () => {
  const ultimo = trazarTabla([1, 5, 10, 25]).at(-1)!;
  expect(ultimo.hasta).toBe(35);
  expect(ultimo.diferencia).toBeUndefined();
  expect(ultimo.texto).toContain("35");
});

test("the coins read their data and need a coin of 1", () => {
  expect(leerMonedas("1, 7, 10: 14")).toEqual({
    ok: true,
    monedas: [1, 7, 10],
    cantidad: 14,
  });
  expect(leerSistema("10 1 7")).toEqual({ ok: true, monedas: [1, 7, 10] });
  for (const malo of ["1, 7", "2, 7: 14", "1, 7: 500", "7: 14"])
    expect(leerMonedas(malo).ok).toBe(false);
  for (const malo of ["2, 3", "1", "1, 80", "1, 1"])
    expect(leerSistema(malo).ok).toBe(false);
});

test("the rule is measured, not assumed, and the subsets explode", () => {
  const filas = medirSala(12);
  expect(filas.map((f) => f.n)).toEqual([2, 4, 6, 8, 10, 12]);
  const ultima = filas.at(-1)!;
  expect(ultima.ordenados).toBe(12);
  expect(ultima.regla).toBeGreaterThan(12);
  expect(ultima.regla).toBeLessThan(12 * 12);
  expect(ultima.todos).toBeGreaterThan(4096);
});
