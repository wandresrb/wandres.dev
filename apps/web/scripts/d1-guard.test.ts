import { describe, expect, test } from "bun:test";
import { evaluate } from "./d1-guard";
import { previewDecision } from "./d1-guard-preview";

const sinPendientes = `Resource location: remote\n\n✅ No migrations to apply!\n`;
const conPendientes = `Migrations to be applied:\n┌────────────────────┐\n│ name               │\n├────────────────────┤\n│ 0012_agrega_x.sql  │\n├────────────────────┤\n│ 0013_quita_y.sql   │\n└────────────────────┘\n`;

describe("evaluate", () => {
  test("sin pendientes pasa", () => {
    expect(evaluate(sinPendientes, 0).ok).toBe(true);
  });

  test("con pendientes falla y nombra las migraciones", () => {
    const r = evaluate(conPendientes, 0);
    expect(r.ok).toBe(false);
    expect(r.message).toContain("0012_agrega_x.sql");
    expect(r.message).toContain("0013_quita_y.sql");
    expect(r.message).toContain("just desplegar-produccion");
  });

  test("salida vacía falla cerrado", () => {
    const r = evaluate("", 0);
    expect(r.ok).toBe(false);
    expect(r.message).toContain("no pude leer las migraciones pendientes");
  });

  test("salida ilegible falla cerrado", () => {
    expect(evaluate("¯\\_(ツ)_/¯", 0).ok).toBe(false);
  });

  test("exitCode distinto de 0 falla aunque diga que no hay pendientes", () => {
    expect(evaluate(sinPendientes, 1).ok).toBe(false);
  });

  test("exitCode distinto de 0 con pendientes falla", () => {
    expect(evaluate(conPendientes, 2).ok).toBe(false);
  });
});

describe("previewDecision", () => {
  test("sin pendientes pasa en cualquier rama", () => {
    expect(previewDecision("feat/x", sinPendientes, 0).ok).toBe(true);
  });

  test("una rama con migraciones nuevas falla y las nombra", () => {
    const r = previewDecision("feat/x", conPendientes, 0);
    expect(r.ok).toBe(false);
    expect(r.message).toContain("feat/x");
    expect(r.message).toContain("0012_agrega_x.sql");
    expect(r.message).toContain("Solo `main` migra");
  });

  test("salida ilegible o wrangler con error falla cerrado", () => {
    expect(previewDecision("feat/x", "", 0).ok).toBe(false);
    expect(previewDecision("feat/x", sinPendientes, 1).ok).toBe(false);
  });
});
