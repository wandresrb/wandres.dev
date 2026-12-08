import { beforeEach, expect, test } from "bun:test";
import type { Database as SQLite } from "bun:sqlite";
import type { Database } from "../src/api/env";
import { completedExercises, exerciseResults } from "../src/api/reads";
import { learningRequest } from "../src/api/learning";
import { validateStudyExercise } from "../src/api/exercise-validator";
import { fakeExercises } from "./support/exercise-content";
import { sqliteD1 } from "./support/sqlite-d1";

const MIGRATIONS = [
  "0002_learning.sql",
  "0003_study_progress.sql",
  "0005_review_event.sql",
  "0006_evidence_source.sql",
  "0008_diagnosis_summary.sql",
  "0009_study_moments.sql",
  "0011_content_agnostic.sql",
  "0012_concepts.sql",
];
const deviceId = "00000000-0000-4000-8000-000000000010";
const revision = "c".repeat(64);

let sqlite: SQLite;
let db: Database;

beforeEach(async () => {
  ({ sqlite, db } = await sqliteD1(MIGRATIONS));
});

function insertResult(
  userId: string,
  exerciseId: string,
  outcome: "passed" | "failed" | "abandoned",
  kind = "exercise.result_recorded",
) {
  const eventId = crypto.randomUUID();
  sqlite
    .query(
      "INSERT INTO study_progress_event(event_id,user_id,kind,occurred_at,payload) VALUES(?,?,?,?,?)",
    )
    .run(
      eventId,
      userId,
      kind,
      "2026-10-31T10:00:00.000Z",
      JSON.stringify({ version: 2, eventId, kind, exerciseId, outcome }),
    );
}

test("un acierto cuenta", async () => {
  insertResult("alice", "heap-a", "passed");
  expect(await completedExercises(db, "alice")).toEqual(["heap-a"]);
});

test("un fallo, un abandono y un inicio no cuentan", async () => {
  insertResult("alice", "heap-a", "failed");
  insertResult("alice", "heap-b", "abandoned");
  insertResult("alice", "heap-c", "passed", "exercise.started");
  expect(await completedExercises(db, "alice")).toEqual([]);
});

test("dos aciertos del mismo ejercicio dan uno", async () => {
  insertResult("alice", "heap-a", "passed");
  insertResult("alice", "heap-a", "passed");
  insertResult("alice", "heap-b", "passed");
  expect(await completedExercises(db, "alice")).toEqual(["heap-a", "heap-b"]);
});

test("el acierto de otro usuario no se mezcla", async () => {
  insertResult("bob", "heap-a", "passed");
  insertResult("alice", "heap-b", "passed");
  expect(await completedExercises(db, "alice")).toEqual(["heap-b"]);
  expect(await completedExercises(db, "bob")).toEqual(["heap-a"]);
});

test("cuenta más allá de 500 eventos", async () => {
  insertResult("alice", "heap-a", "passed");
  for (let i = 0; i < 600; i++) insertResult("alice", `x-${i}`, "failed");
  expect(await completedExercises(db, "alice")).toEqual(["heap-a"]);
});

test("un fallo queda como intentado y un acierto posterior lo resuelve", async () => {
  insertResult("alice", "heap-a", "failed");
  insertResult("alice", "heap-b", "failed");
  insertResult("alice", "heap-b", "passed");
  insertResult("alice", "heap-c", "abandoned");
  expect(await exerciseResults(db, "alice")).toEqual([
    { exerciseId: "heap-a", passed: false },
    { exerciseId: "heap-b", passed: true },
  ]);
});

test("POST /progress/attempts con passed responde 201, aparece completado y no escribe evidencia", async () => {
  const content = fakeExercises({
    [revision]: { problemId: "heap-a", variants: [], tarea: null },
  });
  const services = {
    validateExercise: (exercise: {
      exerciseId: string;
      artifactRevision?: string;
    }) => validateStudyExercise(db, exercise, content),
  };
  const attempt = {
    deviceId,
    exerciseId: "heap-a",
    artifactRevision: revision,
    attemptId: crypto.randomUUID(),
    startedAt: Date.parse("2026-10-31T10:00:00.000Z"),
    finishedAt: Date.parse("2026-10-31T10:00:05.000Z"),
    outcome: "passed",
    runtimeMs: 120,
    codeHash: null,
  };
  const evidenceBefore = {
    evidence: sqlite.query("SELECT count(*) AS n FROM concept_evidence").get(),
    state: sqlite.query("SELECT count(*) AS n FROM concept_state").get(),
    learning: sqlite.query("SELECT count(*) AS n FROM learning_evidence").get(),
  };
  const response = await learningRequest(
    new Request("https://x.test/api/progress/attempts", {
      method: "POST",
      body: JSON.stringify(attempt),
    }),
    "progress/attempts",
    { DB: db, METRICS: undefined } as unknown as Parameters<
      typeof learningRequest
    >[2],
    "alice",
    services,
  );
  expect(response.status).toBe(201);
  expect(await completedExercises(db, "alice")).toEqual(["heap-a"]);
  expect({
    evidence: sqlite.query("SELECT count(*) AS n FROM concept_evidence").get(),
    state: sqlite.query("SELECT count(*) AS n FROM concept_state").get(),
    learning: sqlite.query("SELECT count(*) AS n FROM learning_evidence").get(),
  }).toEqual(evidenceBefore);
});
