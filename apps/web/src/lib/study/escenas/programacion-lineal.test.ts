import { describe, expect, test } from "bun:test";
import {
  TALLER,
  area,
  dentroDe,
  escribir,
  esquinasDe,
  evaluar,
  leerPrograma,
  leerRestricciones,
  num,
  poligonoDe,
  q,
  resolver,
  tocar,
  trazarDeslizar,
  trazarEntrante,
  trazarEnteros,
  trazarEsquinas,
  trazarPlan,
  trazarRecorte,
  trazarSimplex,
  ventanaDe,
  type Programa,
} from "./programacion-lineal";
import {
  COSTOS,
  combinar,
  costoDe,
  desglose,
  dualDe,
  factorial,
  kleeMinty,
  leerCertificado,
  leerMatriz,
  medirPivotes,
  permutaciones,
  precios,
  resolverDual,
  simplexTabla,
  trazarAsignar,
  trazarComprobar,
  trazarDual,
  trazarHueco,
  trazarPesos,
  trazarPivotes,
  trazarSombra,
  trazarSuma,
  trazarTodas,
} from "./programacion-lineal-dual";

const programa = (texto: string): Programa => {
  const l = leerPrograma(texto);
  if (!l.ok) throw new Error(l.error);
  return l.programa;
};

const CERT = { u: [1, 0, 0], v: [2, 0, 2] };
const ASIGNACION = [1, 0, 2];

describe("exact numbers", () => {
  test("fractions stay exact and read like the text", () => {
    expect(escribir(q(3, 2))).toBe("1,5");
    expect(escribir(q(7, 3))).toBe("7/3");
    expect(escribir(q(-1, 2))).toBe("−0,5");
    expect(escribir(q(6, 3))).toBe("2");
  });
});

describe("reading a program", () => {
  test("the workshop, as a student would write it", () => {
    const p = programa("5x + 4y; 6x + 4y ≤ 24; x + 2y <= 6");
    expect(p.objetivo).toEqual([5, 4]);
    expect(p.restricciones.map((r) => [r.a, r.b, r.c])).toEqual([
      [6, 4, 24],
      [1, 2, 6],
    ]);
  });

  test("≥ turns around and keeps how it was written", () => {
    const l = leerRestricciones("y ≥ 1; x − y ≤ 2");
    expect(l.ok).toBe(true);
    if (l.ok) {
      expect(l.restricciones[0]).toMatchObject({ a: 0, b: -1, c: -1 });
      expect(l.restricciones[1]).toMatchObject({ a: 1, b: -1, c: 2 });
    }
  });

  test("what is not linear is refused, with a reason", () => {
    for (const malo of [
      "5x + 4y; x·y ≤ 3",
      "5x + 4y; x² ≤ 3",
      "5x + 4y; x + y = 3",
      "6x + 4y ≤ 24",
      "5x + 4y",
      "5x + 4y; 0x ≤ 3",
    ]) {
      expect(leerPrograma(malo).ok, malo).toBe(false);
    }
  });
});

describe("the region", () => {
  test("the four corners and values of the text", () => {
    const e = esquinasDe(TALLER).map((c) => [
      escribir(c.x),
      escribir(c.y),
      escribir(c.valor),
    ]);
    expect(e).toContainEqual(["0", "0", "0"]);
    expect(e).toContainEqual(["4", "0", "20"]);
    expect(e).toContainEqual(["3", "1,5", "21"]);
    expect(e).toContainEqual(["0", "3", "12"]);
    expect(e).toHaveLength(4);
  });

  test("the polygon has the area of those corners", () => {
    const v = ventanaDe(TALLER.restricciones);
    expect(area(poligonoDe(TALLER.restricciones, v))).toBeCloseTo(7.5);
  });

  test("optimum, empty region and no ceiling", () => {
    const r = resolver(TALLER);
    expect(r.estado).toBe("optimo");
    if (r.estado === "optimo") {
      expect(escribir(r.valor)).toBe("21");
      expect(escribir(r.punto.x)).toBe("3");
    }
    expect(resolver(programa("x + y; x + y ≤ 2; x + y ≥ 5")).estado).toBe(
      "vacia",
    );
    expect(resolver(programa("x + y; x − y ≤ 2")).estado).toBe("sin-tope");
    expect(resolver(programa("−x − y; x − y ≤ 2")).estado).toBe("optimo");
  });

  test("a plan is measured against every limit", () => {
    const bien = evaluar(TALLER, 2, 1);
    expect(bien.factible).toBe(true);
    expect(bien.usos.map((u) => u.usado)).toEqual([16, 4]);
    expect(bien.ganancia).toBe(14);
    const mal = evaluar(TALLER, 4, 1);
    expect(mal.factible).toBe(false);
    expect(mal.usos[0]!.cumple).toBe(false);
  });

  test("the guided plans ask before saying", () => {
    const pasos = trazarPlan(TALLER);
    expect(pasos.some((p) => p.pregunta)).toBe(true);
    for (const p of pasos) {
      const e = evaluar(TALLER, p.x, p.y);
      if (p.pregunta)
        expect(p.pregunta.respuesta).toBe(
          e.factible ? "Sí alcanza" : "No alcanza",
        );
    }
  });
});

