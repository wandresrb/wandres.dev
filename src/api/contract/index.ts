import { z } from "./zod";

export const slugSchema = z.string().regex(/^[a-z0-9][a-z0-9-]{0,79}$/);
export const contentIdSchema = z
  .string()
  .min(1)
  .max(240)
  .regex(/^[a-z0-9][a-z0-9-]*(?:\/[a-z0-9][a-z0-9-]*)*$/);
export const revisionSchema = z.string().regex(/^[a-f0-9]{64}$/);
export const deviceIdSchema = z.uuid();

export const studyModeSchema = z.enum(["route", "map"]);
export type StudyMode = z.infer<typeof studyModeSchema>;

export const stepProgressStateSchema = z.enum([
  "not_started",
  "in_progress",
  "evidence_pending",
  "evidenced",
  "reinforcement_recommended",
  "review_required",
]);
export type StepProgressState = z.infer<typeof stepProgressStateSchema>;

export const contentRefSchema = z.object({
  trackId: contentIdSchema,
  lessonId: contentIdSchema,
  revision: revisionSchema.optional(),
});
export type ContentRef = z.infer<typeof contentRefSchema>;

export const routeContextSchema = z.object({
  journeyId: slugSchema,
  stepId: contentIdSchema,
  position: z.string().min(1).max(32),
});
export type RouteContext = z.infer<typeof routeContextSchema>;

export const learningPositionSchema = z.object({
  ...contentRefSchema.shape,
  mode: studyModeSchema,
  route: routeContextSchema,
  href: z
    .string()
    .regex(
      /^\/(?:study(?:-backup)?\/|(?!api\/|exercise\/)[a-z0-9][a-z0-9-]*\/)/,
    )
    .max(500),
  title: z.string().min(1).max(240),
  updatedAt: z.iso.datetime(),
});
export type LearningPosition = z.infer<typeof learningPositionSchema>;

export const progressEventKindSchema = z.enum([
  "position.saved",
  "activity.submitted",
  "activity.evaluated",
  "exercise.started",
  "exercise.finished",
  "exercise.result_recorded",
  "exercise.verified",
  "exercise.diagnosed",
]);

const legacyEventBase = {
  version: z.literal(1),
  eventId: z.uuid(),
  occurredAt: z.iso.datetime(),
  content: contentRefSchema,
};

const studyAttemptCorrelationSchema = z.object({
  attemptId: z.uuid(),
  contentRevision: revisionSchema.optional(),
});

const currentEventBase = {
  version: z.literal(2),
  eventId: z.uuid(),
  deviceId: deviceIdSchema,
  occurredAt: z.iso.datetime(),
  content: contentRefSchema,
  context: routeContextSchema,
};

const exerciseEventBase = {
  ...currentEventBase,
  content: contentRefSchema.optional(),
  context: routeContextSchema.optional(),
};

export const activityReviewSchema = z.object({
  app: z.enum(["web", "any"]),
});

export const progressEventV1Schema = z
  .discriminatedUnion("kind", [
    z.object({
      ...legacyEventBase,
      kind: z.literal("position.saved"),
      position: learningPositionSchema,
    }),
    z.object({
      ...legacyEventBase,
      kind: z.literal("exercise.started"),
      exerciseId: contentIdSchema,
      attemptId: z.uuid(),
    }),
    z.object({
      ...legacyEventBase,
      kind: z.literal("exercise.finished"),
      exerciseId: contentIdSchema,
      attemptId: z.uuid(),
      outcome: z.enum(["passed", "failed", "abandoned"]),
    }),
  ])
  .superRefine((event, context) => {
    if (
      event.kind === "position.saved" &&
      (event.content.trackId !== event.position.trackId ||
        event.content.lessonId !== event.position.lessonId ||
        event.content.revision !== event.position.revision)
    ) {
      context.addIssue({
        code: "custom",
        message: "La posición y la referencia de contenido deben coincidir.",
        path: ["position"],
      });
    }
  });
export type ProgressEventV1 = z.infer<typeof progressEventV1Schema>;

