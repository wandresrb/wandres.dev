import { expect, test } from "bun:test";
import {
  SIN_CAMBIO,
  alinear,
  aplicar,
  cambioTeclado,
  casosDe,
  distanciaCorta,
  empezarPlan,
  jugadas,
  medirFranja,
  myers,
  optimos,
  planes,
  posicionesDistintas,
  subir,
  tablaDistancia,
  textoFinal,
  trazarBase,
  trazarDosFilas,
  trazarEmpates,
  trazarLlenado,
  trazarMyers,
  trazarPosiciones,
  trazarPrueba,
  trazarSinCambio,
  trazarSubida,
  trazarTeclado,
} from "./distancia-de-edicion";

const operaciones = (a: string, b: string) => {
  const d = tablaDistancia(a, b);
  return alinear(a, b, subir(a, b, d)).map((c) => c.op);
};

const lcs = (a: string, b: string) => {
  const t = Array.from({ length: a.length + 1 }, () =>
    Array<number>(b.length + 1).fill(0),
  );
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      t[i]![j] =
        a[i - 1] === b[j - 1]
          ? t[i - 1]![j - 1]! + 1
          : Math.max(t[i - 1]![j]!, t[i]![j - 1]!);
  return t[a.length]![b.length]!;
};

test("the table of the worked example is the one in the text", () => {
  expect(tablaDistancia("casa", "asas")).toEqual([
    [0, 1, 2, 3, 4],
    [1, 1, 2, 3, 4],
    [2, 1, 2, 2, 3],
    [3, 2, 1, 2, 2],
    [4, 3, 2, 1, 2],
  ]);
});

test("the distances of the text and of its exercises", () => {
  const d = (a: string, b: string) =>
    tablaDistancia(a, b)[a.length]![b.length]!;
  expect(d("marco", "arco")).toBe(1);
  expect(d("rama", "ramas")).toBe(1);
  expect(d("casa", "asas")).toBe(2);
  expect(d("cantar", "encanto")).toBe(4);
  expect(tablaDistancia("marco", "arco")[3]![2]).toBe(1);
  expect(tablaDistancia("marco", "arco").flat()).toHaveLength(30);
  expect(tablaDistancia("cantar", "encanto").flat()).toHaveLength(56);
});

test("comparing by position gets both examples of the text wrong", () => {
  expect(posicionesDistintas("marco", "arco")).toBe(5);
  expect(posicionesDistintas("casa", "asas")).toBe(4);
  expect(posicionesDistintas("gato", "gato")).toBe(0);
});

test("the three cells the text reads", () => {
  const d = tablaDistancia("casa", "asas");
  const totales = (i: number, j: number) =>
    casosDe("casa", "asas", d, i, j).map((c) => [c.op, c.total]);
  expect(totales(1, 1)).toEqual([
    ["sustituir", 1],
    ["borrar", 2],
    ["insertar", 2],
  ]);
  expect(totales(2, 1)[0]).toEqual(["copiar", 1]);
  expect(totales(4, 4)).toEqual([
    ["sustituir", 3],
    ["borrar", 3],
    ["insertar", 2],
  ]);
});

test("the way back makes the diff of the text, step by step", () => {
  const d = tablaDistancia("casa", "asas");
  const movidas = subir("casa", "asas", d);
  expect(movidas.map((m) => [m.de, m.op])).toEqual([
    [[4, 4], "insertar"],
    [[4, 3], "copiar"],
    [[3, 2], "copiar"],
    [[2, 1], "copiar"],
    [[1, 0], "borrar"],
  ]);
  expect(operaciones("casa", "asas")).toEqual([
    "borrar",
    "copiar",
    "copiar",
    "copiar",
    "insertar",
  ]);
});

test("the diff of the second exercise comes out with the same preference", () => {
  expect(operaciones("cantar", "encanto")).toEqual([
    "insertar",
    "insertar",
    "copiar",
    "copiar",
    "copiar",
    "copiar",
    "borrar",
    "sustituir",
  ]);
});

test("what a diff pays is always the distance", () => {
  for (const [a, b] of [
    ["casa", "asas"],
    ["sol", "luna"],
    ["abc", "abc"],
    ["a", "xyz"],
    ["kitten", "sitting"],
  ] as const) {
    const d = tablaDistancia(a, b);
    const pagadas = subir(a, b, d).filter((m) => m.op !== "copiar").length;
    expect(pagadas).toBe(d[a.length]![b.length]!);
    const col = alinear(a, b, subir(a, b, d));
    expect(
      col
        .filter((c) => c.arriba !== undefined)
        .map((c) => a[c.arriba!])
        .join(""),
    ).toBe(a);
    expect(
      col
        .filter((c) => c.abajo !== undefined)
        .map((c) => b[c.abajo!])
        .join(""),
    ).toBe(b);
  }
});