describe("cutting the plane", () => {
  test("each restriction only takes area away, and the pieces add up", () => {
    const pasos = trazarRecorte(TALLER.restricciones);
    const cortes = pasos.filter((p) => p.fase === "corte");
    expect(cortes).toHaveLength(2);
    let antes = area(pasos[0]!.poligono);
    for (const c of cortes) {
      expect(area(c.poligono) + area(c.quitado!)).toBeCloseTo(antes);
      expect(area(c.poligono)).toBeLessThan(antes);
      antes = area(c.poligono);
    }
    expect(pasos.at(-1)!.esquinas).toBe(4);
  });

  test("the question names the side that really stays", () => {
    const pasos = trazarRecorte(TALLER.restricciones);
    for (const p of pasos.filter((p) => p.pregunta))
      expect(p.pregunta!.respuesta).toBe("El lado de (0, 0)");
    const lejos = trazarRecorte(programa("x; y ≥ 1").restricciones);
    expect(lejos.find((p) => p.pregunta)!.pregunta!.respuesta).toBe(
      "El lado contrario",
    );
    const porOrigen = trazarRecorte(programa("x; x − y ≤ 0").restricciones);
    expect(porOrigen.find((p) => p.pregunta)!.pregunta!.texto).toContain(
      "(1, 0)",
    );
  });

  test("contradictory limits leave nothing", () => {
    const pasos = trazarRecorte(
      programa("x + y; x + y ≤ 2; x + y ≥ 5").restricciones,
    );
    expect(pasos.at(-1)!.vacia).toBe(true);
    expect(area(pasos.at(-1)!.poligono)).toBeCloseTo(0);
  });

  test("an open region is reported as open", () => {
    expect(
      trazarRecorte(programa("x; x − y ≤ 2").restricciones).at(-1)!.abierta,
    ).toBe(true);
  });
});

describe("sliding the objective", () => {
  const v = ventanaDe(TALLER.restricciones);
  const pol = poligonoDe(TALLER.restricciones, v);

  test("the line touches a stretch, then a corner, then nothing", () => {
    expect(tocar(pol, [5, 4], 12)).toHaveLength(2);
    const ultimo = tocar(pol, [5, 4], 21);
    expect(ultimo.length).toBeGreaterThan(0);
    for (const [x, y] of ultimo) {
      expect(x).toBeCloseTo(3);
      expect(y).toBeCloseTo(1.5);
    }
    expect(tocar(pol, [5, 4], 22)).toHaveLength(0);
  });

  test("the steps go through the values of the text and ask for the corner", () => {
    const pasos = trazarDeslizar(TALLER);
    expect(pasos[0]!.z).toBe(12);
    expect(pasos[1]!.z).toBe(16);
    expect(pasos.find((p) => p.pregunta)!.pregunta!.respuesta).toBe("(3, 1,5)");
    expect(pasos.find((p) => p.fase === "ultimo")!.z).toBe(21);
    expect(pasos.at(-1)!.fase).toBe("pasa");
  });

  test("an objective parallel to a side ends on the whole side", () => {
    const p = programa("3x + 6y; 6x + 4y ≤ 24; x + 2y ≤ 6");
    expect(trazarDeslizar(p).find((s) => s.pregunta)!.pregunta!.respuesta).toBe(
      "Un lado entero",
    );
  });

  test("no ceiling and no region are told apart", () => {
    expect(trazarDeslizar(programa("x + y; x − y ≤ 2")).at(-1)!.fase).toBe(
      "sin-tope",
    );
    expect(
      trazarDeslizar(programa("x + y; x + y ≤ 2; x + y ≥ 5")).at(-1)!.fase,
    ).toBe("vacia");
  });
});

