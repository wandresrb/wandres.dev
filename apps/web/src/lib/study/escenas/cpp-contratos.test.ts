import { expect, test } from "bun:test";
import {
  CAPITULOS_CONTRATOS,
  alLanzar,
  evaluaciones,
  probarModo,
} from "./cpp-contratos";
import {
  CAPITULOS_CUBRE,
  CAPITULOS_ENDURECIDO,
  probarDefensa,
} from "./cpp-endurecido";
import { distribuirFichas } from "./cpp-fichas";
import type { Capitulo } from "./cpp-mesa";

test("nothing about the outcome is asserted, and the date stays", () => {
  const t = [
    CAPITULOS_CONTRATOS.estado(),
    CAPITULOS_CONTRATOS.discusion(),
  ].flatMap((c) =>
    c.pasos.flatMap((p) => [
      p.texto,
      ...p.foto.zonas.flatMap((z) =>
        z.fichas.flatMap((f) => [f.titulo, ...(f.lineas ?? [])]),
      ),
    ]),
  );
  const s = t.join(" ");
  expect(s).toContain("Búzios");
  expect(s).toContain("16 al 21 de noviembre de 2026");
  expect(s).toContain("nadie lo sabe");
  expect(s).toContain("no toma partido");
});

test("predicates keep their rules", () => {
  expect(evaluaciones(0)).toBe(0);
  expect(evaluaciones(2)).toBe(2);
  expect(alLanzar().violacion).toBe(true);
});

test("the free chapter reaches each ending", () => {
  expect(probarModo("observe", 0).logros.has("estrella")).toBe(true);
  expect(probarModo("quick_enforce", 0).logros.has("rapido")).toBe(true);
  expect(probarModo("enforce", 2).logros.has("limpio")).toBe(true);
  expect(probarModo("observe", 0).pasos[0]!.foto.fallo?.id).toBe("division");
  expect(probarModo("enforce", 0).pasos[0]!.foto.fallo).toBeUndefined();
});

test("the free defence accepts only its own", () => {
  expect(probarDefensa("carrera", "tsan").logros.has("tsan")).toBe(true);
  expect(probarDefensa("carrera", "asan").logros.size).toBe(0);
  expect(probarDefensa("vector", "endurecer").logros.size).toBe(1);
});

const FICHAS: Record<string, () => Capitulo> = {
  ...CAPITULOS_CONTRATOS,
  ...CAPITULOS_CUBRE,
};

test("every chapter asks, answers and fits a phone", () => {
  for (const [nombre, f] of Object.entries(FICHAS)) {
    const { pasos } = f();
    expect(
      pasos.some((p) => p.predice),
      nombre,
    ).toBe(true);
    pasos.forEach((p, k) => {
      expect(p.texto, `${nombre} ${k}`).not.toBe("");
      if (p.predice)
        expect(
          p.predice.opciones.map((o) => o.id),
          nombre,
        ).toContain(p.predice.respuesta);
      const mapa = distribuirFichas(p.foto, true);
      for (const r of mapa.fichas.values())
        expect(r.x + r.w, nombre).toBeLessThanOrEqual(mapa.ancho);
    });
  }
  for (const [nombre, f] of Object.entries(CAPITULOS_ENDURECIDO))
    for (const p of f()) {
      expect(p.texto, nombre).not.toBe("");
      if (p.predice)
        expect(p.predice.opciones.map((o) => o.id)).toContain(
          p.predice.respuesta,
        );
    }
});
