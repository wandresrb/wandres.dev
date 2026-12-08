import { describe, expect, test } from "bun:test";
import {
  aceptarTamano,
  cuentaDeUnMillon,
  evaluar,
  fft,
  interpolar,
  leerDosPolinomios,
  leerNumerosEnteros,
  leerPolinomio,
  medirProducto,
  multiplicarDirecto,
  multiplicarConFft,
  potenciaDeDos,
  raiz,
  trazarCancelan,
  trazarColegio,
  trazarCosto,
  trazarCuadrar,
  trazarDividir,
  trazarEnteros,
  trazarInversa,
  trazarOpuestos,
  trazarPlan,
  trazarPotencias,
  trazarPuntos,
  trazarRed,
  trazarRedondeo,
  trazarValores,
  verComplejo,
  verAjustado,
  verPolinomio,
  type Complejo,
} from "./fft";

const de = (v: readonly number[]): Complejo[] => v.map((re) => ({ re, im: 0 }));
const textos = (v: readonly Complejo[]) => v.map((z) => verComplejo(z));

describe("the algebra", () => {
  test("the transform of the lesson's example, value by value", () => {
    const a = fft(de([1, 2, 0, 0]), raiz(4));
    const b = fft(de([3, 4, 0, 0]), raiz(4));
    expect(textos(a)).toEqual(["3", "1 + 2i", "−1", "1 − 2i"]);
    expect(textos(b)).toEqual(["7", "3 + 4i", "−1", "3 − 4i"]);
  });

  test("the transform gives the value of the polynomial at each root", () => {
    const a = [3, -1, 4, 1, -5, 9, 2, 6];
    const r = fft(de(a), raiz(8));
    r.forEach((z, k) => {
      const w = raiz(8, k);
      const directo = evaluar(de(a), w).valor;
      expect(z.re).toBeCloseTo(directo.re, 9);
      expect(z.im).toBeCloseTo(directo.im, 9);
    });
  });

  test("the plan gives what the school method gives, whatever the data", () => {
    const casos: [number[], number[]][] = [
      [
        [1, 2],
        [3, 4],
      ],
      [
        [1, 2, 3],
        [4, 5, 6],
      ],
      [
        [-9, 0, 7, 3, 1],
        [2, -2, 8],
      ],
      [
        [0, 0],
        [0, 5],
      ],
    ];
    for (const [a, b] of casos)
      expect(multiplicarConFft(a, b)).toEqual(multiplicarDirecto(a, b));
    expect(multiplicarDirecto([1, 2], [3, 4])).toEqual([3, 10, 8]);
  });

  test("the size is the first power of 2 that fits the product", () => {
    expect(potenciaDeDos(3)).toBe(4);
    expect(potenciaDeDos(4)).toBe(4);
    expect(potenciaDeDos(1000)).toBe(1024);
  });

  test("interpolating recovers the coefficients from n points", () => {
    const c = interpolar([0, 1, 2], [3, 21, 55]);
    expect(c[0]).toBeCloseTo(3, 9);
    expect(c[1]).toBeCloseTo(10, 9);
    expect(c[2]).toBeCloseTo(8, 9);
  });

  test("complex numbers read the way the lesson writes them", () => {
    expect(verComplejo({ re: 0, im: 1 })).toBe("i");
    expect(verComplejo({ re: 0, im: -1 })).toBe("−i");
    expect(verComplejo({ re: -5, im: 10 })).toBe("−5 + 10i");
    expect(verComplejo({ re: 1e-16, im: -0.7071 })).toBe("−0,71i");
    expect(verComplejo({ re: 0, im: 0 })).toBe("0");
    expect(
      verAjustado({ re: -12.73, im: 20.07 }, 8).length,
    ).toBeLessThanOrEqual(8);
    expect(verPolinomio([3, 10, 8])).toBe("3 + 10x + 8x²");
    expect(verPolinomio([0, -1, 0, 2])).toBe("−x + 2x³");
  });
});

describe("reading the student's data", () => {
  test("two polynomials separated by a semicolon", () => {
    const l = leerDosPolinomios("1, 2; 3 4");
    expect(l.ok && l.a).toEqual([1, 2]);
    expect(l.ok && l.b).toEqual([3, 4]);
    expect(leerDosPolinomios("1, 2").ok).toBe(false);
    expect(leerDosPolinomios("1, 2; x").ok).toBe(false);
    expect(leerDosPolinomios("1, 2; 3, 40").ok).toBe(false);
    expect(leerPolinomio("1, 2, 3, 4, 5, 6, 7, 8, 9").ok).toBe(false);
    expect(leerNumerosEnteros("1234, 56").ok).toBe(true);
    expect(leerNumerosEnteros("0, 56").ok).toBe(false);
  });

  test("a size for the measure must be a power of 2 in range", () => {
    expect(aceptarTamano("256")).toBe(256);
    expect(aceptarTamano("100")).toBeUndefined();
    expect(aceptarTamano("8192")).toBeUndefined();
  });
});

