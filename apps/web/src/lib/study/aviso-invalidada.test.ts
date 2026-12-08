import { expect, test } from "bun:test";
import { avisosInvalidadas, textoAviso } from "./aviso-invalidada";

test("el texto cambia según el motivo", () => {
  const casos = textoAviso({ motivo: "casos-incompletos", sugerida: null });
  const enunciado = textoAviso({ motivo: "enunciado-ambiguo", sugerida: null });
  expect(casos.explicacion).toContain("casos de prueba incompletos");
  expect(enunciado.explicacion).toContain("enunciado ambiguo");
  expect(casos.explicacion).not.toBe(enunciado.explicacion);
});

test("un motivo desconocido cae en el texto genérico", () => {
  expect(
    textoAviso({ motivo: "otro-motivo", sugerida: null }).explicacion,
  ).toContain("fue retirado");
  expect(textoAviso({ motivo: "", sugerida: null }).explicacion).toContain(
    "fue retirado",
  );
});

test("con variante sugerida la nombra; sin ella dice que no hay otra", () => {
  expect(
    textoAviso({
      motivo: "casos-incompletos",
      sugerida: { problemId: "problema-x", variant: "a" },
    }).siguiente,
  ).toContain("problema-x");
  expect(
    textoAviso({ motivo: "casos-incompletos", sugerida: null }).siguiente,
  ).toContain("no hay otra variante");
});

test("avisosInvalidadas lista solo los niveles invalidados", () => {
  expect(
    avisosInvalidadas([
      {
        conceptId: "c-uno",
        levels: [
          { level: 1 },
          {
            level: 2,
            invalidated: {
              reason: "enunciado-ambiguo",
              version: "h",
              suggested: { problemId: "p", variant: "v" },
            },
          },
        ],
      },
      { conceptId: "c-dos", levels: [{ level: 1 }] },
    ]),
  ).toEqual([
    {
      conceptId: "c-uno",
      level: 2,
      motivo: "enunciado-ambiguo",
      sugerida: { problemId: "p", variant: "v" },
    },
  ]);
});
