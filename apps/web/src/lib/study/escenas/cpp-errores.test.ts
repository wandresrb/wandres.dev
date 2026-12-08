import { describe, expect, test } from "bun:test";
import {
  BASICA,
  CAPITULOS_GARANTIA,
  CAPITULOS_LANZAR,
  CAPITULOS_RIELES,
  COPIAR_US,
  COSTO,
  FUERTE,
  LOTE,
  SIN,
  WHAT,
  aplicar,
  cadena,
  entero,
  leerMonto,
  magico,
  probarCadena,
  probarReceta,
  verResultado,
  type CapituloGarantia,
  type CapituloLanzar,
  type CapituloRieles,
} from "./cpp-errores";

describe("las garantías contra clang", () => {
  const texto = (r: typeof SIN) => {
    const { cuenta } = aplicar(r, LOTE);
    return `saldo ${cuenta.saldo}, movimientos [${cuenta.movimientos.join(", ")}]`;
  };
  test("each recipe leaves what clang's left", () => {
    expect(texto(SIN)).toBe("saldo 110, movimientos [100, 10, 5000]");
    expect(texto(BASICA)).toBe("saldo 110, movimientos [100, 10]");
    expect(texto(FUERTE)).toBe("saldo 100, movimientos [100]");
  });

  test("the guarantee is measured on what is left", () => {
    expect(aplicar(SIN, LOTE).garantia).toBe("sin");
    expect(aplicar(BASICA, LOTE).garantia).toBe("basica");
    expect(aplicar(FUERTE, LOTE).garantia).toBe("fuerte");
    expect(aplicar(FUERTE, [10, 20]).cuenta.saldo).toBe(130);
    expect(
      aplicar({ auditaAntes: false, sobreCopia: true }, LOTE).garantia,
    ).toBe("fuerte");
  });

  test("a broken invariant is caught", () => {
    expect(CAPITULOS_GARANTIA.sin().at(-1)!.foto.fallo?.id).toBe("invariante");
  });
});

describe("las cadenas contra clang", () => {
  const dos = ["positivo", "doble"] as const;
  test("the same five texts", () => {
    expect(
      ["12", "-3", "x7", "", "12x"].map((t) => verResultado(cadena(t, dos))),
    ).toEqual([
      "24",
      "error negativo",
      "error no_numero",
      "error vacio",
      "error no_numero",
    ]);
  });
  test("order and recovery", () => {
    expect(verResultado(cadena("-3", ["doble", "positivo"]))).toBe(
      "error negativo",
    );
    expect(verResultado(cadena("x7", ["recuperar", "doble"]))).toBe("0");
    expect(entero("12x").ok).toBe(false);
  });
});

test("a reference dispatches and a copy slices", () => {
  expect(CAPITULOS_LANZAR.captura().at(-1)!.foto.salida).toEqual([
    `ref: ${WHAT.referencia}`,
    `valor: ${WHAT.valor}`,
  ]);
  expect(CAPITULOS_LANZAR.noexcept().at(-1)!.foto.fallo?.id).toBe("terminate");
});

test("costo.cpp stays more than a thousand times apart", () => {
  expect(COSTO.excepcion / COSTO.expected).toBeGreaterThan(1000);
});

test("the benches mark what the run gave", () => {
  expect(probarReceta(SIN, LOTE).logros).toEqual(["sin"]);
  expect(probarReceta(FUERTE, LOTE).logros).toEqual(["fuerte"]);
  expect(probarCadena("-3", ["positivo", "ninguno"]).logros).toEqual([
    "negativo",
  ]);
  expect(probarCadena("x7", ["recuperar", "ninguno"]).logros).toEqual([
    "valor",
    "recupera",
  ]);
});

test("every chapter asks, and every question has a computed answer", () => {
  const todos = [
    ...(Object.keys(CAPITULOS_GARANTIA) as CapituloGarantia[]).map((c) =>
      CAPITULOS_GARANTIA[c](),
    ),
    ...(Object.keys(CAPITULOS_LANZAR) as CapituloLanzar[]).map((c) =>
      CAPITULOS_LANZAR[c](),
    ),
    ...(Object.keys(CAPITULOS_RIELES) as CapituloRieles[]).map((c) =>
      CAPITULOS_RIELES[c](),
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
    for (const p of pasos)
      for (const l of p.lineas) expect(l).toBeLessThan(p.codigo!.length);
  }
});

test("throw; sends the same exception up", () => {
  expect(CAPITULOS_LANZAR.relanzar().at(-1)!.foto.salida).toEqual([
    "registra lote malo",
    "informa lote malo",
  ]);
});

test("a magic value counts as an amount", () => {
  expect(["12", "x7", "30"].reduce((s, t) => s + magico(t), 0)).toBe(41);
});

test("leer_monto says why, in the order of the real enum", () => {
  expect(["12", "", "x7", "-3"].map(leerMonto)).toEqual([
    { ok: true, v: 12 },
    { ok: false, e: "vacio" },
    { ok: false, e: "no_numero" },
    { ok: false, e: "negativo" },
  ]);
});

test("the bars of the copy are the measured ones", () => {
  expect(
    CAPITULOS_GARANTIA.costo()
      .at(-1)!
      .foto.barras.map((b) => b.valor),
  ).toEqual([COPIAR_US.directo, COPIAR_US.copia]);
});
