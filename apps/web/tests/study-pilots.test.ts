import { expect, test } from "bun:test";
import type { ProgressEventV2 } from "../src/api/contract/index";
import { sqliteD1 } from "./support/sqlite-d1";
import { studyTopicsRequest } from "../src/api/study-topics";
import { learningRequest } from "../src/api/learning";
import {
  studyTopicSchema,
  studyActivitySchema,
  evaluateStudyResponse,
  projectTopic,
} from "../src/api/contract/study";

for (const path of ["rust/topics/ownership", "neovim/topics/modelo-modal"])
  test(`${path}: the API restores the evidence the page reported without inventing practical completion`, async () => {
    const root = new URL(`../src/content/${path}/`, import.meta.url);
    const topic = studyTopicSchema.parse(
      await Bun.file(new URL("topic.json", root)).json(),
    );
    const activities = await Promise.all(
      topic.moments
        .filter((m) => m.activityId)
        .map(async (m) =>
          studyActivitySchema.parse(
            Bun.YAML.parse(
              await Bun.file(new URL(`activities/${m.id}.yaml`, root)).text(),
            ),
          ),
        ),
    );
    const { db, sqlite } = await sqliteD1([
      "0002_learning.sql",
      "0003_study_progress.sql",
      "0005_review_event.sql",
      "0006_evidence_source.sql",
      "0009_study_moments.sql",
      "0011_content_agnostic.sql",
    ]);
    try {
      const events: ProgressEventV2[] = [];
      for (const a of activities) {
        const response =
          a.kind === "numeric"
            ? { values: a.answer }
            : a.kind === "single-choice"
              ? { choiceId: a.answer }
              : { choiceIds: a.answer };
        const graded = evaluateStudyResponse(a, response);
        if ("error" in graded) throw new Error(graded.error);
        events.push({
          version: 2 as const,
          eventId: crypto.randomUUID(),
          deviceId: crypto.randomUUID(),
          occurredAt: new Date().toISOString(),
          kind: "activity.submitted" as const,
          content: { trackId: topic.trackId, lessonId: topic.lessonId },
          context: {
            journeyId: "principal",
            stepId: topic.lessonId,
            position: "1",
          },
          activityId: a.id,
          attemptId: crypto.randomUUID(),
          response,
          outcome: graded.outcome,
        });
      }
      const submit = () =>
        learningRequest(
          new Request("https://test/api/progress/events/batch", {
            method: "POST",
            body: JSON.stringify({ events }),
          }),
          "progress/events/batch",
          { DB: db },
          "alice",
        );
      expect((await submit()).ok).toBe(true);
      expect((await submit()).ok).toBe(true);
      const narrative = topic.moments
        .filter((m) => m.type === "phenomenon" || m.type === "walkthrough")
        .map((m) => ({
          eventId: crypto.randomUUID(),
          deviceId: crypto.randomUUID(),
          topicId: topic.id,
          momentId: m.id,
          occurredAt: new Date().toISOString(),
        }));
      const saved = await studyTopicsRequest(
        new Request("https://test/api/study/moments/events", {
          method: "POST",
          body: JSON.stringify({ events: narrative }),
        }),
        "study/moments/events",
        db,
        "alice",
      );
      expect(saved.ok).toBe(true);
      const get = async (user: string) => {
        const raw = await (
          await studyTopicsRequest(
            new Request("https://test/api/study/topics/progress"),
            "study/topics/progress",
            db,
            user,
          )
        ).json();
        return projectTopic(topic, raw.evidence, raw.narrative);
      };
      const expected = 14 - topic.moments.filter((m) => m.exerciseId).length;
      expect((await get("alice")).done).toBe(expected);
      expect((await get("alice")).done).toBe(expected);
      expect((await get("bob")).done).toBe(0);
      const practical = topic.moments.find((m) => m.exerciseId);
      if (practical) {
        const forged = await studyTopicsRequest(
          new Request("https://test/api/study/moments/events", {
            method: "POST",
            body: JSON.stringify({
              events: [
                {
                  ...narrative[0],
                  eventId: crypto.randomUUID(),
                  momentId: practical.id,
                },
              ],
            }),
          }),
          "study/moments/events",
          db,
          "alice",
        );
        expect((await forged.json()).results[0].status).toBe("accepted");
        expect((await get("alice")).done).toBe(expected);
      }
    } finally {
      sqlite.close();
    }
  });
