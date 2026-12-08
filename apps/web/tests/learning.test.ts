import { beforeEach, expect, test } from "bun:test";
import { Database as SQLite } from "bun:sqlite";
import {
  progressSnapshotSchema,
  reviewEventSchema,
  studyAttemptUploadSchema,
  type LearningPosition,
  type ProgressEvent,
} from "../src/api/contract/index";
import type { Database, Statement } from "../src/api/env";
import { LIVE_HEADER, learningRequest } from "../src/api/learning";
import { reviewQueue } from "../src/api/contract/review/schedule";
import { reviewRequest } from "../src/api/review";

const revision = "a".repeat(64);
const deviceId = "00000000-0000-4000-8000-000000000010";
const position: LearningPosition = {
  trackId: "languages/rust",
  lessonId: "rust/ownership",
  revision,
  mode: "route",
  route: {
    journeyId: "principal",
    stepId: "rust/ownership",
    position: "8.1",
  },
  href: "/study/rust/recorridos/principal/ownership",
  title: "Ownership",
  updatedAt: "2026-09-17T10:00:00.000Z",
};

let sqlite: SQLite;
let db: Database;

type SqlBinding = string | number | bigint | boolean | null | Uint8Array;

function executeScript(sql: string) {
  for (const statement of sql
    .split(";")
    .map((value) => value.trim())
    .filter(Boolean)) {
    sqlite.run(statement);
  }
}

function isSqlBinding(value: unknown): value is SqlBinding {
  return (
    value === null ||
    typeof value === "string" ||
    typeof value === "number" ||
    typeof value === "bigint" ||
    typeof value === "boolean" ||
    value instanceof Uint8Array
  );
}

beforeEach(async () => {
  sqlite = new SQLite(":memory:");
  executeScript(
    'CREATE TABLE user(id TEXT PRIMARY KEY); INSERT INTO user VALUES ("alice"),("bob");',
  );
  for (const migration of [
    "0002_learning.sql",
    "0003_study_progress.sql",
    "0005_review_event.sql",
    "0006_evidence_source.sql",
    "0008_diagnosis_summary.sql",
    "0009_study_moments.sql",
    "0011_content_agnostic.sql",
  ]) {
    executeScript(
      await Bun.file(
        new URL(`../migrations/${migration}`, import.meta.url),
      ).text(),
    );
  }
  const prepare = (sql: string): Statement => {
    let args: SqlBinding[] = [];
    return {
      bind(...values) {
        if (!values.every(isSqlBinding)) {
          throw new TypeError("Binding SQLite no soportado en el test");
        }
        args = values;
        return this;
      },
      async first<T>() {
        return sqlite.prepare(sql).get(...args) as T | null;
      },
      async all<T>() {
        return { results: sqlite.prepare(sql).all(...args) as T[] };
      },
      async run() {
        return sqlite.prepare(sql).run(...args);
      },
    };
  };
  db = {
    prepare,
    async exec(sql) {
      executeScript(sql);
    },
    async batch(statements) {
      return Promise.all(statements.map((statement) => statement.run()));
    },
  };
});

