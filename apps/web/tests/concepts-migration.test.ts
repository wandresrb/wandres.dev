import { expect, test } from "bun:test";
import { sqliteD1 } from "./support/sqlite-d1";

const migrations = [
  "0002_learning.sql",
  "0003_study_progress.sql",
  "0005_review_event.sql",
  "0006_evidence_source.sql",
  "0009_study_moments.sql",
  "0010_achievements.sql",
  "0011_content_agnostic.sql",
  "0012_concepts.sql",
];

const evidence = {
  event_id: "e1",
  concept_id: "heap-binario",
  level: 1,
  route_id: "estructuras-datos",
  topic_id: "arreglos",
  user_id: "alice",
  origin: "web",
  verification: "client_reported",
  passed: 1,
  variant_id: "act/a",
  form_id: null as string | null,
  assisted: undefined as number | undefined,
  version_hash: null as string | null,
  instance_id: undefined as string | undefined,
  first_attempt: undefined as number | undefined,
  context: "{}",
  occurred_at: "2026-10-27T00:00:00Z",
};

async function fixture() {
  const { sqlite } = await sqliteD1(migrations);
  const insert = (overrides: Partial<typeof evidence> = {}) => {
    const entries = Object.entries({ ...evidence, ...overrides }).filter(
      ([, value]) => value !== undefined,
    );
    sqlite
      .query(
        `INSERT INTO concept_evidence(${entries.map(([name]) => name).join(",")}) VALUES (${entries.map(() => "?").join(",")})`,
      )
      .run(...(entries.map(([, value]) => value) as string[]));
  };
  return { sqlite, insert };
}

test("the migration is additive and creates the four tables", async () => {
  const { sqlite } = await fixture();
  const tables = sqlite
    .query("SELECT name FROM sqlite_master WHERE type = 'table'")
    .all()
    .map((row) => (row as { name: string }).name);
  for (const name of [
    "concept_evidence",
    "invalidated_version",
    "concept_state",
    "review_item_concept",
  ])
    expect(tables).toContain(name);
});

test("form_id is required unless the evidence is client_reported", async () => {
  const { insert } = await fixture();
  insert({ event_id: "web", verification: "client_reported" });
  for (const verification of ["server_evaluated", "server_verified"])
    expect(() =>
      insert({
        event_id: verification,
        verification,
        version_hash: "h".repeat(64),
      }),
    ).toThrow(/CHECK/);
  insert({
    event_id: "lab",
    verification: "server_evaluated",
    form_id: "f1",
    instance_id: "act/a#1",
  });
  insert({
    event_id: "app",
    origin: "app",
    verification: "server_verified",
    form_id: "f1",
    version_hash: "h".repeat(64),
  });
});

test("server_verified needs the version hash", async () => {
  const { insert } = await fixture();
  expect(() =>
    insert({ verification: "server_verified", form_id: "f1" }),
  ).toThrow(/CHECK/);
});

test("origin, verification, passed and assisted take only their values", async () => {
  const { insert } = await fixture();
  expect(() => insert({ origin: "otro" })).toThrow(/CHECK/);
  expect(() =>
    insert({ verification: "otro", form_id: "f1", version_hash: "h" }),
  ).toThrow(/CHECK/);
  expect(() => insert({ passed: 2 })).toThrow(/CHECK/);
  expect(() => insert({ assisted: 2 })).toThrow(/CHECK/);
});

test("level starts at 1 in every table", async () => {
  const { sqlite, insert } = await fixture();
  expect(() => insert({ level: 0 })).toThrow(/CHECK/);
  expect(() =>
    sqlite
      .query(
        "INSERT INTO concept_state(user_id,concept_id,level,state,forms_required,rule_version,updated_at) VALUES ('alice','c',0,'visto',2,1,'t')",
      )
      .run(),
  ).toThrow(/CHECK/);
  expect(() =>
    sqlite
      .query(
        "INSERT INTO review_item_concept(user_id,item_id,concept_id,level) VALUES ('alice','i','c',0)",
      )
      .run(),
  ).toThrow(/CHECK/);
});

test("forms_required is never negative and 0 is allowed", async () => {
  const { sqlite } = await fixture();
  const insert = (formsRequired: number, level: number) =>
    sqlite
      .query(
        "INSERT INTO concept_state(user_id,concept_id,level,state,forms_required,rule_version,updated_at) VALUES ('alice','c',?,'visto',?,1,'t')",
      )
      .run(level, formsRequired);
  insert(0, 1);
  expect(() => insert(-1, 2)).toThrow(/CHECK/);
});

