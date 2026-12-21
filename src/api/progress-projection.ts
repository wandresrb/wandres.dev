import {
  progressSnapshotSchema,
  type AttemptSummary,
  type EvidenceRecord,
  type LearningPosition,
  type ProgressEvent,
  type ProgressSnapshot,
  type ReviewSummary,
} from "./contract/index";

export function projectProgressSnapshot({
  positions,
  evidence,
  events,
  review,
  diagnosisSummaries,
}: {
  positions: LearningPosition[];
  evidence: EvidenceRecord[];
  events: ProgressEvent[];
  review?: ReviewSummary;
  diagnosisSummaries?: { week: string; concept: string; count: number }[];
}): ProgressSnapshot {
  const attempts = new Map<string, AttemptSummary>();
  const chronologicalEvents = [...events].sort((a, b) =>
    a.occurredAt.localeCompare(b.occurredAt),
  );

  for (const event of chronologicalEvents) {
    if (event.kind === "exercise.started") {
      attempts.set(event.attemptId, {
        attemptId: event.attemptId,
        exerciseId: event.exerciseId,
        ...(event.version === 2 && {
          artifactRevision: event.artifactRevision,
        }),
        startedAt: event.occurredAt,
      });
    }
    if (
      event.kind === "exercise.finished" ||
      event.kind === "exercise.result_recorded"
    ) {
      const existing = attempts.get(event.attemptId);
      attempts.set(event.attemptId, {
        attemptId: event.attemptId,
        exerciseId: event.exerciseId,
        ...(event.version === 2 && {
          artifactRevision: event.artifactRevision,
        }),
        startedAt: existing?.startedAt,
        finishedAt: event.occurredAt,
        outcome: event.outcome,
      });
    }
  }

  const routes = positions.map((position) => {
    const currentEvidence = evidence.filter(
      (record) => record.lessonId === position.lessonId && record.passed,
    );
    return {
      routeId: position.trackId,
      journeyId: position.route.journeyId,
      currentStepId: position.route.stepId,
      currentLessonId: position.lessonId,
      position: position.route.position,
      state: currentEvidence.length
        ? ("evidenced" as const)
        : ("in_progress" as const),
      evidenceCount: currentEvidence.length,
      updatedAt: position.updatedAt,
    };
  });

  const diagnoses = [...events]
    .filter((event) => event.kind === "exercise.diagnosed")
    .sort((a, b) => b.occurredAt.localeCompare(a.occurredAt))
    .slice(0, 50)
    .flatMap((event) =>
      event.version === 2 && event.kind === "exercise.diagnosed"
        ? [
            {
              eventId: event.eventId,
              exerciseId: event.exerciseId,
              case: event.case,
              concept: event.concept,
              source: event.source,
              occurredAt: event.occurredAt,
            },
          ]
        : [],
    );

  return progressSnapshotSchema.parse({
    version: 1,
    ...(review && { review }),
    diagnoses,
    ...(diagnosisSummaries && { diagnosisSummaries }),
    positions,
    attempts: [...attempts.values()].sort((a, b) =>
      (b.finishedAt ?? b.startedAt ?? "").localeCompare(
        a.finishedAt ?? a.startedAt ?? "",
      ),
    ),
    evidence,
    routes,
    pendingEvents: 0,
    recentEvents: [...events]
      .sort((a, b) => b.occurredAt.localeCompare(a.occurredAt))
      .slice(0, 50)
      .map((event) => ({
        eventId: event.eventId,
        kind: event.kind,
        ...(event.content && { lessonId: event.content.lessonId }),
        occurredAt: event.occurredAt,
      })),
  });
}
