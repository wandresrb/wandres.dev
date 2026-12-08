import { describe, expect, test } from "bun:test";
import { CAPITULOS, TAMANOS, probar, type CapituloGuiado } from "./cpp-lambdas";

const final = (c: CapituloGuiado) => CAPITULOS[c]().at(-1)!.foto;

describe("el modelo contra clang", () => {
  test("the sizes are the measured ones", () => {
    expect(TAMANOS).toEqual({ valor: 4, referencia: 8, vacia: 1 });
  });

  test("a copy keeps what it saw, a reference sees the variable", () => {
    expect(final("captura").salida).toEqual(["1 2"]);
  });

  test("mutable changes the copy, a reference changes the variable", () => {
    const pasos = CAPITULOS.mutable();
    expect(pasos.find((p) => p.predice)!.predice!.respuesta).toBe("0");
    expect(pasos.at(-1)!.foto.salida).toEqual(["3"]);
  });

  test("a copied closure keeps its own count", () => {
    expect(final("contador").salida).toEqual(["14 10"]);
  });

  test("moving into a closure empties the source", () => {
    expect(final("mover").salida).toEqual(["7 true"]);
  });

  test("a reference to a parameter dangles", () => {
    const pasos = CAPITULOS.colgante();
    expect(pasos.some((p) => p.foto.fallo?.id === "local-muerto")).toBe(true);
    expect(pasos.at(-1)!.foto.fallo).toBeUndefined();
  });

  test("[=] in a method hangs from this", () => {
    expect(final("this").fallo?.id).toBe("liberado");
  });
});

test("the bench decides by running", () => {
  expect(probar("referencia", "devolver").logros).toEqual(["cuelga"]);
  expect(probar("valor", "devolver").logros).toEqual(["devuelta"]);
  expect(probar("referencia", "aqui").logros).toEqual(["aqui"]);
  expect(probar("valor", "aqui").logros).toEqual([]);
});

test("every chapter asks, and every question has a computed answer", () => {
  const nombres = Object.keys(CAPITULOS) as CapituloGuiado[];
  for (const c of nombres) {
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

test("a lambda copies the local and reaches the global", () => {
  expect(CAPITULOS["que-captura"]().at(-1)!.foto.salida).toEqual(["68"]);
});
