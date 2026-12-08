import { describe, expect, test } from "bun:test";
import { leerAristas, type Grafo } from "./alg-grafo";
import {
  RED,
  coberturaDoble,
  coberturaOptima,
  coberturaVoraz,
  coincideEmparejamiento,
  comparten,
  esCobertura,
  familiaTrampa,
  garantia,
  medirTrampa,
  numero,
  optimoBipartito,
  repartirTareas,
  repartoOptimo,
  trazarCotas,
  trazarDoble,
  trazarPruebaCobertura,
  trazarPruebaReparto,
  trazarRepartir,
  trazarTecho,
  trazarTodos,
  trazarTrampa,
  trazarVoraz,
} from "./aproximacion";

const grafo = (texto: string): Grafo => {
  const l = leerAristas(texto, { pesos: "no" });
  if (!l.ok) throw new Error(l.error);
  return l.grafo;
};
const red = grafo(RED);

function azar(semilla: number): Grafo {
  let x = semilla;
  const dado = (n: number) => {
    x = (x * 48271) % 2147483647;
    return x % n;
  };
  const n = 3 + dado(6);
  const vistas = new Set<string>();
  const trozos: string[] = [];
  for (let k = 0; k < 3 + dado(9); k += 1) {
    const [u, v] = [dado(n), dado(n)];
    if (u === v || vistas.has(`${u}-${v}`) || vistas.has(`${v}-${u}`)) continue;
    vistas.add(`${u}-${v}`);
    trozos.push(`${u}-${v}`);
  }
  return grafo(trozos.length ? trozos.join(", ") : "0-1");
}

describe("la red del texto", () => {
  test("la cobertura doble da 6, con las tres aristas marcadas", () => {
    const { C, M } = coberturaDoble(red);
    expect(C).toEqual(["a", "b", "c", "d", "e", "f"]);
    expect(M.map((x) => `${x.a}-${x.b}`)).toEqual(["a-b", "c-d", "e-f"]);
  });

  test("el óptimo es 3, {a, d, f}, probando de verdad", () => {
    const o = coberturaOptima(red);
    expect(o.vertices).toEqual(["a", "d", "f"]);
    expect(o.total).toBe(64);
    expect(o.probados).toBe(31);
    expect(esCobertura(red, o.vertices)).toBe(true);
  });

  test("la voraz elige c, b y e", () => {
    expect(coberturaVoraz(red)).toEqual(["c", "b", "e"]);
  });

  test("con otro orden la doble devuelve 4", () => {
    const { C } = coberturaDoble(grafo("a-c, d-e, a-b, b-d, c-d, e-f, c-f"));
    expect(C.length).toBe(4);
  });
});

describe("la garantía de la cobertura", () => {
  test("en todo grafo: válida, emparejamiento, y |C| ≤ 2 × OPT", () => {
    for (let s = 1; s <= 300; s += 1) {
      const g = azar(s);
      const { C, M } = coberturaDoble(g);
      const opt = coberturaOptima(g).vertices.length;
      expect(esCobertura(g, C)).toBe(true);
      expect(coincideEmparejamiento(M)).toBe(true);
      expect(C.length).toBe(2 * M.length);
      expect(M.length).toBeLessThanOrEqual(opt);
      expect(C.length).toBeLessThanOrEqual(2 * opt);
      expect(esCobertura(g, coberturaVoraz(g))).toBe(true);
    }
  });

  test("un óptimo más pequeño no existe", () => {
    const g = grafo("a-b, b-c, c-a, c-d");
    expect(coberturaOptima(g).vertices.length).toBe(2);
    expect(esCobertura(g, ["c"])).toBe(false);
  });

  test("comparten mira los dos extremos", () => {
    expect(comparten({ a: "a", b: "b" }, { a: "b", b: "c" })).toBe(true);
    expect(comparten({ a: "a", b: "b" }, { a: "c", b: "d" })).toBe(false);
  });
});