describe("the school grid", () => {
  test("it does one product per cell and ends on the real product", () => {
    const pasos = trazarColegio([1, 2], [3, 4]);
    const celdas = pasos.filter((p) => p.fase === "celda");
    expect(celdas.length).toBe(4);
    expect(pasos.at(-1)!.r).toEqual([3, 10, 8]);
    expect(pasos.at(-1)!.hechas).toBe(4);
    expect(celdas[2]!.r).toEqual([3, 10, 0]);
  });

  test("the question falls on the first product that lands on a used box, before it is shown", () => {
    const pasos = trazarColegio([1, 2], [3, 4]);
    const k = pasos.findIndex((p) => p.pregunta);
    expect(pasos[k]!.pregunta!.respuesta).toBe("10");
    expect(pasos[k]!.r).toEqual([3, 4, 0]);
    expect(pasos[k]!.pregunta!.opciones).toContain("6");
  });

  test("digits are coefficients: carrying gives the integer product", () => {
    const pasos = trazarEnteros(1234, 56);
    expect(pasos.at(-1)!.resultado).toBe(String(1234 * 56));
    expect(trazarEnteros(99, 99).at(-1)!.resultado).toBe("9801");
    expect(pasos.some((p) => p.fase === "acarrea")).toBe(true);
  });
});

describe("the two representations", () => {
  test("values at the same points multiply one by one", () => {
    const pasos = trazarValores([1, 2], [3, 4]);
    const fin = pasos.at(-1)!;
    expect(fin.puntos).toEqual([0, 1, 2]);
    expect(fin.filas.map((f) => f.a)).toEqual([1, 3, 5]);
    expect(fin.filas.map((f) => f.b)).toEqual([3, 7, 11]);
    expect(fin.filas.map((f) => f.c)).toEqual([3, 21, 55]);
    expect(fin.productosMultiplicar).toBe(3);
    expect(fin.productosEvaluar).toBe(6);
  });

  test("the question does not show the answer", () => {
    const pasos = trazarValores([1, 2], [3, 4]);
    const p = pasos.find((x) => x.pregunta)!;
    expect(p.pregunta!.respuesta).toBe("3");
    expect(p.filas.every((f) => f.c === undefined)).toBe(true);
  });

  test("with fewer points than coefficients the curve is another one", () => {
    const pasos = trazarPuntos([1, 2], [3, 4]);
    const coincide = pasos.filter((p) => p.k > 0).map((p) => p.coincide);
    expect(coincide).toEqual([false, false, true]);
    expect(pasos.find((p) => p.pregunta)!.pregunta!.respuesta).toBe("3");
  });
});

describe("the split into even and odd", () => {
  test("the last row is the bit-reversed order", () => {
    const fin = trazarDividir([1, 2, 3, 4, 5, 6, 7, 8]).at(-1)!;
    expect(fin.ordenes.at(-1)).toEqual([0, 4, 2, 6, 1, 5, 3, 7]);
    expect(fin.ordenes.length).toBe(4);
  });

  test("A(x) and A(−x) come from one P and one I, on real numbers", () => {
    const p = trazarDividir([1, 2, 3, 4]).find((x) => x.nivel === 1)!;
    const c = p.comprobacion!;
    expect(c.p).toBe(1 + 3 * 4);
    expect(c.i).toBe(2 + 4 * 4);
    expect(c.mas).toBe(evaluar(de([1, 2, 3, 4]), { re: 2, im: 0 }).valor.re);
    expect(c.menos).toBe(evaluar(de([1, 2, 3, 4]), { re: -2, im: 0 }).valor.re);
  });

  test("it pads with zeros to a power of 2", () => {
    expect(trazarDividir([1, 2, 3])[0]!.a).toEqual([1, 2, 3, 0]);
  });
});

