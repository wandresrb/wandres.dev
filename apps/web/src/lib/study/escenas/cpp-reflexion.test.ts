import { expect, test } from "bun:test";
import { CAPITULOS_EXPANSION } from "./cpp-expansion";
import { distribuirFichas } from "./cpp-fichas";
import { CAPITULOS_GENERAR, REGISTRO } from "./cpp-generar";
import type { Capitulo } from "./cpp-mesa";
import {
  CAPITULOS_REFLEXION,
  ENTIDADES,
  FUNCIONES,
  consultarInfo,
  definirAgregado,
  miembrosDe,
  probarConsulta,
  reflejaClase,
  type Clase,
} from "./cpp-reflexion";
import { CAPITULOS_TABLA } from "./cpp-tabla";

test("access contexts follow private", () => {
  const c: Clase = {
    nombre: "C",
    campos: [
      { nombre: "a", tipo: "int" },
      { nombre: "b", tipo: "int", privado: true },
    ],
  };
  const n = (x: "current" | "unprivileged" | "unchecked", d = false) =>
    miembrosDe(reflejaClase(c), x, d)!.length;
  expect(n("unprivileged")).toBe(1);
  expect(n("current")).toBe(1);
  expect(n("current", true)).toBe(2);
  expect(n("unchecked")).toBe(2);
});

test("define_aggregate keeps its two rules", () => {
  expect(
    definirAgregado("R", REGISTRO, ["R", "int", "double"]).error,
  ).toBeDefined();
  expect(definirAgregado("R", REGISTRO, ["int"]).error).toBeDefined();
});

test("every free query gives an answer or says it would not compile", () => {
  for (const e of ENTIDADES)
    for (const f of FUNCIONES) {
      const r = probarConsulta(e.id, f.id);
      expect(r.pasos).toHaveLength(1);
      expect(r.pasos[0]!.texto).not.toBe("");
    }
  expect(consultarInfo("identifier_of", ENTIDADES[1]!.info)).toBe('"x"');
  expect(consultarInfo("type_of", ENTIDADES[1]!.info)).toBe("^^int");
  expect(consultarInfo("identifier_of", ENTIDADES[4]!.info)).toBeUndefined();
  expect(probarConsulta("int", "type_of").logros.has("error")).toBe(true);
  expect(
    probarConsulta("punto", "nonstatic_data_members_of").logros.has("campos"),
  ).toBe(true);
});

const FICHAS: Record<string, () => Capitulo> = {
  ...CAPITULOS_REFLEXION,
  ...CAPITULOS_EXPANSION,
  ...CAPITULOS_GENERAR,
  ...CAPITULOS_TABLA,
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
});
