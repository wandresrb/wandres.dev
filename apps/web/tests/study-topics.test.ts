import { expect, test } from "bun:test";
import { studyTopicsRequest } from "../src/api/study-topics";
import { sqliteD1 } from "./support/sqlite-d1";
import {
  studyTopicSchema,
  studyActivitySchema,
  evaluateStudyResponse,
  projectTopic,
} from "../src/api/contract/study";
import manifest from "../src/content/rust/topics/ownership/topic.json";
const topic = studyTopicSchema.parse(manifest);
const progress = async (
  db: Parameters<typeof studyTopicsRequest>[2],
  user: string,
  query = "",
) => {
  const response = await studyTopicsRequest(
    new Request("https://test/api/study/topics/progress" + query),
    "study/topics/progress",
    db,
    user,
  );
  expect(response.status).toBe(200);
  const raw = await response.json();
  return { raw, topic: projectTopic(topic, raw.evidence, raw.narrative) };
};
test("narrativa idempotente y aislada entre cuentas; la revisión se ignora", async () => {
  const { db, sqlite } = await sqliteD1([
    "0002_learning.sql",
    "0003_study_progress.sql",
    "0006_evidence_source.sql",
    "0009_study_moments.sql",
    "0011_content_agnostic.sql",
  ]);
  const event = {
    eventId: crypto.randomUUID(),
    deviceId: crypto.randomUUID(),
    topicId: topic.id,
    momentId: "phenomenon",
    occurredAt: new Date().toISOString(),
  };
  const submit = (events: unknown[], user = "alice") =>
    studyTopicsRequest(
      new Request("https://test/api/study/moments/events", {
        method: "POST",
        body: JSON.stringify({ events }),
      }),
      "study/moments/events",
      db,
      user,
    );
  expect(
    (await (await submit([event, event])).json()).results.every(
      (r: { status: string }) => r.status === "accepted",
    ),
  ).toBe(true);
  expect(
    sqlite.query("SELECT COUNT(*) AS n FROM study_moment_event").get(),
  ).toEqual({ n: 1 });
  expect((await (await submit([event], "bob")).json()).results[0].status).toBe(
    "conflict",
  );
  expect(
    (
      await (
        await submit([
          { ...event, eventId: crypto.randomUUID(), revision: "d".repeat(64) },
        ])
      ).json()
    ).results[0].status,
  ).toBe("accepted");
  const alice = await progress(db, "alice", "?revision=" + "e".repeat(64));
  expect(alice.topic.done).toBe(1);
  expect((await progress(db, "bob")).topic.done).toBe(0);
  for (let i = 0; i < 501; i++) {
    const old = { ...event, eventId: crypto.randomUUID() };
    await db
      .prepare(
        "INSERT INTO study_moment_event(event_id,user_id,topic_id,moment_id,content_revision,occurred_at,payload) VALUES(?,?,?,?,?,?,?)",
      )
      .bind(
        old.eventId,
        "alice",
        topic.id,
        "phenomenon",
        null,
        old.occurredAt,
        JSON.stringify(old),
      )
      .run();
  }
  const history = (await progress(db, "alice")).raw;
  expect(history.narrative).toHaveLength(503);
  expect(history.version).toBe(1);
  sqlite.close();
});
test("la evaluación vive en el navegador y no confía en passed", async () => {
  const root = new URL(
    "../src/content/rust/topics/ownership/activities/",
    import.meta.url,
  );
  const activities = await Promise.all(
    topic.moments
      .filter((m) => m.activityId)
      .map(async (m) =>
        studyActivitySchema.parse(
          Bun.YAML.parse(await Bun.file(new URL(m.id + ".yaml", root)).text()),
        ),
      ),
  );
  for (const a of activities) {
    const response =
      a.kind === "numeric"
        ? { values: a.answer }
        : a.kind === "single-choice"
          ? { choiceId: a.answer }
          : { choiceIds: a.answer };
    expect(evaluateStudyResponse(a, response)).toMatchObject({
      outcome: "passed",
    });
    expect(evaluateStudyResponse(a, { passed: true })).toEqual({
      error: "invalid_activity_response",
    });
  }
});