test("two rows give the distance of the whole table", () => {
  for (const [a, b] of [
    ["casa", "asas"],
    ["cantar", "encanto"],
    ["a", "b"],
  ] as const) {
    const corta = distanciaCorta(a, b);
    expect(corta.distancia).toBe(tablaDistancia(a, b)[a.length]![b.length]!);
    expect(corta.celdas).toBe((a.length + 1) * (b.length + 1));
  }
});

test("a walk by hand costs what its operations cost", () => {
  let plan = empezarPlan("marco", "arco");
  expect(jugadas(plan).map((j) => j.op)).toEqual([
    "sustituir",
    "borrar",
    "insertar",
  ]);
  plan = aplicar(plan, "borrar");
  for (let k = 0; k < 4; k++) {
    expect(jugadas(plan)[0]!.op).toBe("copiar");
    plan = aplicar(plan, "copiar");
  }
  expect(plan.costo).toBe(1);
  expect(jugadas(plan)).toEqual([]);
  expect(plan.ahora).toBe("arco");
});

test("the word in progress is what is done plus what is left", () => {
  let plan = empezarPlan("sol", "luna");
  plan = aplicar(plan, "sustituir");
  expect(plan.ahora).toBe("lol");
  plan = aplicar(plan, "insertar");
  expect(plan.ahora).toBe("luol");
  expect([plan.i, plan.j]).toEqual([1, 2]);
  expect(plan.costo).toBe(2);
});

test("an operation that does not apply is refused", () => {
  const plan = empezarPlan("a", "b");
  expect(() => aplicar(plan, "copiar")).toThrow();
  const fin = aplicar(plan, "sustituir");
  expect(() => aplicar(fin, "sustituir")).toThrow();
});

test("the plans of a pair grow out of reach", () => {
  expect(planes(1, 1)).toBe(3);
  expect(planes(4, 4)).toBe(321);
  expect(planes(7, 7)).toBe(48639);
  expect(planes(20, 20)).toBeGreaterThan(1e14);
});

test("every path the ties allow costs the distance", () => {
  const d = tablaDistancia("casa", "asas");
  const o = optimos("casa", "asas", d);
  expect(o.caminos).toBeGreaterThan(0);
  expect(
    subir("casa", "asas", d).every((m) =>
      o.celdas.has(`${m.de[0]},${m.de[1]}`),
    ),
  ).toBe(true);
  expect(optimos("ab", "ab", tablaDistancia("ab", "ab")).caminos).toBe(1);
  expect(optimos("ab", "ba", tablaDistancia("ab", "ba")).caminos).toBe(3);
});

test("a different preference gives a different diff at the same cost", () => {
  const d = tablaDistancia("ab", "ba");
  const una = subir("ab", "ba", d, "texto");
  const otra = subir("ab", "ba", d, "inversa");
  expect(una.map((m) => m.op)).not.toEqual(otra.map((m) => m.op));
  const pago = (l: typeof una) => l.filter((m) => m.op !== "copiar").length;
  expect(pago(una)).toBe(pago(otra));
  expect(pago(una)).toBe(2);
});

test("without substitution the distance is tied to the common subsequence", () => {
  expect(lcs("abcb", "bdcab")).toBe(3);
  const d = tablaDistancia("abcb", "bdcab", SIN_CAMBIO);
  expect(d[4]![5]).toBe(3);
  for (const [a, b] of [
    ["casa", "asas"],
    ["sol", "luna"],
    ["cantar", "encanto"],
  ] as const)
    expect(tablaDistancia(a, b, SIN_CAMBIO)[a.length]![b.length]).toBe(
      a.length + b.length - 2 * lcs(a, b),
    );
});

test("neighbour keys break the tie of the corrector", () => {
  expect(cambioTeclado("a", "s")).toBe(0.5);
  expect(cambioTeclado("s", "o")).toBe(1);
  expect(tablaDistancia("cssa", "casa")[4]![4]).toBe(1);
  expect(tablaDistancia("cssa", "cosa")[4]![4]).toBe(1);
  expect(tablaDistancia("cssa", "casa", cambioTeclado)[4]![4]).toBe(0.5);
  expect(tablaDistancia("cssa", "cosa", cambioTeclado)[4]![4]).toBe(1);
});

