import { describe, expect, test } from "bun:test";
import {
  Bst,
  CAPITULOS,
  alturaDe,
  claves,
  contorno,
  guionAltura,
  guionDe,
  guionEstructuras,
  leerClave,
  medirAltura,
  medirEstructuras,
  type Foto,
  type Paso,
} from "./arbol-busqueda";

const BASE = [8, 3, 10, 1, 6, 14];
const RESUELTO = [8, 3, 12, 1, 6, 10, 14, 11];

const padre = (f: Foto, id: number) =>
  f.nodos.find((n) => n.izq === id || n.der === id);
const nodo = (f: Foto, clave: number) =>
  f.nodos.find((n) => n.clave === clave && !n.fantasma)!;
const final = (pasos: readonly Paso[]) => pasos.at(-1)!;

describe("el árbol de búsqueda de la escena", () => {
  test("building keeps the invariant and sorts the in-order walk", () => {
    const a = new Bst([...BASE, 7]);
    expect(a.enOrdenClaves()).toEqual([1, 3, 6, 7, 8, 10, 14]);
    expect(a.valido()).toBe(true);
    expect(a.altura()).toBe(3);
  });

  test("the shape depends on the order, the keys do not", () => {
    const ramoso = new Bst(BASE);
    const lista = new Bst([1, 3, 6, 8, 10, 14]);
    expect(ramoso.enOrdenClaves()).toEqual(lista.enOrdenClaves());
    expect(ramoso.altura()).toBe(2);
    expect(lista.altura()).toBe(5);
  });

  test("searching visits one path and discards the rest", () => {
    const a = new Bst(BASE);
    const pasos = a.buscar(6);
    expect(
      final(pasos).cuentas?.find((c) => c.nombre === "comparaciones"),
    ).toMatchObject({ valor: "3" });
    expect(final(pasos).foco).toBe(nodo(a.foto(), 6).id);
  });

  test("a failed search ends on the empty link where the key would go", () => {
    const a = new Bst(BASE);
    const fin = final(a.buscar(7));
    const seis = nodo(a.foto(), 6);
    expect(fin.hueco).toEqual({ padre: seis.id, lado: "der" });
    expect(fin.bandas?.[0]).toMatchObject({ min: 6, max: 8 });
  });

  test("the interval shrinks at every comparison", () => {
    const a = new Bst(BASE);
    const quedan = a
      .buscar(6)
      .filter((p) => p.quedan !== undefined)
      .map((p) => p.quedan!);
    expect(quedan).toEqual([6, 3, 1, 1]);
  });

  test("inserting hangs a leaf where the search ended", () => {
    const a = new Bst(BASE);
    const pasos = a.insertar(7);
    const f = final(pasos).foto;
    expect(padre(f, nodo(f, 7).id)?.clave).toBe(6);
    expect(a.n).toBe(7);
    expect(a.raizClave()).toBe(8);
  });

  test("a repeated key changes nothing", () => {
    const a = new Bst(BASE);
    a.insertar(6);
    expect(a.n).toBe(6);
  });

  test("deleting a leaf", () => {
    const a = new Bst([50, 30, 70, 20, 40, 60, 80]);
    a.borrar(20);
    expect(a.enOrdenClaves()).toEqual([30, 40, 50, 60, 70, 80]);
    expect(a.valido()).toBe(true);
  });

  test("the three cases of the class, one after another", () => {
    const a = new Bst([50, 30, 70, 20, 40, 60, 80]);
    a.borrar(20);
    const uno = a.borrar(30);
    expect(uno.some((p) => p.caso === 1)).toBe(true);
    expect(a.enOrdenClaves()).toEqual([40, 50, 60, 70, 80]);
    const dos = a.borrar(50);
    expect(dos.some((p) => p.caso === 2)).toBe(true);
    expect(a.raizClave()).toBe(60);
    expect(a.enOrdenClaves()).toEqual([40, 60, 70, 80]);
    expect(a.valido()).toBe(true);
  });

  test("the successor's child takes its place", () => {
    const a = new Bst(RESUELTO);
    a.borrar(8);
    const f = a.foto();
    expect(a.raizClave()).toBe(10);
    expect(padre(f, nodo(f, 11).id)?.clave).toBe(12);
    expect(a.enOrdenClaves()).toEqual([1, 3, 6, 10, 11, 12, 14]);
    expect(a.valido()).toBe(true);
  });

  test("the circle of the successor is the one that rises", () => {
    const a = new Bst(RESUELTO);
    const id = nodo(a.foto(), 10).id;
    const pasos = a.borrar(8);
    const copia = pasos.find((p) => p.foto.nodos.some((n) => n.fantasma))!;
    expect(copia.foto.raiz).toBe(id);
    expect(copia.foto.nodos.filter((n) => n.fantasma)).toHaveLength(1);
    expect(final(pasos).foto.nodos.some((n) => n.fantasma)).toBe(false);
  });

  test("raising the right child breaks the order, and a search misses", () => {
    const a = new Bst(RESUELTO, { hijoDerecho: true });
    a.borrar(8);
    expect(a.n).toBe(7);
    expect(a.enOrdenClaves()).toEqual([1, 3, 6, 12, 10, 11, 14]);
    expect(a.ordenada()).toBe(false);
    expect(a.valido()).toBe(false);
    const fin = final(a.buscar(10));
    expect(fin.perdida).toBe(true);
  });

  test("forgetting the successor's child loses it, as in the exercise", () => {
    const a = new Bst(RESUELTO, { olvidarHijo: true });
    a.borrar(8);
    expect(a.enOrdenClaves()).toEqual([1, 3, 6, 10, 12, 14]);
    expect(a.ordenada()).toBe(true);
    expect(a.foto().nodos.find((n) => n.clave === 11)?.perdido).toBe(true);
  });

  test("the contour touches every node three times", () => {
    const a = new Bst(BASE);
    const c = contorno(a.foto());
    expect(c).toHaveLength(18);
    expect(c[0]).toMatchObject({ id: nodo(a.foto(), 8).id, lado: "izq" });
    expect(c.at(-1)).toMatchObject({ id: nodo(a.foto(), 8).id, lado: "der" });
  });

  test("in-order fills the line sorted, pre-order does not", () => {
    expect(final(new Bst(BASE).enOrden()).salida).toEqual([1, 3, 6, 8, 10, 14]);
    expect(final(new Bst(BASE).preorden()).salida).toEqual([
      8, 3, 1, 6, 10, 14,
    ]);
  });

  test("the walk's stops follow the contour forwards", () => {
    const tours = new Bst(BASE).enOrden().flatMap((p) => p.tour ?? []);
    expect(tours).toEqual([...tours].sort((x, y) => x - y));
  });

  test("the range query returns the class's answer and prunes", () => {
    const a = new Bst(BASE);
    const pasos = a.rango(4, 9);
    const fin = final(pasos);
    expect(fin.salida).toEqual([6, 8]);
    expect(fin.fuera).toContain(nodo(a.foto(), 1).id);
    expect(fin.fuera).toContain(nodo(a.foto(), 14).id);
  });

  test("the successor, with and without a right child", () => {
    const a = new Bst(BASE);
    expect(final(a.sucesor(3)).elegidas).toEqual([6]);
    expect(final(a.sucesor(6)).elegidas).toEqual([8]);
    expect(final(a.sucesor(14)).elegidas).toEqual([]);
  });

  test("changing a key in place leaves it on the wrong branch", () => {
    const a = new Bst(BASE);
    a.cambiarClave(6, 12);
    expect(a.ordenada()).toBe(false);
    expect(final(a.buscar(12)).perdida).toBe(true);
  });

  test("the first and last keys are at the ends of a spine", () => {
    const a = new Bst(BASE);
    expect(final(a.extremo("izq")).elegidas).toEqual([1]);
    expect(final(a.extremo("der")).elegidas).toEqual([14]);
  });

  test("every chapter runs, and every question has a reachable answer", () => {
    for (const cap of CAPITULOS) {
      const { pasos } = guionDe(cap);
      expect(pasos.length).toBeGreaterThan(2);
      expect(pasos[0]!.predice).toBeUndefined();
      for (const [k, p] of pasos.entries()) {
        const q = p.predice;
        if (!q) continue;
        const antes = pasos[k - 1]!.foto;
        if (q.opciones)
          expect(q.opciones.map((o) => o.valor)).toContain(q.respuesta);
        else if (q.sobre === "nodo")
          expect(antes.nodos.map((n) => n.id)).toContain(q.respuesta as number);
        else {
          const [id, lado] = String(q.respuesta).split(":");
          const n = antes.nodos.find((m) => m.id === Number(id))!;
          expect(lado === "izq" ? n.izq : n.der).toBeNull();
        }
      }
    }
  });

  test("the error chapter breaks the order only with the switch on", () => {
    const bien = guionDe("error");
    const mal = guionDe("error", { hijoDerecho: true });
    expect(bien.bst.ordenada()).toBe(true);
    expect(mal.bst.ordenada()).toBe(false);
  });

  test("a student's key is an integer from 0 to 99", () => {
    expect(leerClave(" 42 ")).toBe(42);
    expect(leerClave("100")).toBeUndefined();
    expect(leerClave("x")).toBeUndefined();
    expect(leerClave("-1")).toBeUndefined();
  });

  test("the helpers read a picture of the tree", () => {
    const f = new Bst(BASE).foto();
    expect(claves(f)).toEqual([...BASE].sort((x, y) => x - y));
    expect(alturaDe(f)).toBe(2);
  });
});

describe("la altura medida", () => {
  test("sorted keys give a list, shuffled keys a short tree", () => {
    const m = medirAltura([100, 1000]);
    expect(m.ordenadas).toEqual([99, 999]);
    expect(m.azar[1]!).toBeGreaterThan(9);
    expect(m.azar[1]!).toBeLessThan(40);
  });

  test("the measure is deterministic", () => {
    expect(medirAltura([200]).azar).toEqual(medirAltura([200]).azar);
  });

  test("the three structures cost what the class says", () => {
    const { array, arbol, hash } = medirEstructuras(1000);
    expect(array.insertar).toBeGreaterThan(30 * arbol.insertar);
    expect(arbol.buscar).toBeGreaterThan(array.buscar);
    expect(arbol.insertar).toBeLessThan(2 * arbol.buscar);
    expect(hash.buscar).toBeLessThan(3);
    expect(guionEstructuras()).toHaveLength(3);
  });

  test("its script grows its chart step by step", () => {
    const hastas = guionAltura().map((p) => p.medida.hasta ?? 0);
    expect(hastas).toEqual([...hastas].sort((x, y) => x - y));
  });
});
