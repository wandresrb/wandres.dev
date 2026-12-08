import { describe, expect, it } from "bun:test";
import {
  ArrayConHuecos,
  IndiceRecta,
  IndiceTramos,
  ajustarExtremos,
  ajustarMinimax,
  ajustarMinimos,
  binaria,
  bloquesPosibles,
  consultar,
  contarArbol,
  evaluar,
  insertar,
  medir,
  predecir,
  resumirBloques,
  tramar,
} from "./indices-aprendidos";
import {
  FORMAS,
  TAMANOS,
  barrer,
  correr,
  envejecer,
  estimar,
  generar,
  lineasTocadas,
} from "./indices-aprendidos-medidas";

const LIMPIAS = [10, 20, 30, 41, 50, 60, 70, 80];
const SUCIAS = [12, 19, 33, 41, 58, 62, 80, 96];

describe("ajustes", () => {
  it("la recta por los extremos pasa por el primero y el último", () => {
    const r = ajustarExtremos(SUCIAS);
    expect(r.a).toBeCloseTo(7 / 84, 10);
    expect(r.b).toBeCloseTo(-1, 10);
    expect(evaluar(r, 12)).toBeCloseTo(0, 10);
    expect(evaluar(r, 96)).toBeCloseTo(7, 10);
  });

  it("mínimos cuadrados clava unos datos perfectamente lineales", () => {
    const r = ajustarMinimos([10, 20, 30, 40, 50]);
    expect(r.a).toBeCloseTo(0.1, 10);
    expect(r.b).toBeCloseTo(-1, 10);
  });

  it("mínimos cuadrados minimiza la suma de cuadrados frente a sus vecinas", () => {
    const suma = (a: number, b: number) =>
      SUCIAS.reduce((s, k, i) => s + (a * k + b - i) ** 2, 0);
    const r = ajustarMinimos(SUCIAS);
    const base = suma(r.a, r.b);
    for (const [da, db] of [
      [0.001, 0],
      [-0.001, 0],
      [0, 0.01],
      [0, -0.01],
    ] as const)
      expect(suma(r.a + da, r.b + db)).toBeGreaterThan(base);
  });

  it("minimax nunca tiene mayor peor distancia que las otras dos", () => {
    const radio = (r: { a: number; b: number }, c: readonly number[]) =>
      Math.max(...c.map((k, i) => Math.abs(evaluar(r, k) - i)));
    for (const c of [
      SUCIAS,
      LIMPIAS,
      [1, 2, 3, 4, 5, 6, 7, 1000],
      generar("exponencial", 40),
    ]) {
      const m = radio(ajustarMinimax(c), c);
      expect(m).toBeLessThanOrEqual(radio(ajustarMinimos(c), c) + 1e-6);
      expect(m).toBeLessThanOrEqual(radio(ajustarExtremos(c), c) + 1e-6);
    }
  });

  it("con una clave no hay pendiente", () => {
    expect(ajustarMinimos([5])).toEqual({ a: 0, b: 0 });
    expect(ajustarExtremos([5])).toEqual({ a: 0, b: 0 });
  });
});

describe("error máximo", () => {
  it("reproduce la tabla del ejemplo sucio", () => {
    const r = ajustarExtremos(SUCIAS);
    const m = medir(SUCIAS, r);
    expect(m.difs).toEqual([0, 0, 0, -1, 0, -1, 0, 0]);
    expect(m.e).toBe(1);
    expect(m.peor).toBe(3);
  });

  it("toda clave cae dentro de p ± e, sea cual sea la recta", () => {
    const malas = [
      { a: 0, b: 0 },
      { a: 1, b: -50 },
      { a: -0.1, b: 9 },
      ajustarMinimos(SUCIAS),
    ];
    for (const r of malas) {
      const { e } = medir(SUCIAS, r);
      SUCIAS.forEach((k, i) => {
        const p = predecir(r, k, SUCIAS.length);
        expect(Math.abs(p - i)).toBeLessThanOrEqual(e);
      });
    }
  });

  it("predecir no sale nunca del array", () => {
    const r = { a: 10, b: 0 };
    expect(predecir(r, 1000, 8)).toBe(7);
    expect(predecir(r, -1000, 8)).toBe(0);
  });
});

