import { describe, expect, test } from "bun:test";
import {
  EJEMPLO,
  EJEMPLO_K,
  EJEMPLO_SEMILLA,
  SEMILLA_INICIAL,
  alAzar,
  ascendente,
  barajar,
  construirAdversario,
  cubetear,
  fraccionCola,
  medirQuickselect,
  pasosCola,
  pasosCosto,
  pasosDuelo,
  pasosEntradas,
  pasosMezcla,
  pasosMoneda,
  pasosRondas,
  quickselect,
  quickselectEnDos,
  reglaFija,
  trazarAzar,
  trazarBuena,
  trazarCarriles,
  trazarCota,
  trazarPrimero,
  trazarReglas,
  trazarSemilla,
  trazarVegas,
  type ReglaFija,
} from "./aleatorizados";
import { dados } from "./quicksort";
import {
  A_EJEMPLO,
  B_EJEMPLO,
  C_EJEMPLO,
  conTrampa,
  leerMatrices,
  multiplicar,
  pasosCostoFreivalds,
  porVector,
  rondaFreivalds,
  todosLosVectores,
  trazarDomino,
  trazarFijo,
  trazarRonda,
  trazarVectores,
} from "./freivalds";

const REGLAS: ReglaFija[] = ["primero", "medio", "ultimo"];
const n2 = (n: number) => (n * (n - 1)) / 2;

describe("quickselect", () => {
  test("gives the k-th smallest with any coins, repeated values included", () => {
    for (let s = 0; s < 300; s += 1) {
      const d = alAzar(s);
      const a = barajar(20, dados(s + 1000)).map((v) => v % 7);
      const orden = [...a].sort((x, y) => x - y);
      for (const k of [1, 7, 20])
        expect(quickselect(a, k, d).respuesta).toBe(orden[k - 1]!);
    }
  });

  test("the first pivot on sorted data costs what the class says", () => {
    const c = quickselect(ascendente(1000), 1000, reglaFija("primero"));
    expect(c.comparaciones).toBe(499_500);
    expect(c.vueltas.length).toBe(1000);
  });

  test("the worked example draws the pivots of the class", () => {
    const c = quickselect(EJEMPLO, EJEMPLO_K, alAzar(EJEMPLO_SEMILLA));
    expect(c.vueltas.map((v) => v.pivote)).toEqual([4, 9, 5]);
    expect(c.vueltas[0]!.menores).toEqual([2, 1]);
    expect(c.vueltas[1]!.k).toBe(1);
    expect(c.respuesta).toBe(5);
  });

  test("three parts end all equal values in one round; two do not", () => {
    const iguales = [5, 5, 5, 5];
    expect(quickselect(iguales, 4, reglaFija("primero")).vueltas.length).toBe(
      1,
    );
    const dos = quickselectEnDos(iguales, 4, reglaFija("primero"));
    expect(dos.vueltas.length).toBe(4);
    expect(dos.respuesta).toBe(5);
  });
});

describe("the adversary", () => {
  test("builds a quadratic input against each cheap fixed rule", () => {
    for (const regla of REGLAS)
      for (const n of [2, 3, 12, 40]) {
        const { entrada } = construirAdversario(n, regla);
        expect([...entrada].sort((x, y) => x - y)).toEqual(ascendente(n));
        const c = quickselect(entrada, n, reglaFija(regla));
        expect(c.comparaciones).toBe(n2(n));
      }
  });

  test("the median of three only halves the rounds: still n²/4", () => {
    const n = 40;
    const { entrada } = construirAdversario(n, "mediana3");
    const c = quickselect(entrada, n, reglaFija("mediana3"));
    expect(c.vueltas.length).toBeLessThanOrEqual(n / 2 + 1);
    expect(c.comparaciones).toBeGreaterThanOrEqual((n * n) / 4 - n);
  });

  test("a known seed is as weak as a fixed rule, and another seed saves it", () => {
    const n = 16;
    const { entrada } = construirAdversario(n, { semilla: 7 });
    const misma = quickselect(entrada, n, alAzar(7));
    expect(misma.comparaciones).toBe(n2(n));
    expect(quickselect(entrada, n, alAzar(8)).comparaciones).toBeLessThan(
      n2(n),
    );
  });
});

