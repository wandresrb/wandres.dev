import { expect, test } from "bun:test";
import type {
  EvidenceRecord,
  LearningPosition,
  ProgressEvent,
} from "./contract/index";
import { projectProgressSnapshot } from "./progress-projection";

const revision = "a".repeat(64);
const attemptId = "00000000-0000-4000-8000-000000000001";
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
const events: ProgressEvent[] = [
  {
    version: 2,
    eventId: "00000000-0000-4000-8000-000000000002",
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
    attemptId,
  },
  {
    version: 2,
    eventId: "00000000-0000-4000-8000-000000000003",
    deviceId,
    kind: "exercise.result_recorded",
    occurredAt: "2026-09-17T10:02:00.000Z",
    content: {
      trackId: position.trackId,
      lessonId: position.lessonId,
      revision,
    },
    context: position.route,
    exerciseId: "rust/ownership/moves",
    artifactRevision: revision,
    attemptId,
    outcome: "passed",
  },
];

test("proyecta un intento desde eventos idempotentes", () => {
  const snapshot = projectProgressSnapshot({
    positions: [position],
    evidence: [],
    events,
  });
  expect(snapshot.attempts).toEqual([
    {
      attemptId,
      exerciseId: "rust/ownership/moves",
      artifactRevision: revision,
      startedAt: "2026-09-17T10:01:00.000Z",
      finishedAt: "2026-09-17T10:02:00.000Z",
      outcome: "passed",
    },
  ]);
});

test("proyecta resultados legacy v1 sin device ni contexto", () => {
  const legacyAttemptId = "00000000-0000-4000-8000-000000000006";
  const snapshot = projectProgressSnapshot({
    positions: [position],
    evidence: [],
    events: [
      {
        version: 1,
        eventId: "00000000-0000-4000-8000-000000000007",
        kind: "exercise.finished",
        occurredAt: "2026-09-17T10:03:00.000Z",
        content: {
          trackId: position.trackId,
          lessonId: position.lessonId,
          revision,
        },
        exerciseId: "rust/ownership/legacy-check",
        attemptId: legacyAttemptId,
        outcome: "failed",
      },
    ],
  });
  expect(snapshot.attempts[0]).toMatchObject({
    attemptId: legacyAttemptId,
    outcome: "failed",
    finishedAt: "2026-09-17T10:03:00.000Z",
  });
});

test("la evidencia de la lección acredita el paso actual sin importar la revisión", () => {
  const evidence: EvidenceRecord[] = [
    {
      eventId: "00000000-0000-4000-8000-000000000004",
      lessonId: position.lessonId,
      revision,
      activityId: "rust/ownership/check",
      passed: true,
    },
    {
      eventId: "00000000-0000-4000-8000-000000000005",
      lessonId: position.lessonId,
      revision: "b".repeat(64),
      activityId: "rust/ownership/old-check",
      passed: true,
    },
  ];
  const snapshot = projectProgressSnapshot({
    positions: [position],
    evidence,
    events: [],
  });
  expect(snapshot.routes[0]).toMatchObject({
    state: "evidenced",
    evidenceCount: 2,
  });
  expect(snapshot.pendingEvents).toBe(0);
});