test("Myers finds the distance without substitution and looks at less", () => {
  for (const [a, b] of [
    ["abcabba", "cbabac"],
    ["casa", "asas"],
    ["transferencia", "transferencias"],
    ["a", "b"],
  ] as const) {
    const r = myers(a, b);
    expect(r.distancia).toBe(a.length + b.length - 2 * lcs(a, b));
  }
  const cerca = myers("transferencia", "transferencias");
  expect(cerca.miradas).toBeLessThan((14 * 15) / 3);
  expect(myers("abcdef", "uvwxyz").distancia).toBe(12);
});

test("the measure runs the two algorithms for every length", () => {
  const filas = medirFranja(10);
  expect(filas.map((f) => f.largo)).toEqual([125, 250, 500, 1000]);
  const ultima = filas.at(-1)!;
  expect(ultima.tabla).toBe((ultima.n + 1) * (ultima.m + 1));
  expect(ultima.tabla).toBeGreaterThan(900_000);
  expect(ultima.myers).toBeLessThan(ultima.tabla / 20);
  expect(medirFranja(10)).toEqual(filas);
  const mucho = medirFranja(800).at(-1)!;
  expect(mucho.myers).toBeGreaterThan(ultima.myers * 10);
});

test("a question never shows its answer on the stage", () => {
  const pasos = trazarLlenado("casa", "asas");
  const con = pasos.filter((p) => p.pregunta);
  expect(con.length).toBeGreaterThanOrEqual(2);
  for (const p of con) {
    const [i, j] = p.celda!;
    expect(p.t[i]![j]).toBeUndefined();
    const d = tablaDistancia("casa", "asas");
    expect(p.pregunta!.respuesta).toBe(String(d[i]![j]));
    expect(p.pregunta!.opciones).toContain(p.pregunta!.respuesta);
    expect(new Set(p.pregunta!.opciones).size).toBeGreaterThanOrEqual(2);
  }
  expect(pasos.at(-1)!.t[4]![4]).toBe(2);
});

test("a filled cell always shows what the recurrence gives", () => {
  const pasos = trazarLlenado("cantar", "encanto");
  const fin = pasos.at(-1)!;
  expect(fin.t).toEqual(tablaDistancia("cantar", "encanto"));
});

test("a table without a base case gets the answer wrong", () => {
  const con = trazarLlenado("casa", "asas", { base: "ceros" });
  const fin = con.at(-1)!;
  expect(fin.t[1]![0]).toBe(0);
  expect(fin.t[4]![4]).not.toBe(2);
  expect(fin.linea).toBe("fin");
  expect(con.some((p) => p.pregunta)).toBe(false);
});

test("the recurrence can stop at the cells it names", () => {
  const pasos = trazarLlenado("casa", "asas", {
    solo: [
      [1, 1],
      [2, 1],
    ],
    preguntas: [],
  });
  expect(pasos.filter((p) => p.linea === "celda")).toHaveLength(2);
  expect(pasos.at(-1)!.t[3]![3]).toBeUndefined();
});

test("the base is written cell by cell and the prefixes are named", () => {
  const pasos = trazarBase("casa", "asas");
  expect(pasos[0]!.prefijo).toEqual([3, 2]);
  const fin = pasos.at(-1)!;
  expect(fin.t[3]![0]).toBe(3);
  expect(fin.t[0]![4]).toBe(4);
  expect(fin.t[1]![1]).toBeUndefined();
  const q = pasos.find((p) => p.pregunta)!;
  expect(q.t[3]![0]).toBeUndefined();
  expect(q.pregunta!.respuesta).toBe("3");
});

test("the walk up asks before it moves and ends with the whole diff", () => {
  const pasos = trazarSubida("casa", "asas");
  const q = pasos.find((p) => p.pregunta)!;
  expect(q.pregunta!.respuesta).toBe("Izquierda");
  expect(q.columnas).toHaveLength(0);
  const fin = pasos.at(-1)!;
  expect(fin.columnas.map((c) => c.op)).toEqual([
    "borrar",
    "copiar",
    "copiar",
    "copiar",
    "insertar",
  ]);
  expect(fin.costo).toBe(2);
  expect(fin.camino[0]).toEqual([4, 4]);
  expect(fin.camino.at(-1)).toEqual([0, 0]);
});