describe("all the corners", () => {
  test("six pairs, four corners, 21 at the end", () => {
    const pasos = trazarEsquinas(TALLER);
    const fin = pasos.at(-1)!;
    expect(fin.pares).toBe(6);
    expect(fin.vistos.filter((v) => v.dentro)).toHaveLength(4);
    expect(escribir(fin.mejor!.valor)).toBe("21");
  });

  test("the checks are counted as they run", () => {
    const fin = trazarEsquinas(TALLER).at(-1)!;
    expect(fin.comprobaciones).toBe(4 * 4 + 4 + 3);
  });

  test("the question holds the verdict back", () => {
    const pasos = trazarEsquinas(TALLER);
    const k = pasos.findIndex((p) => p.pregunta);
    expect(pasos[k]!.pregunta!.respuesta).toBe("No");
    expect(pasos[k]!.vistos).toHaveLength(pasos[k - 1]!.vistos.length);
    expect(pasos[k + 1]!.fase).toBe("fuera");
  });

  test("parallel lines do not cross", () => {
    const pasos = trazarEsquinas(programa("x + y; x + y ≤ 4; x + y ≤ 6"));
    expect(pasos.some((p) => p.fase === "paralelas")).toBe(true);
  });

  test("an open region fools the algorithm, and the step says so", () => {
    const fin = trazarEsquinas(programa("x + y; x − y ≤ 2")).at(-1)!;
    expect(fin.mejor).toBeDefined();
    expect(fin.engano).toBe(true);
    const vacia = trazarEsquinas(programa("x + y; x + y ≤ 2; x + y ≥ 5"));
    expect(vacia.at(-1)!.mejor).toBeUndefined();
  });
});

describe("walking the corners", () => {
  test("the walk of the text: 0, 20, 21 and it stops", () => {
    const pasos = trazarSimplex(TALLER);
    const fin = pasos.at(-1)!;
    expect(fin.fase).toBe("para");
    expect(fin.camino.map((k) => escribir(fin.nodos[k]!.valor))).toEqual([
      "0",
      "20",
      "21",
    ]);
  });

  test("from any corner it rises and ends on the optimum", () => {
    const total = esquinasDe(TALLER).length;
    for (let k = 0; k < total; k++) {
      const fin = trazarSimplex(TALLER, k).at(-1)!;
      const valores = fin.camino.map((c) => num(fin.nodos[c]!.valor));
      for (let i = 1; i < valores.length; i++)
        expect(valores[i]!).toBeGreaterThan(valores[i - 1]!);
      expect(valores.at(-1)).toBe(21);
    }
  });

  test("every corner has its two neighbours by a side", () => {
    const paso = trazarSimplex(TALLER).find((p) => p.fase === "mira")!;
    expect(paso.vecinas).toHaveLength(2);
  });

  test("the question asks for the best neighbour, then for stopping", () => {
    const preguntas = trazarSimplex(TALLER).filter((p) => p.pregunta);
    expect(preguntas).toHaveLength(2);
    expect(preguntas[0]!.pregunta!.respuesta).toBe("(4, 0)");
    expect(preguntas[1]!.pregunta!.respuesta).toBe("Ninguna: me quedo");
  });

  test("with no ceiling the walk leaves along an open side", () => {
    expect(trazarSimplex(programa("x + y; x − y ≤ 2")).at(-1)!.fase).toBe(
      "sin-tope",
    );
  });

  test("it starts from a real corner when (0, 0) is outside", () => {
    const pasos = trazarSimplex(programa("x + y; x + y ≤ 4; x ≥ 1"));
    const fin = pasos.at(-1)!;
    expect(escribir(fin.nodos[fin.camino[0]!]!.x)).not.toBe("0");
    expect(escribir(fin.nodos[fin.actual]!.valor)).toBe("4");
    expect(trazarSimplex(programa("x; x ≤ 1; x ≥ 2")).at(-1)!.fase).toBe(
      "vacia",
    );
  });

  test("a notch traps the walk, and the way out leaves the region", () => {
    const fin = trazarEntrante(true).at(-1)!;
    expect(fin.fase).toBe("segmento");
    expect(escribir(fin.nodos[fin.actual]!.valor)).toBe("43");
    expect(escribir(fin.nodos[fin.segmento!]!.valor)).toBe("47");
    expect(fin.mitadDentro).toBe(false);
  });

  test("filling the notch, the same walk reaches the best corner", () => {
    const fin = trazarEntrante(false).at(-1)!;
    expect(escribir(fin.nodos[fin.actual]!.valor)).toBe("47");
    expect(fin.segmento).toBeUndefined();
  });

  test("the point-in-polygon test sees the notch", () => {
    const p = trazarEntrante(true)[0]!.poligono!;
    expect(dentroDe(p, 1, 3)).toBe(true);
    expect(dentroDe(p, 4, 3)).toBe(false);
  });
});

