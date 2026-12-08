import { expect, test } from "bun:test";
import {
  ESTRATEGIAS,
  ENTRADAS_ORACULO,
  PRECIOS,
  PROBLEMAS,
  RESERVAS,
  colorear,
  contarInversiones,
  contarSinRepetir,
  correr,
  dosHistorias,
  filasCosto,
  futuros,
  leerReservas,
  llamadasBarra,
  maneras,
  mejorReservas,
  porMitades,
  reservasDe,
  resolverBarra,
  tablaCaminos,
  textoReservas,
  tiempoDe,
  tramosBarra,
  trazarBarra,
  trazarContar,
  trazarDiagnostico,
  trazarEscalera,
  trazarEstrategia,
  trazarHistoria,
  trazarInversiones,
  trazarListar,
  trazarOraculo,
  trazarPresupuesto,
  trazarRegla,
  type Estrategia,
  type IdProblema,
} from "./elegir-la-estrategia";

const TODAS = Object.keys(ESTRATEGIAS) as Estrategia[];

test("the bookings of the text: the rule earns 10, the best is 12", () => {
  expect(correr("fin", RESERVAS).ids).toEqual(["A", "D", "F"]);
  expect(correr("fin", RESERVAS).pago).toBe(10);
  const mejor = mejorReservas(RESERVAS);
  expect(mejor.pago).toBe(12);
  expect(mejor.ids).toEqual(["B", "D", "F"]);
});

test("the table of the text, row by row", () => {
  const pasos = trazarEstrategia("tabla", RESERVAS);
  const ultimo = pasos.at(-1)!;
  expect(ultimo.mejor).toEqual([0, 3, 5, 8, 9, 10, 12]);
  expect(ultimo.p!.slice(1)).toEqual([0, 0, 0, 2, 1, 4]);
  expect(ultimo.dentro).toEqual(["B", "D", "F"]);
  const d = pasos.find((p) => p.fase === "busca" && p.mira === "D")!;
  expect([d.no, d.si]).toEqual([8, "4 + 5 = 9"]);
});

test("the table and the branches agree with trying everything", () => {
  const casos = [
    RESERVAS,
    reservasDe([
      [0, 3, 2],
      [1, 4, 9],
      [3, 6, 2],
      [4, 8, 3],
    ]),
    reservasDe([
      [0, 2, 1],
      [2, 4, 1],
      [4, 6, 1],
      [6, 8, 1],
    ]),
  ];
  for (const rs of casos) {
    const mejor = mejorReservas(rs).pago;
    expect(correr("tabla", rs).pago).toBe(mejor);
    expect(correr("ramas", rs).pago).toBe(mejor);
  }
});

test("every strategy ends on a selection with no clash", () => {
  for (const e of TODAS) {
    const { ids, pago } = correr(e, RESERVAS);
    const dentro = RESERVAS.filter((r) => ids.includes(r.id));
    expect(dentro.reduce((s, r) => s + r.pago, 0)).toBe(pago);
    for (const a of dentro)
      for (const b of dentro)
        if (a !== b) expect(a.inicio < b.fin && b.inicio < a.fin).toBe(false);
  }
});

test("cost is counted: the rule is cheaper than the table, the table than the branches", () => {
  const ops = Object.fromEntries(
    TODAS.map((e) => [e, correr(e, RESERVAS).ops]),
  );
  expect(ops.fin!).toBeGreaterThan(0);
  expect(ops.tabla!).toBeLessThan(ops.ramas!);
  const iguales = reservasDe(
    Array.from({ length: 10 }, (_, k) => [2 * k, 2 * k + 2, 3] as const),
  );
  expect(correr("ramas", iguales).ops).toBeGreaterThan(1000);
  expect(correr("tabla", iguales).ops).toBeLessThan(100);
});

test("with equal pay, the rule of ending first is right", () => {
  for (const r of [RESERVAS.map((x) => ({ ...x, pago: 1 }))])
    expect(correr("fin", r).pago).toBe(mejorReservas(r).pago);
});

test("the question about the rule, and the exchange that fails", () => {
  const pasos = trazarRegla(RESERVAS);
  const pregunta = pasos.find((p) => p.pregunta)!;
  expect(pregunta.pregunta!.respuesta).toBe("Sí");
  expect(pregunta.mejorIds).toEqual(["B", "D", "F"]);
  const canje = pasos.at(-1)!;
  expect(canje.dentro).toEqual(["A", "D", "F"]);
  expect(canje.pago).toBe(10);
});

