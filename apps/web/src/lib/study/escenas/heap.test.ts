import { describe, expect, test } from "bun:test";
import {
  Heap,
  alturaDe,
  esHeap,
  familia,
  leerLista,
  leerValor,
  padre,
  ultimoPadre,
  unoAUno,
} from "./heap";
import { guionHeap, type Capitulo } from "./heap-guiones";

const azar = (semilla: number) => () => {
  semilla = (semilla * 1664525 + 1013904223) % 4294967296;
  return semilla / 4294967296;
};

const CAPITULOS: Exclude<Capitulo, "libre">[] = [
  "forma",
  "nombres",
  "cuenta",
  "regla",
  "juzgar",
  "hermanos",
  "buscar",
  "push",
  "correr",
  "pop",
  "malhijo",
  "maximo",
  "encadenar",
  "construir",
  "arriba",
  "dos-caminos",
  "niveles",
  "tiempo",
];

describe("the family of a position", () => {
  test("the sums of the class", () => {
    expect(padre(6)).toBe(2);
    expect(padre(5)).toBe(2);
    expect(ultimoPadre(7)).toBe(2);
    expect(ultimoPadre(6)).toBe(2);
    const f = familia(3, 9);
    expect([f.padre, f.izquierdo, f.derecho]).toEqual([1, 7, 8]);
    expect(familia(0, 9).padre).toBeUndefined();
    expect(familia(4, 9).izquierdo).toBeUndefined();
  });
});

