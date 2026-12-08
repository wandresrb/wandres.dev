import { beforeEach, describe, expect, test } from "bun:test";
import { readdirSync } from "node:fs";
import { join } from "node:path";
import { learningRequest } from "../src/api/learning";
import type { EvidenceRow } from "../src/api/mastery";
import { MASTERY_RULE } from "../src/api/mastery-rule";
import {
  conceptStates,
  recalculateAll,
  recomputeTrio,
} from "../src/api/mastery-store";
import { sqliteD1 } from "./support/sqlite-d1";

const migrations = readdirSync(join(import.meta.dir, "../migrations"))
  .filter((file) => file.endsWith(".sql") && file !== "0001_auth.sql")
  .sort();

let db: Awaited<ReturnType<typeof sqliteD1>>["db"];
let sqlite: Awaited<ReturnType<typeof sqliteD1>>["sqlite"];
beforeEach(async () => {
  ({ db, sqlite } = await sqliteD1(migrations));
});

const day = (n: number) => new Date(Date.UTC(2026, 9, 1 + n, 12)).toISOString();
let seq = 0;

type Row = Partial<EvidenceRow> & {
  day: number;
  user?: string;
  concept?: string;
  level?: number;
};
function insert(row: Row) {
  const verification = row.verification ?? "server_evaluated";
  const id = `ev-${String(++seq).padStart(5, "0")}`;
  sqlite
    .query(
      `INSERT INTO concept_evidence(event_id,concept_id,level,route_id,user_id,origin,verification,passed,variant_id,form_id,assisted,version_hash,instance_id,context,occurred_at)
       VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
    )
    .run(
      row.eventId ?? id,
      row.concept ?? "heap-binario",
      row.level ?? 1,
      "estructuras-datos",
      row.user ?? "alice",
      row.origin ?? "web",
      verification,
      row.passed === false ? 0 : 1,
      "v/a",
      row.formId === undefined ? "juzgar-array" : row.formId,
      row.assisted ? 1 : 0,
      row.versionHash ?? (verification === "server_verified" ? "ver-1" : null),
      (row.origin ?? "web") === "web" && verification !== "client_reported"
        ? `inst-${id}`
        : null,
      "{}",
      day(row.day),
    );
}
const recompute = async (user = "alice", concept = "heap-binario", level = 1) =>
  db.batch(await recomputeTrio(db, user, concept, level));
const stateRows = () =>
  sqlite
    .query("SELECT * FROM concept_state ORDER BY user_id,concept_id,level")
    .all();

const FORMS = ["de-hijo-a-padre", "juzgar-arbol-dibujado", "juzgar-array"];
const progress = async (user = "alice") =>
  (await (
    await learningRequest(
      new Request("https://test/api/progress/concepts"),
      "progress/concepts",
      { DB: db },
      user,
    )
  ).json()) as {
    conceptId: string;
    sustainedLevel: number | null;
    currentLevel: number | null;
    levels: {
      level: number;
      state: string;
      passes: Record<string, number>;
      formsPassed: number;
      formsRequired: number;
      analyzed: boolean;
      missingForms: string[];
      invalidated?: { reason: string | null; version: string };
    }[];
    ruleVersion: number;
  }[];

describe("concept_state en D1", () => {
  test("escribir evidencia y recalcular el trío deja el estado esperado", async () => {
    insert({ day: 0, formId: FORMS[0]! });
    await recompute();
    expect(stateRows()).toMatchObject([
      {
        state: "practicando",
        forms_required: 3,
        forms_passed: 1,
        rule_version: MASTERY_RULE.version,
        passes_web: 1,
      },
    ]);
    insert({ day: 2, formId: FORMS[1]! });
    insert({ day: 9, formId: FORMS[2]! });
    await recompute();
    expect(stateRows()).toMatchObject([
      {
        state: "dominado",
        forms_passed: 3,
        first_pass_at: day(0),
        last_pass_at: day(9),
      },
    ]);
  });

  test("la lectura se acota por alumno: la evidencia de otro no entra al conteo", async () => {
    insert({ day: 0, user: "alice", formId: FORMS[0]! });
    for (const [d, form] of [
      [1, FORMS[0]!],
      [2, FORMS[1]!],
      [9, FORMS[2]!],
    ] as const)
      insert({ day: d, user: "bob", formId: form });
    await recompute("alice");
    await recompute("bob");
    expect(
      sqlite
        .query(
          "SELECT user_id,state,passes_web,forms_passed FROM concept_state ORDER BY 1",
        )
        .all(),
    ).toEqual([
      {
        user_id: "alice",
        state: "practicando",
        passes_web: 1,
        forms_passed: 1,
      },
      { user_id: "bob", state: "dominado", passes_web: 3, forms_passed: 3 },
    ]);
  });

  test("la evidencia pendiente del mismo batch cuenta sin estar escrita", async () => {
    insert({ day: 0, formId: FORMS[0]! });
    const pending: EvidenceRow = {
      eventId: "p1",
      origin: "web",
      verification: "server_evaluated",
      passed: true,
      formId: FORMS[1]!,
      assisted: false,
      versionHash: null,
      occurredAt: day(1),
    };
    await db.batch(
      await recomputeTrio(db, "alice", "heap-binario", 1, {
        pending: [pending],
      }),
    );
    expect(stateRows()).toMatchObject([{ forms_passed: 2 }]);
  });

  test("borrar concept_state y recalcular da exactamente lo mismo que ir evento por evento", async () => {
    const rng = (() => {
      let s = 7;
      return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
    })();
    const trios = [
      ["alice", "heap-binario", 1],
      ["bob", "heap-binario", 1],
      ["alice", "realocacion", 1],
      ["alice", "heap-binario", 2],
    ] as const;
    for (let i = 0; i < 60; i++) {
      const [user, concept, level] = trios[Math.floor(rng() * trios.length)]!;
      insert({
        day: Math.floor(rng() * 40),
        user,
        concept,
        level,
        passed: rng() < 0.7,
        formId: FORMS[Math.floor(rng() * 3)]!,
        origin: (["web", "app", "repaso"] as const)[Math.floor(rng() * 3)]!,
        verification: "server_evaluated",
        assisted: rng() < 0.15,
      });
      await recompute(user, concept, level);
    }
    const incremental = stateRows();
    expect(incremental.length).toBe(4);
    sqlite.run("DELETE FROM concept_state");
    expect(await recalculateAll(db)).toBe(4);
    expect(stateRows()).toEqual(incremental);
  });

  const UNANALYZED = "concepto-sin-analisis";
  test("un concepto sin formas en el catálogo (forms_required 0) nunca es dominado", async () => {
    for (let d = 0; d < 30; d += 3)
      insert({ day: d, concept: UNANALYZED, formId: "una-forma" });
    await recompute("alice", UNANALYZED, 1);
    expect(stateRows()).toMatchObject([
      { concept_id: UNANALYZED, state: "practicando", forms_required: 0 },
    ]);
    const [concept] = await progress();
    expect(concept!.levels[0]).toMatchObject({
      analyzed: false,
      formsRequired: 0,
    });
    expect(concept!.sustainedLevel).toBeNull();
  });

  test("invalidar una versión: mismo estado que sin sus filas, con lost_by_version", async () => {
    insert({
      day: 0,
      formId: FORMS[0]!,
      origin: "app",
      verification: "server_verified",
      versionHash: "bad",
    });
    insert({ day: 2, formId: FORMS[1]! });
    insert({ day: 9, formId: FORMS[2]! });
    await recompute();
    expect(stateRows()).toMatchObject([
      { state: "dominado", lost_by_version: null },
    ]);
    sqlite.run(
      "INSERT INTO invalidated_version(version_hash,invalidated_at,reason) VALUES('bad',?,?)",
      [day(20), "casos-incompletos"],
    );
    expect(await recalculateAll(db, { versionHash: "bad" })).toBe(1);
    expect(stateRows()).toMatchObject([
      {
        state: "practicando",
        lost_by_version: "bad",
        passes_app: 0,
        forms_passed: 2,
      },
    ]);
    const [concept] = await progress();
    expect(concept!.levels[0]).toMatchObject({
      state: "practicando",
      missingForms: [FORMS[0]],
      invalidated: { reason: "casos-incompletos", version: "bad" },
    });
    insert({ day: 21, formId: FORMS[1]! });
    await recompute();
    expect(stateRows()).toMatchObject([
      { state: "practicando", lost_by_version: "bad" },
    ]);
  });

  test("recalculateAll con --version solo toca los tríos de esa versión; sin ella, los de regla vieja", async () => {
    insert({
      day: 0,
      user: "alice",
      versionHash: "h1",
      verification: "server_verified",
      origin: "app",
    });
    insert({ day: 0, user: "bob" });
    await recompute("alice");
    await recompute("bob");
    sqlite.run(
      "UPDATE concept_state SET rule_version = 0, state = 'visto' WHERE user_id = 'bob'",
    );
    sqlite.run(
      "UPDATE concept_state SET state = 'visto' WHERE user_id = 'alice'",
    );
    expect(await recalculateAll(db, { versionHash: "h1" })).toBe(1);
    expect(
      sqlite.query("SELECT user_id,state FROM concept_state ORDER BY 1").all(),
    ).toEqual([
      { user_id: "alice", state: "practicando" },
      { user_id: "bob", state: "visto" },
    ]);
    expect(await recalculateAll(db)).toBe(1);
    expect(
      sqlite
        .query("SELECT rule_version FROM concept_state WHERE user_id = 'bob'")
        .get(),
    ).toEqual({ rule_version: MASTERY_RULE.version });
    expect(await recalculateAll(db)).toBe(0);
    expect(
      sqlite
        .query("SELECT state FROM concept_state WHERE user_id = 'bob'")
        .get(),
    ).toEqual({ state: "practicando" });
  });
});

describe("GET /api/progress/concepts", () => {
  test("un alumno de prueba lee su estado por concepto, con origen, formas y faltantes", async () => {
    insert({ day: 0, formId: FORMS[0]!, origin: "web" });
    insert({
      day: 2,
      formId: FORMS[1]!,
      origin: "app",
      verification: "server_verified",
      versionHash: "v1",
    });
    insert({ day: 4, formId: FORMS[1]!, origin: "repaso" });
    await recompute();
    insert({ day: 1, user: "bob" });
    await recompute("bob");
    const response = await progress("alice");
    expect(response).toHaveLength(1);
    expect(response[0]).toMatchObject({
      conceptId: "heap-binario",
      sustainedLevel: null,
      currentLevel: 1,
      ruleVersion: MASTERY_RULE.version,
      levels: [
        {
          level: 1,
          state: "practicando",
          passes: { web: 1, app: 1, review: 1 },
          formsPassed: 2,
          formsRequired: 3,
          analyzed: true,
          missingForms: ["juzgar-array"],
        },
      ],
    });
    expect(await progress("nadie")).toEqual([]);
  });

  describe("missingForms sale de la proyección (hilo del #235)", () => {
    const catalog =
      (extra: { id: string; desde?: string }[] = []) =>
      () => [{ id: "a" }, { id: "b" }, ...extra];
    const trio = async (
      forms: ReturnType<typeof catalog>,
      rule = MASTERY_RULE,
    ) => {
      await db.batch(
        await recomputeTrio(db, "alice", "heap-binario", 1, { forms, rule }),
      );
      const [concept] = await conceptStates(db, "alice", forms, rule);
      return concept!.levels[0]!;
    };

    test("lo informado por el cliente no cubre la forma: missingForms la lista", async () => {
      insert({
        day: 0,
        formId: "a",
        origin: "app",
        verification: "server_verified",
        versionHash: "v1",
      });
      insert({ day: 1, formId: "b", verification: "client_reported" });
      const level = await trio(catalog());
      expect(level).toMatchObject({ formsPassed: 1, formsRequired: 2 });
      expect(level.missingForms).toEqual(["b"]);
    });

    test("con countClientReported en true, la misma evidencia sí la cubre", async () => {
      insert({
        day: 0,
        formId: "a",
        origin: "app",
        verification: "server_verified",
        versionHash: "v1",
      });
      insert({ day: 1, formId: "b", verification: "client_reported" });
      const level = await trio(catalog(), {
        ...MASTERY_RULE,
        countClientReported: true,
      });
      expect(level).toMatchObject({ formsPassed: 2, formsRequired: 2 });
      expect(level.missingForms).toEqual([]);
    });

    test("una forma con desde posterior a la evidencia no cuenta como faltante", async () => {
      insert({ day: 0, formId: "a" });
      const level = await trio(catalog([{ id: "c", desde: "2026-10-20" }]));
      expect(level).toMatchObject({ formsPassed: 1, formsRequired: 2 });
      expect(level.missingForms).toEqual(["b"]);
      expect(level.formsRequired - level.formsPassed).toBe(
        level.missingForms.length,
      );
    });

    test("un acierto con ayuda no cubre la forma, salvo que la regla lo cuente", async () => {
      insert({ day: 0, formId: "a" });
      insert({ day: 1, formId: "b", assisted: true });
      expect((await trio(catalog())).missingForms).toEqual(["b"]);
      const counted = await trio(catalog(), {
        ...MASTERY_RULE,
        countAssisted: true,
      });
      expect(counted.formsPassed).toBe(2);
      expect(counted.missingForms).toEqual([]);
    });

    test("la evidencia de una versión invalidada no cubre la forma", async () => {
      insert({ day: 0, formId: "a" });
      insert({
        day: 1,
        formId: "b",
        origin: "app",
        verification: "server_verified",
        versionHash: "mala",
      });
      sqlite
        .query(
          "INSERT INTO invalidated_version(version_hash,invalidated_at,reason) VALUES('mala',?,'casos-incompletos')",
        )
        .run(day(2));
      const level = await trio(catalog());
      expect(level.missingForms).toEqual(["b"]);
    });
  });
});
