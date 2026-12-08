import { beforeEach, expect, test } from "bun:test";
import type { Database as SQLite } from "bun:sqlite";
import { progressSnapshotSchema } from "../src/api/contract/index";
import type { Database } from "../src/api/env";
import { learningRequest } from "../src/api/learning";
import { validateStudyExercise } from "../src/api/exercise-validator";
import { completedExercises } from "../src/api/reads";
import { fakeExercises } from "./support/exercise-content";
import { sqliteD1 } from "./support/sqlite-d1";

const MIGRATIONS = [
  "0002_learning.sql",
  "0003_study_progress.sql",
  "0004_exercise_root.sql",
  "0005_review_event.sql",
  "0006_evidence_source.sql",
  "0008_diagnosis_summary.sql",
  "0009_study_moments.sql",
  "0011_content_agnostic.sql",
  "0012_concepts.sql",
];
const deviceId = "00000000-0000-4000-8000-000000000010";
const revision = "c".repeat(64);
const other = "d".repeat(64);

let sqlite: SQLite;
let db: Database;

beforeEach(async () => {
  ({ sqlite, db } = await sqliteD1(MIGRATIONS));
});

const content = fakeExercises(
  { [revision]: { problemId: "heap-a", variants: [], tarea: null } },
  ["heap-b"],
);
const services = {
  validateExercise: (exercise: {
    exerciseId: string;
    artifactRevision?: string;
  }) => validateStudyExercise(db, exercise, content),
};

const attempt = (overrides: Record<string, unknown> = {}) => ({
  deviceId,
  exerciseId: "heap-a",
  artifactRevision: revision,
  attemptId: crypto.randomUUID(),
  startedAt: Date.parse("2026-10-31T10:00:00.000Z"),
  finishedAt: Date.parse("2026-10-31T10:00:05.000Z"),
  outcome: "passed",
  runtimeMs: 120,
  codeHash: null,
  ...overrides,
});

const post = (
  path: string,
  body: unknown,
  userId = "alice",
  extra: Record<string, unknown> = services,
) =>
  learningRequest(
    new Request(`https://x.test/api/${path}`, {
      method: "POST",
      body: typeof body === "string" ? body : JSON.stringify(body),
    }),
    path,
    { DB: db, METRICS: undefined } as never,
    userId,
    extra as never,
  );

const count = (table: string, userId = "alice") =>
  (
    sqlite
      .query(`SELECT count(*) AS n FROM ${table} WHERE user_id = ?`)
      .get(userId) as { n: number }
  ).n;

test("GET /me devuelve el id del bearer y no toca D1", async () => {
  const response = await learningRequest(
    new Request("https://x.test/api/me"),
    "me",
    { DB: db, METRICS: undefined } as never,
    "alice",
  );
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({ id: "alice" });
});

test("un intento rechazado no escribe nada: cuerpo, validador y ejercicio", async () => {
  const cases: [string, unknown, number, string][] = [
    ["JSON roto", "{", 400, "invalid_json"],
    [
      "sin outcome pero con fin",
      attempt({ outcome: null }),
      400,
      "invalid_study_attempt",
    ],
    [
      "sin id de intento",
      attempt({ attemptId: "no-uuid" }),
      400,
      "invalid_study_attempt",
    ],
    [
      "demasiado grande",
      JSON.stringify({ pad: "x".repeat(70_000) }),
      413,
      "payload_too_large",
    ],
    [
      "ejercicio desconocido",
      attempt({ exerciseId: "no-existe", artifactRevision: other }),
      422,
      "exercise_not_found",
    ],
    [
      "problema sin esa versión",
      attempt({ exerciseId: "heap-b", artifactRevision: other }),
      422,
      "version_not_found",
    ],
    [
      "versión de otro problema",
      attempt({ artifactRevision: revision, exerciseId: "heap-b" }),
      409,
      "artifact_revision_mismatch",
    ],
  ];
  for (const [name, body, status, error] of cases) {
    const response = await post("progress/attempts", body);
    expect({ name, status: response.status }).toEqual({ name, status });
    expect<Record<string, unknown>>({
      name,
      ...((await response.json()) as Record<string, unknown>),
    }).toEqual({
      name,
      error,
    });
  }
  expect(count("study_progress_event")).toBe(0);
  expect(await completedExercises(db, "alice")).toEqual([]);
});

test("sin validador de ejercicios la API responde 503 y no guarda el intento", async () => {
  const response = await post("progress/attempts", attempt(), "alice", {});
  expect(response.status).toBe(503);
  expect(await response.json()).toEqual({
    error: "exercise_validator_unavailable",
  });
  expect(count("study_progress_event")).toBe(0);
});

test("un intento fallido o abandonado se guarda pero no completa el ejercicio", async () => {
  for (const outcome of ["failed", "abandoned"])
    expect((await post("progress/attempts", attempt({ outcome }))).status).toBe(
      201,
    );
  expect(count("study_progress_event")).toBe(4);
  expect(await completedExercises(db, "alice")).toEqual([]);
});

test("un intento solo con inicio guarda un evento y el resultado llega después sin duplicar el inicio", async () => {
  const attemptId = crypto.randomUUID();
  const started = await post(
    "progress/attempts",
    attempt({ attemptId, finishedAt: null, outcome: null, runtimeMs: null }),
  );
  expect(started.status).toBe(201);
  expect(await started.json()).toEqual({ attemptId, accepted: true });
  expect(count("study_progress_event")).toBe(1);
  expect(await completedExercises(db, "alice")).toEqual([]);
  expect((await post("progress/attempts", attempt({ attemptId }))).status).toBe(
    201,
  );
  expect(count("study_progress_event")).toBe(2);
  expect(await completedExercises(db, "alice")).toEqual(["heap-a"]);
});

test("reenviar el mismo intento es idempotente y uno distinto con el mismo id es 409", async () => {
  const body = attempt();
  expect((await post("progress/attempts", body)).status).toBe(201);
  expect((await post("progress/attempts", body)).status).toBe(201);
  expect(count("study_progress_event")).toBe(2);
  const changed = await post(
    "progress/attempts",
    attempt({ attemptId: body.attemptId, runtimeMs: 999 }),
  );
  expect(changed.status).toBe(409);
  expect(await changed.json()).toEqual({ error: "progress_event_conflict" });
  expect(count("study_progress_event")).toBe(2);
});

test("los intentos de un alumno no aparecen en el snapshot de otro", async () => {
  expect((await post("progress/attempts", attempt())).status).toBe(201);
  const read = async (userId: string) =>
    progressSnapshotSchema.parse(
      await (
        await learningRequest(
          new Request("https://x.test/api/progress"),
          "progress",
          { DB: db, METRICS: undefined } as never,
          userId,
        )
      ).json(),
    );
  expect((await read("alice")).attempts).toHaveLength(1);
  expect((await read("bob")).attempts).toEqual([]);
  expect(await completedExercises(db, "bob")).toEqual([]);
  expect(count("study_progress_event", "bob")).toBe(0);
});

test("las rutas y métodos que la app no usa responden 404", async () => {
  for (const [method, path] of [
    ["GET", "progress/attempts"],
    ["GET", "progress/events"],
    ["POST", "progress"],
    ["POST", "no-existe"],
  ] as const) {
    const response = await learningRequest(
      new Request(`https://x.test/api/${path}`, {
        method,
        ...(method === "POST" && { body: "{}" }),
      }),
      path,
      { DB: db, METRICS: undefined } as never,
      "alice",
      services,
    );
    expect({ method, path, status: response.status }).toEqual({
      method,
      path,
      status: 404,
    });
  }
});