export const progressEventV2Schema = z
  .discriminatedUnion("kind", [
    z.object({
      ...currentEventBase,
      kind: z.literal("position.saved"),
      position: learningPositionSchema,
    }),
    z.object({
      ...currentEventBase,
      kind: z.literal("activity.submitted"),
      activityId: contentIdSchema,
      attemptId: z.uuid(),
      response: z.unknown(),
      outcome: z.enum(["passed", "failed"]).optional(),
      review: activityReviewSchema.nullable().optional(),
      assisted: z.boolean().optional(),
      origin: z.literal("repaso").optional(),
      reviewItemId: z
        .string()
        .max(260)
        .regex(
          /^(activity|exercise|recall):[a-z0-9][a-z0-9-]*(?:\/[a-z0-9][a-z0-9-]*)*$/,
        )
        .optional(),
      concepts: z
        .array(
          z
            .string()
            .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/)
            .max(120),
        )
        .max(20)
        .optional(),
    }),
    z.object({
      ...currentEventBase,
      kind: z.literal("activity.evaluated"),
      activityId: contentIdSchema,
      attemptId: z.uuid(),
      outcome: z.enum(["passed", "failed"]),
      feedback: z.string().max(2_000).optional(),
    }),
    z.object({
      ...exerciseEventBase,
      kind: z.literal("exercise.started"),
      exerciseId: contentIdSchema,
      artifactRevision: revisionSchema.optional(),
      attemptId: z.uuid(),
    }),
    z.object({
      ...exerciseEventBase,
      kind: z.literal("exercise.result_recorded"),
      exerciseId: contentIdSchema,
      artifactRevision: revisionSchema.optional(),
      attemptId: z.uuid(),
      outcome: z.enum(["passed", "failed", "abandoned"]),
      runtimeMs: z.number().int().nonnegative().optional(),
      codeHash: revisionSchema.optional(),
    }),
    z.object({
      ...exerciseEventBase,
      kind: z.literal("exercise.verified"),
      studyAttempt: studyAttemptCorrelationSchema.optional(),
      exerciseId: contentIdSchema,
      artifactRevision: revisionSchema.optional(),
      sessionId: z.uuid(),
      submissionHash: revisionSchema,
      commitSha: z
        .string()
        .regex(/^[a-f0-9]{40}$/)
        .optional(),
      passed: z.boolean(),
    }),
    z.object({
      ...exerciseEventBase,
      kind: z.literal("exercise.diagnosed"),
      exerciseId: contentIdSchema,
      sessionId: z.uuid().optional(),
      case: z.string().min(1).max(120),
      concept: z.string().min(1).max(120),
      source: z.enum(["local", "server"]),
    }),
  ])
  .superRefine((event, context) => {
    if (
      event.kind === "activity.submitted" &&
      event.reviewItemId !== undefined &&
      event.origin !== "repaso"
    )
      context.addIssue({
        code: "custom",
        message: "reviewItemId solo va con origin repaso.",
        path: ["reviewItemId"],
      });
    if (
      event.kind === "position.saved" &&
      (event.content.trackId !== event.position.trackId ||
        event.content.lessonId !== event.position.lessonId ||
        event.content.revision !== event.position.revision ||
        event.context.journeyId !== event.position.route.journeyId ||
        event.context.stepId !== event.position.route.stepId ||
        event.context.position !== event.position.route.position)
    ) {
      context.addIssue({
        code: "custom",
        message: "La posición y la referencia de contenido deben coincidir.",
        path: ["position"],
      });
    }
  });
export type ProgressEventV2 = z.infer<typeof progressEventV2Schema>;

export const progressEventSchema = z.union([
  progressEventV1Schema,
  progressEventV2Schema,
]);
export type ProgressEvent = z.infer<typeof progressEventSchema>;