describe("the roots on the circle", () => {
  test("each power is the last one times ω, and the n-th comes back to 1", () => {
    const pasos = trazarPotencias(8);
    const ultima = pasos.find((p) => p.fase === "vuelve")!;
    expect(ultima.valor!.re).toBeCloseTo(1, 9);
    expect(ultima.valor!.im).toBeCloseTo(0, 9);
    for (const p of pasos)
      for (const q of p.piezas) {
        const z = raiz(8, q.k);
        expect(Math.cos(2 * Math.PI * q.giros)).toBeCloseTo(z.re, 9);
        expect(Math.sin(2 * Math.PI * q.giros)).toBeCloseTo(z.im, 9);
      }
  });

  test("the question holds before the power it asks about", () => {
    const pasos = trazarPotencias(8);
    const k = pasos.findIndex((p) => p.pregunta);
    expect(pasos[k]!.pregunta!.respuesta).toBe("90°");
    expect(pasos[k]!.valor).not.toEqual(raiz(8, 2));
    expect(pasos[k]!.visibles).toBe(2);
  });

  test("squaring halves the distinct points until only 1 is left", () => {
    const pasos = trazarCuadrar(8);
    const cuentas = pasos
      .filter((p) => p.fase === "cuadra")
      .map((p) => p.distintos);
    expect(cuentas).toEqual([4, 2, 1]);
    expect(pasos[0]!.distintos).toBe(8);
    expect(pasos.at(-1)!.fase).toBe("fin");
  });

  test("the unwrapped turn of a piece is really z² repeated", () => {
    const pasos = trazarCuadrar(8);
    const cuadrado = pasos.find((p) => p.fase === "cuadra")!;
    for (const q of cuadrado.piezas) {
      const z = raiz(8, 2 * q.k);
      expect(Math.cos(2 * Math.PI * q.giros)).toBeCloseTo(z.re, 9);
      expect(Math.sin(2 * Math.PI * q.giros)).toBeCloseTo(z.im, 9);
    }
  });

  test("an n that is not a power of 2 gets stuck", () => {
    const pasos = trazarCuadrar(6);
    const cuentas = pasos
      .filter((p) => p.fase === "cuadra")
      .map((p) => p.distintos);
    expect(cuentas).toEqual([3]);
    expect(pasos.at(-1)!.atascado).toBe(true);
  });

  test("real points lose their opposites at once; the roots do not", () => {
    const pasos = trazarOpuestos(1, 2);
    const reales = pasos.filter((p) => p.mundo === "reales");
    const complejos = pasos.filter((p) => p.mundo === "complejos");
    const cuadrados = reales.find((p) => p.fase === "cuadra")!;
    expect(
      cuadrados.piezas.every((q) => q.radio > 0 && Number.isInteger(q.giros)),
    ).toBe(true);
    expect(cuadrados.distintos).toBe(2);
    expect(
      complejos.filter((p) => p.fase === "cuadra").map((p) => p.distintos),
    ).toEqual([2, 1]);
    expect(pasos.find((p) => p.pregunta)!.pregunta!.respuesta).toBe("No");
  });

  test("the roots add up to 0, unless every arrow is 1", () => {
    const pasos = trazarCancelan(8);
    const finales = pasos.filter((p) => p.fase === "cierra");
    expect(finales.map((p) => p.d)).toEqual([1, 2, 0]);
    expect(Math.hypot(finales[0]!.suma.re, finales[0]!.suma.im)).toBeLessThan(
      1e-9,
    );
    expect(Math.hypot(finales[1]!.suma.re, finales[1]!.suma.im)).toBeLessThan(
      1e-9,
    );
    expect(finales[2]!.suma.re).toBeCloseTo(8, 9);
    expect(pasos.find((p) => p.pregunta)!.pregunta!.respuesta).toBe("8");
  });
});

describe("the butterflies", () => {
  test("the network ends on the transform, and every butterfly is one product", () => {
    const a = [1, 2, 0, 0];
    const pasos = trazarRed(a);
    const fin = pasos.at(-1)!;
    expect(textos(fin.columnas.at(-1) as Complejo[])).toEqual([
      "3",
      "1 + 2i",
      "−1",
      "1 − 2i",
    ]);
    expect(fin.hechas).toBe(4);
    expect(fin.directo).toBe(12);
    expect(trazarRed([1, 2, 3, 4, 5]).at(-1)!.hechas).toBe(12);
  });

  test("each butterfly is sum and difference around P", () => {
    for (const p of trazarRed([3, 1, 4, 1, 5, 9, 2, 6])) {
      const m = p.actual;
      if (!m) continue;
      expect((m.suma.re + m.resta.re) / 2).toBeCloseTo(m.p.re, 9);
      expect((m.suma.im + m.resta.im) / 2).toBeCloseTo(m.p.im, 9);
    }
  });

  test("the network's column 0 is the bit-reversed input", () => {
    const c = trazarRed([1, 2, 3, 4])[0]!.columnas[0] as Complejo[];
    expect(c.map((z) => z.re)).toEqual([1, 3, 2, 4]);
  });

  test("the question asks for a value that is not on the stage yet", () => {
    const pasos = trazarRed([1, 2, 0, 0]);
    const k = pasos.findIndex((p) => p.pregunta);
    const q = pasos[k]!.pregunta!;
    expect(q.respuesta).toBe("1 + 2i");
    expect(
      pasos[k]!.columnas[2]!.every((z, j) => j % 2 === 0 || z === undefined),
    ).toBe(true);
  });

  test("the plane shows each butterfly in two moments", () => {
    const pasos = trazarRed([1, 2, 3, 4], true);
    expect(pasos.filter((p) => p.fase === "gira").length).toBe(4);
    expect(pasos.filter((p) => p.fase === "mariposa").length).toBe(4);
  });

  test("the inverse with ω⁻¹ walks the lesson's numbers", () => {
    const pasos = trazarInversa([1, 2], [3, 4]);
    expect(textos(pasos[0]!.entrada)).toEqual([
      "21",
      "−5 + 10i",
      "1",
      "−5 − 10i",
    ]);
    const antes = pasos.at(-2)!.columnas.at(-1) as Complejo[];
    expect(textos(antes)).toEqual(["12", "40", "32", "0"]);
    const fin = pasos.at(-1)!;
    expect(fin.fase).toBe("divide");
    expect(textos(fin.columnas.at(-1) as Complejo[])).toEqual([
      "3",
      "10",
      "8",
      "0",
    ]);
  });
});

