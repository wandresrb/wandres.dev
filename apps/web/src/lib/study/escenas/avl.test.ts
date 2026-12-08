import { describe, expect, test } from "bun:test";
import {
  Avl,
  arbolMinimo,
  minimoDeNodos,
  type FotoAvl,
  type Paso,
} from "./avl";
import { CAPITULOS, arbolLibre, guionDe } from "./avl-guiones";
import { guionMedida, medirAvl, medirReconstruir } from "./avl-medida";

const azar = (semilla: number) => () => {
  semilla = (semilla * 1664525 + 1013904223) % 4294967296;
  return semilla / 4294967296;
};

const mezcla = (v: number[], semilla: number) => {
  const r = azar(semilla);
  for (let i = v.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [v[i], v[j]] = [v[j]!, v[i]!];
  }
  return v;
};

const hijos = (f: FotoAvl, clave: number) => {
  const n = f.nodos.find((m) => m.clave === clave)!;
  const nombre = (id: number | null) =>
    f.nodos.find((m) => m.id === id)?.clave ?? null;
  return [nombre(n.izq), nombre(n.der)];
};

const raizDe = (f: FotoAvl) => f.nodos.find((n) => n.id === f.raiz)?.clave;
const final = (p: readonly Paso[]) => p.at(-1)!;

describe("the tree keeps its rule", () => {
  test("any order of arrival leaves a valid, balanced tree", () => {
    for (let s = 1; s <= 30; s++) {
      const claves = mezcla(
        Array.from({ length: 300 }, (_, i) => i),
        s,
      );
      const a = new Avl(claves);
      expect(a.valido()).toBe(true);
      expect(a.rotos()).toEqual([]);
      expect(a.mentiras()).toEqual([]);
      expect(a.enOrden()).toEqual([...claves].sort((x, y) => x - y));
      expect(a.altura()).toBeLessThanOrEqual(1.44 * Math.log2(300));
    }
  });

  test("a repeated key changes nothing", () => {
    const a = new Avl([2, 1, 3]);
    const antes = a.foto();
    const pasos = a.insertar(2);
    expect(a.foto()).toEqual(antes);
    expect(final(pasos).texto).toContain("ya estaba");
  });

  test("the worked example: 1 to 7 gives the perfect tree with 4 rotations", () => {
    const a = new Avl();
    const tras: Record<number, (number | undefined)[]> = {};
    for (let c = 1; c <= 7; c++) {
      a.insertar(c);
      tras[c] = [raizDe(a.foto()), a.altura(), a.rotaciones];
    }
    expect(tras[3]).toEqual([2, 1, 1]);
    expect(tras[5]).toEqual([2, 2, 2]);
    expect(tras[6]).toEqual([4, 2, 3]);
    expect(tras[7]).toEqual([4, 2, 4]);
    const f = a.foto();
    expect(hijos(f, 4)).toEqual([2, 6]);
    expect(hijos(f, 2)).toEqual([1, 3]);
    expect(hijos(f, 6)).toEqual([5, 7]);
  });

  test("the two shapes of the class", () => {
    const fuera = new Avl([30, 20, 10]);
    expect(hijos(fuera.foto(), 20)).toEqual([10, 30]);
    expect(fuera.rotaciones).toBe(1);
    const dentro = new Avl([30, 10, 20]);
    expect(hijos(dentro.foto(), 20)).toEqual([10, 30]);
    expect(dentro.rotaciones).toBe(2);
    expect(new Avl([10, 30, 20]).rotaciones).toBe(2);
  });

  test("an insertion never needs more than two rotations", () => {
    let peor = 0;
    for (let s = 1; s <= 10; s++) {
      const a = new Avl();
      for (const c of mezcla(
        Array.from({ length: 500 }, (_, i) => i),
        s,
      )) {
        const antes = a.rotaciones;
        a.meterSolo(c);
        peor = Math.max(peor, a.rotaciones - antes);
      }
    }
    expect(peor).toBe(2);
  });

  test("the insert stops as soon as a subtree keeps its height", () => {
    const a = new Avl([50, 30, 70, 20, 40, 60, 80, 10]);
    const pasos = a.insertar(5);
    expect(a.rotaciones).toBe(1);
    expect(hijos(a.foto(), 30)).toEqual([10, 40]);
    expect(a.rotos()).toEqual([]);
    expect(final(pasos).apagados).toEqual(
      expect.arrayContaining([a.idDe(30), a.idDe(50)]),
    );
  });
});

