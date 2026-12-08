import { describe, expect, test } from "bun:test";
import {
  ConHash,
  Ordenado,
  Par,
  SinOrden,
  correrConjunto,
  ganador,
  medirConjuntos,
  medirPar,
  sitiosDeUso,
  sitiosATocar,
  type Op,
} from "./interfaz-y-costo";
import { fichaDe } from "./interfaz-cambio";
import { CAPITULOS_INTERFAZ, guionInterfaz } from "./interfaz-guiones";

const PUNTAJES = [12, 7, 31, 9];

const valoresA = (par: Par) =>
  par.foto().celdas.flatMap((c) => (c ? [c.valor] : []));

function valoresB(par: Par) {
  const f = par.foto();
  const out: number[] = [];
  let id = f.cabeza;
  while (id !== null) {
    const n = f.notas.find((x) => x.id === id)!;
    out.push(n.valor);
    id = n.sig;
  }
  return out;
}

describe("las dos representaciones de una secuencia", () => {
  test("every request gets the same answer in both", () => {
    const ops: Op[] = [
      { op: "leer", i: 2 },
      { op: "contiene", x: 31 },
      { op: "contiene", x: 99 },
      { op: "agregar-inicio", x: 5 },
      { op: "agregar", x: 44 },
      { op: "quitar-primero" },
      { op: "leer-todos" },
    ];
    const par = new Par(PUNTAJES);
    for (const op of ops) {
      const r = par.ejecutar(op);
      expect(r.a.respuesta).toBe(r.b.respuesta);
      expect(valoresA(par)).toEqual(valoresB(par));
    }
    expect(valoresA(par)).toEqual([12, 7, 31, 9, 44]);
  });

  test("reading the third: one step in the row, two jumps in the notes", () => {
    const r = new Par(PUNTAJES).ejecutar({ op: "leer", i: 2 });
    expect(r.a.respuesta).toBe("31");
    expect(r.a.pasos).toBe(1);
    expect(r.b.pasos).toBe(2);
    expect(ganador(r.a.pasos, r.b.pasos)).toBe("casilleros");
  });

  test("looking for a value is a draw: both must look one by one", () => {
    const si = new Par(PUNTAJES).ejecutar({ op: "contiene", x: 31 });
    expect([si.a.pasos, si.b.pasos]).toEqual([3, 3]);
    const no = new Par(PUNTAJES).ejecutar({ op: "contiene", x: 99 });
    expect([no.a.pasos, no.b.pasos]).toEqual([4, 4]);
    expect(no.a.respuesta).toBe("no está");
    expect(ganador(si.a.pasos, si.b.pasos)).toBe("empate");
  });

  test("adding at the start moves everyone in the row, nobody in the notes", () => {
    const r = new Par(PUNTAJES).ejecutar({ op: "agregar-inicio", x: 5 });
    expect(r.a.pasos).toBe(5);
    expect(r.b.pasos).toBe(2);
    expect(ganador(r.a.pasos, r.b.pasos)).toBe("notas");
  });

  test("the steps tick together and each side counts what it did", () => {
    const r = new Par(PUNTAJES).ejecutar({ op: "agregar-inicio", x: 5 });
    expect(r.pasos.length).toBe(5);
    const ultimo = r.pasos.at(-1)!;
    expect(ultimo.a.pasos).toBe(5);
    expect(ultimo.b.pasos).toBe(2);
    expect(ultimo.b.listo).toBe(true);
  });

  test("a note lands anywhere and pieces keep their identity", () => {
    const par = new Par(PUNTAJES);
    const antes = par.foto().notas.map((n) => n.lote);
    expect(new Set(antes).size).toBe(4);
    const ids = par.foto().celdas.map((c) => c?.id);
    par.ejecutar({ op: "agregar-inicio", x: 5 });
    expect(par.foto().celdas[1]?.id).toBe(ids[0]!);
  });

  test("with 500 messages each one wins one operation", () => {
    expect(medirPar(500, { op: "leer", i: 499 })).toEqual({ a: 1, b: 499 });
    expect(medirPar(500, { op: "quitar-primero" })).toEqual({ a: 499, b: 1 });
  });

  test("reading all by position is quadratic in the notes", () => {
    expect(medirPar(100, { op: "leer-todos" })).toEqual({
      a: 100,
      b: (100 * 99) / 2,
    });
  });
});

describe("el mismo conjunto de tres formas", () => {
  const vals = [12, 7, 31, 9, 20, 1];

  test("all three answer the same and refuse repeats", () => {
    const reps = [new SinOrden(vals), new Ordenado(vals), new ConHash(vals, 7)];
    for (const rep of reps) {
      expect(rep.preguntar(20)).toBe(true);
      expect(rep.preguntar(99)).toBe(false);
      rep.poner(4);
      rep.poner(4);
      expect(rep.total()).toBe(7);
    }
  });

  test("each representation pays differently for the same question", () => {
    const r = correrConjunto(
      { sinOrden: vals, ordenado: vals, hash: vals },
      "contiene",
      20,
    );
    expect(r.cuentas).toEqual({ sinOrden: 5, ordenado: 3, hash: 1 });
    const n = correrConjunto(
      { sinOrden: vals, ordenado: vals, hash: vals },
      "anadir",
      4,
    );
    expect(n.cuentas.sinOrden).toBe(7);
    expect(n.cuentas.ordenado).toBeGreaterThan(n.cuentas.hash);
  });

  test("with 1000 ids the measures match the promise of each one", () => {
    const m = medirConjuntos(1000);
    expect(m.sinOrden.contiene).toBe(1000);
    expect(m.sinOrden.anadir).toBe(1001);
    expect(m.ordenado.contiene).toBeLessThanOrEqual(11);
    expect(m.ordenado.anadir).toBeGreaterThan(1000);
    expect(m.hash.contiene).toBeLessThan(3);
    expect(m.hash.anadir).toBeLessThan(4);
  });
});

describe("filtrar la representación", () => {
  test("only the sites that name the insides must change", () => {
    expect(sitiosATocar(sitiosDeUso(false))).toBe(0);
    expect(sitiosATocar(sitiosDeUso(true))).toBe(100);
  });
});

describe("los guiones", () => {
  test("every chapter is a walk that opens without a question", () => {
    for (const c of CAPITULOS_INTERFAZ) {
      const g = guionInterfaz(c);
      expect(g.length).toBeGreaterThan(0);
      expect(g[0]!.predice).toBeUndefined();
      for (const p of g)
        if (p.predice?.opciones)
          expect(
            p.predice.opciones.some((o) => o.valor === p.predice!.respuesta),
          ).toBe(true);
    }
  });

  test("every guided chapter asks at least once", () => {
    for (const c of CAPITULOS_INTERFAZ) {
      if (c === "libre") continue;
      expect(guionInterfaz(c).some((p) => p.predice)).toBe(true);
    }
  });

  test("the card has its five questions, with measured costs", () => {
    const array = fichaDe("casilleros");
    const lista = fichaDe("notas");
    expect(array.length).toBe(5);
    expect(array[3]!.respuesta).toContain("499");
    expect(lista[3]!.respuesta).toContain("499");
    expect(array[3]!.respuesta).not.toBe(lista[3]!.respuesta);
  });
});
