import { describe, expect, test } from "bun:test";
import {
  CAPITULOS,
  DANGLING,
  FILTRO_CONST,
  SEGUNDA,
  probar,
  type CapituloGuiado,
} from "./cpp-sostiene";

const final = (c: CapituloGuiado) => CAPITULOS[c]().at(-1)!.foto;

describe("el modelo contra clang y ASan", () => {
  test("a named vector leaves the view hanging", () => {
    expect(final("nombre").fallo?.id).toBe("local-muerto");
  });

  test("a temporal is moved into the view", () => {
    const f = final("temporal");
    expect(f.salida).toEqual(["2", "4", "6"]);
    expect(f.fallo).toBeUndefined();
  });

  test("a view is copied and looks at the same memory", () => {
    expect(final("vista").salida).toEqual(["hol"]);
  });

  test("the begin filter keeps is left on the old block", () => {
    const f = final("cache");
    expect(f.salida).toEqual(["[2, 4]", SEGUNDA]);
    expect(f.fallo?.id).toBe("liberado");
  });
});

test("the bench decides by running", () => {
  expect(probar("nombre").logros).toEqual(["cuelga"]);
  expect(probar("temporal").logros).toEqual(["duena"]);
  expect(probar("vista").logros).toEqual(["prestada"]);
  expect(probar("texto-muere").logros).toEqual(["texto"]);
});

test("every question has a computed answer", () => {
  for (const c of Object.keys(CAPITULOS) as CapituloGuiado[]) {
    const pasos = CAPITULOS[c]();
    const preguntas = pasos.flatMap((p) => p.predice ?? []);
    expect(preguntas.length, c).toBeGreaterThan(0);
    for (const p of preguntas)
      expect(
        p.opciones.map((o) => o.id),
        p.pregunta,
      ).toContain(p.respuesta);
  }
});

test("a vector built from a pipeline outlives what it read", () => {
  const f = CAPITULOS.materializar().at(-1)!.foto;
  expect(f.salida).toEqual(["[2, 4, 6]"]);
  expect(f.fallo).toBeUndefined();
});

test("find on a temporary gives something that cannot be read", () => {
  const pasos = CAPITULOS.dangling();
  expect(pasos.at(-1)!.foto.fallo?.titulo).toContain(DANGLING);
  expect(pasos.find((p) => p.predice)!.predice!.respuesta).toBe("dangling");
});

test("a filter view read through const does not compile", () => {
  expect(CAPITULOS["filtro-const"]().at(-1)!.foto.fallo?.titulo).toContain(
    FILTRO_CONST,
  );
});
