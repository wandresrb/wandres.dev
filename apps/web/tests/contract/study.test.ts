import { expect, test } from "bun:test";
import manifest from "../../src/content/rust/topics/ownership/topic.json";
import {
  studyTopicSchema,
  validateStudyReferences,
  studyActivitySchema,
  projectTopic,
  evaluateStudyResponse,
} from "../../src/api/contract/study";
const topic = studyTopicSchema.parse(manifest);
const root = new URL(
  "../../src/content/rust/topics/ownership/activities/",
  import.meta.url,
);
export const activities = await Promise.all(
  topic.moments
    .filter((m) => m.activityId)
    .map(async (m) =>
      studyActivitySchema.parse(
        Bun.YAML.parse(await Bun.file(new URL(m.id + ".yaml", root)).text()),
      ),
    ),
);
test("cada tipo fija su parte y modo de finalización", () => {
  expect(
    studyTopicSchema.safeParse({
      ...topic,
      moments: topic.moments.map((m) =>
        m.type === "simulation" ? { ...m, part: "criterion" } : m,
      ),
    }).success,
  ).toBe(false);
  expect(
    studyTopicSchema.safeParse({
      ...topic,
      moments: topic.moments.map((m) =>
        m.type === "layers" ? { ...m, activityId: undefined } : m,
      ),
    }).success,
  ).toBe(false);
  expect(
    studyTopicSchema.safeParse({
      ...topic,
      moments: [...topic.moments].reverse(),
    }).success,
  ).toBe(false);
});
for (const activity of activities)
  test(`evalúa ${activity.kind}: ${activity.id}`, () => {
    const answer =
      activity.kind === "numeric"
        ? { values: activity.answer }
        : activity.kind === "single-choice"
          ? { choiceId: activity.answer }
          : { choiceIds: activity.answer };
    expect(evaluateStudyResponse(activity, answer)).toMatchObject({
      outcome: "passed",
    });
    expect(evaluateStudyResponse(activity, {})).toEqual({
      error: "invalid_activity_response",
    });
    if (activity.kind === "single-choice")
      expect(
        evaluateStudyResponse(activity, {
          choiceId: activity.choices.find((c) => c.id !== activity.answer)!.id,
          passed: true,
        }),
      ).toMatchObject({ outcome: "failed" });
    if (activity.kind === "numeric")
      expect(
        evaluateStudyResponse(activity, {
          values: { ...activity.answer, moves: Infinity },
        }),
      ).toEqual({ error: "invalid_activity_response" });
    if (activity.kind === "ordering" || activity.kind === "simulation") {
      expect(
        evaluateStudyResponse(activity, {
          choiceIds: [...activity.answer].reverse(),
        }),
      ).toMatchObject({ outcome: "failed" });
      expect(
        evaluateStudyResponse(activity, {
          choiceIds: activity.answer.map(() => activity.answer[0]),
        }),
      ).toEqual({ error: "invalid_activity_response" });
    }
  });
test("proyección conserva aprobaciones, ignora evidencia antigua y cuenta catorce", () => {
  expect(
    projectTopic(topic, [{ activityId: topic.lessonId, passed: true }], [])
      .done,
  ).toBe(0);
  const evidence = activities.flatMap((a) => [
    { activityId: a.id, passed: true },
    { activityId: a.id, passed: false },
  ]);
  expect(projectTopic(topic, evidence, []).done).toBe(11);
  const narrative = topic.moments
    .filter((m) => !m.activityId && !m.exerciseId)
    .map((m) => ({ topicId: topic.id, momentId: m.id }));
  const exercise = topic.moments.find((m) => m.exerciseId)!.exerciseId!;
  const verified = {
    activityId: exercise,
    exerciseId: exercise,
    passed: true,
    source: "server_verified" as const,
  };
  const p = projectTopic(
    topic,
    [...evidence, verified],
    [...narrative, ...narrative],
  );
  expect(p.done).toBe(14);
  expect(p.parts.map((p) => p.done)).toEqual([5, 3, 6]);
});

test("rechaza referencias inválidas antes de publicar", () => {
  expect(() => validateStudyReferences(topic, activities, [])).toThrow();
  expect(() =>
    validateStudyReferences(
      topic,
      [],
      topic.moments.map((m) => m.content),
    ),
  ).toThrow();
  expect(() =>
    validateStudyReferences(
      topic,
      activities,
      topic.moments.map((m) => m.content),
    ),
  ).not.toThrow();
});