describe("the whole plan", () => {
  test("it walks the worked example", () => {
    const pasos = trazarPlan([1, 2], [3, 4]);
    const fin = pasos.at(-1)!;
    expect(fin.n).toBe(4);
    expect(fin.filas.map((f) => verComplejo(f.c!))).toEqual([
      "21",
      "−5 + 10i",
      "1",
      "−5 − 10i",
    ]);
    expect(fin.coeficientes).toEqual([3, 10, 8, 0]);
    expect(fin.bien).toBe(true);
  });

  test("the question holds a product that is still missing", () => {
    const pasos = trazarPlan([1, 2], [3, 4]);
    const p = pasos.find((x) => x.pregunta)!;
    expect(p.pregunta!.respuesta).toBe("−5 + 10i");
    expect(p.filas[1]!.c).toBeUndefined();
  });

  test("a size too small wraps around without warning", () => {
    const fin = trazarPlan([1, 2], [3, 4], 2).at(-1)!;
    expect(fin.coeficientes).toEqual([11, 10]);
    expect(fin.bien).toBe(false);
    expect(fin.envueltos).toEqual([{ de: 2, a: 0, valor: 8 }]);
  });

  test("the polynomial longer than n folds too", () => {
    const fin = trazarPlan([1, 1, 1], [1, 1, 1], 2).at(-1)!;
    const exacto = multiplicarDirecto([1, 1, 1], [1, 1, 1]);
    const plegado = [0, 0];
    exacto.forEach((v, k) => (plegado[k % 2]! += v));
    expect(fin.coeficientes).toEqual(plegado);
  });

  test("rounding recovers the integer; truncating may not", () => {
    const pasos = trazarRedondeo([7, 3, 9, 2, 5], [8, 1, 6, 4, 3]);
    const fin = pasos.at(-1)!;
    expect(fin.redondeado).toEqual(
      multiplicarDirecto([7, 3, 9, 2, 5], [8, 1, 6, 4, 3]),
    );
    expect(fin.fallosTruncar).toBeGreaterThan(0);
    expect(fin.crudo.some((v) => !Number.isInteger(v))).toBe(true);
    expect(pasos.find((p) => p.pregunta)).toBeDefined();
  });
});

describe("the measured cost", () => {
  test("both programs give the same product at every size they ran", () => {
    for (const n of [2, 16, 256, 1024])
      expect(medirProducto(n).coinciden).toBe(true);
  });

  test("the operations are counted, not computed", () => {
    expect(medirProducto(2).directo).toBe(8);
    const m = medirProducto(1024);
    expect(m.directo).toBe(2 * 1024 * 1024);
    expect(m.mariposas).toBe(3 * 1024 * 11);
    expect(m.fft).toBeLessThan(m.directo);
  });

  test("the double loop wins on a few dozen, and the FFT on hundreds", () => {
    expect(medirProducto(32).directo).toBeLessThan(medirProducto(32).fft);
    expect(medirProducto(512).fft).toBeLessThan(medirProducto(512).directo);
    const pasos = trazarCosto(1024);
    expect(pasos.length).toBe(10);
    expect(pasos.at(-1)!.hasta).toBe(10);
    const p = pasos.find((x) => x.pregunta)!;
    expect(p.pregunta!.opciones).toContain(p.pregunta!.respuesta);
  });

  test("the million of the lesson is 66 million butterflies against a trillion products", () => {
    const c = cuentaDeUnMillon();
    expect(c.productos).toBe(1e12);
    expect(c.mariposas).toBe(66_060_288);
  });
});
