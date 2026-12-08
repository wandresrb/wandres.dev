import { expect, test } from "bun:test";
import {
  CAPITULOS_DEDUCIR,
  probarForma,
  type CapituloDeducir,
} from "./cpp-deducir";
import { distribuirFichas } from "./cpp-fichas";
import {
  CAPITULOS_FLAT,
  FlatSim,
  operarFlat,
  type CapituloFlat,
} from "./cpp-flat";
import {
  CAPITULOS_MDSPAN,
  probarCelda,
  type CapituloMdspan,
} from "./cpp-mdspan";
import { CAPITULOS_MEDIDAS } from "./cpp-medir";
import type { Capitulo } from "./cpp-mesa";
import {
  CAPITULOS_PIEZAS,
  probarFormato,
  type CapituloPiezas,
} from "./cpp-piezas";

test("the free chapters reach their challenges", () => {
  const f = new FlatSim();
  for (const k of ["c", "f", "j"]) f.insertar(k, 0);
  expect(operarFlat(f, "insertar", "a").logros.has("inicio")).toBe(true);
  expect(operarFlat(f, "insertar", "z").logros.has("final")).toBe(true);
  expect(operarFlat(f, "buscar", "m").logros.has("falta")).toBe(true);
  expect(probarCelda(0, 1, "left").logros.has("distinta")).toBe(true);
  expect(probarCelda(0, 0, "left").logros.has("igual")).toBe(true);
  expect(probarFormato("x", 255).pasos[0]!.foto.salida).toEqual(["[ff]"]);
  expect(probarForma("cc").pasos.length).toBe(1);
});

function fichas(n: string, { pasos, codigo }: Capitulo) {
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
  for (const n of Object.keys(CAPITULOS_DEDUCIR) as CapituloDeducir[])
    fichas(n, CAPITULOS_DEDUCIR[n]());
  for (const n of Object.keys(CAPITULOS_PIEZAS) as CapituloPiezas[])
    fichas(n, CAPITULOS_PIEZAS[n]());
  const celdas = [
    ...(Object.keys(CAPITULOS_FLAT) as CapituloFlat[]).map((n) =>
      CAPITULOS_FLAT[n](),
    ),
    ...(Object.keys(CAPITULOS_MDSPAN) as CapituloMdspan[]).map((n) =>
      CAPITULOS_MDSPAN[n](),
    ),
  ];
  for (const pasos of celdas) {
    expect(pasos.some((p) => p.predice)).toBe(true);
    for (const p of pasos) {
      if (p.predice)
        expect(
          p.predice.opciones.map((o) => o.id),
          p.predice.pregunta,
        ).toContain(p.predice.respuesta);
      for (const l of p.lineas) expect(p.codigo![l], p.texto).toBeDefined();
    }
  }
  for (const id of ["flat-insertar", "flat-leer"] as const)
    expect(CAPITULOS_MEDIDAS[id]().some((p) => p.predice)).toBe(true);
});