test("the table asks without giving the answer away", () => {
  const conPregunta = trazarEstrategia("tabla", RESERVAS, true).filter(
    (p) => p.pregunta,
  );
  expect(conPregunta).toHaveLength(2);
  const [p, m] = conPregunta;
  expect(p!.pregunta!.respuesta).toBe("B");
  expect(p!.mejor![4]).toBeUndefined();
  expect(m!.pregunta!.respuesta).toBe("12");
  expect(m!.mejor![6]).toBeUndefined();
});

test("bookings are read and refused", () => {
  const l = leerReservas(textoReservas(RESERVAS));
  expect(l.ok && l.reservas).toEqual(RESERVAS);
  expect(leerReservas("1-4:3").ok).toBe(false);
  expect(leerReservas("4-1:3, 1-2:1").ok).toBe(false);
  expect(leerReservas("1-4, 1-2:1").ok).toBe(false);
  expect(leerReservas("1-30:3, 1-2:1").ok).toBe(false);
  expect(leerReservas("1-3:0, 1-2:1").ok).toBe(false);
});

test("the oracle finds false rules and no fault in the table", () => {
  for (const e of ["fin", "pago", "hora"] as const) {
    const pasos = trazarOraculo(e);
    const fin = pasos.at(-1)!;
    expect(fin.probadas).toBe(ENTRADAS_ORACULO);
    expect(fin.fallos).toBeGreaterThan(0);
    expect(pasos[0]!.pregunta!.respuesta).toBe("Sí");
    expect(pasos[0]!.marcas).toEqual([]);
    const caso = pasos[1]!;
    expect(mejorReservas(caso.filas).pago).toBeGreaterThan(caso.pago);
  }
  const tabla = trazarOraculo("tabla");
  expect(tabla.at(-1)!.fallos).toBe(0);
  expect(tabla[0]!.pregunta!.respuesta).toBe("No");
  expect(tabla).toHaveLength(2);
});

test("the table of sizes of the text", () => {
  const cabe = (n: number) => filasCosto(n).find((f) => f.cabe)!.id;
  expect(cabe(20)).toBe("2n");
  expect(cabe(25)).toBe("2n");
  expect(cabe(500)).toBe("n3");
  expect(cabe(10_000)).toBe("n2");
  expect(cabe(1_000_000)).toBe("nlogn");
  expect(cabe(10_000_000)).toBe("n");
});

test("what time a count of operations takes", () => {
  expect(tiempoDe(8)).toBe("1 s");
  expect(tiempoDe(12)).toBe("2,8 h");
  expect(tiempoDe(400)).toBe("Más que la edad del universo");
  const pasos = trazarPresupuesto();
  expect(pasos.map((p) => p.n)).toEqual([20, 500, 10000, 1e6, 1e7]);
  expect(pasos[3]!.pregunta!.respuesta).toBe("No");
  expect(trazarPresupuesto(77)).toHaveLength(1);
});

const SALIDAS: Record<IdProblema, string> = {
  "sala-numero": "voraz",
  "sala-pago": "dinamica",
  inversiones: "divide",
  "monedas-comunes": "voraz",
  "monedas-raras": "dinamica",
  maneras: "dinamica",
  colorear: "vuelta",
  transbordos: "conocido",
};

test("each problem leaves by the exit its experiments give", () => {
  for (const [id, salida] of Object.entries(SALIDAS)) {
    const pasos = trazarDiagnostico(id as IdProblema);
    expect(pasos.at(-1)!.salida, id).toBe(salida as never);
    for (const p of pasos)
      if (p.pregunta)
        expect(p.pregunta.respuesta, id).toBe(
          p.respuestas.at(-1) ? "Sí" : "No",
        );
  }
  expect(Object.keys(PROBLEMAS).sort()).toEqual(Object.keys(SALIDAS).sort());
});

test("two problems about coins, two strategies", () => {
  const fallos = (id: IdProblema) =>
    trazarDiagnostico(id).find((p) => p.nivel === 2)!.datos[1]!.valor;
  expect(fallos("monedas-comunes")).toBe("0");
  expect(Number(fallos("monedas-raras"))).toBeGreaterThan(0);
});

test("the counts of colouring and paying", () => {
  expect(
    colorear([
      [1, 2],
      [0, 2],
      [0, 1],
    ]).cuantas,
  ).toBe(6);
  const c = colorear([[1], [0, 2], [1, 3], [2]]);
  expect(c.cuantas).toBe(3 * 2 * 2 * 2);
  expect(c.distintos).toBe(c.llamadas);
  expect(maneras(10)).toBe(11);
});

