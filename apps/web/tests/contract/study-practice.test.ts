import { expect, test } from "bun:test";
import manifest from "../../src/content/rust/topics/ownership/topic.json";
import {
  projectTopic,
  studyTopicSchema,
  type StudyEvidence,
} from "../../src/api/contract/study";
const topic = studyTopicSchema.parse(manifest);
const practical = topic.moments.find((m) => m.exerciseId)!;
const evidence: StudyEvidence[] = topic.moments
  .filter((m) => m.activityId)
  .map((m) => ({ activityId: m.activityId!, passed: true }));
const narrative = topic.moments
  .filter((m) => m.type === "phenomenon" || m.type === "walkthrough")
  .map((m) => ({ topicId: topic.id, momentId: m.id }));
test("all web checks and reading leave Ownership at 13/14 until a signed exercise passes", () => {
  expect(projectTopic(topic, evidence, narrative).done).toBe(13);
  for (const source of [undefined, "server_evaluated"] as const) {
    expect(
      projectTopic(
        topic,
        [
          ...evidence,
          {
            activityId: practical.exerciseId!,
            exerciseId: practical.exerciseId,
            source,
            passed: true,
          },
        ],
        narrative,
      ).done,
    ).toBe(13);
  }
  expect(
    projectTopic(topic, evidence, [
      ...narrative,
      { topicId: topic.id, momentId: practical.id },
    ]).done,
  ).toBe(13);
  const verified: StudyEvidence = {
    activityId: practical.exerciseId!,
    exerciseId: practical.exerciseId,
    passed: true,
    source: "server_verified",
  };
  expect(
    projectTopic(
      topic,
      [...evidence, { ...verified, passed: false }],
      narrative,
    ).done,
  ).toBe(13);
  expect(
    projectTopic(
      topic,
      [...evidence, { ...verified, exerciseId: "other" }],
      narrative,
    ).done,
  ).toBe(13);
  expect(
    projectTopic(
      topic,
      [...evidence, verified, { ...verified, passed: false }],
      narrative,
    ).done,
  ).toBe(14);
});
test("practical requirements cannot be attached to a narrative or omitted from an assessed moment", () => {
  expect(
    studyTopicSchema.safeParse({
      ...topic,
      moments: topic.moments.map((m) =>
        m.type === "phenomenon"
          ? { ...m, exerciseId: practical.exerciseId }
          : m,
      ),
    }).success,
  ).toBe(false);
  expect(
    studyTopicSchema.safeParse({
      ...topic,
      moments: topic.moments.map((m) =>
        m.id === practical.id ? { ...m, exerciseId: undefined } : m,
      ),
    }).success,
  ).toBe(false);
});

test("replaced practice keeps the old moment URL without colliding with another moment", () => {
  expect(practical.aliases).toContain("transfer");
  expect(
    studyTopicSchema.safeParse({
      ...topic,
      moments: topic.moments.map((m) =>
        m.id === practical.id ? { ...m, aliases: [topic.moments[0]!.id] } : m,
      ),
    }).success,
  ).toBe(false);
});