export const evidenceRecordSchema = z.object({
  eventId: z.uuid(),
  lessonId: contentIdSchema.optional(),
  revision: revisionSchema.optional(),
  activityId: contentIdSchema,
  passed: z.boolean(),
  recordedAt: z.iso.datetime().optional(),
  source: z
    .enum(["server_evaluated", "server_verified", "client_reported"])
    .optional(),
  exerciseId: contentIdSchema.optional(),
});
export type EvidenceRecord = z.infer<typeof evidenceRecordSchema>;

export const reviewSummarySchema = z.object({
  dueCount: z.number().int().nonnegative(),
  nextDue: z.iso.datetime().optional(),
  byApp: z.object({
    web: z.number().int().nonnegative(),
    desktop: z.number().int().nonnegative(),
    any: z.number().int().nonnegative(),
  }),
});
export type ReviewSummary = z.infer<typeof reviewSummarySchema>;

export const diagnosisRecordSchema = z.object({
  eventId: z.uuid(),
  exerciseId: contentIdSchema,
  case: z.string().min(1).max(120),
  concept: z.string().min(1).max(120),
  source: z.enum(["local", "server"]),
  occurredAt: z.iso.datetime(),
});
export type DiagnosisRecord = z.infer<typeof diagnosisRecordSchema>;

export const attemptSummarySchema = z.object({
  attemptId: z.uuid(),
  exerciseId: contentIdSchema,
  artifactRevision: revisionSchema.optional(),
  startedAt: z.iso.datetime().optional(),
  finishedAt: z.iso.datetime().optional(),
  outcome: z.enum(["passed", "failed", "abandoned"]).optional(),
});
export type AttemptSummary = z.infer<typeof attemptSummarySchema>;

export const routeProgressSchema = z.object({
  routeId: contentIdSchema,
  journeyId: slugSchema,
  currentStepId: contentIdSchema,
  currentLessonId: contentIdSchema,
  position: z.string().min(1).max(32),
  state: stepProgressStateSchema,
  evidenceCount: z.number().int().nonnegative(),
  updatedAt: z.iso.datetime(),
});
export type RouteProgress = z.infer<typeof routeProgressSchema>;

export const progressSnapshotSchema = z.object({
  version: z.literal(1),
  review: reviewSummarySchema.optional(),
  diagnoses: z.array(diagnosisRecordSchema).optional(),
  diagnosisSummaries: z
    .array(
      z.object({
        week: z.string(),
        concept: z.string().min(1).max(120),
        count: z.number().int().nonnegative(),
      }),
    )
    .optional(),
  positions: z.array(learningPositionSchema),
  attempts: z.array(attemptSummarySchema),
  evidence: z.array(evidenceRecordSchema),
  routes: z.array(routeProgressSchema),
  pendingEvents: z.number().int().nonnegative(),
  recentEvents: z.array(
    z.object({
      eventId: z.uuid(),
      kind: progressEventKindSchema,
      lessonId: contentIdSchema.optional(),
      occurredAt: z.iso.datetime(),
    }),
  ),
});
export type ProgressSnapshot = z.infer<typeof progressSnapshotSchema>;

export const exerciseLaunchSchema = z.object({
  version: z.literal(1),
  exerciseId: contentIdSchema,
  contentRevision: revisionSchema.optional(),
  artifactRevision: revisionSchema,
  attemptId: z.uuid(),
});
export type ExerciseLaunch = z.infer<typeof exerciseLaunchSchema>;

export const studyAttemptUploadSchema = z
  .object({
    attemptId: z.uuid(),
    exerciseId: contentIdSchema,
    contentRevision: revisionSchema.optional(),
    artifactRevision: revisionSchema,
    deviceId: deviceIdSchema,
    startedAt: z.number().int().nonnegative().max(8_640_000_000_000_000),
    finishedAt: z
      .number()
      .int()
      .nonnegative()
      .max(8_640_000_000_000_000)
      .nullable(),
    outcome: z.enum(["passed", "failed", "abandoned"]).nullable(),
    runtimeMs: z.number().int().nonnegative().nullable(),
    codeHash: revisionSchema.nullable(),
  })
  .superRefine((attempt, context) => {
    if ((attempt.finishedAt === null) !== (attempt.outcome === null)) {
      context.addIssue({
        code: "custom",
        message:
          "El resultado y la fecha de finalización deben aparecer juntos.",
        path: ["finishedAt"],
      });
    }
    if (attempt.finishedAt !== null && attempt.finishedAt < attempt.startedAt) {
      context.addIssue({
        code: "custom",
        message: "El intento no puede terminar antes de comenzar.",
        path: ["finishedAt"],
      });
    }
  });