describe("los pasos de la red", () => {
  test("el recorrido de todos prueba 31 de 64 y dobla", () => {
    const pasos = trazarTodos(red);
    const hallado = pasos.find((p) => p.hallada)!;
    expect(hallado.probados).toBe(31);
    expect(hallado.total).toBe(64);
    expect(pasos.some((p) => p.pregunta)).toBe(true);
    const ultimo = pasos.at(-1)!;
    expect(ultimo.n).toBe(300);
    expect(ultimo.cifras).toBe((2n ** 300n).toString().length);
    expect(ultimo.cifras).toBe(91);
    expect(pasos.some((p) => p.n === 30 && p.cifras === 10)).toBe(true);
  });

  test("el paso que pregunta no ha cambiado todavía nada", () => {
    const pasos = trazarDoble(red);
    expect(pasos.filter((p) => p.pregunta).length).toBe(2);
    pasos.forEach((p, k) => {
      if (!p.pregunta) return;
      const sigue = pasos[k + 1]!;
      expect(p.pregunta.opciones).toContain(p.pregunta.respuesta);
      expect(sigue.arista).toEqual(p.arista);
      expect(p.C.length <= sigue.C.length).toBe(true);
    });
  });

  test("el trazado acaba como el algoritmo", () => {
    for (const texto of [RED, "a-b, b-c, a-c", "c-a, c-b, c-d, c-e"]) {
      const g = grafo(texto);
      const fin = trazarDoble(g).at(-1)!;
      const { C, M } = coberturaDoble(g);
      expect([...fin.C].sort()).toEqual(C);
      expect(fin.M).toEqual(M);
      expect(fin.optimo).toEqual(coberturaOptima(g).vertices);
    }
  });

  test("la prueba sube la cota de una en una hasta |M|", () => {
    const pasos = trazarPruebaCobertura(red);
    const cotas = pasos.flatMap((p) => (p.fase === "obliga" ? [p.cota] : []));
    expect(cotas).toEqual([1, 2, 3]);
    expect(pasos.at(-1)!.texto).toContain("2");
  });

  test("en la prueba cada arista de M la paga un vértice distinto", () => {
    for (let s = 1; s <= 80; s += 1) {
      const pasos = trazarPruebaCobertura(azar(s));
      const focos = pasos.flatMap((p) =>
        p.fase === "obliga" ? [p.foco!] : [],
      );
      expect(new Set(focos).size).toBe(focos.length);
    }
  });

  test("la voraz pone grados reales y acaba comparada", () => {
    const pasos = trazarVoraz(red);
    expect(pasos[0]!.grados).toEqual({ a: 2, b: 2, c: 3, d: 3, e: 2, f: 2 });
    const fin = pasos.at(-1)!;
    expect(fin.C).toEqual(["c", "b", "e"]);
    expect(fin.doble).toBe(6);
    expect(fin.optimo?.length).toBe(3);
  });
});

describe("la familia que rompe la voraz", () => {
  test("k = 6 tiene los grupos del texto y da 8 frente a 6", () => {
    const f = familiaTrampa(6);
    expect(f.izquierda.length).toBe(6);
    expect(f.derecha.map((d) => d.grado)).toEqual([6, 5, 4, 3, 3, 2, 2, 2]);
    const voraz = coberturaVoraz(f.grafo);
    expect(voraz.length).toBe(8);
    expect(voraz.every((v) => v.startsWith("R"))).toBe(true);
    expect(optimoBipartito(f)).toBe(6);
  });

  test("König coincide con la búsqueda exacta", () => {
    for (const k of [2, 3, 4, 5, 6])
      expect(optimoBipartito(familiaTrampa(k))).toBe(
        coberturaOptima(familiaTrampa(k).grafo).vertices.length,
      );
  });

  test("el paso a paso elige siempre a la derecha", () => {
    const pasos = trazarTrampa(6);
    const fin = pasos.at(-1)!;
    expect(fin.elegidos.length).toBe(8);
    expect(fin.cubiertas).toBe(fin.total);
    expect(fin.opt).toBe(6);
    expect(pasos.some((p) => p.pregunta)).toBe(true);
  });

  test("la razón medida sube, cruza 2 y la doble no", () => {
    const m = medirTrampa([6, 12, 24, 48, 96, 128]);
    for (let k = 1; k < m.length; k += 1)
      expect(m[k]!.razon).toBeGreaterThanOrEqual(m[k - 1]!.razon);
    expect(m.at(-1)!.razon).toBeGreaterThan(2);
    for (const f of m) {
      expect(f.opt).toBe(f.k);
      expect(f.doble / f.opt).toBeLessThanOrEqual(2);
    }
  });

  test("la derecha se acerca a la suma del texto", () => {
    const [f] = medirTrampa([128]);
    expect(f!.voraz).toBeLessThanOrEqual(f!.suma);
    expect(f!.voraz / f!.suma).toBeGreaterThan(0.7);
  });

  test("el techo deja crecer la gráfica y pregunta antes de cruzar", () => {
    const pasos = trazarTecho(128);
    expect(pasos.at(-1)!.hasta).toBe(pasos.at(-1)!.filas.length);
    const k = pasos.findIndex((p) => p.pregunta);
    expect(k).toBeGreaterThan(0);
    const antes = pasos[k]!;
    expect(antes.filas[antes.hasta - 1]!.razon).toBeLessThanOrEqual(2);
  });
});

