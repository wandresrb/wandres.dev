import { conceptStates, type AlternativesLookup } from "./mastery-store";
import {
  gradedEvidenceStatements,
  reportedTargets,
  type GradedEvidence,
  type MasteryTarget,
} from "./concept-evidence";
import { gradeLabActivity, isLabActivity, labMastery } from "./lab-grading";
import {
  learningPositionSchema,
  progressEventSchema,
  diagnosisSummarySchema,
  reviewEventSchema,
  studyAttemptUploadSchema,
  type EvidenceRecord,
  type LearningPosition,
  type ProgressEvent,
  type ProgressEventV2,
  type ReviewEvent,
  type ReviewSummary,
} from "./contract/index";
import type { RuntimeEnv } from "./env";
import { projectProgressSnapshot } from "./progress-projection";
import { learningMetric } from "./metrics";
import { reviewQueue } from "./contract/review/schedule";
import type { ExerciseCheck } from "./exercise-validator";

const json = (data: unknown, status = 200) =>
  Response.json(data, { status, headers: { "Cache-Control": "no-store" } });

export function positionOrderKey(clientUpdatedAt: string, now = Date.now()) {
  return new Date(Math.min(Date.parse(clientUpdatedAt), now)).toISOString();
}

type PositionRow = { position_json: string };
type EvidenceRow = {
  source: "server_evaluated" | "server_verified" | "client_reported";
  exercise_id: string | null;
  event_id: string;
  lesson_id: string | null;
  revision: string | null;
  activity_id: string;
  passed: number;
  recorded_at: string | null;
};
type EventRow = {
  payload: string;
};

type ActivitySubmission = Extract<
  ProgressEventV2,
  { kind: "activity.submitted" }
>;
type ActivityEvaluated = Extract<
  ProgressEventV2,
  { kind: "activity.evaluated" }
>;
type ActivityEvaluation = {
  outcome: "passed" | "failed";
  review: ActivitySubmission["review"];
};
type LearningServices = {
  validateExercise?: (exercise: {
    exerciseId: string;
    artifactRevision?: string;
  }) => Promise<ExerciseCheck>;
  alternatives?: AlternativesLookup;
};