function activitySubmission(
  review?: { app: "web" | "any" } | null,
  outcome: "passed" | "failed" = "passed",
) {
  return {
    version: 2 as const,
    eventId: crypto.randomUUID(),
    deviceId,
    kind: "activity.submitted" as const,
    occurredAt: "2026-09-17T10:03:00.000Z",
    content: { trackId: position.trackId, lessonId: position.lessonId },
    context: position.route,
    activityId: "rust/ownership/check",
    attemptId: crypto.randomUUID(),
    response: { choiceId: "borrow" },
    outcome,
    ...(review !== undefined && { review }),
  };
}
test("la declaración de repaso viaja en el evento, llega a review_event y el retry es idempotente", async () => {
  const event = activitySubmission({ app: "web" });
  const first = await request("progress/events", event);
  expect(first.status).toBe(201);
  expect(first.headers.get(LIVE_HEADER)).toBe("review");
  expect((await request("progress/events", event)).status).toBe(200);
  const rows = sqlite
    .query("SELECT payload FROM review_event WHERE user_id='alice'")
    .all() as { payload: string }[];
  expect(rows).toHaveLength(2);
  const added = rows
    .map((row) => JSON.parse(row.payload))
    .find((event) => event.kind === "review.item_added");
  expect(added).toMatchObject({
    app: "web",
    itemId: "activity:rust/ownership/check",
  });
  expect(added.revision).toBeUndefined();
  const snapshot = progressSnapshotSchema.parse(
    await (await request("progress", null, "alice", "GET")).json(),
  );
  expect(snapshot.evidence).toHaveLength(1);
  expect(snapshot.evidence[0]).toMatchObject({ source: "client_reported" });
  expect(snapshot.review?.dueCount).toBe(1);
});
test("sin declaración la actividad se inscribe como any; con null la lección la excluye sin perder evidencia", async () => {
  const plain = await request("progress/events", activitySubmission());
  expect(plain.status).toBe(201);
  expect(plain.headers.get(LIVE_HEADER)).toBe("review");
  expect(
    sqlite
      .query("SELECT payload FROM review_event WHERE kind='review.item_added'")
      .all()
      .map((row) => JSON.parse((row as { payload: string }).payload).app),
  ).toEqual(["any"]);
  sqlite.run("DELETE FROM review_event");
  const optedOut = await request("progress/events", activitySubmission(null));
  expect(optedOut.status).toBe(201);
  expect(optedOut.headers.get(LIVE_HEADER)).toBeNull();
  expect(sqlite.query("SELECT * FROM review_event").all()).toHaveLength(0);
  const snapshot = progressSnapshotSchema.parse(
    await (await request("progress", null, "alice", "GET")).json(),
  );
  expect(snapshot.evidence).toHaveLength(2);
});
test("el opt-out no elimina ítems existentes ni cambia su historial", async () => {
  await request("progress/events", activitySubmission());
  const stored = sqlite.query("SELECT payload FROM review_event").all();
  expect(stored).toHaveLength(2);
  expect(
    (await request("progress/events", activitySubmission(null))).status,
  ).toBe(201);
  expect(sqlite.query("SELECT payload FROM review_event").all()).toEqual(
    stored,
  );
});
test("un repaso explícito sin revisión se acepta y reprograma el ítem", async () => {
  await request("progress/events", activitySubmission());
  const explicit = reviewEventSchema.parse({
    version: 1,
    eventId: crypto.randomUUID(),
    deviceId,
    kind: "review.result",
    itemId: "activity:rust/ownership/check",
    app: "web",
    rating: "good",
    occurredAt: "2026-09-17T11:00:00.000Z",
  });
  const response = await reviewRequest(
    new Request("http://localhost/api/review/events", {
      method: "POST",
      body: JSON.stringify({ events: [explicit] }),
    }),
    "review/events",
    { DB: db },
    "alice",
  );
  expect(response.status).toBe(200);
  expect((await response.json()).accepted).toEqual([explicit.eventId]);
  const events = (
    sqlite.query("SELECT payload FROM review_event").all() as {
      payload: string;
    }[]
  ).map((r) => reviewEventSchema.parse(JSON.parse(r.payload)));
  const queue = reviewQueue(events, new Date(explicit.occurredAt));
  expect([...queue.due, ...queue.upcoming][0]!.reps).toBe(2);
});
test("un envío sin outcome se rechaza y la revisión de contenido se ignora", async () => {
  const { outcome: _outcome, ...withoutOutcome } = activitySubmission();
  const rejected = await request("progress/events", withoutOutcome);
  expect(rejected.status).toBe(422);
  expect(await rejected.json()).toEqual({ error: "outcome_required" });
  expect(sqlite.query("SELECT * FROM study_progress_event").all()).toHaveLength(
    0,
  );
  const old = {
    ...activitySubmission(),
    content: {
      trackId: position.trackId,
      lessonId: position.lessonId,
      revision,
    },
  };
  expect((await request("progress/events", old)).status).toBe(201);
});

function request(
  path: string,
  body: unknown,
  userId = "alice",
  method = "POST",
  services: NonNullable<Parameters<typeof learningRequest>[4]> = {},
) {
  return learningRequest(
    new Request(`http://localhost:4321/api/${path}`, {
      method,
      ...(method === "POST" ? { body: JSON.stringify(body) } : {}),
    }),
    path,
    { DB: db },
    userId,
    services,
  );
}

function positionEvent(eventId = crypto.randomUUID()): ProgressEvent {
  return {
    version: 2,
    eventId,
    deviceId,
    kind: "position.saved",
    occurredAt: position.updatedAt,
    content: {
      trackId: position.trackId,
      lessonId: position.lessonId,
      revision,
    },
    context: position.route,
    position,
  };
}

