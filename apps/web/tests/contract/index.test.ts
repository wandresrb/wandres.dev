import { expect, test } from "bun:test";
import {
  exerciseDeepLink,
  learningPositionSchema,
  progressEventSchema,
  progressSnapshotSchema,
  stepProgressStateSchema,
} from "../../src/api/contract/index";

const revision = "a".repeat(64);
const deviceId = "00000000-0000-4000-8000-000000000010";
const position = {
  trackId: "languages/rust",
  lessonId: "rust/ownership/moves",
  revision,
  mode: "route" as const,
  route: {
    journeyId: "principal",
    stepId: "rust/ownership/moves",
    position: "3.2",
  },
  href: "/study/rust/recorridos/principal/moves",
  title: "Moves",
  updatedAt: "2026-09-16T20:00:00.000Z",
};

test("la posición identifica contenido y contexto sin depender del modo visual", () => {
  expect(learningPositionSchema.parse(position).lessonId).toBe(
    "rust/ownership/moves",
  );
  expect(
    learningPositionSchema.parse({
      ...position,
      mode: "map",
      href: "/study/rust/lecciones/moves",
    }).route.position,
  ).toBe("3.2");
});

test("el href de la posición acepta cursos en la raíz y rechaza rutas reservadas", () => {
  expect(
    learningPositionSchema.parse({
      ...position,
      href: "/rust/n8-move-semantics",
    }).href,
  ).toBe("/rust/n8-move-semantics");
  for (const href of ["/api/x/", "/exercise/v1/", "//evil.com/"]) {
    expect(() => learningPositionSchema.parse({ ...position, href })).toThrow();
  }
});

test("los estados de paso no confunden posición con evidencia", () => {
  expect(stepProgressStateSchema.parse("in_progress")).toBe("in_progress");
  expect(stepProgressStateSchema.parse("evidenced")).toBe("evidenced");
  expect(() => stepProgressStateSchema.parse("completed")).toThrow();
});

test("los eventos de progreso son versionados e idempotentes", () => {
  const parsed = progressEventSchema.parse({
    version: 2,
    eventId: crypto.randomUUID(),
    deviceId,
    occurredAt: position.updatedAt,
    kind: "position.saved",
    content: {
      trackId: position.trackId,
      lessonId: position.lessonId,
      revision,
    },
    context: position.route,
    position,
  });
  expect(parsed.kind).toBe("position.saved");
  expect(() =>
    progressEventSchema.parse({
      ...parsed,
      content: { ...parsed.content, lessonId: "rust/otra-leccion" },
    }),
  ).toThrow();
});

test("distingue intentos, evaluaciones confiables y resultados locales", () => {
  const base = {
    version: 2 as const,
    eventId: crypto.randomUUID(),
    deviceId,
    occurredAt: position.updatedAt,
    content: {
      trackId: position.trackId,
      lessonId: position.lessonId,
      revision,
    },
    context: position.route,
    attemptId: crypto.randomUUID(),
  };
  expect(
    progressEventSchema.parse({
      ...base,
      kind: "activity.submitted",
      activityId: "rust/ownership/prediction",
      response: { choice: "move" },
    }).kind,
  ).toBe("activity.submitted");
  expect(
    progressEventSchema.parse({
      ...base,
      eventId: crypto.randomUUID(),
      kind: "activity.evaluated",
      activityId: "rust/ownership/prediction",
      outcome: "passed",
    }).kind,
  ).toBe("activity.evaluated");
  expect(
    progressEventSchema.parse({
      ...base,
      eventId: crypto.randomUUID(),
      kind: "exercise.result_recorded",
      exerciseId: "rust/ownership/move-check",
      artifactRevision: revision,
      outcome: "passed",
    }).kind,
  ).toBe("exercise.result_recorded");
});

test("conserva compatibilidad con eventos v1 ya almacenados", () => {
  const legacy = progressEventSchema.parse({
    version: 1,
    eventId: crypto.randomUUID(),
    occurredAt: position.updatedAt,
    kind: "exercise.finished",
    content: {
      trackId: position.trackId,
      lessonId: position.lessonId,
      revision,
    },
    exerciseId: "rust/ownership/move-check",
    attemptId: crypto.randomUUID(),
    outcome: "passed",
  });
  expect(legacy.version).toBe(1);
  expect(legacy.kind).toBe("exercise.finished");
});

test("lee eventos v2 anteriores sin revisión de artefacto", () => {
  const event = progressEventSchema.parse({
    version: 2,
    eventId: crypto.randomUUID(),
    deviceId,
    occurredAt: position.updatedAt,
    kind: "exercise.started",
    content: {
      trackId: position.trackId,
      lessonId: position.lessonId,
      revision,
    },
    context: position.route,
    exerciseId: "rust/ownership/move-check",
    attemptId: crypto.randomUUID(),
  });
  expect(event.kind).toBe("exercise.started");
});

test("el snapshot alinea posiciones, intentos, evidencia y rutas", () => {
  const snapshot = progressSnapshotSchema.parse({
    version: 1,
    positions: [position],
    attempts: [],
    evidence: [],
    routes: [
      {
        routeId: position.trackId,
        journeyId: position.route.journeyId,
        currentStepId: position.route.stepId,
        currentLessonId: position.lessonId,
        position: position.route.position,
        state: "in_progress",
        evidenceCount: 0,
        updatedAt: position.updatedAt,
      },
    ],
    pendingEvents: 0,
    recentEvents: [],
  });
  expect(snapshot.routes[0]?.state).toBe("in_progress");
  expect(snapshot.pendingEvents).toBe(0);
});

test("el deep link transporta ejercicio, revisiones e intento", () => {
  const artifactRevision = "b".repeat(64);
  const attemptId = "00000000-0000-4000-8000-000000000001";
  expect(
    exerciseDeepLink({
      version: 1,
      exerciseId: "rust/ownership/move-check",
      contentRevision: revision,
      artifactRevision,
      attemptId,
    }),
  ).toBe(
    `wandres://exercise/rust/ownership/move-check?v=1&content_revision=${revision}&artifact_revision=${artifactRevision}&attempt_id=${attemptId}`,
  );
});

test("el deep link rechaza versiones y revisiones incompatibles", () => {
  expect(() =>
    exerciseDeepLink({
      version: 2 as 1,
      exerciseId: "rust/ownership/move-check",
      contentRevision: revision,
      artifactRevision: "legacy",
      attemptId: crypto.randomUUID(),
    }),
  ).toThrow();
});
