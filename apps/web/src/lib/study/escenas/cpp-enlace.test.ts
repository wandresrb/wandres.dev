import { describe, expect, test } from "bun:test";
import {
  CAPITULOS_CELDAS_ODR,
  CAPITULOS_ENLACE,
  disponer,
  enlazar,
  reparar,
  type CapituloEnlace,
} from "./cpp-enlace";

test("a linker applies the table", () => {
  const f = (clase: "fuerte" | "debil", v: string) => ({
    nombre: "f",
    clase,
    valor: v,
  });
  expect(
    enlazar([
      { archivo: "a", define: [f("debil", "1")] },
      { archivo: "b", define: [f("fuerte", "2")] },
    ]).elegidos.get("f")!.valor,
  ).toBe("2");
  expect(
    enlazar([
      { archivo: "a", define: [f("debil", "1")] },
      { archivo: "b", define: [f("debil", "2")] },
    ]).elegidos.get("f")!.valor,
  ).toBe("1");
});

test("a struct lays out with its alignment", () => {
  expect(
    disponer([
      { nombre: "a", bytes: 4 },
      { nombre: "b", bytes: 8 },
    ]).tamano,
  ).toBe(16);
});

describe("la cabecera de la clase", () => {
  test("as written, three names collide", () => {
    const r = reparar({ capacidad: "nada", hash: "nada", limpiar: "nada" });
    expect(r.errores.map((e) => e.nombre)).toEqual([
      "capacidad",
      "hash(int)",
      "Tabla::limpiar()",
    ]);
    expect(r.logros).toEqual(["tres"]);
  });

  test("the worked solution links, and indice never bothers", () => {
    const r = reparar({ capacidad: "inline", hash: "inline", limpiar: "cpp" });
    expect(r.errores).toEqual([]);
    expect(r.logros).toEqual(["enlaza", "una-capacidad", "al-cpp"]);
  });
});

test("every question has its answer among the options", () => {
  const todos = [
    ...(Object.keys(CAPITULOS_ENLACE) as CapituloEnlace[]).map((c) =>
      CAPITULOS_ENLACE[c](),
    ),
    CAPITULOS_CELDAS_ODR.punto(),
    CAPITULOS_CELDAS_ODR.registro(),
  ];
  for (const pasos of todos) {
    const preguntas = pasos.flatMap((p) => p.predice ?? []);
    expect(preguntas.length).toBeGreaterThan(0);
    for (const p of preguntas)
      expect(
        p.opciones.map((o) => o.id),
        p.pregunta,
      ).toContain(p.respuesta);
    for (const p of pasos)
      for (const l of p.lineas) expect(l).toBeLessThan(p.codigo!.length);
  }
});