describe("consultar", () => {
  const r = ajustarExtremos(SUCIAS);
  const { e } = medir(SUCIAS, r);

  it("busca 62 como en el ejemplo: mira la 4 y la 5", () => {
    const c = consultar(SUCIAS, r, e, 62);
    expect(c.p).toBe(4);
    expect([c.lo, c.hi]).toEqual([3, 5]);
    expect(c.miradas.map((m) => m.pos)).toEqual([4, 5]);
    expect(c.pos).toBe(5);
  });

  it("dice que 50 no está tras mirar la 3 y la 4", () => {
    const c = consultar(SUCIAS, r, e, 50);
    expect(c.p).toBe(3);
    expect([c.lo, c.hi]).toEqual([2, 4]);
    expect(c.miradas.map((m) => m.pos)).toEqual([3, 4]);
    expect(c.pos).toBeNull();
  });

  it("recorta la ventana a los bordes del array", () => {
    const c = consultar(SUCIAS, r, 3, 12);
    expect(c.lo).toBe(0);
    const d = consultar(SUCIAS, r, 3, 96);
    expect(d.hi).toBe(7);
  });

  it("encuentra toda clave y ninguna ausente, con una recta pésima", () => {
    const peor = { a: 0, b: 0 };
    const { e: grande } = medir(SUCIAS, peor);
    expect(grande).toBe(7);
    for (const k of SUCIAS)
      expect(consultar(SUCIAS, peor, grande, k).pos).toBe(SUCIAS.indexOf(k));
    expect(consultar(SUCIAS, peor, grande, 50).pos).toBeNull();
  });

  it("binaria en 8 claves mira hasta 4 veces", () => {
    const peor = Math.max(
      ...[...SUCIAS, 13, 97, 5].map((x) => binaria(SUCIAS, x).miradas.length),
    );
    expect(peor).toBe(4);
  });

  it("el ejemplo limpio tiene error 0 con pendiente 0,1 y corte −1", () => {
    const m = medir(LIMPIAS, { a: 0.1, b: -1 });
    expect(m.e).toBe(0);
  });

  it("el índice entero cuesta tres números", () => {
    expect(new IndiceRecta(SUCIAS).bytes).toBe(24);
  });
});

describe("tramos", () => {
  it("parte el ejemplo en dos rectas exactas", () => {
    const claves = [1, 2, 3, 4, 5, 6, 7, 1000, 1001, 1002];
    const t = tramar(claves, 0);
    expect(t.map((x) => [x.desde, x.hasta])).toEqual([
      [0, 6],
      [7, 9],
    ]);
  });

  it("respeta el error fijado en todos los tramos y todas las formas", () => {
    for (const { valor } of FORMAS) {
      const claves = generar(valor, 3000);
      for (const eps of [0, 1, 8, 32]) {
        const indice = new IndiceTramos(claves, eps);
        expect(indice.tramos[0]!.desde).toBe(0);
        expect(indice.tramos.at(-1)!.hasta).toBe(claves.length - 1);
        for (const t of indice.tramos)
          for (let i = t.desde; i <= t.hasta; i++) {
            const p = Math.round(evaluar(t.recta, claves[i]!));
            expect(Math.abs(p - i)).toBeLessThanOrEqual(eps);
          }
      }
    }
  });

  it("cada tramo empieza donde acaba el anterior", () => {
    const t = tramar(generar("escalones", 2000), 4);
    for (let i = 1; i < t.length; i++)
      expect(t[i]!.desde).toBe(t[i - 1]!.hasta + 1);
  });

  it("encuentra toda clave por tramos y rechaza las ausentes", () => {
    const claves = generar("hueco", 2000);
    const indice = new IndiceTramos(claves, 4);
    claves.forEach((k, i) => expect(indice.buscar(k).pos).toBe(i));
    const presentes = new Set(claves);
    for (let x = claves[0]!; x < claves[0]! + 500; x++)
      if (!presentes.has(x)) expect(indice.buscar(x).pos).toBeNull();
  });

  it("más error permitido nunca da más tramos", () => {
    const claves = generar("exponencial", 2000);
    const n = (eps: number) => tramar(claves, eps).length;
    expect(n(1)).toBeGreaterThanOrEqual(n(8));
    expect(n(8)).toBeGreaterThanOrEqual(n(64));
  });
});

describe("generar", () => {
  it("da claves enteras estrictamente crecientes y repetibles", () => {
    for (const { valor } of FORMAS) {
      const c = generar(valor, 500);
      expect(c).toEqual(generar(valor, 500));
      expect(c).toHaveLength(500);
      for (let i = 1; i < c.length; i++) {
        expect(c[i]!).toBeGreaterThan(c[i - 1]!);
        expect(Number.isSafeInteger(c[i]!)).toBe(true);
      }
    }
  });

  it("no hace falta mirar: cada forma da un error distinto a la uniforme", () => {
    const e = (f: (typeof FORMAS)[number]["valor"]) =>
      new IndiceRecta(generar(f, 1000)).e;
    expect(e("uniforme")).toBeLessThan(e("escalones"));
    expect(e("uniforme")).toBeLessThan(e("exponencial"));
    expect(e("uniforme")).toBeLessThan(e("hueco"));
  });
});

