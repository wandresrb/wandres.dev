import { expect, test } from "bun:test";
import {
  CODIGO,
  PRUEBAS,
  RESULTADOS,
  correr,
  distintas,
  elegir,
  guionResultados,
  guionTiempos,
  guion,
  informar,
  leerTap,
  lineasTap,
  repetir,
  conDefecto,
  cobertura,
  PRUEBAS_COBERTURA,
  consolaMeson,
  SALIDAS,
  correrBenchmark,
  MEDICIONES,
  LENTITUD_VALGRIND,
  PRIORIDAD,
  turnoDelFallo,
  type Capitulo,
  marcador,
  type Prueba,
} from "./meson-pruebas";

const p = (o: Partial<Prueba>): Prueba => ({
  nombre: "x",
  programa: "x",
  turnos: 1,
  codigo: 0,
  ...o,
});

test("each exit code gets the name the topic gives it", () => {
  expect(informar(p({ codigo: 0 })).resultado).toBe("OK");
  expect(informar(p({ codigo: 1 })).resultado).toBe("FAIL");
  expect(informar(p({ codigo: CODIGO.saltada })).resultado).toBe("SKIP");
  expect(informar(p({ codigo: CODIGO.error })).resultado).toBe("ERROR");
  expect(RESULTADOS).toEqual([
    "OK",
    "FAIL",
    "SKIP",
    "ERROR",
    "TIMEOUT",
    "EXPECTEDFAIL",
    "UNEXPECTEDPASS",
  ]);
});

test("should_fail inverts a result, except a grave error", () => {
  const f = (codigo: number) =>
    informar(p({ codigo, shouldFail: true })).resultado;
  expect(f(1)).toBe("EXPECTEDFAIL");
  expect(f(0)).toBe("UNEXPECTEDPASS");
  expect(f(99)).toBe("ERROR");
  expect(f(77)).toBe("SKIP");
});

test("TAP is read only when it is declared", () => {
  const tap = ["ok", "not ok", "ok"] as const;
  expect(informar(p({ tap })).resultado).toBe("OK");
  expect(informar(p({ tap, protocolo: "tap" })).resultado).toBe("FAIL");
});

test("TAP is read as TestRunTAP reads it", () => {
  const leer = (lineas: string[], codigo = 0) => leerTap(lineas, codigo);
  expect(
    leer(["1..3", "ok 1 suma", "ok 2 resta", "ok 3 producto"]),
  ).toMatchObject({
    resultado: "OK",
    resumen: "3 subtests passed",
  });
  expect(
    leer(["1..3", "ok 1 suma", "not ok 2 resta", "ok 3 producto"]),
  ).toMatchObject({ resultado: "FAIL", resumen: "2/3 subtests passed" });
  expect(leer(["1..3", "ok 1 suma", "ok 2 resta"]).resultado).toBe("ERROR");
  expect(leer(["1..1", "ok 1 suma"], 1)).toMatchObject({
    resultado: "ERROR",
    resumen: "exit status 1",
  });
  expect(leer(["1..2", "ok 1 suma", "ok 2 gpu # SKIP sin gpu"]).resultado).toBe(
    "OK",
  );
  expect(
    leer(["1..2", "ok 1 suma", "not ok 2 nuevo # TODO aún no"]).resultado,
  ).toBe("OK");
  expect(leer(["1..3", "ok 1 suma", "Bail out! sin datos"]).resultado).toBe(
    "ERROR",
  );
  expect(lineasTap(["ok", "not ok"])).toEqual(["1..2", "ok 1", "not ok 2"]);
});

test("--repeat launches no more runs after the first failure", () => {
  expect(repetir([6, 17], 20)).toHaveLength(6);
  expect(repetir([6, 17], 20).at(-1)).toBe("FAIL");
  expect(repetir([], 20)).toEqual(Array(20).fill("OK"));
});

test("a wrapper slows every test, and the setup's multiplier makes up for it", () => {
  const lenta = correr(PRUEBAS, { j: 2, lentitud: LENTITUD_VALGRIND });
  expect(lenta.tareas.every((t) => t.resultado === "TIMEOUT")).toBe(true);
  const con = correr(PRUEBAS, {
    j: 2,
    lentitud: LENTITUD_VALGRIND,
    multiplicador: 5,
  });
  expect(con.tareas.every((t) => t.resultado === "OK")).toBe(true);
});