describe("push and pop", () => {
  test("the worked examples of the class", () => {
    const a = new Heap({ valores: [3, 6, 5, 9, 8] });
    a.push(4);
    expect(a.valores()).toEqual([3, 6, 4, 9, 8, 5]);
    const b = new Heap({ valores: [2, 5, 3, 9, 7, 6] });
    b.push(1);
    expect(b.valores()).toEqual([1, 5, 2, 9, 7, 6, 3]);
    const c = new Heap({ valores: [1, 4, 2, 6, 5, 3, 7] });
    c.pop();
    expect(c.valores()).toEqual([2, 4, 3, 6, 5, 7]);
    expect(c.fuera.map((p) => p.valor)).toEqual([1]);
    const d = new Heap({ valores: [2, 4, 3] });
    d.push(1);
    expect(d.valores()).toEqual([1, 2, 3, 4]);
    d.pop();
    expect(d.valores()).toEqual([2, 4, 3]);
  });

  test("the rule holds after every operation, and pop comes out in order", () => {
    for (const sentido of ["min", "max"] as const) {
      const r = azar(sentido === "min" ? 7 : 11);
      const h = new Heap({ sentido, mudo: true });
      const dentro: number[] = [];
      for (let k = 0; k < 2000; k++) {
        if (r() < 0.6 || !dentro.length) {
          const v = Math.floor(r() * 100);
          h.push(v);
          dentro.push(v);
        } else {
          h.pop();
          const mejor =
            sentido === "min" ? Math.min(...dentro) : Math.max(...dentro);
          dentro.splice(dentro.indexOf(mejor), 1);
          expect(h.fuera.at(-1)!.valor).toBe(mejor);
        }
        expect(esHeap(h.valores(), sentido)).toBe(true);
      }
    }
  });

  test("a recorded operation ends on the same array as a silent one", () => {
    const con = new Heap({ valores: [5, 7, 6] });
    const sin = new Heap({ valores: [5, 7, 6], mudo: true });
    for (const h of [con, sin]) {
      h.push(1);
      h.pop();
    }
    expect(con.valores()).toEqual(sin.valores());
    expect(con.intercambios).toBe(sin.intercambios);
  });

  test("every swap is one step, and each piece is unique in each photo", () => {
    const h = new Heap({ valores: [2, 5, 3, 9, 7, 6] });
    const pasos = h.push(1);
    expect(pasos.filter((p) => p.fase === "sube").length).toBe(h.intercambios);
    expect(pasos.at(-1)!.foto.a[0]!.valor).toBe(1);
    const ids = pasos.at(-1)!.foto.a.map((p) => p!.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  test("pop leaves a hole in the root and then fills it with the last value", () => {
    const h = new Heap({ valores: [1, 4, 2, 6, 5, 3, 7] });
    const pasos = h.pop();
    const guarda = pasos.find((p) => p.fase === "guarda")!;
    expect(guarda.foto.a[0]).toBeNull();
    expect(guarda.foto.a.length).toBe(7);
    const ultimo = pasos.find((p) => p.fase === "ultimo")!;
    expect(ultimo.foto.a[0]!.valor).toBe(7);
    expect(ultimo.foto.a.length).toBe(6);
  });

  test("pop of the last value and of nothing", () => {
    const h = new Heap({ valores: [4] });
    h.pop();
    expect(h.n).toBe(0);
    const pasos = h.pop();
    expect(pasos.map((p) => p.fase)).toEqual(["vacia"]);
  });

  test("a full array grows by copying every value", () => {
    const h = new Heap({ valores: [1, 2, 3, 4], capacidad: 4 });
    const pasos = h.push(5);
    expect(pasos[0]!.fase).toBe("crece");
    expect(h.capacidad).toBe(8);
    expect(h.copias).toBe(4);
  });

  test("the max heap goes down with the bigger child", () => {
    const h = new Heap({ valores: [1, 7, 5, 3, 6], sentido: "max" });
    h.bajarDesde(0);
    expect(h.valores()).toEqual([7, 6, 5, 3, 1]);
  });

  test("going down with the wrong child breaks the rule", () => {
    const h = new Heap({
      valores: [1, 4, 2, 6, 5, 3, 7],
      hijoEquivocado: true,
    });
    h.pop();
    expect(h.rotas().length).toBeGreaterThan(0);
    expect(h.valores()[0]).toBe(4);
  });
});

describe("building", () => {
  test("the worked examples of the class", () => {
    const a = new Heap({ valores: [9, 7, 8, 5, 6, 2, 3] });
    a.construir();
    expect(a.valores()).toEqual([2, 5, 3, 7, 6, 8, 9]);
    expect(a.intercambios).toBe(4);
    const b = new Heap({ valores: [8, 3, 6, 4, 1, 5] });
    b.construir();
    expect(b.valores()).toEqual([1, 3, 5, 4, 8, 6]);
    expect(b.intercambios).toBe(4);
  });

  test("any array becomes a heap, and from the root it does not", () => {
    const r = azar(3);
    for (let k = 0; k < 200; k++) {
      const valores = Array.from({ length: 1 + Math.floor(r() * 30) }, () =>
        Math.floor(r() * 50),
      );
      const h = new Heap({ valores, mudo: true });
      h.construir();
      expect(esHeap(h.valores())).toBe(true);
      expect(h.valores().toSorted()).toEqual(valores.toSorted());
    }
    const mal = new Heap({ valores: [9, 7, 8, 5, 6, 2, 3], mudo: true });
    for (let i = 0; i <= ultimoPadre(7); i++) mal.bajarDesde(i);
    expect(esHeap(mal.valores())).toBe(false);
  });

  test("the swaps never pass the sum of the heights", () => {
    for (const n of [7, 15, 31, 63, 127]) {
      const valores = Array.from({ length: n }, (_, k) => n - k);
      const h = new Heap({ valores, mudo: true });
      h.construir();
      const cota = valores.reduce((s, _, i) => s + alturaDe(i, n), 0);
      expect(h.intercambios).toBeLessThanOrEqual(cota);
      expect(cota).toBeLessThan(n);
      expect(unoAUno(valores).intercambios).toBeGreaterThan(h.intercambios);
    }
  });

  test("both routes give different valid heaps of the same values", () => {
    const valores = [8, 3, 6, 4, 1, 5];
    const b = new Heap({ valores, mudo: true });
    b.construir();
    const u = unoAUno(valores);
    expect(u.valores()).not.toEqual(b.valores());
    expect(esHeap(u.valores())).toBe(true);
  });
});

describe("reading what the student types", () => {
  test("values and lists", () => {
    expect(leerValor(" 42 ")).toBe(42);
    expect(leerValor("x")).toBeUndefined();
    expect(leerValor("123")).toBeUndefined();
    expect(leerLista("9 7, 8")).toEqual([9, 7, 8]);
    expect(leerLista("")).toBeUndefined();
    expect(leerLista("1 2 3", 2)).toBeUndefined();
  });
});

describe("the scripts of the class", () => {
  for (const c of CAPITULOS)
    test(`${c}: a playable script with honest questions`, () => {
      const pasos = guionHeap(c);
      expect(pasos.length).toBeGreaterThan(2);
      expect(pasos.every((p) => p.codigo)).toBe(true);
      for (const p of pasos) {
        const ids = p.foto.a.flatMap((x) => (x ? [x.id] : []));
        expect(new Set(ids).size).toBe(ids.length);
        expect(p.texto.length).toBeLessThan(290);
        if (!p.predice) continue;
        if (p.toca) {
          const r = p.predice.respuesta as number;
          expect(r).toBeLessThan(p.foto.capacidad);
          if (p.elegibles) expect(p.elegibles).toContain(r);
        } else expect(p.predice.opciones?.length).toBeGreaterThan(1);
      }
    });

  test("the student predicts in push, pop, build and the free reading", () => {
    for (const c of ["cuenta", "push", "pop", "construir", "maximo"] as const)
      expect(guionHeap(c).some((p) => p.predice)).toBe(true);
  });

  test("the answer of push is where the value ends", () => {
    const pasos = guionHeap("push");
    const pregunta = pasos.find((p) => p.predice)!;
    const k = pasos.indexOf(pregunta);
    const nuevo = pregunta.foto.a.at(-1)!.id;
    const fin = pasos.slice(k).findIndex((p) => p.fase === "inicio");
    const ultimo = pasos[k + fin - 1]!;
    expect(ultimo.foto.a.findIndex((p) => p?.id === nuevo)).toBe(
      pregunta.predice!.respuesta as number,
    );
  });

  test("the answer of pop is the child that goes up", () => {
    const pasos = guionHeap("pop");
    pasos.forEach((p, k) => {
      if (p.fase !== "elige" || !p.predice) return;
      const baja = pasos[k + 1]!;
      expect(baja.fase).toBe("baja");
      expect(baja.marcadas).toEqual([p.predice.respuesta as number]);
    });
  });

  test("the second smallest moves between the children of the root", () => {
    const pasos = guionHeap("hermanos");
    const fin = pasos.at(-1)!;
    expect(pasos[0]!.foto.a[2]!.valor).toBe(2);
    expect(fin.foto.a[1]!.valor).toBe(2);
    expect(fin.foto.a.map((p) => p!.id).toSorted((a, b) => a - b)).toEqual(
      pasos[0]!.foto.a.map((p) => p!.id).toSorted((a, b) => a - b),
    );
    expect(esHeap(fin.foto.a.map((p) => p!.valor))).toBe(true);
  });

  test("the sum over the levels of 15 values is the 11 of the class", () => {
    const pasos = guionHeap("niveles");
    expect(pasos[3]!.predice!.respuesta).toBe(11);
  });

  test("the failed versions end with the rule broken", () => {
    for (const c of ["malhijo", "correr", "arriba"] as const) {
      const fin = guionHeap(c).at(-1)!;
      expect(fin.mal).toBe(true);
      expect(fin.rotas.length).toBeGreaterThan(0);
    }
  });
});