describe("whole numbers", () => {
  test("the numbers of the text", () => {
    const pasos = trazarEnteros(TALLER);
    const de = (f: string) => pasos.find((p) => p.fase === f)!;
    expect(de("fraccion").marcas[0]!.etiqueta).toBe("(3, 1,5)");
    expect(de("abajo").valor).toBe(19);
    expect(de("abajo").dentro).toBe(true);
    expect(de("arriba").dentro).toBe(false);
    expect(de("arriba").texto).toContain("26");
    expect(de("mejor").valor).toBe(20);
    expect(de("mejor").marcas.at(-1)!.etiqueta).toBe("(4, 0)");
    expect(pasos.find((p) => p.pregunta)!.pregunta!.respuesta).toBe("No");
  });

  test("the best whole plan can be far from the fractional one", () => {
    const pasos = trazarEnteros(programa("x + 5y; x + 10y ≤ 20; x ≤ 2"));
    const mejor = pasos.find((p) => p.fase === "mejor")!;
    expect(mejor.valor).toBe(10);
    expect(mejor.marcas.at(-1)!.etiqueta).toBe("(0, 2)");
    expect(pasos.find((p) => p.fase === "abajo")!.valor).toBe(7);
  });

  test("an already whole optimum needs nothing else", () => {
    const pasos = trazarEnteros(programa("x + y; x ≤ 2; y ≤ 3"));
    expect(pasos.at(-1)!.fase).toBe("entero");
  });

  test("the bound holds on every run", () => {
    for (const t of [
      "5x + 4y; 6x + 4y ≤ 24; x + 2y ≤ 6",
      "7x + 3y; 3x + 5y ≤ 19; 4x + y ≤ 11",
    ]) {
      const p = programa(t);
      const r = resolver(p);
      if (r.estado !== "optimo") throw new Error("sin óptimo");
      const mejor = trazarEnteros(p).find(
        (s) => s.fase === "mejor" || s.fase === "entero",
      )!;
      expect(mejor.valor!).toBeLessThanOrEqual(num(r.valor));
    }
  });
});

describe("the weights", () => {
  test("0,75 and 0,5 are the certificate of 21", () => {
    const c = combinar(TALLER, [0.75, 0.5]);
    expect(c.x).toBe(5);
    expect(c.y).toBe(4);
    expect(c.cota).toBe(21);
    expect(c.valida).toBe(true);
  });

  test("1 and 0 give a true and loose bound", () => {
    const c = combinar(TALLER, [1, 0]);
    expect(c.cota).toBe(24);
    expect(c.valida).toBe(true);
  });

  test("weights that do not cover the objective prove nothing", () => {
    const c = combinar(TALLER, [0.5, 0.5]);
    expect(c.cubre).toEqual([false, false]);
    expect(c.valida).toBe(false);
    expect(c.rota).toBe(true);
  });

  test("a negative weight turns its inequality around", () => {
    const c = combinar(TALLER, [1.25, -0.25]);
    expect(c.filas[1]!.volteada).toBe(true);
    expect(c.signos).toBe(false);
    expect(c.valida).toBe(false);
  });

  test("the derivation reveals one line at a time", () => {
    const pasos = trazarSuma(TALLER, [0.75, 0.5]);
    expect(pasos.map((p) => p.visibles)).toEqual([0, 1, 2, 3, 3]);
    expect(pasos.find((p) => p.pregunta)!.pregunta!.respuesta).toBe("21");
  });

  test("every preset says what its weights really do", () => {
    const pasos = trazarPesos(TALLER);
    for (const p of pasos) {
      const c = combinar(TALLER, p.pesos);
      if (p.pesos[0] === 0.75) expect(c.cota).toBe(21);
    }
    expect(pasos.some((p) => !combinar(TALLER, p.pesos).valida)).toBe(true);
  });
});

