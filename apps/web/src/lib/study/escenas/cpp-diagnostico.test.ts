import { expect, test } from "bun:test";
import { distribuirFichas } from "./cpp-fichas";
import {
  CAPITULOS_MEDIDAS,
  EJEMPLO,
  amdahl,
  media,
  mediana,
  pasosAmdahl,
  pasosResumir,
  percentil,
  type IdMedida,
} from "./cpp-medir";
import {
  CAPITULOS_REDES,
  alcance,
  fuzzear,
  type CapituloRedes,
} from "./cpp-redes";
import {
  CAPITULOS_SOMBRA,
  acceder,
  probarAcceso,
  salta,
  type CapituloSombra,
} from "./cpp-sombra";

test("the check decides each access", () => {
  expect(salta(0, 0, 4)).toBe(false);
  expect(salta(3, 0, 4)).toBe(true);
  expect(salta(3, 0, 1)).toBe(false);
  expect(acceder(12, true, 8, 4).salta).toBe(false);
  expect(acceder(12, true, 12, 4).salta).toBe(true);
  expect(acceder(12, false, 0, 4).salta).toBe(true);
  expect(acceder(12, true, 16, 4).sombra).toBe(0xfa);
  expect(
    probarAcceso({ tam: 12, vivo: true, offset: 8, t: 4 }).logros.has(
      "parcial",
    ),
  ).toBe(true);
  expect(
    probarAcceso({ tam: 12, vivo: true, offset: 12, t: 4 }).logros.has("borde"),
  ).toBe(true);
  expect(
    probarAcceso({ tam: 12, vivo: true, offset: 16, t: 4 }).logros.has("roja"),
  ).toBe(true);
  expect(
    probarAcceso({ tam: 12, vivo: false, offset: 0, t: 4 }).logros.has(
      "liberada",
    ),
  ).toBe(true);
});

test("the fuzzer reaches the end by keeping what goes further", () => {
  const h = fuzzear();
  expect(h.at(-1)!.entrada).toBe("FUZZ");
  expect(h.map((x) => x.alcance)).toEqual(h.map((_, k) => k));
  expect(alcance("FUAA")).toBe(2);
});

test("the summaries compute", () => {
  expect(media(EJEMPLO)).toBeCloseTo(183 / 9);
  expect(mediana(EJEMPLO)).toBe(12);
  expect(percentil(EJEMPLO, 0.95)).toBe(90);
  expect(percentil([10, 10, 10, 11, 11, 11, 12, 12, 400], 0.95)).toBe(400);
  expect(amdahl(0.1, 10)).toBeCloseTo(91);
  expect(amdahl(0.2, 2)).toBeCloseTo(90);
  expect(amdahl(0.6, 1 / 0.7)).toBeCloseTo(82);
});

test("every chapter asks and points at code that exists", () => {
  for (const n of Object.keys(CAPITULOS_REDES) as CapituloRedes[]) {
    const { pasos, codigo } = CAPITULOS_REDES[n]();
    expect(
      pasos.some((p) => p.predice),
      n,
    ).toBe(true);
    for (const p of pasos) {
      if (p.predice)
        expect(
          p.predice.opciones.map((o) => o.id),
          `${n}: ${p.predice.pregunta}`,
        ).toContain(p.predice.respuesta);
      for (const l of p.lineas)
        expect(codigo[l], `${n}: ${p.texto}`).toBeDefined();
      for (const a of [false, true])
        expect(distribuirFichas(p.foto, a).alto).toBeGreaterThan(0);
    }
  }
  const grupos = [
    ...(Object.keys(CAPITULOS_SOMBRA) as CapituloSombra[]).map((n) =>
      CAPITULOS_SOMBRA[n](),
    ),
    pasosResumir(),
    pasosAmdahl(),
  ];
  for (const pasos of grupos) {
    expect(pasos.some((p) => p.predice)).toBe(true);
    for (const p of pasos) {
      if (p.predice)
        expect(p.predice.opciones.map((o) => o.id)).toContain(
          p.predice.respuesta,
        );
      for (const l of p.lineas) expect(p.codigo![l]).toBeDefined();
    }
  }
  for (const id of Object.keys(CAPITULOS_MEDIDAS) as IdMedida[]) {
    const pasos = CAPITULOS_MEDIDAS[id]();
    expect(
      pasos.some((p) => p.predice),
      id,
    ).toBe(true);
    for (const p of pasos)
      if (p.predice)
        expect(p.predice.opciones.map((o) => o.id)).toContain(
          p.predice.respuesta,
        );
  }
});
