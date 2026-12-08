import { beforeEach, describe, expect, test } from "bun:test";
import { readdirSync } from "node:fs";
import { join } from "node:path";
import { syncInvalidations } from "../src/api/invalidation-sync";
import { conceptStates, recomputeTrio } from "../src/api/mastery-store";
import type { FormSpec } from "../src/api/mastery";
import { fakeExercises } from "./support/exercise-content";
import { sqliteD1 } from "./support/sqlite-d1";

const migrations = readdirSync(join(import.meta.dir, "../migrations"))
  .filter((file) => file.endsWith(".sql") && file !== "0001_auth.sql")
  .sort();

let db: Awaited<ReturnType<typeof sqliteD1>>["db"];
let sqlite: Awaited<ReturnType<typeof sqliteD1>>["sqlite"];
beforeEach(async () => {
  ({ db, sqlite } = await sqliteD1(migrations));
});

const CONCEPT = "concepto-de-prueba";
const FORMS = ["forma-a", "forma-b", "forma-c"];
const forms = (): FormSpec[] => FORMS.map((id) => ({ id }));
const day = (n: number) => new Date(Date.UTC(2026, 9, 1 + n, 12)).toISOString();
let seq = 0;

function insert(
  user: string,
  dayOffset: number,
  formId: string,
  versionHash: string | null,
  level = 1,
) {
  const id = `ev-${String(++seq).padStart(5, "0")}`;
  sqlite
    .query(
      `INSERT INTO concept_evidence(event_id,concept_id,level,route_id,user_id,origin,verification,passed,variant_id,form_id,assisted,version_hash,instance_id,context,occurred_at)
       VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
    )
    .run(
      id,
      CONCEPT,
      level,
      "ruta-de-prueba",
      user,
      "app",
      "server_verified",
      1,
      "v/a",
      formId,
      0,
      versionHash,
      null,
      "{}",
      day(dayOffset),
    );
}

const recomputeAll = async (user: string) =>
  db.batch(await recomputeTrio(db, user, CONCEPT, 1, { forms }));
const states = () =>
  sqlite
    .query(
      "SELECT user_id,state,lost_by_version,passes_app,forms_passed FROM concept_state ORDER BY user_id",
    )
    .all();
const invalidatedRows = () =>
  sqlite
    .query("SELECT version_hash,invalidated_at,reason FROM invalidated_version")
    .all();
const evidenceCount = () =>
  (
    sqlite.query("SELECT COUNT(*) AS n FROM concept_evidence").get() as {
      n: number;
    }
  ).n;

const invalidation = (versionHash: string, reason = "casos-incompletos") => ({
  versionHash,
  problemId: "problema-de-prueba",
  part: "casos",
  partHash: "p".repeat(64),
  reason,
  invalidatedAt: day(20),
});

async function seed() {
  insert("alice", 0, FORMS[0]!, "malo");
  insert("alice", 2, FORMS[1]!, "bueno");
  insert("alice", 9, FORMS[2]!, "bueno");
  insert("bob", 0, FORMS[0]!, "bueno");
  insert("bob", 2, FORMS[1]!, "bueno");
  insert("bob", 9, FORMS[2]!, "bueno");
  await recomputeAll("alice");
  await recomputeAll("bob");
}

describe("syncInvalidations", () => {
  test("copia la invalidación y recalcula solo los tríos con evidencia de esa versión", async () => {
    await seed();
    expect(states()).toMatchObject([
      { user_id: "alice", state: "dominado", lost_by_version: null },
      { user_id: "bob", state: "dominado", lost_by_version: null },
    ]);
    const content = fakeExercises({}, [], {
      invalidations: [invalidation("malo")],
    });
    expect(await syncInvalidations(db, content, { forms })).toEqual({
      added: 1,
      recalculated: 1,
    });
    expect(invalidatedRows()).toEqual([
      {
        version_hash: "malo",
        invalidated_at: day(20),
        reason: "casos-incompletos",
      },
    ]);
    expect(states()).toMatchObject([
      {
        user_id: "alice",
        state: "practicando",
        lost_by_version: "malo",
        passes_app: 2,
        forms_passed: 2,
      },
      { user_id: "bob", state: "dominado", lost_by_version: null },
    ]);
  });

  test("es idempotente: la segunda corrida no cambia nada", async () => {
    await seed();
    const content = fakeExercises({}, [], {
      invalidations: [invalidation("malo")],
    });
    await syncInvalidations(db, content, { forms });
    const before = states();
    expect(await syncInvalidations(db, content, { forms })).toEqual({
      added: 0,
      recalculated: 0,
    });
    expect(states()).toEqual(before);
    expect(invalidatedRows()).toHaveLength(1);
  });

  test("no borra evidencia ni la racha", async () => {
    await seed();
    const streakBefore = sqlite
      .query("SELECT COUNT(*) AS n FROM constancy_activity")
      .get();
    const evidenceBefore = evidenceCount();
    await syncInvalidations(
      db,
      fakeExercises({}, [], { invalidations: [invalidation("malo")] }),
      { forms },
    );
    expect(evidenceCount()).toBe(evidenceBefore);
    expect(
      sqlite.query("SELECT COUNT(*) AS n FROM constancy_activity").get(),
    ).toEqual(streakBefore);
  });

  test("si se corta a mitad, la siguiente corrida termina el trabajo", async () => {
    await seed();
    insert("alice", 3, FORMS[0]!, "malo", 2);
    insert("alice", 5, FORMS[1]!, "bueno", 2);
    insert("alice", 12, FORMS[2]!, "bueno", 2);
    await db.batch(await recomputeTrio(db, "alice", CONCEPT, 2, { forms }));
    const content = fakeExercises({}, [], {
      invalidations: [invalidation("malo")],
    });
    const original = db.batch.bind(db);
    let calls = 0;
    db.batch = async (statements) => {
      if (++calls === 2) throw new Error("corte");
      return original(statements);
    };
    await expect(
      syncInvalidations(db, content, { forms, batchSize: 1 }),
    ).rejects.toThrow("corte");
    expect(invalidatedRows()).toEqual([]);
    db.batch = original;
    expect(await syncInvalidations(db, content, { forms })).toEqual({
      added: 1,
      recalculated: 2,
    });
    expect(invalidatedRows()).toHaveLength(1);
    expect(
      sqlite
        .query(
          "SELECT level,lost_by_version FROM concept_state WHERE user_id='alice' ORDER BY level",
        )
        .all(),
    ).toEqual([
      { level: 1, lost_by_version: "malo" },
      { level: 2, lost_by_version: "malo" },
    ]);
  });

  test("conserva el motivo de cada versión y acepta varias a la vez", async () => {
    await seed();
    insert("bob", 12, FORMS[0]!, "ambiguo");
    await syncInvalidations(
      db,
      fakeExercises({}, [], {
        invalidations: [
          invalidation("malo"),
          invalidation("ambiguo", "enunciado-ambiguo"),
        ],
      }),
      { forms },
    );
    expect(invalidatedRows()).toMatchObject([
      { version_hash: "malo", reason: "casos-incompletos" },
      { version_hash: "ambiguo", reason: "enunciado-ambiguo" },
    ]);
  });
});

describe("C7: suggested", () => {
  const option = (problemId: string, variant: string, formId: string) => ({
    problemId,
    version: "v".repeat(64),
    variant,
    formId,
  });

  async function invalidated() {
    await seed();
    await syncInvalidations(
      db,
      fakeExercises({}, [], { invalidations: [invalidation("malo")] }),
      { forms },
    );
  }
  const levelOf = async (
    alternatives: (
      c: string,
      l: number,
    ) => Promise<ReturnType<typeof option>[]>,
  ) => {
    const [concept] = await conceptStates(
      db,
      "alice",
      forms,
      undefined,
      alternatives,
    );
    return concept!.levels[0]!;
  };

  test("prefiere una variante de una forma que le falta al alumno", async () => {
    await invalidated();
    const level = await levelOf(async () => [
      option("p-uno", "x", FORMS[1]!),
      option("p-dos", "y", FORMS[0]!),
    ]);
    expect(level.invalidated).toEqual({
      reason: "casos-incompletos",
      version: "malo",
      suggested: { problemId: "p-dos", variant: "y" },
    });
  });

  test("sin forma faltante entre las opciones, ofrece la primera", async () => {
    await invalidated();
    const level = await levelOf(async () => [option("p-uno", "x", FORMS[1]!)]);
    expect(level.invalidated?.suggested).toEqual({
      problemId: "p-uno",
      variant: "x",
    });
  });

  test("sin alternativas, o si la consulta falla, es null", async () => {
    await invalidated();
    expect((await levelOf(async () => [])).invalidated?.suggested).toBeNull();
    expect(
      (
        await levelOf(async () => {
          throw new Error("sin servicio");
        })
      ).invalidated?.suggested,
    ).toBeNull();
  });

  test("sin invalidación no hay aviso ni se consultan alternativas", async () => {
    await seed();
    let asked = 0;
    const level = await levelOf(async () => {
      asked++;
      return [];
    });
    expect(level.invalidated).toBeUndefined();
    expect(asked).toBe(0);
  });
});