test("priority moves the failing test to the front of the queue", () => {
  expect(turnoDelFallo(correr(PRIORIDAD, { j: 1 }))).toBe(4);
  const con = PRIORIDAD.map((x) =>
    x.nombre === "sensible" ? { ...x, priority: 10 } : x,
  );
  expect(turnoDelFallo(correr(con, { j: 1 }))).toBe(1);
});

test("benchmarks run one at a time, whatever -j says", () => {
  const c = correrBenchmark(MEDICIONES, 4);
  expect(c.j).toBe(4);
  expect(c.tareas.every((t) => t.nucleo === 0)).toBe(true);
  expect(c.turnos).toBe(MEDICIONES.reduce((n, m) => n + m.turnos, 0));
});

test("ASan stops a use after free, and MALLOC_PERTURB_ uncovers a missing zero", () => {
  const sin = { sanitizado: false, perturb: true };
  expect(conDefecto("liberada", sin).resultado).toBe("OK");
  expect(conDefecto("liberada", { ...sin, sanitizado: true })).toEqual({
    resultado: "FAIL",
    codigo: "SIGABRT",
  });
  expect(conDefecto("sin-iniciar", { ...sin, perturb: false }).resultado).toBe(
    "OK",
  );
  expect(conDefecto("sin-iniciar", sin).resultado).toBe("FAIL");
});

test("coverage counts lines that ran, not lines that were checked", () => {
  const [hola, vacia, humo] = PRUEBAS_COBERTURA;
  expect(cobertura([hola!]).porcentaje).toBe(71);
  expect(cobertura([hola!, vacia!]).porcentaje).toBe(86);
  expect(cobertura([humo!]).porcentaje).toBe(100);
  expect(humo!.comprueba).toBe(false);
});

test("the terminal shows a program's output only when a flag asks for it", () => {
  const dice = (modo: Parameters<typeof consolaMeson>[1]) =>
    SALIDAS.filter((s) =>
      consolaMeson(SALIDAS, modo).some((l) => l.texto === s.dice),
    ).map((s) => s.nombre);
  expect(dice("resumen")).toEqual([]);
  expect(dice("errores")).toEqual(["unir"]);
  expect(dice("todo")).toEqual(["partir", "unir", "recortar"]);
});

test("a test over its limit is killed, and the limit scales", () => {
  const lenta = p({ turnos: 4 });
  expect(informar(lenta)).toMatchObject({
    resultado: "TIMEOUT",
    dura: 2,
  });
  expect(informar({ ...lenta, timeout: 120 }).resultado).toBe("OK");
  expect(informar({ ...lenta, timeout: 0 }).resultado).toBe("OK");
  expect(informar({ ...lenta, timeout: -1 }).resultado).toBe("OK");
  expect(informar(lenta, 3).resultado).toBe("OK");
  expect(informar({ ...lenta, shouldFail: true }).resultado).toBe("TIMEOUT");
});

test("a test with is_parallel false waits for all, and then runs alone", () => {
  const { tareas, turnos } = correr(PRUEBAS, { j: 2 });
  const red = tareas.find((t) => t.nombre === "red")!;
  expect(red.sola).toBe(true);
  for (const t of tareas) {
    if (t === red) continue;
    expect(t.fin <= red.inicio || t.inicio >= red.fin, t.nombre).toBe(true);
  }
  expect(red.inicio).toBe(2);
  expect(turnos).toBe(7);
});

test("nothing runs on more cores than there are", () => {
  for (const j of [1, 2, 4]) {
    const { tareas, turnos } = correr(PRUEBAS, { j });
    for (let t = 0; t < turnos; t += 1) {
      const vivas = tareas.filter((x) => x.inicio <= t && t < x.fin);
      expect(vivas.length).toBeLessThanOrEqual(j);
    }
  }
});