test("un reintento es idempotente y un replay diferente devuelve 409", async () => {
  const event = positionEvent();
  expect((await request("progress/events", event)).status).toBe(201);
  expect((await request("progress/events", event)).status).toBe(200);
  expect(
    sqlite.query("SELECT count(*) AS count FROM study_progress_event").get(),
  ).toEqual({ count: 1 });

  const conflict = {
    ...event,
    position: { ...position, title: "Otra lección" },
  };
  expect((await request("progress/events", conflict)).status).toBe(409);
  expect((await request("progress/events", event, "bob")).status).toBe(409);
});

test("un reloj de cliente adelantado no gana las escrituras siguientes", async () => {
  const ahead = {
    ...position,
    updatedAt: "2099-01-01T00:00:00.000Z",
    title: "Futuro",
  };
  const later = {
    ...position,
    updatedAt: new Date(Date.now() + 1_000).toISOString(),
    title: "Ahora",
  };
  await request("progress/events", { ...positionEvent(), position: ahead });
  await new Promise((resolve) => setTimeout(resolve, 5));
  await request("progress/events", {
    ...positionEvent(),
    position: later,
    occurredAt: later.updatedAt,
  });
  const row = sqlite
    .query("SELECT position_json FROM study_position")
    .get() as { position_json: string };
  expect(JSON.parse(row.position_json).title).toBe("Ahora");
});

test("una escritura offline que llega tarde no pisa una más nueva", async () => {
  const offline = {
    ...position,
    updatedAt: "2026-01-01T10:00:00.000Z",
    title: "Offline",
  };
  const newer = {
    ...position,
    updatedAt: "2026-01-01T11:00:00.000Z",
    title: "Web",
  };
  await request("progress/events", { ...positionEvent(), position: newer });
  await request("progress/events", { ...positionEvent(), position: offline });
  const row = sqlite
    .query("SELECT position_json FROM study_position")
    .get() as { position_json: string };
  expect(JSON.parse(row.position_json).title).toBe("Web");
});

test("la API devuelve el mismo snapshot que consume la página", async () => {
  await request("progress/events", positionEvent());
  const response = await request("progress", null, "alice", "GET");
  const snapshot = progressSnapshotSchema.parse(await response.json());

  expect(snapshot.positions).toHaveLength(1);
  expect(snapshot.routes).toEqual([
    {
      routeId: "languages/rust",
      journeyId: "principal",
      currentStepId: "rust/ownership",
      currentLessonId: "rust/ownership",
      position: "8.1",
      state: "in_progress",
      evidenceCount: 0,
      updatedAt: position.updatedAt,
    },
  ]);
  expect(snapshot.attempts).toEqual([]);
  expect(snapshot.pendingEvents).toBe(0);
});

test("los eventos de ejercicio aparecen como un solo intento", async () => {
  const attemptId = crypto.randomUUID();
  await request(
    "progress/events",
    {
      version: 2,
      eventId: crypto.randomUUID(),
      deviceId,
      kind: "exercise.started",
      occurredAt: "2026-09-17T10:01:00.000Z",
      exerciseId: "rust/ownership/moves",
      artifactRevision: revision,
      attemptId,
    },
    "alice",
    "POST",
    { validateExercise: async () => "valid" },
  );
  await request(
    "progress/events",
    {
      version: 2,
      eventId: crypto.randomUUID(),
      deviceId,
      kind: "exercise.result_recorded",
      occurredAt: "2026-09-17T10:02:00.000Z",
      exerciseId: "rust/ownership/moves",
      artifactRevision: revision,
      attemptId,
      outcome: "passed",
    },
    "alice",
    "POST",
    { validateExercise: async () => "valid" },
  );

  const response = await request("progress", null, "alice", "GET");
  const snapshot = progressSnapshotSchema.parse(await response.json());
  expect(snapshot.attempts).toHaveLength(1);
  expect(snapshot.attempts[0]).toMatchObject({
    attemptId,
    outcome: "passed",
  });
});