describe("repartir trabajo", () => {
  const tareas = [1, 1, 1, 1, 1, 1, 4];

  test("la regla da las cargas del texto", () => {
    const { reparto, cargas } = repartirTareas(tareas, 3);
    expect(reparto).toEqual([0, 1, 2, 0, 1, 2, 0]);
    expect(cargas).toEqual([6, 2, 2]);
  });

  test("el óptimo es 4 y deja la grande sola", () => {
    const o = repartoOptimo(tareas, 3);
    expect(o.makespan).toBe(4);
    const sola = o.reparto[6]!;
    expect(o.reparto.filter((s) => s === sola).length).toBe(1);
  });

  test("el óptimo coincide con probarlo todo", () => {
    const fuerza = (ts: number[], m: number) => {
      let mejor = Infinity;
      const cargas = new Array<number>(m).fill(0);
      const rec = (i: number) => {
        if (i === ts.length) {
          mejor = Math.min(mejor, Math.max(...cargas));
          return;
        }
        for (let s = 0; s < m; s += 1) {
          cargas[s]! += ts[i]!;
          rec(i + 1);
          cargas[s]! -= ts[i]!;
        }
      };
      rec(0);
      return mejor;
    };
    let x = 7;
    for (let vuelta = 0; vuelta < 80; vuelta += 1) {
      const ts = Array.from({ length: 2 + (vuelta % 6) }, () => {
        x = (x * 48271) % 2147483647;
        return 1 + (x % 9);
      });
      const m = 2 + (vuelta % 3);
      const o = repartoOptimo(ts, m);
      expect(o.makespan).toBe(fuerza(ts, m));
      expect(o.reparto.length).toBe(ts.length);
      const hecho = repartirTareas(ts, m);
      const mk = Math.max(...hecho.cargas);
      expect(mk).toBeLessThanOrEqual(garantia(m) * o.makespan + 1e-9);
      expect(o.makespan).toBeGreaterThanOrEqual(Math.max(...ts));
      expect(o.makespan * m).toBeGreaterThanOrEqual(
        ts.reduce((s, t) => s + t, 0),
      );
    }
  });

  test("la garantía se alcanza justo con seis unos y un 3", () => {
    const mk = Math.max(...repartirTareas([1, 1, 1, 1, 1, 1, 3], 3).cargas);
    expect(mk / repartoOptimo([1, 1, 1, 1, 1, 1, 3], 3).makespan).toBeCloseTo(
      garantia(3),
    );
  });

  test("los pasos colocan las tareas una a una y acaban en el óptimo", () => {
    const pasos = trazarRepartir(tareas, 3);
    const fin = pasos.find((p) => p.fase === "fin")!;
    expect(fin.cargas).toEqual([6, 2, 2]);
    const ultimo = pasos.at(-1)!;
    expect(ultimo.fase).toBe("optimo");
    expect(Math.max(...ultimo.cargas)).toBe(4);
    expect(ultimo.texto).toContain("1,5");
    expect(pasos.some((p) => p.pregunta)).toBe(true);
  });

  test("las cotas salen del texto", () => {
    const pasos = trazarCotas(tareas, 3);
    expect(pasos.find((p) => p.fase === "larga")!.nivel).toBe(4);
    expect(pasos.find((p) => p.fase === "promedio")!.nivel).toBeCloseTo(10 / 3);
    const q = pasos.find((p) => p.pregunta)!;
    expect(q.pregunta!.respuesta).toContain("4");
  });

  test("con las dos cotas iguales no hay nada que preguntar", () => {
    expect(trazarCotas([3, 3], 2).some((p) => p.pregunta)).toBe(false);
  });

  test("la prueba mira el momento en que llegó la última tarea", () => {
    const pasos = trazarPruebaReparto(tareas, 3);
    const mira = pasos.find((p) => p.pregunta)!;
    expect(mira.colocadas).toBe(6);
    expect(mira.nivel).toBe(2);
    expect(Math.min(...mira.cargas)).toBe(2);
    expect(mira.marcada).toBe(6);
  });

  test("L ≤ (suma − t) / m en cualquier lista", () => {
    let x = 11;
    for (let vuelta = 0; vuelta < 120; vuelta += 1) {
      const ts = Array.from({ length: 2 + (vuelta % 9) }, () => {
        x = (x * 48271) % 2147483647;
        return 1 + (x % 20);
      });
      const m = 2 + (vuelta % 3);
      const p = trazarPruebaReparto(ts, m).find((q) => q.fase === "momento")!;
      const t = ts[p.marcada!]!;
      const suma = ts.reduce((s, v) => s + v, 0);
      expect(p.nivel!).toBeLessThanOrEqual((suma - t) / m + 1e-9);
      expect(Math.min(...p.cargas)).toBe(p.nivel!);
    }
  });

  test("garantia y numero se escriben como el texto", () => {
    expect(garantia(3)).toBeCloseTo(5 / 3);
    expect(numero(1.5)).toBe("1,5");
    expect(numero(10 / 3)).toBe("3,33");
    expect(numero(2)).toBe("2");
  });
});