export async function deterministicUuid(seed: string) {
  const digest = new Uint8Array(
    await crypto.subtle.digest("SHA-256", new TextEncoder().encode(seed)),
  );
  const bytes = digest.slice(0, 16);
  bytes[6] = (bytes[6]! & 0x0f) | 0x80;
  bytes[8] = (bytes[8]! & 0x3f) | 0x80;
  const hex = [...bytes]
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

const resultEventId = (attemptId: string) =>
  deterministicUuid(`wandres:exercise-result:v1:${attemptId}`);

export const LIVE_HEADER = "x-wandres-live";

async function activityReviewEvents(
  userId: string,
  event: ActivitySubmission,
  outcome: "passed" | "failed",
  definition: ActivitySubmission["review"],
): Promise<ReviewEvent[]> {
  const lab = isLabActivity(event.activityId);
  const labReview = lab && event.origin === "repaso";
  if (definition === null && !labReview) return [];
  const itemId = labReview
    ? labReviewItem(event)
    : `activity:${event.activityId}`;
  const base = {
    version: 1 as const,
    deviceId: event.deviceId,
    occurredAt: event.occurredAt,
    itemId,
  };
  const result: ReviewEvent = {
    ...base,
    eventId: await deterministicUuid(
      labReview
        ? `wandres:review-graded:v1:${event.eventId}`
        : `wandres:review-result:v1:${event.eventId}`,
    ),
    kind: "review.result",
    rating: outcome === "passed" ? "good" : "again",
    app: "web",
  };
  if (labReview) return [result];
  return [
    {
      ...base,
      eventId: await deterministicUuid(
        `wandres:review-add:v1:${userId}:${event.activityId}`,
      ),
      kind: "review.item_added",
      itemKind: "comprehension",
      app: lab ? "web" : (definition?.app ?? "any"),
      ref: event.activityId,
    },
    result,
  ];
}

const labReviewItem = (event: ActivitySubmission) =>
  event.reviewItemId ?? `activity:${event.activityId}`;

async function labReviewItemError(
  db: RuntimeEnv["DB"],
  userId: string,
  event: ActivitySubmission,
): Promise<string | undefined> {
  const itemId = labReviewItem(event);
  const mastery = labMastery(event.activityId);
  if (
    !mastery ||
    !itemId.startsWith("activity:") ||
    !isLabActivity(itemId.slice("activity:".length))
  )
    return "review_item_mismatch";
  const { results } = await db
    .prepare(
      "SELECT concept_id,level,form_id FROM review_item_concept WHERE user_id=? AND item_id=?",
    )
    .bind(userId, itemId)
    .all<{ concept_id: string; level: number; form_id: string | null }>();
  const key = (c: string, l: number, f: string | null) =>
    `${c}\u0000${l}\u0000${f}`;
  const item = new Set(
    results.map((r) => key(r.concept_id, r.level, r.form_id)),
  );
  const answered = new Set(
    mastery.targets.map((t) => key(t.conceptId, t.level, t.formId)),
  );
  if (
    item.size === 0 ||
    item.size !== answered.size ||
    [...item].some((k) => !answered.has(k))
  )
    return "review_item_mismatch";
  return undefined;
}

export async function progressSnapshot(db: RuntimeEnv["DB"], userId: string) {
  const [positionRows, evidenceRows, eventRows, reviewRows, summaryRows] =
    await Promise.all([
      db
        .prepare(
          "SELECT position_json FROM study_position WHERE user_id=? ORDER BY updated_at DESC",
        )
        .bind(userId)
        .all<PositionRow>(),
      db
        .prepare(
          "SELECT e.event_id,e.lesson_id,e.revision,e.activity_id,e.passed,e.source,e.exercise_id,p.occurred_at AS recorded_at FROM learning_evidence e LEFT JOIN study_progress_event p ON p.event_id=e.event_id WHERE e.user_id=? ORDER BY p.occurred_at DESC,p.rowid DESC",
        )
        .bind(userId)
        .all<EvidenceRow>(),
      db
        .prepare(
          "SELECT payload FROM study_progress_event WHERE user_id=? ORDER BY received_at DESC LIMIT 500",
        )
        .bind(userId)
        .all<EventRow>(),
      db
        .prepare(
          "SELECT payload FROM review_event WHERE user_id=? ORDER BY occurred_at,event_id",
        )
        .bind(userId)
        .all<EventRow>(),
      db
        .prepare(
          "SELECT week,concept,count FROM diagnosis_summary WHERE user_id=? ORDER BY week DESC,concept LIMIT 200",
        )
        .bind(userId)
        .all<{ week: string; concept: string; count: number }>(),
    ]);

  const positions = positionRows.results.flatMap((row): LearningPosition[] => {
    try {
      const parsed = learningPositionSchema.safeParse(
        JSON.parse(row.position_json),
      );
      return parsed.success ? [parsed.data] : [];
    } catch {
      return [];
    }
  });
  const evidence: EvidenceRecord[] = evidenceRows.results.map((row) => ({
    eventId: row.event_id,
    ...(row.lesson_id && { lessonId: row.lesson_id }),
    ...(row.revision && { revision: row.revision }),
    activityId: row.activity_id,
    passed: Boolean(row.passed),
    ...(row.recorded_at && { recordedAt: row.recorded_at }),
    source: row.source,
    ...(row.exercise_id && { exerciseId: row.exercise_id }),
  }));
  const events = eventRows.results.flatMap((row): ProgressEvent[] => {
    try {
      const parsed = progressEventSchema.safeParse(JSON.parse(row.payload));
      return parsed.success ? [parsed.data] : [];
    } catch {
      return [];
    }
  });
  const reviewEvents = reviewRows.results.flatMap((row): ReviewEvent[] => {
    try {
      const parsed = reviewEventSchema.safeParse(JSON.parse(row.payload));
      return parsed.success ? [parsed.data] : [];
    } catch {
      return [];
    }
  });
  return projectProgressSnapshot({
    positions,
    evidence,
    events,
    review: reviewSummary(reviewQueue(reviewEvents, new Date())),
    diagnosisSummaries: summaryRows.results,
  });
}

function reviewSummary(queue: ReturnType<typeof reviewQueue>): ReviewSummary {
  const byApp = { web: 0, desktop: 0, any: 0 };
  for (const item of queue.due) byApp[item.app] += 1;
  return {
    dueCount: queue.due.length,
    ...(queue.upcoming[0] && { nextDue: queue.upcoming[0].due }),
    byApp,
  };
}

export async function readJson(request: Request) {
  const raw = await request.text();
  if (raw.length > 65_536) return { error: "payload_too_large" } as const;
  try {
    return { value: JSON.parse(raw) as unknown } as const;
  } catch {
    return { error: "invalid_json" } as const;
  }
}

export async function learningRequest(
  request: Request,
  path: string,
  e: Pick<RuntimeEnv, "DB" | "METRICS">,
  userId: string,
  services: LearningServices = {},
): Promise<Response> {
  if (path === "me") return json({ id: userId });
  if (request.method === "GET" && path === "progress") {
    return json(await progressSnapshot(e.DB, userId));
  }
  if (request.method === "GET" && path === "progress/concepts") {
    return json(
      await conceptStates(
        e.DB,
        userId,
        undefined,
        undefined,
        services.alternatives,
      ),
    );
  }
  if (request.method === "POST" && path === "progress/attempts") {
    const body = await readJson(request);
    if ("error" in body) {
      return json(
        { error: body.error },
        body.error === "payload_too_large" ? 413 : 400,
      );
    }
    const parsed = studyAttemptUploadSchema.safeParse(body.value);
    if (!parsed.success) return json({ error: "invalid_study_attempt" }, 400);
    if (!services.validateExercise)
      return json({ error: "exercise_validator_unavailable" }, 503);
    const attempt = parsed.data;
    const checked = await services.validateExercise(attempt);
    if (checked !== "valid") {
      return json(
        { error: checked },
        checked.endsWith("revision_mismatch") ? 409 : 422,
      );
    }
    const base = {
      version: 2 as const,
      deviceId: attempt.deviceId,
      exerciseId: attempt.exerciseId,
      artifactRevision: attempt.artifactRevision,
      attemptId: attempt.attemptId,
    };
    const events: ProgressEventV2[] = [
      {
        ...base,
        eventId: attempt.attemptId,
        occurredAt: new Date(attempt.startedAt).toISOString(),
        kind: "exercise.started",
      },
    ];
    if (attempt.finishedAt !== null && attempt.outcome !== null) {
      events.push({
        ...base,
        eventId: await resultEventId(attempt.attemptId),
        occurredAt: new Date(attempt.finishedAt).toISOString(),
        kind: "exercise.result_recorded",
        outcome: attempt.outcome,
        ...(attempt.runtimeMs !== null && { runtimeMs: attempt.runtimeMs }),
        ...(attempt.codeHash !== null && { codeHash: attempt.codeHash }),
      });
    }
    for (const event of events) {
      const saved = await learningRequest(
        new Request(request.url, {
          method: "POST",
          body: JSON.stringify(event),
        }),
        "progress/events",
        e,
        userId,
        services,
      );
      if (!saved.ok) return saved;
    }
    return json({ attemptId: attempt.attemptId, accepted: true }, 201);
  }
  if (request.method === "POST" && path === "progress/events/batch") {
    return acceptProgressEventBatch(request, e, userId, services);
  }
  if (request.method !== "POST" || path !== "progress/events") {
    return json({ error: "not_found" }, 404);
  }

  const body = await readJson(request);
  if ("error" in body) {
    return json(
      { error: body.error },
      body.error === "payload_too_large" ? 413 : 400,
    );
  }
  return acceptProgressEvent(e, userId, body.value, services);
}

export function serverOnlyEvent(event: ProgressEvent) {
  return (
    event.kind === "activity.evaluated" ||
    (event.version === 2 &&
      (event.kind === "exercise.verified" ||
        (event.kind === "exercise.diagnosed" && event.source === "server")))
  );
}

const BATCH_LIMIT = 100;

async function acceptProgressEventBatch(
  request: Request,
  e: Pick<RuntimeEnv, "DB" | "METRICS">,
  userId: string,
  services: LearningServices,
) {
  const body = await readJson(request);
  if ("error" in body)
    return json(
      { error: body.error },
      body.error === "payload_too_large" ? 413 : 400,
    );
  const events = (body.value as { events?: unknown } | null)?.events;
  if (
    !Array.isArray(events) ||
    events.length < 1 ||
    events.length > BATCH_LIMIT
  )
    return json({ error: "invalid_progress_event_batch" }, 400);
  const results = [];
  let review = false;
  for (const value of events) {
    const response = await acceptProgressEvent(e, userId, value, services);
    const data = (await response.json()) as {
      eventId?: string;
      error?: string;
      evaluation?: unknown;
    };
    review ||= response.headers.get(LIVE_HEADER) === "review";
    const eventId =
      data.eventId ??
      ((value as { eventId?: unknown } | null)?.eventId as string | undefined);
    const status =
      response.status === 201
        ? "accepted"
        : response.status === 200
          ? "duplicate"
          : data.error === "progress_event_conflict"
            ? "conflict"
            : "rejected";
    results.push({
      ...(typeof eventId === "string" && { eventId }),
      status,
      ...(data.error && { error: data.error }),
      ...(data.evaluation !== undefined && { evaluation: data.evaluation }),
    });
  }
  const response = json(
    { results },
    results.some((result) => result.status === "conflict") ? 409 : 200,
  );
  if (review) response.headers.set(LIVE_HEADER, "review");
  return response;
}

async function acceptDiagnosisSummary(
  e: Pick<RuntimeEnv, "DB">,
  userId: string,
  value: unknown,
) {
  const parsed = diagnosisSummarySchema.safeParse(value);
  if (!parsed.success) return json({ error: "invalid_diagnosis_summary" }, 400);
  const summary = parsed.data;
  await e.DB.prepare(
    "INSERT INTO diagnosis_summary(user_id,week,concept,count,updated_at) VALUES(?,?,?,?,?) ON CONFLICT(user_id,week,concept) DO UPDATE SET count=excluded.count,updated_at=excluded.updated_at",
  )
    .bind(
      userId,
      summary.week,
      summary.concept,
      summary.count,
      new Date().toISOString(),
    )
    .run();
  return json({ eventId: summary.eventId, accepted: true }, 201);
}

export async function acceptProgressEvent(
  e: Pick<RuntimeEnv, "DB" | "METRICS">,
  userId: string,
  value: unknown,
  services: LearningServices = {},
  options: {
    server?: boolean;
    evidence?: GradedEvidence[];
  } = {},
): Promise<Response> {
  if ((value as { kind?: unknown } | null)?.kind === "diagnosis.summary")
    return acceptDiagnosisSummary(e, userId, value);
  const raw = value as {
    kind?: unknown;
    activityId?: unknown;
    response?: unknown;
  } | null;
  if (
    raw?.kind === "activity.submitted" &&
    typeof raw.activityId === "string" &&
    isLabActivity(raw.activityId) &&
    (raw.response === undefined || raw.response === null)
  )
    return json({ error: "response_required" }, 422);
  const parsed = progressEventSchema.safeParse(value);
  if (!parsed.success) return json({ error: "invalid_progress_event" }, 400);
  const event = parsed.data;
  if (!options.server && serverOnlyEvent(event)) {
    return json({ error: "server_event_only" }, 403);
  }
  if (
    event.version === 2 &&
    (event.kind === "exercise.started" ||
      event.kind === "exercise.result_recorded")
  ) {
    if (!services.validateExercise) {
      return json({ error: "exercise_validator_unavailable" }, 503);
    }
    const result = await services.validateExercise({
      exerciseId: event.exerciseId,
      ...(event.artifactRevision === undefined
        ? {}
        : { artifactRevision: event.artifactRevision }),
    });
    if (result !== "valid") {
      return json(
        { error: result },
        result.endsWith("revision_mismatch") ? 409 : 422,
      );
    }
  }
  const payload = JSON.stringify(event);
  const stored = event.kind.startsWith("exercise.") ? undefined : event.content;
  const old = await e.DB.prepare(
    "SELECT user_id,payload FROM study_progress_event WHERE event_id=?",
  )
    .bind(event.eventId)
    .first<{ user_id: string; payload: string }>();
  if (old && (old.user_id !== userId || old.payload !== payload)) {
    return json({ error: "progress_event_conflict" }, 409);
  }
  if (old) return json({ eventId: event.eventId, accepted: true });

  let evaluation: ActivityEvaluation | undefined;
  let labFeedback: string | undefined;
  let evidenceSource: "server_evaluated" | "client_reported" =
    "client_reported";
  let reportedConcepts: MasteryTarget[] = [];
  if (event.kind === "activity.submitted") {
    const lab = gradeLabActivity(
      event.activityId,
      (event as { response?: unknown }).response,
    );
    if (!lab.lab) {
      if (!event.outcome) return json({ error: "outcome_required" }, 422);
      evaluation = { outcome: event.outcome, review: event.review };
      if (event.concepts?.length) {
        const resolved = reportedTargets(event.content.trackId, event.concepts);
        if ("unknown" in resolved)
          return json({ error: "unknown_concept" }, 422);
        reportedConcepts = resolved.targets;
      }
    } else if ("error" in lab) {
      return json({ error: lab.error }, 422);
    } else {
      evaluation = { outcome: lab.outcome, review: event.review };
      labFeedback = lab.feedback;
      evidenceSource = "server_evaluated";
      if (event.origin === "repaso") {
        const error = await labReviewItemError(e.DB, userId, event);
        if (error) return json({ error }, 422);
      }
    }
  }

  const statements = [
    e.DB.prepare(
      "INSERT INTO study_progress_event(event_id,user_id,kind,lesson_id,track_id,content_revision,occurred_at,payload) VALUES(?,?,?,?,?,?,?,?)",
    ).bind(
      event.eventId,
      userId,
      event.kind,
      stored?.lessonId ?? null,
      stored?.trackId ?? null,
      stored?.revision ?? null,
      event.occurredAt,
      payload,
    ),
  ];
  let evaluatedEvent: ActivityEvaluated | undefined;
  let reviewAdded = false;
  let itemAdded = false;
  if (event.kind === "activity.submitted" && evaluation) {
    evaluatedEvent = {
      version: 2,
      eventId: crypto.randomUUID(),
      deviceId: event.deviceId,
      kind: "activity.evaluated",
      occurredAt: new Date().toISOString(),
      content: event.content,
      context: event.context,
      activityId: event.activityId,
      attemptId: event.attemptId,
      outcome: evaluation.outcome,
    };
    const reviews = await activityReviewEvents(
      userId,
      event,
      evaluatedEvent.outcome,
      evaluation.review,
    );
    reviewAdded = reviews.length > 0;
    itemAdded = reviews.some((review) => review.kind === "review.item_added");
    statements.push(
      e.DB.prepare(
        "INSERT INTO study_progress_event(event_id,user_id,kind,lesson_id,track_id,content_revision,occurred_at,payload) VALUES(?,?,?,?,?,?,?,?)",
      ).bind(
        evaluatedEvent.eventId,
        userId,
        evaluatedEvent.kind,
        evaluatedEvent.content.lessonId,
        evaluatedEvent.content.trackId,
        evaluatedEvent.content.revision ?? null,
        evaluatedEvent.occurredAt,
        JSON.stringify(evaluatedEvent),
      ),
      e.DB.prepare(
        "INSERT INTO learning_evidence(event_id,user_id,lesson_id,revision,activity_id,passed,source) VALUES(?,?,?,?,?,?,?)",
      ).bind(
        evaluatedEvent.eventId,
        userId,
        evaluatedEvent.content.lessonId,
        evaluatedEvent.content.revision ?? null,
        evaluatedEvent.activityId,
        evaluatedEvent.outcome === "passed" ? 1 : 0,
        evidenceSource,
      ),
      ...reviews.map((review) =>
        e.DB.prepare(
          "INSERT OR IGNORE INTO review_event(event_id,user_id,item_id,kind,occurred_at,payload) VALUES(?,?,?,?,?,?)",
        ).bind(
          review.eventId,
          userId,
          review.itemId,
          review.kind,
          review.occurredAt,
          JSON.stringify(review),
        ),
      ),
    );
  }
  const mastery =
    event.kind === "activity.submitted" &&
    evidenceSource === "server_evaluated" &&
    evaluatedEvent
      ? labMastery(event.activityId)
      : undefined;
  if (event.kind === "activity.submitted" && evaluatedEvent && mastery) {
    statements.push(
      ...(await gradedEvidenceStatements(e.DB, {
        userId,
        eventId: evaluatedEvent.eventId,
        origin: event.origin ?? "web",
        routeId: mastery.routeId,
        topicId: mastery.topicId,
        variantId: mastery.variantId,
        instanceId: event.activityId,
        passed: evaluatedEvent.outcome === "passed",
        hint: event.assisted ?? false,
        targets: mastery.targets,
        context: {
          activityId: event.activityId,
          attemptId: event.attemptId,
        },
        occurredAt: evaluatedEvent.occurredAt,
      })),
    );
    if (itemAdded)
      statements.push(
        ...mastery.targets.map((target) =>
          e.DB.prepare(
            "INSERT OR IGNORE INTO review_item_concept(user_id,item_id,concept_id,level,form_id) VALUES(?,?,?,?,?)",
          ).bind(
            userId,
            `activity:${event.activityId}`,
            target.conceptId,
            target.level,
            target.formId,
          ),
        ),
      );
  }
  if (
    event.kind === "activity.submitted" &&
    evaluatedEvent &&
    reportedConcepts.length
  )
    statements.push(
      ...(await gradedEvidenceStatements(e.DB, {
        userId,
        verification: "client_reported",
        eventId: evaluatedEvent.eventId,
        origin: event.origin ?? "web",
        routeId: event.content.trackId,
        topicId: null,
        variantId: event.activityId,
        instanceId: null,
        passed: evaluatedEvent.outcome === "passed",
        hint: event.assisted ?? false,
        targets: reportedConcepts,
        context: {
          activityId: event.activityId,
          attemptId: event.attemptId,
          lessonId: event.content.lessonId,
        },
        occurredAt: evaluatedEvent.occurredAt,
      })),
    );
  if (event.version === 2 && event.kind === "exercise.verified") {
    statements.push(
      e.DB.prepare(
        "INSERT INTO learning_evidence(event_id,user_id,activity_id,passed,source,exercise_id,session_id) VALUES(?,?,?,?,'server_verified',?,?)",
      ).bind(
        event.eventId,
        userId,
        event.exerciseId,
        event.passed ? 1 : 0,
        event.exerciseId,
        event.sessionId,
      ),
    );
    for (const evidence of options.evidence ?? [])
      statements.push(...(await gradedEvidenceStatements(e.DB, evidence)));
  }
  if (event.kind === "position.saved") {
    statements.push(
      e.DB.prepare(
        "INSERT INTO study_position(user_id,track_id,lesson_id,content_revision,position_json,updated_at) VALUES(?,?,?,?,?,?) ON CONFLICT(user_id,track_id) DO UPDATE SET lesson_id=excluded.lesson_id,content_revision=excluded.content_revision,position_json=excluded.position_json,updated_at=excluded.updated_at WHERE excluded.updated_at >= study_position.updated_at",
      ).bind(
        userId,
        event.content.trackId,
        event.content.lessonId,
        event.content.revision ?? null,
        JSON.stringify(event.position),
        positionOrderKey(event.position.updatedAt),
      ),
    );
  }
  await e.DB.batch(statements);
  const metric = learningMetric(event, evaluation);
  if (metric) e.METRICS?.writeDataPoint(metric);
  const response = json(
    {
      eventId: event.eventId,
      accepted: true,
      ...(evaluatedEvent && {
        evaluation: {
          eventId: evaluatedEvent.eventId,
          outcome: evaluatedEvent.outcome,
          ...(labFeedback !== undefined && { feedback: labFeedback }),
        },
      }),
    },
    201,
  );
  if (reviewAdded) response.headers.set(LIVE_HEADER, "review");
  return response;
}
