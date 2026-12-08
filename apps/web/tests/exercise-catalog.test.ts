import { describe, expect, test } from "bun:test";
import { buildExerciseCatalog } from "../scripts/exercise-catalog";
import catalog from "../src/api/exercise-catalog.generated.json";
import {
  createExerciseContent,
  type CatalogoEjercicios,
} from "../src/api/catalog-content";
import type { Entrada, Ledger } from "../src/lib/ejercicios/ledger";

const H1 = "1".repeat(64);
const H2 = "2".repeat(64);
const H3 = "3".repeat(64);
const MALA = "a".repeat(64);

const entrada = (
  partes: Record<string, string>,
  extra: Partial<Entrada> = {},
): Entrada => ({
  conceptos: [{ id: "c", nivel: 1 }],
  invalida: [],
  manifiesto: "m",
  partes,
  problema: "p",
  registrada: "2026-01-01T00:00:00Z",
  runner: { commit: "c".repeat(40), id: "r", repo: "https://x" },
  tipo: "focalizado",
  variantes: [{ concepto: "c", forma: "f", nivel: 1, variante: "a" }],
  ...extra,
});

const vigentes = (version: string) => [
  { id: "p", version, hechos: entrada({}) },
];

describe("catálogo de ejercicios del build", () => {
  test("el JSON generado coincide con el ledger y los ejercicios", () => {
    expect(buildExerciseCatalog()).toEqual(catalog as CatalogoEjercicios);
  });

  test("una versión del ledger sin su problema vigente sigue respondiendo", async () => {
    const ledger: Ledger = { [H1]: entrada({}) };
    const content = createExerciseContent(buildExerciseCatalog(ledger, []));
    expect((await content.version(H1))?.problemId).toBe("p");
    expect(await content.hasProblem("p")).toBe(true);
    expect(await content.alternatives("c", 1)).toEqual([]);
    expect(await content.version("x")).toBeNull();
    expect(await content.version(H2)).toBeNull();
  });

  test("una parte declarada en invalida invalida las versiones anteriores y las saca de alternatives", async () => {
    const ledger: Ledger = {
      [H1]: entrada({ "casos-publicos": MALA }),
      [H2]: entrada({ "casos-publicos": "b".repeat(64) }),
      [H3]: entrada(
        { "casos-publicos": "b".repeat(64) },
        {
          invalida: [
            {
              hash: MALA,
              motivo: "casos-incompletos",
              parte: "casos-publicos",
            },
          ],
          registrada: "2026-02-01T00:00:00Z",
        },
      ),
    };
    const content = createExerciseContent(
      buildExerciseCatalog(ledger, vigentes(H3)),
    );
    expect(await content.invalidations()).toEqual([
      {
        invalidatedAt: "2026-02-01T00:00:00Z",
        part: "casos-publicos",
        partHash: MALA,
        problemId: "p",
        reason: "casos-incompletos",
        versionHash: H1,
      },
    ]);
    expect((await content.version(H1))?.invalidated).toEqual({
      reason: "casos-incompletos",
      since: "2026-02-01T00:00:00Z",
    });
    expect((await content.version(H2))?.invalidated).toBeNull();
    expect(await content.alternatives("c", 1)).toEqual([
      { problemId: "p", version: H3, variant: "a", formId: "f" },
    ]);
    const vieja = createExerciseContent(
      buildExerciseCatalog(ledger, vigentes(H1)),
    );
    expect(await vieja.alternatives("c", 1)).toEqual([]);
  });

  test("una versión vigente que no está en el ledger falla", () => {
    expect(() => buildExerciseCatalog({}, vigentes(H1))).toThrow(
      /versiones\.json/,
    );
  });
});
