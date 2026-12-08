import { describe, expect, test } from "bun:test";
import {
  CAPITULOS,
  CAPITULOS_CELDAS,
  MUESTRAS,
  PERSONAS,
  PROGRAMAS,
  correr,
  pasoMuestra,
  porEdad,
  probar,
  type CapituloCeldas,
  type CapituloGuiado,
} from "./cpp-rangos";

const SEIS = [1, 2, 3, 4, 5, 6];

describe("el modelo contra clang", () => {
  test("filter then transform runs element by element", () => {
    expect(correr(PROGRAMAS.perezosa(SEIS)).salida).toEqual(
      `creada
filtra 1
filtra 2
cuadra 2
sale 4
filtra 3
filtra 4
cuadra 4
sale 16
filtra 5
filtra 6
cuadra 6
sale 36`.split("\n"),
    );
  });

  test("a filter after a transform reads it twice", () => {
    expect(correr(PROGRAMAS.orden(SEIS)).salida).toEqual(
      `cuadra 1
filtra 1
cuadra 2
filtra 4
cuadra 2
sale 4
cuadra 3
filtra 9
cuadra 4
filtra 16
cuadra 4
sale 16
cuadra 5
filtra 25
cuadra 6
filtra 36
cuadra 6
sale 36`.split("\n"),
    );
  });

  test("take looks at its count after the ++", () => {
    expect(correr(PROGRAMAS.conTake(SEIS)).salida).toEqual(
      `filtra 1
filtra 2
cuadra 2
sale 4
filtra 3
filtra 4`.split("\n"),
    );
    const tres = correr(PROGRAMAS.multiplos(3));
    expect(tres.salida).toEqual(["sale 3", "sale 6"]);
    expect(tres.filtros).toBe(9);
    expect(correr(PROGRAMAS.multiplos(2)).filtros).toBe(6);
  });

  test("take(3) never ends when the fourth value does not exist", () => {
    const c = correr({ ...PROGRAMAS.infinito(), limite: 5000 });
    expect(c.salida).toEqual(["sale 0", "sale 1", "sale 2"]);
    expect(c.tope).toBe(true);
  });

  test("take_while stops at the first that fails", () => {
    const c = correr(PROGRAMAS.mientras());
    expect(c.salida).toEqual(["sale 0", "sale 1", "sale 2"]);
    expect(c.tope).toBe(false);
  });

  test("a projection compares one field and moves the whole", () => {
    expect(porEdad(PERSONAS)).toEqual(["beto", "ana", "cata"]);
  });

  test("the adaptors give what they gave", () => {
    const clang: Record<string, string[]> = {
      filter: ["2", "4", "6"],
      transform: ["10", "20", "30", "40", "50", "60"],
      take: ["1", "2"],
      drop: ["3", "4", "5", "6"],
      take_while: ["1", "2"],
      drop_while: ["3", "4", "5", "6"],
      reverse: ["6", "5", "4", "3", "2", "1"],
      iota: ["1", "2", "3"],
      join: ["1", "2", "3"],
      split: ["[1]", "[2, 3]"],
      keys: ["1", "2"],
      values: ["'a'", "'b'"],
      zip: ["(1, 'x')", "(2, 'y')"],
    };
    for (const m of MUESTRAS.filter((x) => !x.sinClang))
      expect([...m.salida], m.id).toEqual(clang[m.id]!);
    expect(MUESTRAS.filter((x) => x.sinClang).map((x) => x.id)).toEqual([
      "enumerate",
      "chunk",
      "slide",
    ]);
    expect(pasoMuestra("enumerate").texto).toContain("no de correrlo");
  });
});

describe("el banco", () => {
  test("each challenge comes from the run", () => {
    expect(probar("v", ["filter(par)", "take(2)", "ninguno"]).logros).toEqual([
      "temprano",
    ]);
    expect(
      probar("v", ["transform(x10)", "filter(par)", "ninguno"]).logros,
    ).toEqual(["doble"]);
    expect(
      probar("iota", ["filter(par)", "ninguno", "ninguno"]).logros,
    ).toEqual(["sin-fin"]);
    expect(probar("iota", ["take(2)", "ninguno", "ninguno"]).logros).toEqual([
      "corta",
    ]);
  });
});

test("every chapter asks, and every question has a computed answer", () => {
  const guiados = (Object.keys(CAPITULOS) as CapituloGuiado[]).map((c) =>
    CAPITULOS[c](),
  );
  const celdas = (Object.keys(CAPITULOS_CELDAS) as CapituloCeldas[]).map((c) =>
    CAPITULOS_CELDAS[c](),
  );
  for (const pasos of [...guiados, ...celdas]) {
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