test("the columns that make the CHECKs safe are NOT NULL", async () => {
  const { sqlite } = await fixture();
  const required = (table: string) =>
    sqlite
      .query(`PRAGMA table_info(${table})`)
      .all()
      .filter((column) => (column as { notnull: number }).notnull === 1)
      .map((column) => (column as { name: string }).name);
  const evidence = required("concept_evidence");
  for (const name of ["verification", "origin", "level", "passed", "assisted"])
    expect(evidence).toContain(name);
  const state = required("concept_state");
  for (const name of ["state", "level", "forms_required"])
    expect(state).toContain(name);
});

test("first_attempt is 1 by default, takes only 0 or 1, and instance_id may be empty", async () => {
  const { sqlite, insert } = await fixture();
  insert({ event_id: "a" });
  insert({
    event_id: "b",
    instance_id: "act/a#1",
    first_attempt: 0,
    assisted: 1,
  });
  expect(
    sqlite
      .query(
        "SELECT event_id, instance_id, first_attempt FROM concept_evidence ORDER BY event_id",
      )
      .all(),
  ).toEqual([
    { event_id: "a", instance_id: null, first_attempt: 1 },
    { event_id: "b", instance_id: "act/a#1", first_attempt: 0 },
  ]);
  expect(() => insert({ event_id: "c", first_attempt: 2 })).toThrow(/CHECK/);
});

test("a graded web event must name its instance", async () => {
  const { insert } = await fixture();
  const graded = {
    origin: "web",
    verification: "server_evaluated",
    form_id: "f1",
  };
  expect(() => insert({ ...graded })).toThrow(/CHECK/);
  insert({ ...graded, event_id: "ok", instance_id: "act/a#1" });
  insert({ event_id: "page" });
  insert({
    event_id: "app",
    origin: "app",
    verification: "server_verified",
    form_id: "f1",
    version_hash: "h",
  });
});

test("a pass after a failed attempt on the same instance is assisted", async () => {
  const { insert } = await fixture();
  const retry = { instance_id: "act/a#1", first_attempt: 0 };
  expect(() => insert({ ...retry, passed: 1 })).toThrow(/CHECK/);
  insert({ ...retry, event_id: "assisted", passed: 1, assisted: 1 });
  insert({ ...retry, event_id: "failed", passed: 0 });
});

test("first_attempt is NOT NULL", async () => {
  const { sqlite } = await fixture();
  const column = sqlite
    .query("PRAGMA table_info(concept_evidence)")
    .all()
    .find((c) => (c as { name: string }).name === "first_attempt") as {
    notnull: number;
  };
  expect(column.notnull).toBe(1);
});

test("assisted is 0 by default", async () => {
  const { sqlite, insert } = await fixture();
  insert();
  expect(sqlite.query("SELECT assisted FROM concept_evidence").get()).toEqual({
    assisted: 0,
  });
});

test("one event can carry several concepts but not the same one twice", async () => {
  const { insert } = await fixture();
  insert();
  insert({ concept_id: "heapsort" });
  expect(() => insert()).toThrow(/UNIQUE|PRIMARY/);
});

test("concept_state keeps one row per level and only valid states", async () => {
  const { sqlite } = await fixture();
  const insert = (level: number, state = "visto") =>
    sqlite
      .query(
        "INSERT INTO concept_state(user_id,concept_id,level,state,forms_required,rule_version,updated_at) VALUES ('alice','c',?,?,2,1,'t')",
      )
      .run(level, state);
  insert(1);
  insert(2);
  expect(() => insert(1)).toThrow(/UNIQUE|PRIMARY/);
  expect(() => insert(3, "otro")).toThrow(/CHECK/);
});

test("the indexes for invalidation, recalculation and review exist", async () => {
  const { sqlite } = await fixture();
  const indexes = sqlite
    .query("SELECT name FROM sqlite_master WHERE type = 'index'")
    .all()
    .map((row) => (row as { name: string }).name);
  for (const name of [
    "concept_evidence_key",
    "concept_evidence_version",
    "concept_evidence_instance",
    "concept_state_rule",
    "review_item_concept_trio",
  ])
    expect(indexes).toContain(name);
});
