import { expect, test } from "bun:test";
import {
  ARRAY_VACIO,
  CONTADOR_VACIO,
  INCREMENTOS,
  PILA_VACIA,
  PUSHES,
  aBits,
  balance,
  binario,
  fiConjuntos,
  incrementar,
  leerBits,
  llevarCuenta,
  paresEnCadena,
  paresParejos,
  primerRojo,
  reescriturasTotales,
  saldoArray,
  saldoCaso,
  saldoContador,
  saldoCuota,
  saldoPila,
  trazarCrear,
  trazarIncremento,
  trazarMedida,
  trazarMonedas,
  trazarSerie,
  trazarSuma,
  trazarUniones,
  unir,
  unos,
  type Operacion,
} from "./potencial";

const METER: Operacion = { tipo: "meter" };
const sacar = (k: number): Operacion => ({ tipo: "sacar", k });

test("an increment changes the trailing ones and one zero", () => {
  const r = incrementar(aBits(7, 4));
  expect(binario(r.bits)).toBe("1000");
  expect(r.real).toBe(4);
  expect(r.t).toBe(3);
  expect(binario(incrementar(aBits(15, 5)).bits)).toBe("10000");
  expect(incrementar(aBits(15, 5)).real).toBe(5);
});

test("the walk through one increment counts the same cost", () => {
  const pasos = trazarIncremento(aBits(5, 4), true);
  expect(binario(pasos.at(-1)!.bits)).toBe("0110");
  expect(pasos.at(-1)!.cambiados).toEqual([0, 1]);
  expect(pasos[0]!.pregunta!.respuesta).toBe("2");
  expect(binario(pasos[0]!.bits)).toBe("0101");
});

test("the student's bits are read or refused", () => {
  const l = leerBits("0101");
  expect(l.ok && binario(l.bits)).toBe("0101");
  expect(leerBits("0102").ok).toBe(false);
  expect(leerBits("1").ok).toBe(false);
  expect(leerBits("111").ok).toBe(false);
  expect(leerBits("01010101").ok).toBe(false);
});

test("eight increments cost the lesson's 15, column by column", () => {
  const fin = trazarSerie(8).at(-1)!;
  expect(fin.columnas.map((c) => c.length)).toEqual([1, 2, 1, 3, 1, 2, 1, 4]);
  expect(fin.suma).toBe(15);
  expect(binario(fin.bits)).toBe("1000");
  expect(fin.k).toBe(4);
});

test("the questions of the series come before the expensive increment", () => {
  const pasos = trazarSerie(8, true);
  const q = pasos.filter((p) => p.pregunta);
  expect(q.map((p) => p.pregunta!.respuesta)).toEqual(["3", "4"]);
  expect(q.map((p) => p.n)).toEqual([3, 7]);
  expect(q.map((p) => p.columnas.length)).toEqual([3, 7]);
});

test("the coins on the bits are always the ones, and nothing is borrowed", () => {
  const pasos = trazarMonedas(16);
  for (const p of pasos) {
    if (p.fase === "paga") continue;
    const sobreBits = p.monedas.filter((m) => m.lugar === "bit");
    if (p.fase === "guarda" || p.fase === "fin" || p.fase === "inicio")
      expect(sobreBits.length).toBe(unos(p.bits));
    for (const m of sobreBits) expect(p.bits[m.pos]).toBe(1);
  }
  const fin = pasos.at(-1)!;
  expect(fin.gastadas).toBe(trazarSerie(16).at(-1)!.suma);
  expect(fin.gastadas + fin.monedas.length).toBe(32);
});

test("the counter's ledger is the lesson's table", () => {
  const { asientos } = llevarCuenta(CONTADOR_VACIO(4), INCREMENTOS(8), {
    medida: "unos",
  });
  expect(asientos.map((a) => a.real)).toEqual([1, 2, 1, 3, 1, 2, 1, 4]);
  expect(asientos.map((a) => a.fi)).toEqual([1, 1, 2, 1, 2, 2, 3, 1]);
  expect(asientos.map((a) => a.cambio)).toEqual([1, 0, 1, -1, 1, 0, 1, -2]);
  expect(asientos.every((a) => a.amortizado === 2)).toBe(true);
});