test("two tests on one resource collide only if they overlap", () => {
  const sin = PRUEBAS.map((x) =>
    x.nombre === "red" ? { ...x, isParallel: true } : x,
  );
  const { tareas } = correr(sin, { j: 2 });
  const red = tareas.find((t) => t.nombre === "red")!;
  expect(red.motivo).toBe("choque");
  expect(red.resultado).toBe("FAIL");
  expect(correr(PRUEBAS, { j: 2 }).tareas.every((t) => !t.motivo)).toBe(true);
});

test("a higher priority starts first", () => {
  const lista = [p({ nombre: "a" }), p({ nombre: "b", priority: 5 })];
  expect(correr(lista, { j: 1 }).tareas[0]!.nombre).toBe("b");
});

test("meson test builds first, and the board counts what ended", () => {
  const c = correr(PRUEBAS, { j: 2, compilar: true });
  expect(c.tareas[0]).toMatchObject({ nombre: "compilar", sola: true });
  expect(marcador(c, 0).OK).toBe(0);
  expect(marcador(c, c.turnos).OK).toBe(PRUEBAS.length);
});

test("suites choose by label, by project and by exclusion", () => {
  const nombres = (o: Parameters<typeof elegir>[1]) =>
    elegir(PRUEBAS, o).map((x) => x.nombre);
  const rapidas = ["partir", "unir", "recortar", "unicode"];
  expect(nombres({ suite: "rapida" })).toEqual(rapidas);
  expect(nombres({ suite: "texto:rapida" })).toEqual(rapidas);
  expect(nombres({ noSuite: "lenta" })).toEqual(rapidas);
  expect(nombres({ suite: "texto" })).toHaveLength(PRUEBAS.length);
  expect(nombres({ nombres: ["unir"] })).toEqual(["unir"]);
});

test("two tests of one program without args check one thing", () => {
  const a = p({ nombre: "a", programa: "r" });
  const b = p({ nombre: "b", programa: "r" });
  expect(distintas([a, b])).toBe(1);
  expect(
    distintas([
      { ...a, args: ["s"] },
      { ...b, args: ["r"] },
    ]),
  ).toBe(2);
});

test("every prediction is answered by the model", () => {
  const capitulos: Capitulo[] = [
    "declarar",
    "resultados",
    "suites",
    "tiempos",
    "prioridad",
    "tap",
    "logs",
    "repetir",
    "setup",
    "sanitizadores",
    "cobertura",
    "benchmark",
  ];
  const guiones = capitulos.map((c) => guion(c));
  for (const pasos of guiones) {
    const preguntas = pasos.filter((x) => x.predice);
    expect(preguntas.length).toBeGreaterThan(0);
    for (const x of preguntas)
      expect(x.predice!.opciones).toContain(x.predice!.respuesta);
  }
});

test("while a test predicts, the stage does not give the answer away", () => {
  for (const x of guionResultados())
    if (x.predice) expect(x.filas!.at(-1)!.resultado).toBeUndefined();
  for (const x of guionTiempos(2)) if (x.predice) expect(x.ahora).toBe(0);
  for (const c of ["prioridad", "setup", "benchmark"] as const)
    for (const x of guion(c)) if (x.predice) expect(x.corrida).toBeUndefined();
  for (const x of guion("tap"))
    if (x.predice) expect(x.filas!.at(-1)!.resultado).toBeUndefined();
  for (const x of guion("sanitizadores"))
    if (x.predice) expect(x.filas!.at(-1)!.resultado).toBeUndefined();
  for (const x of guion("logs"))
    if (x.predice) expect(x.consola!.lineas).toHaveLength(0);
  for (const x of guion("repetir"))
    if (x.predice) expect(x.repeticiones!.resultados).toHaveLength(0);
  for (const x of guion("cobertura"))
    if (x.predice)
      expect(x.cobertura!.lineas.some((l) => l.cubierta)).toBe(false);
});

test("the timing chapter shows the wait of the lonely test", () => {
  const pasos = guionTiempos(2);
  const pregunta = pasos.findLast((x) => x.predice)!;
  const { turnos } = correr(PRUEBAS, { j: 2 });
  expect(pregunta.predice!.respuesta).toBe(`${turnos} turnos`);
  expect(pasos.at(-1)!.ahora).toBe(turnos);
});