describe("a rotation by hand", () => {
  test("keeps the order and moves only the middle subtree", () => {
    const a = new Avl([30, 10, 40, 5, 20], { equilibra: false });
    const orden = a.enOrden();
    a.rotarAMano(30, "der");
    expect(raizDe(a.foto())).toBe(10);
    expect(hijos(a.foto(), 30)).toEqual([20, 40]);
    expect(a.enOrden()).toEqual(orden);
    expect(a.mentiras()).toEqual([]);
  });

  test("refuses a rotation without the child that must rise", () => {
    const a = new Avl([10, 20], { equilibra: false });
    expect(a.puedeRotar(10, "der")).toBe(false);
    expect(a.puedeRotar(10, "izq")).toBe(true);
    expect(a.rotarAMano(10, "der")).toEqual([]);
  });
});

describe("the mistakes of the class", () => {
  test("without updating heights the stored numbers lie and the rule falls", () => {
    const a = new Avl([1, 2, 3, 4, 5, 6, 7], { errores: { sinAlturas: true } });
    expect(a.valido()).toBe(true);
    expect(a.mentiras().length).toBeGreaterThan(0);
    expect(a.altura()).toBeGreaterThan(2);
  });

  test("one rotation on a zigzag leans the other way", () => {
    const a = new Avl([30, 10, 20], { errores: { nodoEquivocado: true } });
    expect(a.altura()).toBe(2);
    expect(raizDe(a.foto())).toBe(10);
    expect(a.rotos().length).toBe(1);
    expect(a.valido()).toBe(true);
  });
});

describe("a rotation nobody links", () => {
  test("loses the node that rose, in memory but out of reach", () => {
    const a = new Avl([1, 2, 3], { errores: { sinEnlazar: true } });
    expect(a.enOrden()).toEqual([1]);
    expect(a.perdidas()).toEqual([2, 3]);
    expect(a.foto().nodos.filter((n) => n.perdido).length).toBe(2);
  });
});

describe("the smallest tree of each height", () => {
  test("follows the recurrence and obeys the rule", () => {
    expect([0, 1, 2, 3, 4, 5, 6, 7, 8].map(minimoDeNodos)).toEqual([
      1, 2, 4, 7, 12, 20, 33, 54, 88,
    ]);
    for (let h = 0; h <= 8; h++) {
      const a = arbolMinimo(h);
      expect(a.n).toBe(minimoDeNodos(h));
      expect(a.altura()).toBe(h);
      expect(a.rotos()).toEqual([]);
      expect(a.valido()).toBe(true);
    }
  });

  test("a taller tree keeps the smaller one as its left side", () => {
    const f = arbolMinimo(3).foto();
    const ids = new Set(f.nodos.map((n) => n.id));
    for (const n of arbolMinimo(2).foto().nodos)
      expect(ids.has(n.id)).toBe(true);
  });
});