test("desktop sube inicio y resultado sin duplicarlos ni crear evidencia", async () => {
  const upload = studyAttemptUploadSchema.parse(
    JSON.parse(
      await Bun.file(
        new URL("fixtures/study-attempt-upload.json", import.meta.url),
      ).text(),
    ),
  );
  const attemptId = upload.attemptId;
  const startedAt = upload.startedAt;
  const services: NonNullable<Parameters<typeof learningRequest>[4]> = {
    validateExercise: async (exercise) =>
      exercise.exerciseId === upload.exerciseId &&
      exercise.artifactRevision === upload.artifactRevision
        ? "valid"
        : "artifact_revision_mismatch",
  };
  expect(
    (await request("progress/attempts", upload, "alice", "POST", services))
      .status,
  ).toBe(201);
  expect(
    (await request("progress/attempts", upload, "alice", "POST", services))
      .status,
  ).toBe(201);
  const finished = {
    ...upload,
    finishedAt: startedAt + 1000,
    outcome: "passed" as const,
    runtimeMs: 500,
  };
  expect(
    (await request("progress/attempts", finished, "alice", "POST", services))
      .status,
  ).toBe(201);
  expect(
    (await request("progress/attempts", finished, "alice", "POST", services))
      .status,
  ).toBe(201);
  expect(
    sqlite.query("SELECT count(*) AS count FROM study_progress_event").get(),
  ).toEqual({ count: 2 });
  expect(
    sqlite.query("SELECT count(*) AS count FROM learning_evidence").get(),
  ).toEqual({ count: 0 });
  expect(
    sqlite
      .query(
        "SELECT count(*) AS count FROM study_progress_event WHERE lesson_id IS NOT NULL OR track_id IS NOT NULL",
      )
      .get(),
  ).toEqual({ count: 0 });
  const snapshot = progressSnapshotSchema.parse(
    await (await request("progress", null, "alice", "GET")).json(),
  );
  expect(snapshot.attempts).toHaveLength(1);
  expect(snapshot.attempts[0]).toMatchObject({
    attemptId,
    outcome: "passed",
    artifactRevision: upload.artifactRevision,
  });
  const changed = { ...finished, outcome: "failed" as const };
  expect(
    (await request("progress/attempts", changed, "alice", "POST", services))
      .status,
  ).toBe(409);
  expect(
    (await request("progress/attempts", finished, "bob", "POST", services))
      .status,
  ).toBe(409);
  expect(
    (
      await request("progress/attempts", finished, "alice", "POST", {
        ...services,
        validateExercise: async () => "artifact_revision_mismatch",
      })
    ).status,
  ).toBe(409);
});

test("el cliente no puede autodeclarar una actividad evaluada", async () => {
  const response = await request("progress/events", {
    version: 2,
    eventId: crypto.randomUUID(),
    deviceId,
    kind: "activity.evaluated",
    occurredAt: position.updatedAt,
    content: {
      trackId: position.trackId,
      lessonId: position.lessonId,
      revision,
    },
    context: position.route,
    activityId: "rust/ownership/check",
    attemptId: crypto.randomUUID(),
    outcome: "passed",
  });
  expect(response.status).toBe(403);
  expect(await response.json()).toEqual({ error: "server_event_only" });
});

test("el resultado que reporta la página crea la evidencia, sin que la API lea contenido", async () => {
  await request("progress/events", positionEvent());
  const response = await request("progress/events", activitySubmission());
  expect(response.status).toBe(201);
  expect(await response.json()).toMatchObject({
    accepted: true,
    evaluation: { outcome: "passed" },
  });

  const snapshotResponse = await request("progress", null, "alice", "GET");
  const snapshot = progressSnapshotSchema.parse(await snapshotResponse.json());
  expect(snapshot.evidence).toHaveLength(1);
  expect(snapshot.evidence[0]).toMatchObject({
    lessonId: position.lessonId,
    activityId: "rust/ownership/check",
    passed: true,
    source: "client_reported",
  });
  expect(snapshot.routes[0]).toMatchObject({
    state: "evidenced",
    evidenceCount: 1,
  });
  expect(
    snapshot.recentEvents.some((event) => event.kind === "activity.evaluated"),
  ).toBe(true);
});

test("reportar una actividad la agrega a la cola de repaso con su primer resultado", async () => {
  const submit = (outcome: "passed" | "failed", occurredAt: string) =>
    request("progress/events", {
      ...activitySubmission(undefined, outcome),
      occurredAt,
    });
  const first = await submit("failed", "2026-09-17T10:03:00.000Z");
  expect(first.headers.get(LIVE_HEADER)).toBe("review");
  await submit("passed", "2026-09-17T10:05:00.000Z");

  const rows = sqlite
    .query("SELECT kind,payload FROM review_event WHERE user_id='alice'")
    .all() as { kind: string; payload: string }[];
  expect(rows.map((row) => row.kind).sort()).toEqual([
    "review.item_added",
    "review.result",
    "review.result",
  ]);
  const events = rows.map((row) =>
    reviewEventSchema.parse(JSON.parse(row.payload)),
  );
  expect(
    events
      .filter((event) => event.kind === "review.result")
      .map((event) => event.rating),
  ).toEqual(["again", "good"]);
  const queue = reviewQueue(events, new Date("2026-09-17T10:05:00.000Z"));
  expect(queue.due).toEqual([]);
  expect(queue.upcoming.map((item) => item.itemId)).toEqual([
    "activity:rust/ownership/check",
  ]);
});

