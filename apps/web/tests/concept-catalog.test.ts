import { describe, expect, test } from "bun:test";
import { buildConceptCatalog } from "../scripts/concept-catalog";
import catalog from "../src/api/concept-catalog.generated.json";

describe("catálogo de conceptos del build", () => {
  test("el JSON generado coincide con curriculum/conceptos", () => {
    expect(buildConceptCatalog()).toEqual(catalog);
  });
});