describe("the ladder of rounds", () => {
  test("each row costs what was compared, and the input fills as it runs", () => {
    const pasos = trazarReglas(12, "medio");
    const fin = pasos.at(-1)!;
    expect(fin.cinta.every((v) => v !== null)).toBe(true);
    expect(pasos[1]!.cinta.filter((v) => v !== null).length).toBe(0);
    expect(fin.filas.reduce((s, f) => s + f.costo, 0)).toBe(n2(12));
  });

  test("rows close in on the answer and every step keeps its total", () => {
    for (const pasos of [
      trazarPrimero([3, 8, 1, 9], 2),
      trazarAzar(16, 3),
      trazarBuena(16, 8, 3),
      trazarSemilla(16, 7, false),
      trazarSemilla(16, 7, true),
    ])
      for (const p of pasos)
        for (const f of p.filas) {
          expect(f.lo).toBeLessThanOrEqual(f.hi);
          expect(f.hi).toBeLessThan(p.rangos);
          if (p.objetivo !== undefined) {
            expect(p.objetivo).toBeGreaterThanOrEqual(f.lo);
            expect(p.objetivo).toBeLessThanOrEqual(f.hi);
          }
        }
  });

  test("a question never shows the row it asks about", () => {
    for (const pasos of [
      trazarPrimero(ascendente(8), 8),
      trazarBuena(16, 8, 3),
    ])
      pasos.forEach((p, i) => {
        if (!p.pregunta) return;
        expect(p.pregunta.opciones).toContain(p.pregunta.respuesta);
        expect(p.filas.length).toBeLessThanOrEqual(
          pasos[i + 1]!.filas.length - 1,
        );
      });
  });

  test("a good pivot always leaves at most three quarters", () => {
    for (let s = 1; s < 200; s += 1) {
      const c = quickselect(ascendente(64), 1 + (s % 64), alAzar(s));
      for (const [i, v] of c.vueltas.entries()) {
        const m = v.valores.length;
        const r = v.menores.length;
        const siguiente = c.vueltas[i + 1]?.valores.length ?? 0;
        if (r >= m / 4 && r < (3 * m) / 4)
          expect(siguiente).toBeLessThanOrEqual((3 * m) / 4);
      }
    }
  });

  test("the bound adds up to 8n", () => {
    const pasos = trazarCota(1000);
    const fin = pasos.at(-1)!;
    const suma = fin.filas.reduce((s, f) => s + f.costo, 0);
    expect(suma).toBeLessThan(8000);
    expect(suma).toBeGreaterThan(7500);
  });
});

describe("Las Vegas step by step", () => {
  test("pieces are conserved on every step and the end answers right", () => {
    for (const s of [1, 2, 3, EJEMPLO_SEMILLA]) {
      const pasos = trazarVegas(EJEMPLO, EJEMPLO_K, s, "tres");
      for (const p of pasos) {
        expect(p.piezas.length).toBe(EJEMPLO.length);
        expect(new Set(p.piezas.map((x) => x.id)).size).toBe(EJEMPLO.length);
      }
      expect(pasos.at(-1)!.respuesta).toBe(5);
    }
  });

  test("the question of a round waits before the pieces are chosen", () => {
    const pasos = trazarVegas(EJEMPLO, EJEMPLO_K, EJEMPLO_SEMILLA, "tres");
    const p = pasos.find((x) => x.pregunta)!;
    expect(p.fase).toBe("decide");
    expect(p.lado).toBeUndefined();
    expect(p.pregunta!.respuesta).toBe("mayores");
  });

  test("other coins change the rounds, never the answer", () => {
    const pasos = trazarCarriles(EJEMPLO, EJEMPLO_K, 1);
    const carriles = pasos.at(-1)!.carriles;
    expect(carriles.length).toBe(8);
    expect(new Set(carriles.map((c) => c.respuesta))).toEqual(new Set([5]));
    expect(new Set(carriles.map((c) => c.comparaciones)).size).toBeGreaterThan(
      1,
    );
  });
});