test("the sum of reals is what the formula says, on any account", () => {
  const corridas = [
    llevarCuenta(CONTADOR_VACIO(6), INCREMENTOS(20), { medida: "unos" }),
    llevarCuenta(CONTADOR_VACIO(6), INCREMENTOS(20), { medida: "menos-unos" }),
    llevarCuenta({ tipo: "contador", bits: aBits(7, 6) }, INCREMENTOS(9), {
      medida: "unos",
    }),
    llevarCuenta(PILA_VACIA, [METER, METER, sacar(5), METER], {
      medida: "tamano",
    }),
    llevarCuenta(ARRAY_VACIO, PUSHES(17), { medida: "n-c" }),
    llevarCuenta(ARRAY_VACIO, PUSHES(17), { cuota: 2 }, "de-uno"),
  ];
  for (const { asientos, fiInicial } of corridas) {
    const b = balance(asientos, fiInicial);
    expect(b.reales).toBe(b.amortizados - b.fiFinal + b.fiInicial);
  }
});

test("the exercise's 1000 increments come out exact", () => {
  const { asientos } = llevarCuenta(CONTADOR_VACIO(10), INCREMENTOS(1000), {
    medida: "unos",
  });
  const b = balance(asientos, 0);
  expect(b.amortizados).toBe(2000);
  expect(b.fiFinal).toBe(6);
  expect(b.reales).toBe(1994);
});

test("a counter that starts with savings needs them added", () => {
  const pasos = saldoCaso("inicio", INCREMENTOS(3), aBits(7, 4), true);
  const fin = pasos.at(-1)!;
  const b = balance(fin.asientos, fin.fiInicial);
  expect(b.fiInicial).toBe(3);
  expect(b.reales).toBe(7);
  expect(b.amortizados).toBe(6);
  expect(b.cubre).toBe(false);
  expect(b.reales).toBeLessThanOrEqual(b.amortizados + b.fiInicial);
  expect(pasos[0]!.pregunta!.respuesta).toBe("No, cuesta más");
});

test("a negative potential promises less than was paid", () => {
  const fin = saldoCaso("credito", INCREMENTOS(3), aBits(0, 4)).at(-1)!;
  const b = balance(fin.asientos, 0);
  expect(b.reales).toBe(4);
  expect(b.amortizados).toBe(2);
  expect(b.cubre).toBe(false);
  expect(b.minimo).toBe(-2);
  const bien = saldoCaso("valido", INCREMENTOS(3), aBits(0, 4)).at(-1)!;
  expect(balance(bien.asientos, 0).cubre).toBe(true);
});

test("the stack pays each exit when the value enters", () => {
  const ops = [METER, METER, METER, METER, sacar(3), METER, sacar(9)];
  const { asientos } = llevarCuenta(PILA_VACIA, ops, { medida: "tamano" });
  expect(asientos.map((a) => a.real)).toEqual([1, 1, 1, 1, 3, 1, 2]);
  expect(asientos.map((a) => a.amortizado)).toEqual([2, 2, 2, 2, 0, 2, 0]);
  expect(asientos[4]!.sacados).toEqual([2, 3, 4]);
  const b = balance(asientos, 0);
  expect(b.reales).toBeLessThanOrEqual(2 * ops.length);
  expect(b.minimo).toBe(0);
});

test("the question of the stack does not show the answer first", () => {
  const pasos = saldoPila([METER, METER, METER, sacar(2), METER], true);
  const k = pasos.findIndex((p) => p.pregunta);
  expect(pasos[k]!.hechas).toBe(3);
  expect(pasos[k]!.pregunta!.respuesta).toBe("0");
  expect(pasos[k + 1]!.hechas).toBe(4);
});

test("sacar_varios on an empty stack costs nothing", () => {
  const { asientos } = llevarCuenta(PILA_VACIA, [sacar(3)], {
    medida: "tamano",
  });
  expect(asientos[0]!.real).toBe(0);
  expect(asientos[0]!.amortizado).toBe(0);
});

