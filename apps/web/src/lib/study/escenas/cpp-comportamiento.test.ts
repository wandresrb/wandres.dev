import { expect, test } from "bun:test";
import { distribuirFichas } from "./cpp-fichas";
import {
  CAPITULOS_BYTES,
  CAPITULOS_CASOS,
  type CapituloBytes,
} from "./cpp-casos";
import { CAPITULOS_CATEGORIAS } from "./cpp-categorias-ub";
import type { Capitulo } from "./cpp-mesa";
import {
  CAPITULOS_OPTIMIZADOR,
  LEE,
  LEE_BIEN,
  optimizar,
  probarLee,
} from "./cpp-optimizador";
import { CAPITULOS_REVISAR, probarCopia } from "./cpp-revisar";

function revisarFichas(n: string, { pasos, codigo }: Capitulo) {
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
      expect((p.codigo ?? codigo)[l], `${n}: ${p.texto}`).toBeDefined();
    for (const a of [false, true])
      expect(distribuirFichas(p.foto, a).alto).toBeGreaterThan(0);
  }
}

test("every chapter asks and points at code that exists", () => {
  const grupos = [
    [CAPITULOS_OPTIMIZADOR, Object.keys(CAPITULOS_OPTIMIZADOR)],
    [CAPITULOS_CATEGORIAS, Object.keys(CAPITULOS_CATEGORIAS)],
    [CAPITULOS_CASOS, Object.keys(CAPITULOS_CASOS)],
    [CAPITULOS_REVISAR, Object.keys(CAPITULOS_REVISAR)],
  ] as const;
  for (const [g, nombres] of grupos)
    for (const n of nombres)
      revisarFichas(n, (g as Record<string, () => Capitulo>)[n]!() as Capitulo);
});

test("the byte chapters ask and point at code that exists", () => {
  for (const n of Object.keys(CAPITULOS_BYTES) as CapituloBytes[]) {
    const { pasos, codigo } = CAPITULOS_BYTES[n]();
    expect(pasos.some((p) => p.predice)).toBe(true);
    for (const p of pasos) {
      if (p.predice)
        expect(p.predice.opciones.map((o) => o.id)).toContain(
          p.predice.respuesta,
        );
      for (const l of p.lineas) expect(codigo[l]).toBeDefined();
    }
  }
});

test("the optimizer drops the check exactly where clang did", () => {
  const dosdos = { optimiza: true, conservaNulos: false };
  expect(optimizar(LEE, dosdos).borradas).toEqual([{ tipo: "si-nulo" }]);
  expect(optimizar(LEE_BIEN, dosdos).borradas).toEqual([]);
  expect(
    optimizar(LEE, { optimiza: true, conservaNulos: true }).borradas,
  ).toEqual([]);
  expect(
    optimizar(LEE, { optimiza: false, conservaNulos: false }).quedan,
  ).toEqual([...LEE]);
  const logros = (a: boolean, b: boolean) =>
    probarLee({ ifPrimero: a, conservaNulos: b }).logros;
  expect(logros(false, false).has("borra")).toBe(true);
  expect(logros(true, false).has("arregla")).toBe(true);
  expect(logros(false, true).has("bandera")).toBe(true);
});

test("the free copy reaches its challenges", () => {
  expect(probarCopia(2147483640, "vieja").logros.has("desborda")).toBe(true);
  expect(probarCopia(-1, "vieja").logros.has("signo")).toBe(true);
  expect(probarCopia(-1, "nueva").logros.has("para")).toBe(true);
  expect(probarCopia(100, "vieja").logros.size).toBe(0);
});
