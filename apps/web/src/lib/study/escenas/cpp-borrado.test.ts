import { describe, expect, test } from "bun:test";
import {
  BancoCaja,
  CAPITULOS,
  CAPITULOS_DECIDIR,
  Caja,
  MEDIDO,
  total,
  TAMANO,
  type CapituloDecidir,
  type CapituloGuiado,
} from "./cpp-borrado";

describe("el modelo contra clang", () => {
  test("clone gives another object", () => {
    const c = new Caja("clonar");
    c.crear("a", "Cuadrado", [3]);
    c.crear("p", "Poligono", [4, 5]);
    c.copiar("b", "a");
    c.escalar("b", 2);
    expect([c.area("a"), c.area("p"), c.area("b"), TAMANO]).toEqual([
      9, 10, 36, 8,
    ]);
  });

  test("sharing a pointer shares the object", () => {
    expect(CAPITULOS.compartir().at(-1)!.foto.salida).toEqual(["36 36"]);
    expect(CAPITULOS.clonar().at(-1)!.foto.salida).toEqual(["9 36"]);
  });

  test("the bars are the measured ones", () => {
    const f = CAPITULOS_DECIDIR.costo().at(-1)!.foto;
    expect(f.barras.map((b) => b.valor)).toEqual([
      MEDIDO.virtual,
      MEDIDO.variant,
      MEDIDO.directo,
    ]);
  });
});

test("the bench sees what a copy does", () => {
  const a = new BancoCaja("compartir");
  a.operar("cuadrado");
  a.operar("copiar");
  a.operar("escalar");
  expect(a.logros.has("compartido")).toBe(true);
  const b = new BancoCaja("clonar");
  b.operar("cuadrado");
  b.operar("poligono");
  expect(b.logros.has("mezcla")).toBe(true);
  b.operar("copiar");
  expect(b.logros.has("copia")).toBe(true);
  b.operar("escalar");
  expect(b.logros.has("aparte")).toBe(true);
  expect(b.logros.has("compartido")).toBe(false);
});

test("every question has a computed answer", () => {
  const todos = [
    ...(Object.keys(CAPITULOS) as CapituloGuiado[]).map((c) => CAPITULOS[c]()),
    ...(Object.keys(CAPITULOS_DECIDIR) as CapituloDecidir[]).map((c) =>
      CAPITULOS_DECIDIR[c](),
    ),
  ];
  for (const pasos of todos) {
    const preguntas = pasos.flatMap((p) => p.predice ?? []);
    expect(preguntas.length).toBeGreaterThan(0);
    for (const p of preguntas)
      expect(
        p.opciones.map((o) => o.id),
        p.pregunta,
      ).toContain(p.respuesta);
  }
});

test("the same total works with a type it never saw", () => {
  const dos = [
    ["Cuadrado", 3],
    ["Circulo", 2],
  ] as const;
  expect(total(dos)).toBe(21);
  expect(total([...dos, ["Triangulo", 4, 3]])).toBe(27);
  expect(CAPITULOS_DECIDIR.total().at(-1)!.foto.cuentas[0]!.valor).toBe("27");
});