test("the doubling array is the lesson's table", () => {
  const { asientos } = llevarCuenta(ARRAY_VACIO, PUSHES(9), {
    medida: "2n-c",
  });
  expect(asientos.map((a) => a.real)).toEqual([1, 2, 3, 1, 5, 1, 1, 1, 9]);
  expect(
    asientos.map((a) => (a.despues.tipo === "array" ? a.despues.c : 0)),
  ).toEqual([1, 2, 4, 4, 8, 8, 8, 8, 16]);
  expect(asientos.map((a) => a.fi)).toEqual([1, 2, 2, 4, 2, 4, 6, 8, 2]);
  expect(asientos.map((a) => a.amortizado)).toEqual([
    2, 3, 3, 3, 3, 3, 3, 3, 3,
  ]);
  const b = balance(asientos, 0);
  expect(b.reales).toBeLessThanOrEqual(27);
  expect(b.minimo).toBe(0);
});

test("n − c looks cheaper and is a lie; c − n is valid and useless", () => {
  const malo = llevarCuenta(ARRAY_VACIO, PUSHES(9), { medida: "n-c" });
  const b = balance(malo.asientos, 0);
  expect(Math.max(...malo.asientos.map((a) => a.amortizado))).toBe(2);
  expect(b.minimo).toBe(-7);
  expect(b.cubre).toBe(false);
  expect(b.reales).toBe(24);
  expect(b.amortizados).toBe(17);
  const inutil = llevarCuenta(ARRAY_VACIO, PUSHES(9), { medida: "c-n" });
  expect(balance(inutil.asientos, 0).minimo).toBe(0);
  expect(Math.max(...inutil.asientos.map((a) => a.amortizado))).toBe(16);
});

test("the smallest quota that survives the doubling array is 3", () => {
  const rojo = (cuota: number, n: number) =>
    primerRojo(llevarCuenta(ARRAY_VACIO, PUSHES(n), { cuota }).asientos);
  expect(rojo(2, 9)).toBe(5);
  expect(rojo(3, 1000)).toBeUndefined();
  const pasos = saldoCuota(PUSHES(9), 2, "duplicar", true);
  expect(pasos[0]!.pregunta!.respuesta).toBe("En el 5");
  expect(pasos[0]!.pregunta!.opciones).toContain("En el 5");
});

test("growing by one breaks every constant quota", () => {
  for (const cuota of [1, 2, 3, 6, 50]) {
    const { asientos } = llevarCuenta(
      ARRAY_VACIO,
      PUSHES(2 * cuota + 1),
      { cuota },
      "de-uno",
    );
    expect(primerRojo(asientos)).toBeDefined();
  }
  const { asientos } = llevarCuenta(
    ARRAY_VACIO,
    PUSHES(100),
    { cuota: 1 },
    "de-uno",
  );
  expect(balance(asientos, 0).reales).toBe(5050);
});

test("every guided run ends and asks answerable questions", () => {
  const corridas = [
    saldoContador(INCREMENTOS(8), true),
    saldoPila([METER, METER, METER, METER, sacar(3), METER], true),
    saldoArray(PUSHES(9), "2n-c", true),
    saldoArray(PUSHES(9), "n-c"),
    saldoArray(PUSHES(9), "c-n"),
  ];
  for (const pasos of corridas) {
    for (const p of pasos)
      if (p.pregunta)
        expect(p.pregunta.opciones).toContain(p.pregunta.respuesta);
    expect(pasos.at(-1)!.hechas).toBe(pasos.at(-1)!.asientos.length);
  }
});

test("the questions on the amortized cost are right", () => {
  const p = saldoContador(INCREMENTOS(8), true).find((x) => x.pregunta)!;
  expect(p.hechas).toBe(7);
  expect(p.pregunta!.respuesta).toBe(String(p.asientos[7]!.amortizado));
  const q = saldoArray(PUSHES(9), "2n-c", true).find((x) => x.pregunta)!;
  expect(q.hechas).toBe(4);
  expect(q.pregunta!.respuesta).toBe(String(q.asientos[4]!.amortizado));
});

test("the sum collapses to the lesson's 16 = 15 + 1 − 0", () => {
  const pasos = trazarSuma(8, true);
  const fin = pasos.at(-1)!;
  expect(fin.balance).toMatchObject({
    amortizados: 16,
    reales: 15,
    fiFinal: 1,
    fiInicial: 0,
  });
  expect(fin.canceladas).toBe(7);
  const q = pasos.find((p) => p.pregunta)!;
  expect(q.pregunta!.opciones).toContain(q.pregunta!.respuesta);
  for (let k = 0; k + 1 < fin.asientos.length; k += 1)
    expect(fin.asientos[k]!.fi).toBe(fin.asientos[k + 1]!.fiAntes);
  expect(trazarSuma(2).at(-1)!.canceladas).toBe(1);
});

