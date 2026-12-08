import { expect, test } from "bun:test";
import { achievementsRequest } from "../src/api/achievements";
import { deterministicUuid } from "../src/api/learning";
import { achievementsSchema } from "../src/api/achievement-rules";
import { sqliteD1 } from "./support/sqlite-d1";
const revision = "a".repeat(64);
async function fixture() {
  const { db, sqlite } = await sqliteD1([
    "0002_learning.sql",
    "0003_study_progress.sql",
    "0005_review_event.sql",
    "0006_evidence_source.sql",
    "0009_study_moments.sql",
    "0010_achievements.sql",
    "0011_content_agnostic.sql",
  ]);
  const evidence = (
    ref: string,
    day: string,
    kind = "proof",
    passed = 1,
    user = "alice",
    lesson = "rust/ownership",
  ) => {
    const eventId = crypto.randomUUID(),
      time = Date.parse(day) / 1000;
    sqlite
      .query(
        "INSERT INTO study_progress_event(event_id,user_id,kind,lesson_id,track_id,content_revision,occurred_at,payload,received_at) VALUES(?,?,'activity.submitted',?,'languages/rust',?,'2099-01-01T00:00:00.000Z','{}',?)",
      )
      .run(eventId, user, lesson, revision, time);
    sqlite
      .query(
        "INSERT INTO learning_evidence(event_id,user_id,lesson_id,revision,activity_id,passed,source,exercise_id) VALUES(?,?,?,?,?,?,?,?)",
      )
      .run(
        eventId,
        user,
        lesson,
        revision,
        ref,
        passed,
        kind === "exercise" ? "server_verified" : "client_reported",
        kind === "exercise" ? ref : null,
      );
    return eventId;
  };
  const get = async (at = "2026-10-14T15:00:00Z", user = "alice") =>
    achievementsSchema.parse(
      await (
        await achievementsRequest(
          new Request("https://test/api/achievements"),
          "achievements",
          db,
          user,
          new Date(at),
        )
      ).json(),
    );
  const zone = async (value: string, at = "2026-10-12T12:00:00Z") =>
    achievementsRequest(
      new Request("https://test/api/achievements/settings", {
        method: "PUT",
        body: JSON.stringify({ zone: value }),
      }),
      "achievements/settings",
      db,
      "alice",
      new Date(at),
    );
  const review = (payload: object, at: string) => {
    const event = {
      version: 1,
      eventId: crypto.randomUUID(),
      deviceId: crypto.randomUUID(),
      occurredAt: "2099-01-01T00:00:00.000Z",
      revision,
      ...payload,
    };
    sqlite
      .query(
        "INSERT INTO review_event(event_id,user_id,item_id,kind,occurred_at,payload,received_at) VALUES(?,?,?,?,?,?,?)",
      )
      .run(
        event.eventId,
        "alice",
        (event as any).itemId,
        (event as any).kind,
        event.occurredAt,
        JSON.stringify(event),
        Date.parse(at) / 1000,
      );
    return event.eventId;
  };
  return { db, sqlite, evidence, get, zone, review };
}
test("grants use server receipt times, deduplicate and stay isolated/permanent", async () => {
  const f = await fixture();
  f.evidence("p", "2026-10-12T15:00:00Z");
  f.evidence("fail", "2026-10-13T15:00:00Z", "proof", 0);
  for (let i = 0; i < 11; i++)
    f.evidence(`ex${Math.min(i, 9)}`, "2026-10-12T15:00:00Z", "exercise");
  const first = await f.get(),
    again = await f.get();
  expect(first.grants).toEqual(again.grants);
  expect(first.grants).toHaveLength(4);
  expect(
    first.grants.every((g) => g.earnedAt === "2026-10-12T15:00:00.000Z"),
  ).toBe(true);
  expect((await f.get(undefined, "bob")).grants).toEqual([]);
  f.evidence("p", "2026-10-14T15:00:00Z", "proof", 0);
  expect((await f.get()).grants).toEqual(first.grants);
  expect(first.constancy.days).toEqual([]);
  f.sqlite.close();
});
test("full history counts beyond snapshot limits and constancy batches stay idempotent", async () => {
  const f = await fixture();
  for (let i = 0; i < 510; i++) f.evidence("same", "2026-10-12T15:00:00Z");
  expect((await f.get()).grants.map((g) => g.id)).toEqual(["first-proof"]);
  expect((await f.get()).progress["practice-10"]).toBe(0);
  await f.zone("America/Bogota");
  for (let i = 0; i < 510; i++) f.evidence(`new${i}`, "2026-10-12T15:00:00Z");
  const active = await f.get();
  expect(active.constancy.days).toEqual([{ date: "2026-10-12", count: 511 }]);
  expect((await f.get()).constancy.days).toEqual(active.constancy.days);
  f.sqlite.close();
});
test("activation excludes old first passes; rest never invents a day", async () => {
  const f = await fixture();
  f.evidence("old", "2026-10-11T15:00:00Z");
  expect((await f.zone("America/Bogota")).status).toBe(200);
  f.evidence("old", "2026-10-12T15:00:00Z");
  f.evidence("new1", "2026-10-12T15:00:00Z");
  f.evidence("new2", "2026-10-14T15:00:00Z");
  const result = await f.get();
  expect(result.constancy.current).toBe(2);
  expect(result.constancy.days.map((d) => d.date)).toEqual([
    "2026-10-12",
    "2026-10-14",
  ]);
  expect(result.constancy.restAvailable).toBe(false);
  expect(result.grants.some((g) => g.id === "streak-3")).toBe(false);
  expect((await f.get("2026-10-17T15:00:00Z")).constancy.current).toBe(0);
  f.sqlite.close();
});
test("zone changes apply at the next old-zone midnight, keeping accepted dates", async () => {
  const f = await fixture();
  await f.zone("America/Bogota");
  f.evidence("one", "2026-10-12T15:00:00Z");
  await f.get("2026-10-12T16:00:00Z");
  expect((await f.zone("wrong-zone")).status).toBe(400);
  await f.zone("Asia/Tokyo", "2026-10-12T16:00:00Z");
  const pending = await f.get("2026-10-12T17:00:00Z");
  expect(pending.constancy.zone).toBe("America/Bogota");
  expect(pending.constancy.effectiveAt).toBe("2026-10-13T05:00:00.000Z");
  f.evidence("two", "2026-10-13T06:00:00Z");
  const changed = await f.get("2026-10-13T07:00:00Z");
  expect(changed.constancy.zone).toBe("Asia/Tokyo");
  expect(changed.constancy.days.map((d) => d.date)).toEqual([
    "2026-10-12",
    "2026-10-13",
  ]);
  f.sqlite.close();
});
test("reviews require server-backed canonical items due at receipt time; again counts once per item/day", async () => {
  const f = await fixture();
  await f.zone("UTC");
  const proof = f.evidence("p", "2026-10-12T13:00:00Z");
  f.review(
    {
      kind: "review.item_added",
      itemId: "activity:p",
      itemKind: "comprehension",
      app: "any",
      ref: "p",
    },
    "2026-10-12T13:00:00Z",
  );
  const automatic = await deterministicUuid(
    `wandres:review-result:v1:${proof}`,
  );
  f.review(
    {
      eventId: automatic,
      kind: "review.result",
      itemId: "activity:p",
      rating: "good",
      app: "web",
    },
    "2026-10-12T13:00:00Z",
  );
  f.review(
    {
      kind: "review.result",
      itemId: "activity:p",
      rating: "again",
      app: "web",
    },
    "2026-10-12T13:00:01Z",
  );
  f.review(
    {
      kind: "review.item_added",
      itemId: "activity:fake",
      itemKind: "comprehension",
      app: "any",
      ref: "fake",
    },
    "2026-10-13T13:00:00Z",
  );
  f.review(
    {
      kind: "review.result",
      itemId: "activity:fake",
      rating: "good",
      app: "web",
    },
    "2026-10-13T13:00:00Z",
  );
  expect((await f.get()).progress["review-10"]).toBe(0);
  f.review(
    {
      kind: "review.result",
      itemId: "activity:p",
      rating: "again",
      app: "desktop",
    },
    "2026-10-14T13:00:00Z",
  );
  f.review(
    {
      kind: "review.result",
      itemId: "activity:p",
      rating: "again",
      app: "desktop",
    },
    "2026-10-14T13:05:00Z",
  );
  const result = await f.get();
  expect(result.progress["review-10"]).toBe(1);
  expect(
    result.constancy.days.find((d) => d.date === "2026-10-14")?.count,
  ).toBe(1);
  f.sqlite.close();
});

test("westward zone changes preserve accepted historical dates and the record", async () => {
  const f = await fixture();
  await f.zone("Pacific/Kiritimati", "2026-10-12T01:00:00Z");
  f.evidence("east", "2026-10-12T02:00:00Z");
  expect((await f.get("2026-10-12T03:00:00Z")).constancy.longest).toBe(1);
  await f.zone("Etc/GMT+12", "2026-10-12T04:00:00Z");
  const changed = await f.get("2026-10-12T11:00:00Z");
  expect(changed.constancy.today).toBe("2026-10-11");
  expect(changed.constancy.longest).toBe(1);
  expect(changed.constancy.days[0]!.date).toBe("2026-10-12");
  f.sqlite.close();
});
