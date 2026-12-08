import {
  simulationModels,
  simulationOperations,
  replaySimulation,
} from "./study-simulations";
import { z } from "./zod";

export const momentTypes = [
  ["phenomenon", "Fenómeno", "model"],
  ["layers", "Modelo por capas", "model"],
  ["simulation", "Simulación", "model"],
  ["reinvent", "Reinventarlo", "model"],
  ["walkthrough", "Recorrido narrado", "model"],
  ["comparison", "Comparación de modelos", "criterion"],
  ["tradeoffs", "Trade-offs", "criterion"],
  ["cost", "Coste", "criterion"],
  ["transfer", "Transferencia", "application"],
  ["diagnosis", "Diagnóstico", "application"],
  ["reading", "Lectura de código real", "application"],
  ["review", "Revisión de código", "application"],
  ["tests", "Pruebas", "application"],
  ["case", "Caso real", "application"],
] as const;
export const parts = [
  { id: "model", name: "Modelo mental", n: "01" },
  { id: "criterion", name: "Criterio", n: "02" },
  { id: "application", name: "Aplicación", n: "03" },
] as const;
const id = z
  .string()
  .regex(/^[a-z0-9][a-z0-9/-]*$/)
  .max(240);
const choice = z.object({ id: z.string().min(1), label: z.string().min(1) });
const slug = z
  .string()
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/)
  .max(120);
export const activityMasterySchema = z.object({
  variant: slug,
  concepts: z
    .array(z.object({ concept: slug, form: slug }))
    .min(1)
    .refine(
      (concepts) =>
        new Set(concepts.map((c) => c.concept)).size === concepts.length,
      { message: "Una forma por concepto." },
    ),
});
export type ActivityMastery = z.infer<typeof activityMasterySchema>;
const base = {
  id,
  lessonId: id,
  prompt: z.string().min(1),
  feedback: z.object({ correct: z.string(), incorrect: z.string() }),
  mastery: activityMasterySchema.optional(),
};
export const studyActivitySchema = z
  .discriminatedUnion("kind", [
    z.object({
      ...base,
      kind: z.literal("single-choice"),
      choices: z.array(choice).min(2),
      answer: z.string(),
    }),
    z.object({
      ...base,
      kind: z.literal("multiple-choice"),
      choices: z.array(choice).min(2),
      answer: z.array(z.string()).min(1),
    }),
    z.object({
      ...base,
      kind: z.literal("ordering"),
      choices: z.array(choice).min(2),
      answer: z.array(z.string()).min(2),
    }),
    z.object({
      ...base,
      kind: z.literal("simulation"),
      model: z.enum(simulationModels),
      choices: z.array(choice).min(2),
      answer: z.array(z.string()).min(2),
      states: z.array(z.string()).min(2),
    }),
    z.object({
      ...base,
      kind: z.literal("numeric"),
      fields: z.array(choice).min(1),
      answer: z.record(z.string(), z.number().int()),
    }),
  ])
  .superRefine((a, ctx) => {
    const keys =
      a.kind === "numeric"
        ? a.fields.map((c) => c.id)
        : a.choices.map((c) => c.id);
    const answers =
      a.kind === "numeric"
        ? Object.keys(a.answer)
        : typeof a.answer === "string"
          ? [a.answer]
          : a.answer;
    if (
      new Set(keys).size !== keys.length ||
      new Set(answers).size !== answers.length ||
      answers.some((k) => !keys.includes(k)) ||
      ((a.kind === "ordering" ||
        a.kind === "simulation" ||
        a.kind === "numeric") &&
        answers.length !== keys.length)
    )
      ctx.addIssue({
        code: "custom",
        message: "Opciones o respuesta inconsistentes",
      });
    if (
      a.kind === "simulation" &&
      (a.answer.some((id, i) => id !== simulationOperations[a.model][i]) ||
        a.answer.length !== simulationOperations[a.model].length)
    )
      ctx.addIssue({
        code: "custom",
        message: "Operaciones de simulación inválidas",
      });
    if (a.kind === "simulation" && a.states.length !== a.answer.length + 1)
      ctx.addIssue({
        code: "custom",
        message: "La simulación necesita un estado por transición",
      });
  });
export type StudyActivity = z.infer<typeof studyActivitySchema>;
const momentBase = {
  id: z.string().regex(/^[a-z][a-z0-9-]*$/),
  title: z.string(),
  content: z.string(),
  aliases: z
    .array(z.string().regex(/^[a-z][a-z0-9-]*$/))
    .max(8)
    .optional(),
  activityId: id.optional(),
  exerciseId: id.optional(),
};
const variants = momentTypes.map(([type, , part]) =>
  z.object({ ...momentBase, type: z.literal(type), part: z.literal(part) }),
);
export const studyMomentSchema = z
  .discriminatedUnion(
    "type",
    variants as [
      (typeof variants)[number],
      (typeof variants)[number],
      ...(typeof variants)[number][],
    ],
  )
  .superRefine((m, c) => {
    const narrative = m.type === "phenomenon" || m.type === "walkthrough";
    if (
      narrative
        ? Boolean(m.activityId || m.exerciseId)
        : !(m.activityId || m.exerciseId)
    )
      c.addIssue({
        code: "custom",
        message:
          "Los momentos narrativos no admiten evidencia; los demás requieren actividad o práctica",
      });
  });