test("inversions", () => {
  expect(contarInversiones([5, 2, 6, 1, 3, 4])).toBe(8);
  const pasos = trazarInversiones([5, 2, 6, 1, 3, 4]);
  expect(pasos.at(-1)!.total).toBe(8);
  expect(pasos.at(-1)!.llamadas).toBe(11);
  expect(pasos.at(-1)!.hechos.at(-1)).toEqual([0, "1 2 3 4 5 6", 7]);
  const etiquetas = pasos[0]!.nodos.map((n) => n.etiqueta);
  expect(new Set(etiquetas).size).toBe(etiquetas.length);
});

test("the stairs: repeated calls, and what storing saves", () => {
  const sin = trazarEscalera(5, false).at(-1)!;
  expect(sin.resultado).toBe(8);
  expect(sin.llamadas).toBe(15);
  expect(sin.distintas).toBe(6);
  const con = trazarEscalera(5, true).at(-1)!;
  expect(con.resultado).toBe(8);
  expect(con.llamadas).toBe(9);
  const pasos = trazarEscalera(4, false);
  const repetida = pasos.find((p) => p.pregunta)!;
  expect(repetida.pregunta!.respuesta).toBe("3");
  expect(pasos.at(-1)!.pregunta).toBeUndefined();
});

test("trees are planted with parents over their children", () => {
  const { nodos, hojas } = trazarEscalera(4, false)[0]!;
  expect(hojas).toBe(5);
  for (const n of nodos) {
    expect(n.x).toBeGreaterThanOrEqual(0);
    expect(n.x).toBeLessThan(hojas);
  }
});

test("the 19 by 19 grid of the text", () => {
  const t = tablaCaminos(19);
  expect(t[0]![0]).toBe(35_345_263_800);
  const pasos = trazarContar(19);
  expect(pasos.at(-1)!.celdas).toBe(400);
  expect(pasos.at(-1)!.total).toBe(35_345_263_800);
});

test("the small grid fills up, row after row", () => {
  const pasos = trazarContar(3);
  expect(pasos).toHaveLength(5);
  expect(pasos[0]!.tabla[0]![0]).toBeUndefined();
  expect(pasos.at(-1)!.tabla[0]![0]).toBe(20);
  const q = pasos.find((p) => p.pregunta)!;
  expect(q.pregunta!.respuesta).toBe("2");
});

test("listing pays for the output", () => {
  const pasos = trazarListar(3);
  expect(pasos.at(-1)!.total).toBe(20);
  expect(pasos.at(-2)!.listados).toBe(6);
  const caminos = pasos.slice(0, -1).map((p) => p.camino!.join("|"));
  expect(new Set(caminos).size).toBe(6);
  for (const p of pasos) expect(p.camino).toHaveLength(7);
  expect(trazarListar(1).at(-1)!.listados).toBe(2);
});

test("corner to corner without repeating a cell", () => {
  expect([1, 2, 3, 4].map((n) => contarSinRepetir(n).caminos)).toEqual([
    2, 12, 184, 8512,
  ]);
  const m = contarSinRepetir(3);
  expect(m.llamadas).toBeGreaterThan(16);
  expect(m.estados).toBeGreaterThan(16);
});

test("the same cell can leave different futures", () => {
  for (const n of [2, 3]) {
    const h = dosHistorias(n);
    expect(h.a.at(-1)).toEqual(h.b.at(-1)!);
    expect(h.quedanA).toBeGreaterThan(h.quedanB);
    expect(h.quedanB).toBeGreaterThan(0);
    expect(futuros(n, h.a)).toBe(h.quedanA);
    expect(futuros(n, h.b)).toBe(h.quedanB);
  }
  expect(trazarHistoria(2).at(-1)!.medida!.caminos).toBe(12);
});

test("the bar: the middle loses, and storing saves calls", () => {
  const { r, corte } = resolverBarra(PRECIOS);
  expect(r[8]).toBe(22);
  expect(tramosBarra(corte, 8).sort()).toEqual([2, 6]);
  expect(porMitades(PRECIOS).valor).toBe(20);
  expect(llamadasBarra(8)).toBe(256);
  const pasos = trazarBarra(PRECIOS);
  expect(pasos).toHaveLength(9);
  expect(pasos.at(-1)!.pregunta!.respuesta).toBe("No");
  expect(pasos[3]!.r[5]).toBeUndefined();
});