test("the two preferences walk different paths when there are ties", () => {
  const pasos = trazarEmpates("ab", "ba");
  expect(pasos[0]!.caminos).toBe(3);
  const [una, otra] = pasos.filter((p) => p.camino.length > 0);
  expect(una!.camino).not.toEqual(otra!.camino);
});

test("a single best path is said to be single", () => {
  const pasos = trazarEmpates("abc", "abc");
  expect(pasos[0]!.caminos).toBe(1);
  expect(pasos.at(-1)!.camino).toEqual([
    [3, 3],
    [2, 2],
    [1, 1],
    [0, 0],
  ]);
});

test("the proof drops the last column and the rest costs a smaller cell", () => {
  const pasos = trazarPrueba("casa", "asas");
  const q = pasos.find((p) => p.pregunta)!;
  expect(q.pregunta!.respuesta).toBe("1");
  expect(pasos.some((p) => p.resto === 4)).toBe(true);
  expect(pasos.at(-1)!.casos).toHaveLength(3);
});

test("two rows keep two rows and lose the way back", () => {
  const pasos = trazarDosFilas("casa", "asas");
  for (const p of pasos.filter((x) => x.linea === "fila"))
    expect(p.t.filter((f) => f.some((v) => v !== undefined)).length).toBe(2);
  const fin = pasos.at(-1)!;
  expect(fin.perdidas).toEqual([0, 1, 2]);
  expect(pasos.find((p) => p.linea === "fin")!.t[4]![4]).toBe(2);
});

test("the common letters of the example are the ones copied", () => {
  const pasos = trazarSinCambio("abcb", "bdcab");
  const fin = pasos.at(-1)!;
  expect(fin.comunes).toBe(3);
  expect(fin.distancia).toBe(3);
  expect(pasos[0]!.distancia).toBe(tablaDistancia("abcb", "bdcab")[4]![5]);
  expect(fin.columnas.filter((c) => c.op === "sustituir")).toEqual([]);
});

test("the corrector ties with equal costs and decides with the keyboard", () => {
  const pasos = trazarTeclado("cssa", "casa", "cosa");
  const [antes] = pasos;
  expect(antes!.puntajes).toEqual([1, undefined]);
  const fin = pasos.at(-1)!;
  expect(fin.puntajes).toEqual([0.5, 1]);
  expect(pasos.some((p) => p.pregunta?.respuesta === "casa")).toBe(true);
});

test("the position trace ends on the alignment, with its real cost", () => {
  const pasos = trazarPosiciones("marco", "arco");
  const porPosicion = pasos.findLast((p) => p.fase === "posicion")!;
  expect(porPosicion.diferencias).toBe(5);
  const fin = pasos.at(-1)!;
  expect(fin.fase).toBe("alineada");
  expect(fin.diferencias).toBe(1);
  expect(fin.columnas[0]).toEqual({ op: "borrar", arriba: 0 });
  expect(pasos.find((p) => p.pregunta)!.pregunta!.respuesta).toBe("1");
});

test("the rounds of Myers only grow, and end on the far corner", () => {
  const pasos = trazarMyers("abcabba", "cbabac");
  const vistas = pasos.map((p) => p.vistas.size);
  expect([...vistas].sort((x, y) => x - y)).toEqual(vistas);
  expect(pasos.at(-1)!.vistas.has("7,6")).toBe(true);
});

test("a tie is told in the last words of the fill", () => {
  expect(textoFinal("casa", "asas", 2)).toContain("4");
});

test("the last cell says what its winner means", () => {
  const fin = trazarLlenado("casa", "asas").findLast(
    (p) => p.linea === "celda",
  )!;
  expect(fin.texto).toContain("«casa» y «asa»");
  expect(fin.texto).toContain("insertar «s»");
});

test("no question leaves its answer in the gold cell", () => {
  const prueba = trazarPrueba("casa", "asas").find((p) => p.pregunta)!;
  expect(prueba.celda).toBeUndefined();
  const sin = trazarSinCambio("abcb", "bdcab").find((p) => p.pregunta)!;
  expect(sin.t).toEqual(tablaDistancia("abcb", "bdcab"));
  const filas = trazarDosFilas("casa", "asas").find((p) => p.pregunta)!;
  expect(filas.t[2]!.every((v) => v === undefined)).toBe(true);
});