describe("the dual", () => {
  test("it is the program of the text, with value 21", () => {
    const d = dualDe(TALLER);
    expect(d.objetivo).toEqual([-24, -6]);
    expect(d.restricciones.map((r) => [r.a, r.b, r.c])).toEqual([
      [-6, -1, -5],
      [-4, -2, -4],
    ]);
    const r = resolverDual(TALLER);
    expect(r.estado).toBe("optimo");
    if (r.estado === "optimo") {
      expect(escribir(r.valor)).toBe("21");
      expect(escribir(r.punto.x)).toBe("0,75");
      expect(escribir(r.punto.y)).toBe("0,5");
    }
  });

  test("weak and strong duality on many programs", () => {
    for (let a = 1; a <= 5; a++)
      for (let b = 1; b <= 5; b++)
        for (let c = 1; c <= 4; c++) {
          const p: Programa = {
            objetivo: [c, 6 - c],
            restricciones: [
              { a, b, c: 12 },
              { a: b, b: 5 - c, c: 10 },
            ],
          };
          const primal = esquinasDe(p).map((e) => num(e.valor));
          const dual = esquinasDe(dualDe(p)).map((e) => -num(e.valor));
          for (const x of primal)
            for (const y of dual) expect(x).toBeLessThanOrEqual(y + 1e-9);
          const rp = resolver(p);
          const rd = resolverDual(p);
          if (rp.estado === "optimo" && rd.estado === "optimo")
            expect(num(rp.valor)).toBeCloseTo(num(rd.valor), 9);
          else expect(rp.estado).not.toBe("optimo");
        }
  });

  test("the translation asks for the dual's lowest corner", () => {
    const pasos = trazarDual(TALLER);
    expect(pasos.find((p) => p.pregunta)!.pregunta!.respuesta).toBe(
      "(0,75, 0,5)",
    );
    expect(escribir(pasos.at(-1)!.dual!.punto.x)).toBe("0,75");
  });

  test("no ceiling on the primal leaves the dual empty", () => {
    const pasos = trazarDual(programa("x + y; x − y ≤ 2; x ≤ 5"));
    expect(pasos.at(-1)!.fase).toBe("sin-dual");
  });

  test("the gap closes on the last pair and never goes negative", () => {
    const pasos = trazarHueco(TALLER);
    const pares = pasos.filter((p) => p.fase === "par" || p.fase === "cierre");
    for (const p of pares) expect(p.hueco!).toBeGreaterThanOrEqual(0);
    expect(pares.at(-1)!.hueco).toBe(0);
    expect(pares[0]!.hueco).toBe(30);
  });

  test("the extra unit is worth the weights, while the corner lasts", () => {
    const c = precios(TALLER);
    expect(c.map(escribir)).toEqual(["0,75", "0,5"]);
    const pasos = trazarSombra(TALLER);
    const con = (l: number[]) =>
      pasos.find((p) => p.limites.join() === l.join())!;
    expect(con([25, 6]).valor).toBe(21.75);
    expect(con([24, 7]).valor).toBe(21.5);
    expect(con([24, 12]).valor).toBe(24);
    expect(con([24, 13]).valor).toBe(24);
  });
});

