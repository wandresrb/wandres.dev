import { expect, test } from "bun:test";
import { reviewDueSchema, type ReviewEvent } from "../src/api/contract/index";
import { reviewRequest } from "../src/api/review";
import { sqliteD1 } from "./support/sqlite-d1";
import type { Database } from "../src/api/env";
const revision = "a".repeat(64),
  manifest = "b".repeat(64);
const added = (
  ref: string,
  itemKind: "skill" | "comprehension" = "skill",
): ReviewEvent => ({
  version: 1,
  eventId: crypto.randomUUID(),
  deviceId: crypto.randomUUID(),
  occurredAt: "2026-10-01T10:00:00.000Z",
  kind: "review.item_added",
  itemKind,
  itemId: `${itemKind === "skill" ? "exercise" : "activity"}:${ref}`,
  app: "desktop",
  ref,
  revision,
});
async function post(db: Database, events: ReviewEvent[]) {
  for (let offset = 0; offset < events.length; offset += 100)
    expect(
      (
        await reviewRequest(
          new Request("https://test/api/review/events", {
            method: "POST",
            body: JSON.stringify({
              events: events.slice(offset, offset + 100),
            }),
          }),
          "review/events",
          { DB: db },
          "alice",
        )
      ).status,
    ).toBe(200);
}
const due = async (db: Database, user = "alice") =>
  reviewDueSchema.parse(
    await (
      await reviewRequest(
        new Request("https://test/api/review/due?at=2026-10-16T10:00:00.000Z"),
        "review/due",
        { DB: db },
        user,
      )
    ).json(),
  );
async function root(db: Database, ref: string, rev = revision, id = manifest) {
  await db
    .prepare("INSERT INTO exercise_root VALUES(?,?,?,?,?,?)")
    .bind(ref, id, rev, "c".repeat(64), "rust-cargo-v1", "2026-10-01")
    .run();
}

test("only a unique exact skill root enriches the queue; no latest fallback or event rewrite", async () => {
  const { db, sqlite } = await sqliteD1([
    "0004_exercise_root.sql",
    "0005_review_event.sql",
  ]);
  try {
    const events = [
      added("exact"),
      added("another-revision"),
      added("absent"),
      added("ambiguous"),
      added("invalid"),
      added("question", "comprehension"),
      { ...added("future"), occurredAt: "2026-11-01T10:00:00.000Z" },
    ];
    await post(db, events);
    await root(db, "exact");
    await root(db, "another-revision", "d".repeat(64));
    await root(db, "ambiguous");
    await root(db, "ambiguous", revision, "e".repeat(64));
    await root(db, "invalid", revision, "not-a-manifest");
    await root(db, "question");
    await root(db, "future");
    const queue = await due(db);
    expect(
      queue.due.find((item) => item.ref === "exact")?.artifactRevision,
    ).toBe(manifest);
    expect(
      queue.upcoming.find((item) => item.ref === "future")?.artifactRevision,
    ).toBe(manifest);
    for (const item of queue.due.filter((item) => item.ref !== "exact"))
      expect(item.artifactRevision).toBeUndefined();
    expect(
      reviewDueSchema.safeParse({
        ...queue,
        due: queue.due.map(
          ({ artifactRevision: _artifactRevision, ...old }) => old,
        ),
      }).success,
    ).toBe(true);
    const saved = await db
      .prepare("SELECT payload FROM review_event WHERE user_id=? ORDER BY seq")
      .bind("alice")
      .all<{ payload: string }>();
    expect(saved.results.map((row) => JSON.parse(row.payload))).toEqual(events);
    expect((await due(db, "bob")).due).toEqual([]);
  } finally {
    sqlite.close();
  }
});

test("deduplicates exercise ids and bounds lookup to 90 ids per query", async () => {
  const { db, sqlite } = await sqliteD1([
    "0004_exercise_root.sql",
    "0005_review_event.sql",
  ]);
  try {
    const events = Array.from({ length: 101 }, (_, i) =>
      added(`exercise-${i}`),
    );
    events.push({ ...added("exercise-0"), itemId: "exercise:alias" });
    await post(db, events);
    await root(db, "exercise-0");
    let queries = 0;
    const counted: Database = {
      ...db,
      prepare(sql) {
        if (sql.startsWith("SELECT exercise_id,content_revision,manifest_id")) {
          queries++;
          expect((sql.match(/\?/g) ?? []).length).toBeLessThanOrEqual(100);
        }
        return db.prepare(sql);
      },
    };
    const queue = await due(counted);
    expect(queries).toBe(2);
    expect(
      queue.due.filter((item) => item.artifactRevision === manifest),
    ).toHaveLength(2);
  } finally {
    sqlite.close();
  }
});

test("an item without revision takes the manifest when the exercise has only one", async () => {
  const { db, sqlite } = await sqliteD1([
    "0004_exercise_root.sql",
    "0005_review_event.sql",
  ]);
  try {
    const { revision: _omitted, ...bare } = added("bare") as Extract<
      ReviewEvent,
      { kind: "review.item_added" }
    >;
    await post(db, [bare]);
    await root(db, "bare", "d".repeat(64));
    expect(
      (await due(db)).due.find((item) => item.ref === "bare")?.artifactRevision,
    ).toBe(manifest);
    await root(db, "bare", revision, "e".repeat(64));
    expect(
      (await due(db)).due.find((item) => item.ref === "bare")?.artifactRevision,
    ).toBeUndefined();
  } finally {
    sqlite.close();
  }
});