test("una respuesta fallida reportada no acredita el paso", async () => {
  await request("progress/events", positionEvent());
  await request("progress/events", activitySubmission(undefined, "failed"));

  const snapshotResponse = await request("progress", null, "alice", "GET");
  const snapshot = progressSnapshotSchema.parse(await snapshotResponse.json());
  expect(snapshot.evidence[0]?.passed).toBe(false);
  expect(snapshot.routes[0]).toMatchObject({
    state: "in_progress",
    evidenceCount: 0,
  });
});

test("fallar y reintentar conserva ambos resultados; solo el aprobado aporta evidencia vigente", async () => {
  await request("progress/events", positionEvent());
  for (const [index, outcome] of (["failed", "passed"] as const).entries()) {
    const response = await request("progress/events", {
      ...activitySubmission(undefined, outcome),
      occurredAt: `2026-09-17T10:0${index + 3}:00.000Z`,
    });
    expect(response.status).toBe(201);
    expect((await response.json()).evaluation.outcome).toBe(outcome);
  }

  const snapshot = progressSnapshotSchema.parse(
    await (await request("progress", null, "alice", "GET")).json(),
  );
  expect(snapshot.evidence).toHaveLength(2);
  expect(snapshot.evidence.map((record) => record.passed)).toEqual([
    true,
    false,
  ]);
  expect(snapshot.evidence.every((record) => record.recordedAt)).toBe(true);
  expect(snapshot.routes[0]).toMatchObject({
    state: "evidenced",
    evidenceCount: 1,
  });
});

test("la API conserva y proyecta eventos legacy v1", async () => {
  const attemptId = crypto.randomUUID();
  const response = await request("progress/events", {
    version: 1,
    eventId: crypto.randomUUID(),
    kind: "exercise.finished",
    occurredAt: "2026-09-17T10:04:00.000Z",
    content: {
      trackId: position.trackId,
      lessonId: position.lessonId,
      revision,
    },
    exerciseId: "rust/ownership/legacy-check",
    attemptId,
    outcome: "passed",
  });
  expect(response.status).toBe(201);

  const snapshotResponse = await request("progress", null, "alice", "GET");
  const snapshot = progressSnapshotSchema.parse(await snapshotResponse.json());
  expect(snapshot.attempts[0]).toMatchObject({
    attemptId,
    outcome: "passed",
  });
  expect(snapshot.recentEvents[0]?.kind).toBe("exercise.finished");
});

function diagnosedEvent(source: "local" | "server"): ProgressEvent {
  return {
    version: 2,
    eventId: crypto.randomUUID(),
    deviceId,
    kind: "exercise.diagnosed",
    occurredAt: "2026-09-17T11:00:00.000Z",
    exerciseId: "ds-heap-rust",
    case: "crecimiento",
    concept: "amortized-analysis",
    source,
  };
}

test("un lote guarda cada evento y reporta su resultado", async () => {
  const stored = positionEvent();
  await request("progress/events", stored);
  const conflict = { ...stored, position: { ...position, title: "Otra" } };
  const local = diagnosedEvent("local");
  const response = await request("progress/events/batch", {
    events: [
      positionEvent(),
      stored,
      local,
      diagnosedEvent("server"),
      { nope: 1 },
    ],
  });
  expect(response.status).toBe(200);
  const { results } = (await response.json()) as {
    results: { status: string; error?: string }[];
  };
  expect(results.map((result) => result.status)).toEqual([
    "accepted",
    "duplicate",
    "accepted",
    "rejected",
    "rejected",
  ]);
  expect(results[3]?.error).toBe("server_event_only");
  expect(results[4]?.error).toBe("invalid_progress_event");

  const withConflict = await request("progress/events/batch", {
    events: [conflict, positionEvent()],
  });
  expect(withConflict.status).toBe(409);
});