export type StudyAttemptUpload = z.infer<typeof studyAttemptUploadSchema>;

export function exerciseDeepLink(launch: ExerciseLaunch) {
  const value = exerciseLaunchSchema.parse(launch);
  const query = new URLSearchParams({
    v: String(value.version),
    ...(value.contentRevision && { content_revision: value.contentRevision }),
    artifact_revision: value.artifactRevision,
    attempt_id: value.attemptId,
  });
  return `wandres://exercise/${value.exerciseId}?${query}`;
}

export const reviewItemIdSchema = z
  .string()
  .max(260)
  .regex(
    /^(activity|exercise|recall):[a-z0-9][a-z0-9-]*(?:\/[a-z0-9][a-z0-9-]*)*$/,
  );
export const reviewAppSchema = z.enum(["web", "desktop", "any"]);
const reviewEventBase = {
  version: z.literal(1),
  eventId: z.uuid(),
  deviceId: deviceIdSchema,
  occurredAt: z.iso.datetime(),
  itemId: reviewItemIdSchema,
};
export const reviewItemAddedSchema = z.object({
  ...reviewEventBase,
  kind: z.literal("review.item_added"),
  itemKind: z.enum(["comprehension", "skill", "recall"]),
  app: reviewAppSchema,
  ref: contentIdSchema,
  revision: revisionSchema.optional(),
});
export const reviewEventSchema = z.discriminatedUnion("kind", [
  reviewItemAddedSchema,
  z.object({
    ...reviewEventBase,
    kind: z.literal("review.item_retired"),
  }),
  z.object({
    ...reviewEventBase,
    kind: z.literal("review.result"),
    rating: z.enum(["again", "hard", "good", "easy"]),
    app: z.enum(["web", "desktop"]),
    revision: revisionSchema.optional(),
  }),
]);
export type ReviewEvent = z.infer<typeof reviewEventSchema>;
export const reviewEventBatchSchema = z.object({
  events: z.array(reviewEventSchema).min(1).max(100),
});
export const reviewEventPageSchema = z.object({
  events: z.array(reviewEventSchema),
  cursor: z.string().nullable(),
});
export type ReviewEventPage = z.infer<typeof reviewEventPageSchema>;

export const reviewItemStateSchema = z.object({
  itemId: reviewItemIdSchema,
  itemKind: z.enum(["comprehension", "skill", "recall"]),
  app: reviewAppSchema,
  ref: contentIdSchema,
  revision: revisionSchema.optional(),
  artifactRevision: revisionSchema.optional(),
  state: z.enum(["new", "learning", "review", "relearning"]),
  due: z.iso.datetime(),
  reps: z.number().int().nonnegative(),
  lapses: z.number().int().nonnegative(),
  stability: z.number().nonnegative(),
  difficulty: z.number().nonnegative(),
  lastReview: z.iso.datetime().optional(),
});
export type ReviewItemState = z.infer<typeof reviewItemStateSchema>;
export const reviewDueSchema = z.object({
  at: z.iso.datetime(),
  due: z.array(reviewItemStateSchema),
  upcoming: z.array(reviewItemStateSchema),
});
export type ReviewDue = z.infer<typeof reviewDueSchema>;

export const diagnosisSummarySchema = z.object({
  kind: z.literal("diagnosis.summary"),
  eventId: z.uuid(),
  week: z.string().regex(/^\d{4}-W(0[1-9]|[1-4]\d|5[0-3])$/),
  concept: z.string().min(1).max(120),
  count: z.number().int().nonnegative(),
});
export type DiagnosisSummary = z.infer<typeof diagnosisSummarySchema>;