describe("assigning", () => {
  test("every assignment of three, and the best costs 5", () => {
    const todas = permutaciones(3);
    expect(todas).toHaveLength(6);
    expect(Math.min(...todas.map((p) => costoDe(COSTOS, p)))).toBe(5);
    const fin = trazarAsignar(COSTOS).at(-1)!;
    expect(fin.mejor).toBe(5);
    expect(fin.perm).toEqual(ASIGNACION);
  });

  test("the question hides the cost it asks for", () => {
    const pasos = trazarAsignar(COSTOS);
    const p = pasos.find((s) => s.pregunta)!;
    expect(p.pregunta!.respuesta).toBe(String(costoDe(COSTOS, p.perm)));
  });

  test("the certificate of the text: nine comparisons and an equality", () => {
    const pasos = trazarComprobar(COSTOS, ASIGNACION, CERT.u, CERT.v);
    const fin = pasos.at(-1)!;
    expect(fin.comparadas).toBe(9);
    expect(fin.veredicto).toBe("certifica");
    expect(fin.suma).toBe(5);
    expect(fin.costo).toBe(5);
  });

  test("a broken cell stops the check where it breaks", () => {
    const fin = trazarComprobar(COSTOS, ASIGNACION, [2, 0, 0], [2, 0, 2]).at(
      -1,
    )!;
    expect(fin.veredicto).toBe("invalido");
    expect(fin.celda).toEqual([0, 1]);
    expect(fin.comparadas).toBe(2);
  });

  test("a valid but low bound proves nothing about this assignment", () => {
    const fin = trazarComprobar(COSTOS, ASIGNACION, [0, 0, 0], [2, 0, 2]).at(
      -1,
    )!;
    expect(fin.veredicto).toBe("flojo");
  });

  test("a worse assignment cannot be certified", () => {
    const fin = trazarComprobar(COSTOS, [0, 1, 2], CERT.u, CERT.v).at(-1)!;
    expect(fin.veredicto).toBe("flojo");
    expect(fin.costo).toBe(6);
  });

  test("every assignment is the bound plus what is left over", () => {
    for (const p of permutaciones(3)) {
      const d = desglose(COSTOS, CERT.u, CERT.v, p);
      expect(d.base).toBe(5);
      expect(d.base + d.excesos.reduce((s, e) => s + e, 0)).toBe(
        costoDe(COSTOS, p),
      );
      for (const e of d.excesos) expect(e).toBeGreaterThanOrEqual(0);
    }
    expect(trazarTodas(COSTOS, CERT.u, CERT.v)).toHaveLength(8);
  });

  test("the count grows as the text says", () => {
    expect(factorial(3)).toBe("6");
    expect(factorial(20)).toBe("2 432 902 008 176 640 000");
  });

  test("the fields read a square of 3 and two rows of weights", () => {
    const m = leerMatriz("4 1 3; 2 0 5; 3 2 2");
    expect(m.ok && m.matriz).toEqual(COSTOS.map((f) => [...f]));
    expect(leerMatriz("4 1; 2 0").ok).toBe(false);
    const c = leerCertificado("1 0 0; 2 0 2");
    expect(c.ok && c.u).toEqual([1, 0, 0]);
    expect(leerCertificado("1 0; 2 0").ok).toBe(false);
  });
});

describe("pivots", () => {
  test("the tableau solves the workshop", () => {
    const r = simplexTabla(
      [5, 4],
      [
        [6, 4],
        [1, 2],
      ],
      [24, 6],
    );
    expect(r.valor).toBeCloseTo(21);
    expect(r.pivotes).toBe(2);
  });

  test("the squashed cube takes 2ⁿ − 1 pivots", () => {
    for (let n = 2; n <= 12; n++) {
      const { c, A, b } = kleeMinty(n);
      expect(simplexTabla(c, A, b).pivotes, String(n)).toBe(2 ** n - 1);
    }
  });

  test("random programs of the same size take far fewer", () => {
    const m = medirPivotes(10);
    expect(m.n.at(-1)).toBe(10);
    expect(m.dificil.at(-1)).toBe(1023);
    expect(m.azar.at(-1)!).toBeLessThan(50);
  });

  test("the steps reveal one size at a time and ask once", () => {
    const pasos = trazarPivotes(10);
    expect(pasos.map((p) => p.hasta)).toEqual(
      [...pasos.keys()].map((k) => k + 1),
    );
    expect(pasos.filter((p) => p.pregunta)).toHaveLength(1);
  });
});