test("un lote vacío, demasiado grande o mal formado se rechaza", async () => {
  expect((await request("progress/events/batch", { events: [] })).status).toBe(
    400,
  );
  const many = Array.from({ length: 101 }, () => ({}));
  expect(
    (await request("progress/events/batch", { events: many })).status,
  ).toBe(400);
  expect(
    (await request("progress/events/batch", [positionEvent()])).status,
  ).toBe(400);
});

test("los clientes no pueden enviar eventos del servidor de verificación", async () => {
  const verified: ProgressEvent = {
    version: 2,
    eventId: crypto.randomUUID(),
    deviceId,
    kind: "exercise.verified",
    occurredAt: "2026-09-17T11:00:00.000Z",
    exerciseId: "ds-heap-rust",
    sessionId: "0199d5c4-7b2e-7c3a-9d1e-2f3a4b5c6d7e",
    submissionHash: "e".repeat(64),
    passed: true,
  };
  expect((await request("progress/events", verified)).status).toBe(403);
  expect(
    (await request("progress/events", diagnosedEvent("server"))).status,
  ).toBe(403);
  expect(
    (await request("progress/events", diagnosedEvent("local"))).status,
  ).toBe(201);
});

test("el snapshot trae el resumen de repaso, los diagnósticos y la fuente de la evidencia", async () => {
  await request("progress/events", positionEvent());
  await request("progress/events", {
    ...activitySubmission(undefined, "failed"),
    occurredAt: "2020-01-01T10:00:00.000Z",
  });
  await request("progress/events", diagnosedEvent("local"));
  const snapshot = progressSnapshotSchema.parse(
    await (await request("progress", null, "alice", "GET")).json(),
  );
  expect(snapshot.evidence[0]?.source).toBe("client_reported");
  expect(snapshot.review).toEqual({
    dueCount: 1,
    byApp: { web: 0, desktop: 0, any: 1 },
  });
  expect(snapshot.diagnoses).toEqual([
    expect.objectContaining({
      exerciseId: "ds-heap-rust",
      case: "crecimiento",
      concept: "amortized-analysis",
      source: "local",
    }),
  ]);
});

test("desktop envía diagnósticos sin lección y resúmenes de privacidad por lote", async () => {
  const bare = {
    version: 2,
    eventId: crypto.randomUUID(),
    deviceId,
    occurredAt: "2026-10-12T09:00:00.000Z",
    kind: "exercise.diagnosed",
    exerciseId: "ds-heap-rust",
    case: "E0382",
    concept: "move-semantics",
    source: "local",
  };
  const summary = (count: number) => ({
    kind: "diagnosis.summary",
    eventId: crypto.randomUUID(),
    week: "2026-W41",
    concept: "move-semantics",
    count,
  });
  const response = await request(
    "progress/events/batch",
    {
      events: [
        bare,
        { ...bare, eventId: crypto.randomUUID(), exerciseId: "otro" },
        summary(3),
        summary(5),
        { ...summary(1), week: "2026-41" },
      ],
    },
    "alice",
  );
  const { results } = (await response.json()) as {
    results: { status: string; error?: string }[];
  };
  expect(results.map((result) => result.status)).toEqual([
    "accepted",
    "accepted",
    "accepted",
    "accepted",
    "rejected",
  ]);
  const snapshot = progressSnapshotSchema.parse(
    await (await request("progress", null, "alice", "GET")).json(),
  );
  expect(snapshot.diagnoses).toHaveLength(2);
  expect(snapshot.diagnoses?.[0]).toMatchObject({
    case: "E0382",
    source: "local",
  });
  expect(snapshot.diagnosisSummaries).toEqual([
    { week: "2026-W41", concept: "move-semantics", count: 5 },
  ]);
});

test("un ejercicio de una app instalada con contenido y revisión se guarda sin lección", async () => {
  const response = await request(
    "progress/events",
    {
      version: 2,
      eventId: crypto.randomUUID(),
      deviceId,
      kind: "exercise.started",
      occurredAt: "2026-09-17T10:01:00.000Z",
      content: {
        trackId: position.trackId,
        lessonId: position.lessonId,
        revision,
      },
      context: position.route,
      exerciseId: "rust/ownership/moves",
      artifactRevision: revision,
      attemptId: crypto.randomUUID(),
    },
    "alice",
    "POST",
    { validateExercise: async () => "valid" },
  );
  expect(response.status).toBe(201);
  expect(
    sqlite
      .query(
        "SELECT lesson_id,track_id,content_revision FROM study_progress_event",
      )
      .get(),
  ).toEqual({ lesson_id: null, track_id: null, content_revision: null });
});