describe("the measured distributions", () => {
  test("a histogram keeps every run, and the last bucket catches the rest", () => {
    const cubetas = cubetear([0, 0.4, 1, 2.5, 99], {
      desde: 0,
      ancho: 1,
      cuantas: 3,
    });
    expect(cubetas).toEqual([2, 1, 2]);
  });

  test("the same seed measures the same run", () => {
    const a = ascendente(200);
    expect(medirQuickselect(a, 100, 9, 50)).toEqual(
      medirQuickselect(a, 100, 9, 50),
    );
    expect(medirQuickselect(a, 100, 9, 50)).not.toEqual(
      medirQuickselect(a, 100, 10, 50),
    );
  });

  test("coin tosses average 2, and the steps fill up to a thousand runs", () => {
    const pasos = pasosMoneda(SEMILLA_INICIAL);
    const fin = pasos.at(-1)!;
    expect(fin.corridas).toBe(1000);
    const media = fin.valores.reduce((s, v) => s + v, 0) / fin.valores.length;
    expect(Math.abs(media - 2)).toBeLessThan(0.2);
    expect(fin.paneles[0]!.cubetas.reduce((s, v) => s + v, 0)).toBe(1000);
  });

  test("the median of a thousand stays well under the bound of 8n", () => {
    const fin = pasosCosto(1000, 500, SEMILLA_INICIAL).at(-1)!;
    const media = fin.valores.reduce((s, v) => s + v, 0) / 1000;
    expect(media).toBeLessThan(8000);
    expect(media).toBeGreaterThan(2000);
    expect(Math.max(...fin.valores)).toBeLessThan(499_500);
  });

  test("Markov is true on what was measured, and a loose bound", () => {
    const fin = pasosCola(1000, 500, SEMILLA_INICIAL).at(-1)!;
    const media = fin.valores.reduce((s, v) => s + v, 0) / 1000;
    for (const c of [1.5, 2, 3, 4]) {
      expect(fraccionCola(fin.valores, c * media)).toBeLessThanOrEqual(1 / c);
    }
    expect(fraccionCola(fin.valores, 3 * media)).toBeLessThan(0.05);
  });

  test("the fixed rule collapses on the sorted input; the coin does not care", () => {
    const orden = pasosEntradas("ordenado", 3).at(-1)!;
    const mezcla = pasosEntradas("barajado", 3).at(-1)!;
    const [fijoOrden, azarOrden] = orden.paneles;
    const [fijoMezcla] = mezcla.paneles;
    expect(fijoOrden!.cubetas.at(-1)).toBe(1000);
    expect(fijoMezcla!.cubetas.at(-1)!).toBeLessThan(100);
    expect(azarOrden!.cubetas.at(-1)!).toBeLessThan(100);
  });

  test("Las Vegas always answers and varies; Monte Carlo is fixed and fails", () => {
    const fin = pasosDuelo(3, SEMILLA_INICIAL).at(-1)!;
    const [vegas, monte] = fin.paneles;
    expect(vegas!.aciertos).toBe(1000);
    expect(vegas!.cubetas.filter((c) => c > 0).length).toBeGreaterThan(4);
    expect(monte!.cubetas.filter((c) => c > 0).length).toBe(1);
    expect(monte!.aciertos).toBeLessThan(1000);
    expect(Math.abs(1000 - monte!.aciertos! - 125)).toBeLessThan(60);
  });

  test("rounds escape at one half each, and a right C is never caught", () => {
    const una = pasosRondas("una", SEMILLA_INICIAL).at(-1)!;
    expect(Math.abs(fraccionCola(una.valores, 2) - 0.25)).toBeLessThan(0.06);
    const dos = pasosRondas("dos", SEMILLA_INICIAL).at(-1)!;
    expect(fraccionCola(dos.valores, 2)).toBeLessThan(0.15);
    const bien = pasosRondas("bien", SEMILLA_INICIAL).at(-1)!;
    expect(fraccionCola(bien.valores, 30)).toBe(1);
  });

  test("a shuffle at run time equals the coin; a fixed shuffle does not", () => {
    const viva = pasosMezcla("ejecutar", SEMILLA_INICIAL).at(-1)!;
    const fija = pasosMezcla("fija", SEMILLA_INICIAL).at(-1)!;
    expect(viva.paneles[1]!.cubetas.at(-1)!).toBeLessThan(100);
    expect(fija.paneles[1]!.cubetas.at(-1)).toBe(1000);
  });
});