describe("medidas", () => {
  it("la recta gana en uniforme y pierde su ventaja en exponencial", () => {
    const u = correr("uniforme", 10_000);
    const x = correr("exponencial", 10_000);
    expect(u.recta.media).toBeLessThan(u.binaria.media);
    expect(x.recta.media).toBeGreaterThanOrEqual(u.recta.media);
  });

  it("los tramos sostienen la ventaja donde la recta sola la pierde", () => {
    const x = correr("exponencial", 100_000);
    expect(x.porTramos.media).toBeLessThan(x.recta.media);
    expect(x.e).toBeGreaterThan(1000);
  });

  it("cuenta los bytes de cada índice", () => {
    const u = correr("uniforme", 10_000);
    expect(u.bytes.binaria).toBe(0);
    expect(u.bytes.recta).toBe(24);
    expect(u.bytes.porTramos).toBe(u.tramos * 24);
    expect(u.bytes.arbol).toBeGreaterThan(u.bytes.porTramos);
  });

  it("el barrido sale con todas las formas y tamaños sin ser lento", () => {
    const inicio = performance.now();
    const b = barrer();
    expect(performance.now() - inicio).toBeLessThan(4000);
    for (const { valor } of FORMAS)
      expect(b[valor]).toHaveLength(TAMANOS.length);
  });

  it("las líneas de caché cuentan posiciones cercanas como una", () => {
    const m = (pos: number) =>
      ({ pos, valor: 0, veredicto: "igual", lo: 0, hi: 0 }) as const;
    expect(lineasTocadas([m(0), m(7), m(8)])).toBe(2);
  });
});

describe("árbol contado", () => {
  it("un millón de claves con 100 hijos guarda unas diez mil copias", () => {
    const a = contarArbol(1_000_000, 100);
    expect(a.niveles).toBe(2);
    expect(a.copias).toBeGreaterThan(9_900);
    expect(a.copias).toBeLessThan(10_100);
  });

  it("mil millones bajan por 5 niveles y unos diez millones de claves", () => {
    const e = estimar(1_000_000_000);
    expect(e.nivelesArbol).toBe(5);
    expect(e.copiasArbol).toBeGreaterThan(9_900_000);
    expect(e.copiasArbol).toBeLessThan(10_200_000);
  });
});

describe("inserciones", () => {
  it("insertar 15 mueve las tres claves de después y rompe el error 0", () => {
    const antes = [10, 20, 30, 40];
    const indice = new IndiceRecta(antes);
    expect(indice.e).toBe(0);
    const { claves, movidas, pos } = insertar(antes, 15);
    expect(claves).toEqual([10, 15, 20, 30, 40]);
    expect(movidas).toBe(3);
    expect(pos).toBe(1);
    expect(medir(claves, indice.recta).e).toBeGreaterThan(0);
  });

  it("una clave repetida no cambia nada", () => {
    expect(insertar([1, 2], 2).movidas).toBe(0);
  });

  it("el error de una recta vieja crece al insertar sin reentrenar", () => {
    const p = envejecer(1000, [0, 100, 200, 400]);
    expect(p[0]!.e).toBe(p[0]!.guardado);
    for (let i = 1; i < p.length; i++)
      expect(p[i]!.e).toBeGreaterThan(p[i - 1]!.e);
  });

  it("con huecos se mueve hasta el hueco siguiente y se conserva el orden", () => {
    const a = new ArrayConHuecos([10, 20, 30, 40, 50, 60], 2);
    const movidas = a.insertar(15);
    expect(movidas).toBe(1);
    const llenas = a.foto.filter((v) => v !== null) as number[];
    expect(llenas).toEqual([10, 15, 20, 30, 40, 50, 60]);
  });
});

describe("bloques", () => {
  it("salta los bloques que no pueden tener la clave", () => {
    const b = resumirBloques(SUCIAS, 3);
    expect(b.map((x) => [x.menor, x.mayor])).toEqual([
      [12, 33],
      [41, 62],
      [80, 96],
    ]);
    expect(bloquesPosibles(b, 58)).toHaveLength(1);
    expect(bloquesPosibles(b, 70)).toHaveLength(0);
  });
});