export const studyTopicSchema = z
  .object({
    id,
    slug: z.string().regex(/^[a-z][a-z0-9-]*$/),
    trackId: id,
    lessonId: id,
    title: z.string(),
    description: z.string(),
    moments: z.array(studyMomentSchema).length(14),
  })
  .superRefine((t, c) => {
    const paths = t.moments.flatMap((m) => [m.id, ...(m.aliases ?? [])]);
    if (new Set(paths).size !== paths.length)
      c.addIssue({
        code: "custom",
        message: "URLs de momentos o alias duplicadas",
      });
    if (
      t.moments.some((m, i) => m.type !== momentTypes[i]?.[0]) ||
      new Set(t.moments.map((m) => m.id)).size !== 14
    )
      c.addIssue({
        code: "custom",
        message: "Los pilotos requieren los 14 tipos ordenados y únicos",
      });
  });
export type StudyTopic = z.infer<typeof studyTopicSchema>;
export type StudyMoment = StudyTopic["moments"][number];
export const narrativeEventSchema = z.object({
  eventId: z.uuid(),
  deviceId: z.uuid(),
  topicId: id,
  momentId: z.string().min(1).max(80),
  revision: z
    .string()
    .regex(/^[a-f0-9]{64}$/)
    .optional(),
  occurredAt: z.iso.datetime(),
});
export type NarrativeEvent = z.infer<typeof narrativeEventSchema>;
export const narrativeBatchSchema = z.object({
  events: z.array(narrativeEventSchema).min(1).max(100),
});
export const studyRemoteSchema = z.object({
  evidence: z.array(
    z.object({
      activityId: z.string().nullable(),
      passed: z.boolean(),
      exerciseId: z.string().nullable().optional(),
      source: z
        .enum(["server_evaluated", "server_verified", "client_reported"])
        .optional(),
    }),
  ),
  narrative: z.array(narrativeEventSchema),
});
export type StudyEvidence = {
  activityId: string | null;
  passed: boolean;
  exerciseId?: string | null | undefined;
  source?:
    "server_evaluated" | "server_verified" | "client_reported" | undefined;
};
export function projectTopic(
  topic: StudyTopic,
  evidence: StudyEvidence[],
  narrative: Pick<NarrativeEvent, "topicId" | "momentId">[],
) {
  const passed = new Set(
    evidence.filter((e) => e.passed).map((e) => e.activityId),
  );
  const read = new Set(
    narrative.filter((e) => e.topicId === topic.id).map((e) => e.momentId),
  );
  const moments = topic.moments.map((m) => ({
    id: m.id,
    completed: Boolean(
      m.activityId || m.exerciseId
        ? (!m.activityId || passed.has(m.activityId)) &&
            (!m.exerciseId ||
              evidence.some(
                (e) =>
                  e.passed &&
                  e.source === "server_verified" &&
                  e.exerciseId === m.exerciseId,
              ))
        : read.has(m.id),
    ),
  }));
  const byPart = parts.map((p) => ({
    ...p,
    total: topic.moments.filter((m) => m.part === p.id).length,
    done: topic.moments.filter(
      (m) => m.part === p.id && moments.find((s) => s.id === m.id)?.completed,
    ).length,
  }));
  return {
    topicId: topic.id,
    moments,
    parts: byPart,
    done: moments.filter((m) => m.completed).length,
    total: moments.length,
  };
}
export type TopicProgress = ReturnType<typeof projectTopic>;
export function evaluateStudyResponse(
  activity: StudyActivity,
  input: unknown,
):
  | { outcome: "passed" | "failed"; feedback: string }
  | { error: "invalid_activity_response" } {
  if (!input || typeof input !== "object")
    return { error: "invalid_activity_response" };
  const response = input as Record<string, unknown>;
  let passed: boolean;
  if (activity.kind === "numeric") {
    const values = response.values;
    if (!values || typeof values !== "object" || Array.isArray(values))
      return { error: "invalid_activity_response" };
    const v = values as Record<string, unknown>;
    if (
      Object.keys(v).length !== activity.fields.length ||
      activity.fields.some(
        (f) => typeof v[f.id] !== "number" || !Number.isSafeInteger(v[f.id]),
      )
    )
      return { error: "invalid_activity_response" };
    passed = activity.fields.every((f) => v[f.id] === activity.answer[f.id]);
  } else if (activity.kind === "single-choice") {
    if (
      typeof response.choiceId !== "string" ||
      !activity.choices.some((c) => c.id === response.choiceId)
    )
      return { error: "invalid_activity_response" };
    passed = response.choiceId === activity.answer;
  } else {
    const values = response.choiceIds;
    if (
      !Array.isArray(values) ||
      !values.length ||
      values.some(
        (v) =>
          typeof v !== "string" || !activity.choices.some((c) => c.id === v),
      ) ||
      new Set(values).size !== values.length ||
      (activity.kind !== "multiple-choice" &&
        values.length !== activity.choices.length)
    )
      return { error: "invalid_activity_response" };
    passed =
      activity.kind === "simulation"
        ? replaySimulation(activity.model, values).complete
        : activity.kind === "multiple-choice"
          ? values.length === activity.answer.length &&
            activity.answer.every((v) => values.includes(v))
          : activity.answer.every((v, i) => values[i] === v);
  }
  return {
    outcome: passed ? "passed" : "failed",
    feedback: passed ? activity.feedback.correct : activity.feedback.incorrect,
  };
}

export function validateStudyReferences(
  topic: StudyTopic,
  activities: StudyActivity[],
  contentIds: string[],
) {
  const ids = activities.map((a) => a.id);
  if (new Set(ids).size !== ids.length)
    throw new Error("Actividades duplicadas");
  for (const m of topic.moments) {
    if (!contentIds.includes(m.content))
      throw new Error("Referencia de contenido inválida");
    if (
      m.activityId &&
      !activities.some(
        (a) => a.id === m.activityId && a.lessonId === topic.lessonId,
      )
    )
      throw new Error("Referencia de actividad inválida");
  }
}