describe("Freivalds", () => {
  const D = (r: number[]) => rondaFreivalds(A_EJEMPLO, B_EJEMPLO, C_EJEMPLO, r);

  test("the table of the class", () => {
    expect(multiplicar(A_EJEMPLO, B_EJEMPLO).m).toEqual([
      [19, 22],
      [43, 50],
    ]);
    expect(D([0, 0]).fila).toBeNull();
    expect(D([1, 0]).izq).toEqual([19, 43]);
    expect(D([1, 0]).fila).toBeNull();
    expect(D([0, 1]).der).toEqual([22, 51]);
    expect(D([0, 1]).fila).toBe(1);
    expect(D([1, 1]).izq).toEqual([41, 93]);
    expect(D([1, 1]).der).toEqual([41, 94]);
  });

  test("never computes A × B: 3n² products a round against n³", () => {
    const r = [1, 0];
    expect(porVector(A_EJEMPLO, r).productos).toBe(4);
    expect(D(r).productos).toBe(12);
    expect(multiplicar(A_EJEMPLO, B_EJEMPLO).productos).toBe(8);
  });

  test("the walk of a round stops at the first proof", () => {
    const pasos = trazarRonda(A_EJEMPLO, B_EJEMPLO, C_EJEMPLO, 3, 8);
    const fin = pasos.at(-1)!;
    expect(fin.veredicto).toBe("falso");
    const bien = trazarRonda(
      A_EJEMPLO,
      B_EJEMPLO,
      multiplicar(A_EJEMPLO, B_EJEMPLO).m,
      3,
      3,
    );
    expect(bien.at(-1)!.veredicto).toBe("verdadero");
    expect(bien.at(-1)!.ronda).toBe(3);
  });

  test("all four vectors, two of them catch the 51", () => {
    expect(todosLosVectores(2).length).toBe(4);
    const pasos = trazarVectores(A_EJEMPLO, B_EJEMPLO, C_EJEMPLO);
    const fin = pasos.at(-1)!;
    expect(fin.lista.filter((f) => f.fila !== null).length).toBe(2);
  });

  test("in each pair of vectors at least one detects", () => {
    const A = [
      [1, 2, 0],
      [3, 4, 1],
      [0, 1, 2],
    ];
    const B = [
      [5, 6, 1],
      [7, 8, 0],
      [2, 0, 3],
    ];
    const C = multiplicar(A, B).m.map((f) => [...f]);
    C[1]![2]! += 4;
    C[1]![0]! -= 4;
    const fin = trazarDomino(A, B, C).at(-1)!;
    expect(fin.pares.length).toBe(4);
    for (const p of fin.pares) {
      expect(p.conCero !== 0 || p.conUno !== 0).toBe(true);
      expect(p.conUno - p.conCero).toBe(fin.celda!.d);
    }
    const bien = trazarDomino(A, B, multiplicar(A, B).m);
    expect(bien.at(-1)!.celda).toBeUndefined();
  });

  test("a C built against a fixed vector passes it, and only it", () => {
    const C = conTrampa(multiplicar(A_EJEMPLO, B_EJEMPLO).m, 0, 0);
    expect(rondaFreivalds(A_EJEMPLO, B_EJEMPLO, C, [1, 1]).fila).toBeNull();
    const pasos = trazarFijo(A_EJEMPLO, B_EJEMPLO, C);
    const fin = pasos.at(-1)!;
    expect(fin.lista.some((f) => f.fila !== null)).toBe(true);
  });

  test("the chart of costs is counted, not drawn", () => {
    const fin = pasosCostoFreivalds(4).at(-1)!;
    const [producto, comprobar] = fin.series;
    fin.marcas.forEach((n, i) => {
      expect(producto!.valores[i]).toBe(Number(n) ** 3);
      expect(comprobar!.valores[i]).toBe(4 * 3 * Number(n) ** 2);
    });
  });

  test("reads matrices and refuses the wrong shapes", () => {
    expect(leerMatrices("1 2; 3 4 | 5 6; 7 8")).toEqual({
      ok: true,
      A: A_EJEMPLO.map((f) => [...f]),
      B: B_EJEMPLO.map((f) => [...f]),
    });
    expect(leerMatrices("1 2; 3").ok).toBe(false);
    expect(leerMatrices("1 2; 3 | 5 6; 7 8").ok).toBe(false);
    expect(leerMatrices("1 2; 3 x | 5 6; 7 8").ok).toBe(false);
  });
});
