import { describe, expect, test } from "bun:test";
import {
  ArrayOrdenado,
  DiccionarioNarrado,
  costoPerfil,
  guionCarga,
  guionInsertar,
  guionMedido,
  guionPerfil,
  guionRango,
  medirCarga,
  medirCatalogo,
  medirInserciones,
} from "./diccionario-ordenado";
import { guionLotes, medirLote } from "./diccionario-lotes";

describe("el array ordenado", () => {
  test("inserting keeps the order and counts its moves", () => {
    const a = new ArrayOrdenado(8, [3, 8, 15, 22]);
    expect(a.insertar(10)).toEqual({ pos: 2, comparaciones: 2, movidos: 2 });
    expect([...a.valores()]).toEqual([3, 8, 10, 15, 22]);
  });

  test("deleting closes the gap", () => {
    const a = new ArrayOrdenado(8, [3, 8, 15, 22]);
    expect(a.borrar(8)?.movidos).toBe(2);
    expect([...a.valores()]).toEqual([3, 15, 22]);
    expect(a.borrar(9)).toBeUndefined();
  });

  test("any order of insertions ends sorted", () => {
    const a = new ArrayOrdenado(50);
    for (const v of [9, 1, 7, 7, 3, 12, 0]) a.insertar(v);
    const v = [...a.valores()];
    expect(v).toEqual([...v].sort((p, q) => p - q));
  });
});

describe("la escena del diccionario", () => {
  test("the narrated insertion matches the real one", () => {
    const d = new DiccionarioNarrado(8, [3, 8, 15, 22]);
    const pasos = d.insertar(10);
    const fin = pasos.at(-1)!;
    expect(fin.comparaciones).toBe(2);
    expect(fin.movidos).toBe(2);
    expect(fin.casillas.map((c) => c?.valor ?? null)).toEqual([
      3,
      8,
      10,
      15,
      22,
      null,
      null,
      null,
    ]);
    const hueco = pasos.find((p) => p.fase === "hueco")!;
    expect(hueco.casillas[2]).toBeNull();
  });

  test("a value keeps its identity when it moves", () => {
    const d = new DiccionarioNarrado(8, [3, 8, 15, 22]);
    const id = d.ranuras()[2]!.id;
    const fin = d.insertar(10).at(-1)!;
    expect(fin.casillas[3]!.id).toBe(id);
  });

  test("the script's ledger adds up", () => {
    const pasos = guionInsertar();
    const b = pasos.at(-1)!.bitacora;
    expect(b.map((f) => f.movidos)).toEqual([2, 5, 0, 4]);
  });

  test("a range walks only the values inside", () => {
    const fin = guionRango().at(-1)!;
    const marcadas = Object.keys(fin.tonos ?? {}).map(Number);
    const hallados = marcadas.map((k) => fin.casillas[k]!.valor);
    expect(hallados).toEqual([10, 12, 15, 18, 20]);
  });
});

describe("los costos medidos", () => {
  test("finding is cheap and moving is not", () => {
    const m = medirInserciones(8000, 200);
    expect(m.comparaciones).toBeLessThan(14);
    expect(m.movidos).toBeGreaterThan(3000);
    expect(m.movidos).toBeLessThan(5000);
  });

  test("the catalogue of the class", () => {
    const c = medirCatalogo(1000);
    expect(c.buscarSinOrden).toBeCloseTo(500.5);
    expect(c.buscarOrdenado).toBe(10);
    expect(c.altaOrdenado).toBe(500);
    expect(c.altaSinOrden).toBe(1);
  });

  test("the same structure wins or loses with the use", () => {
    const c = medirCatalogo(1000);
    const mucho = costoPerfil(1_000_000, 10, c);
    expect(mucho.sinOrden.total / mucho.ordenado.total).toBeGreaterThan(45);
    const poco = costoPerfil(10, 1_000_000, c);
    expect(poco.sinOrden.total).toBeLessThan(poco.ordenado.total);
  });

  test("loading in place is quadratic, sorting once is not", () => {
    const chico = medirCarga(2000);
    const grande = medirCarga(4000);
    expect(grande.enOrden / chico.enOrden).toBeGreaterThan(3.5);
    expect(grande.alFinal / chico.alFinal).toBeLessThan(2.4);
    expect(grande.enOrden).toBeGreaterThan(grande.alFinal * 50);
  });

  test("a merge writes each value once", () => {
    const m = medirLote(100_000, 1000);
    expect(m.mezcla).toBe(101_000);
    expect(m.sueltas).toBeGreaterThan(m.mezcla * 100);
  });
});

describe("los guiones del diccionario", () => {
  test("every asked step has its answer among the options", () => {
    const todos = [
      ...guionInsertar(),
      ...guionMedido(),
      ...guionPerfil(),
      ...guionCarga(),
    ];
    const preguntas = todos.flatMap((p) => (p.predice ? [p.predice] : []));
    expect(preguntas.length).toBeGreaterThan(3);
    for (const q of preguntas)
      if (q.opciones)
        expect(q.opciones.map((o) => o.valor)).toContain(q.respuesta);
  });

  test("the batches end merged and sorted", () => {
    const pasos = guionLotes();
    const fin = pasos.find((p) => p.fase === "mezclado")!;
    expect(fin.grande).toEqual([...fin.grande].sort((a, b) => a - b));
    expect(fin.grande).toHaveLength(12);
    expect(fin.bufer).toHaveLength(0);
    expect(fin.escrituras).toBe(12);
    expect(pasos.at(-1)!.sueltas).toBeGreaterThan(12);
  });

  test("a query sees a value that is still in the buffer", () => {
    const paso = guionLotes().find((p) => p.fase === "consulta");
    expect(paso?.hallado).toBe("bufer");
  });
});
