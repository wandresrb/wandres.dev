import { describe, expect, test } from "bun:test";
import { cubetaDe, guion, hashDe, indice, leerClave } from "./tabla-hash";

const ultima = (pasos: { foto: { cubetas: { clave: unknown }[][] } }[]) =>
  pasos.at(-1)!.foto.cubetas.map((c) => c.map((e) => e.clave));

describe("la tabla de la escena", () => {
  test("the word hash is the one in the class", () => {
    expect(hashDe("sol").hash).toBe(18736);
    expect(hashDe("los").hash).toBe(12016);
    expect(cubetaDe("sol", 7)).toBe(4);
  });

  test("a negative key lands in a valid bucket", () => {
    expect(indice(-3, 7)).toBe(4);
  });

  test("colliding keys stay in a chain, in order", () => {
    const { pasos } = guion(
      { m: 7, umbral: 1 },
      [23, 9, 10, 4, 16].map((clave) => ({ op: "poner", clave })),
      "",
    );
    expect(ultima(pasos)).toEqual([[], [], [23, 9, 16], [10], [4], [], []]);
  });

  test("searching a chain counts its comparisons", () => {
    const { pasos } = guion(
      { m: 7, umbral: 1 },
      [
        ...[23, 9, 16].map((clave) => ({ op: "poner" as const, clave })),
        { op: "buscar", clave: 30 },
      ],
      "",
    );
    expect(pasos.at(-1)).toMatchObject({ fase: "no-esta", comparaciones: 3 });
  });

  test("the same key replaces instead of adding", () => {
    const { tabla } = guion(
      { m: 5 },
      [
        { op: "poner", clave: 12 },
        { op: "poner", clave: 12 },
      ],
      "",
    );
    expect(tabla.n).toBe(1);
  });

  test("growing follows the trace of the class", () => {
    const { pasos, tabla } = guion(
      { m: 4, umbral: 0.75 },
      [5, 9, 2, 14, 7].map((clave) => ({ op: "poner", clave })),
      "",
    );
    expect(tabla.m).toBe(8);
    expect(ultima(pasos)).toEqual([[], [9], [2], [], [], [5], [14], [7]]);
    expect(pasos.filter((p) => p.fase === "crece")).toHaveLength(1);
    expect(pasos.filter((p) => p.fase === "recoloca")).toHaveLength(3);
  });

  test("growing without recomputing loses a key", () => {
    const { tabla } = guion(
      { m: 4, umbral: 0.75, sinRecolocar: true },
      [5, 9, 2, 14].map((clave) => ({ op: "poner", clave })),
      "",
    );
    const pasos = tabla.ejecutar({ op: "buscar", clave: 5 });
    expect(pasos.at(-1)).toMatchObject({ fase: "no-esta" });
    expect(pasos.at(-1)!.texto).toContain("se perdió");
  });

  test("asked steps carry the answer the table computes", () => {
    const { pasos } = guion(
      { m: 7, predecirCubeta: [23] },
      [{ op: "poner", clave: 23 }],
      "",
    );
    expect(pasos.find((p) => p.predice)?.predice).toMatchObject({
      tipo: "cubeta",
      respuesta: 2,
    });
  });

  test("the student's keys are integers or short words", () => {
    expect(leerClave(" 42 ")).toBe(42);
    expect(leerClave("Sol")).toBe("sol");
    expect(leerClave("ñu")).toBeUndefined();
    expect(leerClave("")).toBeUndefined();
  });
});
