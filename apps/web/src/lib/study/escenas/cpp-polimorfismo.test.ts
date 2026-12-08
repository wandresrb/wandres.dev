import { describe, expect, test } from "bun:test";
import {
  BASE,
  CAPITULOS,
  CIRCULO,
  CUADRADO,
  DERIV,
  FIGURA,
  MAL,
  TAMANOS,
  ciclo,
  probar,
  resolver,
  tabla,
  type CapituloGuiado,
} from "./cpp-polimorfismo";

const final = (c: CapituloGuiado) => CAPITULOS[c]().at(-1)!.foto;

describe("el modelo contra clang", () => {
  test("virtual picks the object, the rest the declared type", () => {
    expect(final("regla").salida).toEqual([
      "Deriv",
      "Base::fija",
      "Deriv::fija",
    ]);
  });

  test("the vptr follows construction and destruction", () => {
    expect(ciclo()).toEqual(["Crea", "Hija", "Hija", "Crea"]);
    expect(final("constructor").salida).toEqual(ciclo());
  });

  test("a copy slices and a reference does not", () => {
    expect(final("rebanado").salida).toEqual(["0 9"]);
  });

  test("another signature leaves the slot alone", () => {
    expect(resolver(FIGURA, MAL, "area").corre).toBe("Figura::area");
    expect(CAPITULOS.firma().some((p) => p.foto.salida.includes("0"))).toBe(
      true,
    );
  });

  test("the sizes are the measured ones", () => {
    expect(TAMANOS).toEqual({ sinV: 4, conV: 16, puntero: 8 });
  });

  test("an override replaces its slot", () => {
    expect(tabla(CUADRADO).get("area")).toBe("Cuadrado::area");
    expect(tabla(CIRCULO).get("area")).toBe("Circulo::area");
  });

  test("what clang refuses or skips is caught", () => {
    expect(final("firma").fallo?.titulo).toContain("marked 'override'");
    expect(
      CAPITULOS.destructor().some((p) => p.foto.fallo?.id === "delete-base"),
    ).toBe(true);
    expect(probar("Deriv", "Base", "quien").paso.foto.fallo?.titulo).toContain(
      "cannot initialize",
    );
  });
});

test("the bench goes through the rule", () => {
  expect(probar("Base", "Deriv", "quien").logros).toEqual(["tipo-real"]);
  expect(probar("Base", "Deriv", "fija").logros).toEqual(["oculta"]);
  expect(probar("Deriv", "Base", "fija").logros).toEqual(["baja"]);
  expect(probar("Base", "Base", "quien").logros).toEqual([]);
  expect(resolver(BASE, DERIV, "fija").virtual).toBe(false);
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
    for (const p of pasos)
      for (const l of p.lineas) expect(l, c).toBeLessThan(p.codigo!.length);
  }
});
