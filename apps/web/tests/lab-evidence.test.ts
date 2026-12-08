import { beforeEach, expect, test } from "bun:test";
import { readdirSync } from "node:fs";
import { join } from "node:path";
import {
  evidenceSourcesSql,
  unverifiedInLab,
  type SourceCount,
} from "../scripts/evidence-sources";
import { progressSnapshotSchema } from "../src/api/contract/index";
import type { StudyActivity } from "../src/api/contract/study";
import lab from "../src/api/lab-activities.generated.json";
import { learningRequest } from "../src/api/learning";
import { sqliteD1 } from "./support/sqlite-d1";

const activities = lab.activities as unknown as StudyActivity[];
const migrations = readdirSync(join(import.meta.dir, "../migrations"))
  .filter((file) => file.endsWith(".sql") && file !== "0001_auth.sql")
  .sort();

let db: Awaited<ReturnType<typeof sqliteD1>>["db"];
let sqlite: Awaited<ReturnType<typeof sqliteD1>>["sqlite"];
beforeEach(async () => {
  ({ db, sqlite } = await sqliteD1(migrations));
});

const submit = (activityId: string, fields: Record<string, unknown>) =>
  learningRequest(
    new Request("https://test/api/progress/events", {
      method: "POST",
      body: JSON.stringify({
        version: 2,
        eventId: crypto.randomUUID(),
        deviceId: crypto.randomUUID(),
        kind: "activity.submitted",
        occurredAt: "2026-10-28T10:00:00.000Z",
        content: {
          trackId: "estructuras-datos",
          lessonId: "estructuras-datos/temas/heap",
        },
        context: {
          journeyId: "principal",
          stepId: "heap",
          position: "1",
        },
        activityId,
        attemptId: crypto.randomUUID(),
        ...fields,
      }),
    }),
    "progress/events",
    { DB: db },
    "alice",
  );

const right = (a: StudyActivity) =>
  a.kind === "numeric"
    ? { values: a.answer }
    : a.kind === "single-choice"
      ? { choiceId: a.answer }
      : { choiceIds: a.answer };

async function readProgress() {
  const response = await learningRequest(
    new Request("https://test/api/progress"),
    "progress",
    { DB: db },
    "alice",
  );
  return progressSnapshotSchema.parse(await response.json());
}

const report = () =>
  sqlite.query(evidenceSourcesSql("alice")).all() as SourceCount[];

test("todos los aciertos del laboratorio se leen como server_evaluated en GET /api/progress", async () => {
  for (const a of activities)
    await submit(a.id, { response: right(a), outcome: "passed" });
  const { evidence } = await readProgress();
  const labRows = evidence.filter((row) =>
    row.activityId.startsWith(lab.prefix),
  );
  expect(labRows).toHaveLength(activities.length);
  expect(
    labRows.every((row) => row.passed && row.source === "server_evaluated"),
  ).toBe(true);
});

test("lo que sigue siendo client_reported (otros temas) está identificado", async () => {
  for (const a of activities)
    await submit(a.id, { response: right(a), outcome: "passed" });
  await submit("rust/ownership/check", {
    response: { choiceId: "borrow" },
    outcome: "passed",
  });
  await submit("rust/ownership/other", {
    response: { choiceId: "x" },
    outcome: "failed",
  });
  const { evidence } = await readProgress();
  expect(
    evidence
      .filter((row) => row.source === "client_reported")
      .map((row) => row.activityId)
      .sort(),
  ).toEqual(["rust/ownership/check", "rust/ownership/other"]);
  expect(report()).toEqual([
    { grupo: "laboratorio", source: "server_evaluated", n: activities.length },
    { grupo: "otros", source: "client_reported", n: 2 },
  ]);
  expect(unverifiedInLab(report())).toBe(0);
});

test("una fila del laboratorio anterior a WAN-318 (client_reported) sale marcada", async () => {
  await submit(activities[0]!.id, {
    response: right(activities[0]!),
    outcome: "passed",
  });
  sqlite.run(
    "INSERT INTO learning_evidence(event_id,user_id,activity_id,passed,source) VALUES('old-1','alice',?,1,'client_reported')",
    [`${lab.prefix}case/check`],
  );
  expect(unverifiedInLab(report())).toBe(1);
});

test("el informe solo lee y rechaza un user_id inválido", () => {
  expect(evidenceSourcesSql("alice")).toMatch(/^SELECT /);
  expect(evidenceSourcesSql()).not.toMatch(/INSERT|UPDATE|DELETE|DROP/);
  expect(() => evidenceSourcesSql("a'; DROP TABLE user;--")).toThrow();
});