test("creating eight elements is what pays the 24", () => {
  const pasos = trazarCrear(8, true);
  expect(pasos[0]!.fi).toBe(0);
  expect(pasos[0]!.pregunta!.respuesta).toBe("0");
  expect(pasos.at(-1)!.fi).toBe(24);
  expect(pasos.find((p) => p.fase === "crea")!.amortizado).toBe(4);
});

test("the unions of the lesson give its Φ and its amortized costs", () => {
  const filas = trazarUniones(
    8,
    [
      [0, 1],
      [2, 3],
      [0, 2],
    ],
    "pequeno",
  )
    .filter((p) => p.fase === "reescribe")
    .map((p) => [p.real, p.fi, p.amortizado]);
  expect(filas).toEqual([
    [1, 22, -1],
    [1, 20, -1],
    [2, 16, -2],
  ]);
});

test("a union rewrites the smaller set, and the error the larger", () => {
  const e = [0, 0, 0, 0, 4, 4, 6, 7];
  expect(unir(e, 0, 4, "pequeno").reescritos).toEqual([4, 5]);
  expect(unir(e, 4, 0, "pequeno").reescritos).toEqual([4, 5]);
  expect(unir(e, 0, 4, "grande").reescritos).toEqual([0, 1, 2, 3]);
  expect(unir(e, 0, 4, "pequeno").etiqueta).toEqual([0, 0, 0, 0, 0, 0, 6, 7]);
});

test("under the rule the amortized cost of a union is never positive", () => {
  let semilla = 7;
  const azar = (n: number) => {
    semilla = (semilla * 75 + 74) % 65537;
    return semilla % n;
  };
  for (let vuelta = 0; vuelta < 200; vuelta += 1) {
    const n = 12;
    const pares: [number, number][] = [];
    let e: readonly number[] = Array.from({ length: n }, (_, i) => i);
    while (new Set(e).size > 1) {
      const [x, y] = [azar(n), azar(n)];
      if (e[x] === e[y]) continue;
      pares.push([x, y]);
      e = unir(e, x, y, "pequeno").etiqueta;
    }
    const pasos = trazarUniones(n, pares, "pequeno");
    for (const p of pasos.filter((q) => q.fase === "reescribe"))
      expect(p.amortizado!).toBeLessThanOrEqual(1e-9);
    expect(pasos.at(-1)!.fi).toBeCloseTo(0);
    expect(pasos.at(-1)!.total).toBeLessThanOrEqual(n * Math.log2(n));
  }
});

test("Φ of the sets starts at n log n and is never negative", () => {
  expect(fiConjuntos([0, 1, 2, 3, 4, 5, 6, 7], 8)).toBe(24);
  expect(fiConjuntos([0, 0, 0, 0, 0, 0, 0, 0], 8)).toBe(0);
});

test("the worst the rule can do with eight is 12, below the bound of 24", () => {
  const peor = [0, 0];
  for (let n = 2; n <= 8; n += 1) {
    let m = 0;
    for (let a = 1; a <= n - a; a += 1)
      m = Math.max(m, peor[a]! + peor[n - a]! + a);
    peor[n] = m;
  }
  expect(peor[8]).toBe(12);
  expect(reescriturasTotales(8, paresParejos(8), "pequeno")).toBe(12);
});

test("without the rule the chain goes past the bound", () => {
  expect(reescriturasTotales(8, paresEnCadena(8), "grande")).toBe(28);
  expect(reescriturasTotales(8, paresEnCadena(8), "pequeno")).toBe(7);
});

test("the measured curves are n log n / 2 and n² / 2", () => {
  const fin = trazarMedida(1024).at(-1)!;
  expect(fin.marcas.at(-1)).toBe(1024);
  expect(fin.regla.at(-1)).toBe(5120);
  expect(fin.sinRegla.at(-1)).toBe(523776);
  expect(fin.referencia.at(-1)).toBe(10240);
  expect(trazarMedida(64).length).toBe(6);
});