describe("the measures", () => {
  test("height against n, built with real trees", () => {
    const m = medirAvl([100, 1000]);
    expect(m.sinOrdenada).toEqual([99, 999]);
    expect(m.conOrdenada).toEqual([6, 9]);
    expect(m.conAzar[1]!).toBeLessThanOrEqual(1.44 * Math.log2(1000));
    expect(m.sinAzar[1]!).toBeGreaterThan(m.conAzar[1]!);
    expect(m.peorRotaciones).toBeLessThanOrEqual(2);
  });

  test("rebuilding costs less than nothing and more than a rule", () => {
    const r = medirReconstruir(1000, 100);
    expect(r.nada).toBe(499500);
    expect(r.reconstruir).toBeLessThan(r.nada);
    expect(r.avl).toBeLessThan(r.reconstruir);
    expect(r.alturaPeor).toBeGreaterThan(50);
  });

  test("every chart step carries real series", () => {
    for (const c of ["reconstruir", "altura"] as const)
      for (const p of guionMedida(c))
        for (const s of p.medida.series)
          expect(s.valores.length).toBe(p.medida.eje.length);
  });
});

describe("the scripts", () => {
  test("every step of every chapter draws a tree that exists", () => {
    for (const c of CAPITULOS) {
      const { pasos } = guionDe(c);
      expect(pasos.length).toBeGreaterThan(0);
      for (const p of pasos) {
        const ids = new Set(p.foto.nodos.map((n) => n.id));
        for (const n of p.foto.nodos) {
          if (n.izq !== null) expect(ids.has(n.izq)).toBe(true);
          if (n.der !== null) expect(ids.has(n.der)).toBe(true);
        }
        if (p.predice?.sobre === "nodo")
          expect(ids.has(p.predice.respuesta as number)).toBe(true);
        if (p.predice?.opciones)
          expect(p.predice.opciones.map((o) => o.valor)).toContain(
            p.predice.respuesta,
          );
      }
    }
  });

  test("the turn keeps every piece on its place of the line", () => {
    const { pasos } = guionDe("giro");
    const claves = pasos[0]!.foto.nodos.map((n) => n.clave).sort();
    for (const p of pasos)
      expect(p.foto.nodos.map((n) => n.clave).sort()).toEqual(claves);
    expect(pasos.some((p) => p.lento)).toBe(true);
    const fin = pasos.find((p) => p.lento)!.foto;
    expect(raizDe(fin)).toBe(20);
    expect(hijos(fin, 40)).toEqual([30, 50]);
  });

  test("the subtree that fell is back to its height after the turn", () => {
    const { pasos } = guionDe("giro");
    const raizAlt = (p: Paso) =>
      p.foto.nodos.find((n) => n.id === p.foto.raiz)!.alt;
    expect(raizAlt(pasos[0]!)).toBe(3);
    const trasGiro = pasos.findIndex((p) => p.lento);
    expect(raizAlt(pasos[trasGiro + 2]!)).toBe(3);
  });

  test("the interior case tries one rotation and it does not help", () => {
    const { pasos, avl } = guionDe("interior");
    const intento = pasos.find((p) => p.falla)!;
    expect(raizDe(intento.foto)).toBe(10);
    expect(intento.foto.nodos.some((n) => Math.abs(n.bal) === 2)).toBe(true);
    expect(avl.rotos()).toEqual([]);
  });

  test("the three broken nodes are the ones the class names", () => {
    const { pasos } = guionDe("parar");
    expect(pasos[1]!.texto).toContain("20, 30, 50");
    expect(pasos.at(-3)!.rotacion).toBe("simple");
  });

  test("the switches change the story", () => {
    const bien = guionDe("error").avl;
    expect(bien.altura()).toBe(2);
    const mal = guionDe("error", { sinAlturas: true }).avl;
    expect(mal.mentiras().length).toBeGreaterThan(0);
    const raro = guionDe("error", { nodoEquivocado: true }).avl;
    expect(raro.rotos().length).toBeGreaterThan(0);
    expect(final(guionDe("error", { sinAlturas: true }).pasos).falla).toBe(
      true,
    );
  });

  test("the free stage takes keys and counts what happened", () => {
    const { avl } = arbolLibre({}, true);
    avl.insertar(40);
    avl.insertar(50);
    expect(avl.rotaciones).toBe(1);
    expect(avl.rotos()).toEqual([]);
  });
});
