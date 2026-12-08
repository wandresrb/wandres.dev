import { describe, expect, test } from "bun:test";
import {
  MEMORIA,
  Vector,
  guion,
  type Opciones,
  type Operacion,
  type Paso,
  type Valor,
} from "./vector-dinamico";

const agregar = (...valores: Valor[]): Operacion[] =>
  valores.map((valor) => ({ op: "agregar", valor }));

const leidos = (v: { foto(): Paso["foto"] }) => {
  const f = v.foto();
  return f.celdas
    .slice(f.base ?? 0, (f.base ?? 0) + f.longitud)
    .map((c) => c.valor);
};

function correr(o: Opciones, ops: readonly Operacion[]) {
  const r = guion(o, ops, "");
  return { ...r, ultimo: r.pasos.at(-1)! };
}

describe("el vector de la escena", () => {
  test("with room, adding writes the next cell and copies nothing", () => {
    const { vector, ultimo } = correr(
      { capacidad: 4, valores: [3, 1, 4] },
      agregar(1),
    );
    expect(leidos(vector)).toEqual([3, 1, 4, 1]);
    expect(ultimo.foto).toMatchObject({ copias: 0, realocaciones: 0 });
    expect(ultimo.foto.capacidad).toBe(4);
  });

  test("the trace of the class: 7 copies for 5 values", () => {
    const { vector, ultimo } = correr(
      { capacidad: 1, compacto: true },
      agregar(10, 20, 30, 40, 50),
    );
    expect(leidos(vector)).toEqual([10, 20, 30, 40, 50]);
    expect(ultimo.foto).toMatchObject({
      copias: 7,
      realocaciones: 3,
      capacidad: 8,
      longitud: 5,
    });
    expect(
      ultimo.foto.registro.map((f) => [f.lleno, f.capacidad, f.copias]),
    ).toEqual([
      [false, 1, 0],
      [true, 2, 1],
      [true, 4, 2],
      [false, 4, 0],
      [true, 8, 4],
    ]);
  });

  test("growing follows the safe order and keeps the length", () => {
    const { pasos } = correr(
      {
        capacidad: 4,
        valores: [3, 1, 4, 1],
        otros: [{ base: 4, valores: ["x", "y"] }],
      },
      agregar(42),
    );
    const fases = pasos.map((p) => p.fase);
    const unica = fases.filter((f, i) => f !== fases[i - 1]);
    expect(unica).toEqual([
      "inicio",
      "mira",
      "bloqueado",
      "reserva",
      "copia",
      "referencia",
      "libera",
      "escribe",
    ]);
    expect(fases.filter((f) => f === "copia")).toHaveLength(4);
    const bloqueado = pasos.find((p) => p.fase === "bloqueado")!;
    expect(bloqueado.peligro).toContain(4);
    for (const p of pasos.filter((x) => x.fase !== "escribe"))
      expect(p.foto.longitud).toBe(4);
  });

  test("each copy flies from the old cell to the same position", () => {
    const { pasos } = correr(
      { capacidad: 2, valores: [7, 8], otros: [{ base: 2, valores: ["x"] }] },
      agregar(9),
    );
    const copias = pasos.filter((p) => p.fase === "copia");
    const base = pasos.find((p) => p.fase === "referencia")!.foto.base!;
    expect(copias.flatMap((p) => p.vuelos)).toEqual([
      { de: 0, a: base, valor: 7 },
      { de: 1, a: base + 1, valor: 8 },
    ]);
  });

  test("a block with free cells behind can grow in place", () => {
    const { ultimo } = correr(
      { capacidad: 4, valores: [3, 1, 4, 1], extender: true },
      agregar(42),
    );
    expect(ultimo.foto).toMatchObject({ base: 0, capacidad: 8, copias: 0 });
  });

  test("a reference goes stale only when the vector moves", () => {
    const { vector, pasos } = correr({ capacidad: 4, valores: [3, 1, 4] }, [
      { op: "referencia", i: 0 },
      ...agregar(1),
    ]);
    expect(pasos.at(-1)!.foto.referencias[0]).toMatchObject({
      celda: 0,
      colgando: false,
    });
    const leer = vector.ejecutar({ op: "leer-referencia" }).at(-1)!;
    expect(leer.lectura).toMatchObject({ referencia: 3 });

    const mudanza = vector.ejecutar(agregar(99)[0]!);
    expect(mudanza.at(-1)!.foto.referencias[0]).toMatchObject({
      celda: 0,
      colgando: true,
    });
  });

  test("a stale read gives the old value until someone reuses the cell", () => {
    const { vector } = correr({ capacidad: 2, valores: [3, 1] }, [
      { op: "referencia", i: 0 },
      ...agregar(5),
    ]);
    const lee = () =>
      vector.ejecutar({ op: "leer-referencia" }).at(-1)!.lectura;
    expect(lee()).toMatchObject({ referencia: 3 });
    vector.ejecutar({ op: "otro", valor: 77 });
    expect(lee()).toMatchObject({ referencia: 77 });
    expect(
      vector.ejecutar({ op: "leer-indice", i: 0 }).at(-1)!.lectura,
    ).toMatchObject({ indice: 3 });
  });

  test("asked steps carry the answer the vector computes", () => {
    const { pasos } = correr({ capacidad: 2, valores: [3] }, [
      { op: "agregar", valor: 1, pregunta: "celda" },
      { op: "agregar", valor: 2, pregunta: "copia" },
    ]);
    const asks = pasos.filter((p) => p.predice);
    expect(asks.map((p) => p.predice?.respuesta)).toEqual([1, "copia"]);
  });

  test("the question about a reference points at the freed cell", () => {
    const { pasos } = correr({ capacidad: 1, valores: [3] }, [
      { op: "referencia", i: 0 },
      ...agregar(5),
      { op: "mirar-referencia" },
    ]);
    expect(pasos.at(-1)!.predice?.respuesta).toBe(0);
  });

  test("running out of memory leaves the vector whole", () => {
    const { vector, ultimo } = correr(
      {
        capacidad: 8,
        valores: [1, 2, 3, 4, 5, 6, 7, 8],
        otros: [{ base: 8, valores: Array<Valor>(MEMORIA - 8).fill("x") }],
      },
      agregar(9),
    );
    expect(ultimo.fase).toBe("sin-memoria");
    expect(leidos(vector)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(ultimo.foto.base).toBe(0);
  });

  test("overwriting the reference before the reservation loses the vector", () => {
    const { ultimo } = correr(
      {
        capacidad: 8,
        valores: [1, 2, 3, 4, 5, 6, 7, 8],
        otros: [{ base: 8, valores: Array<Valor>(MEMORIA - 8).fill("x") }],
        orden: "pisar-referencia",
      },
      agregar(9),
    );
    expect(ultimo.fase).toBe("sin-memoria");
    expect(ultimo.foto.base).toBeNull();
  });

  test("freeing before copying reads memory that is no longer yours", () => {
    const { vector, ultimo } = correr(
      { capacidad: 4, valores: [3, 1, 4, 1], orden: "liberar-primero" },
      agregar(42),
    );
    expect(ultimo.foto.ilegales).toBe(4);
    expect(leidos(vector)).toEqual([3, 1, 4, 1, 42]);
  });

  test("forgetting the copy leaves garbage in the new block", () => {
    const { vector } = correr(
      { capacidad: 2, valores: [3, 1], sinCopiar: true },
      agregar(5),
    );
    const lectura = vector.ejecutar({ op: "leer-indice", i: 0 }).at(-1)!;
    expect(lectura.lectura?.indice).toBeNull();
    expect(lectura.foto.copias).toBe(0);
  });

  test("growing by one copies everything every time", () => {
    const { ultimo } = correr(
      { capacidad: 1, crece: (c) => c + 1, compacto: true },
      agregar(1, 2, 3, 4),
    );
    expect(ultimo.foto).toMatchObject({ copias: 6, realocaciones: 3 });
  });

  test("a fixed block refuses the value after the last", () => {
    const { vector, ultimo } = correr(
      { capacidad: 2, valores: [1, 2], fija: true },
      agregar(3),
    );
    expect(ultimo.fase).toBe("sin-memoria");
    expect(leidos(vector)).toEqual([1, 2]);
  });

  test("removing lowers the length and keeps the block", () => {
    const v = new Vector({ capacidad: 4, valores: [1, 2] });
    v.ejecutar({ op: "quitar" });
    expect(v.foto()).toMatchObject({ longitud: 1, capacidad: 4 });
  });

  test("every block stays inside the memory and blocks never overlap", () => {
    const { ultimo } = correr(
      { capacidad: 2, valores: [1, 2], otros: [{ base: 2, valores: ["x"] }] },
      agregar(3, 4, 5, 6, 7, 8, 9, 10, 11),
    );
    const usados = ultimo.foto.bloques
      .filter((b) => b.tipo !== "liberado")
      .flatMap((b) => Array.from({ length: b.tam }, (_, i) => b.base + i));
    expect(new Set(usados).size).toBe(usados.length);
    expect(Math.max(...usados)).toBeLessThan(MEMORIA);
  });
});
