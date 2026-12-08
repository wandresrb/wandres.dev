import { describe, expect, test } from "bun:test";
import vectors from "../../fixtures/review-schedule.json";
import {
  reviewDueSchema,
  reviewEventSchema,
  type ReviewEvent,
} from "../../../src/api/contract/index";
import {
  reviewItems,
  reviewQueue,
  reviewSchedulerParameters,
} from "../../../src/api/contract/review/schedule";

const events = vectors.events.map((event) => reviewEventSchema.parse(event));
const at = new Date(vectors.at);
const revision = "c".repeat(64);
const deviceId = "00000000-0000-4000-8000-0000000000bb";
let n = 0;
const next = () => `00000000-0000-4000-9000-${String(++n).padStart(12, "0")}`;
const added = (itemId: string, occurredAt: string): ReviewEvent => ({
  version: 1,
  eventId: next(),
  deviceId,
  occurredAt,
  itemId,
  kind: "review.item_added",
  itemKind: "comprehension",
  app: "any",
  ref: itemId.split(":")[1]!,
  revision,
});
const result = (
  itemId: string,
  occurredAt: string,
  rating: "again" | "hard" | "good" | "easy",
): ReviewEvent => ({
  version: 1,
  eventId: next(),
  deviceId,
  occurredAt,
  itemId,
  kind: "review.result",
  rating,
  app: "web",
  revision,
});

describe("parity vectors", () => {
  test("the fixture's parameters are the ones in use", () => {
    expect(vectors.parameters).toEqual(
      JSON.parse(JSON.stringify(reviewSchedulerParameters)),
    );
  });
  test("replaying the events gives the expected queue", () => {
    expect(reviewDueSchema.parse(reviewQueue(events, at))).toEqual(
      reviewDueSchema.parse(vectors.expected),
    );
  });
  test("arrival order and duplicates do not change the result", () => {
    const shuffled = [...events].reverse();
    expect(reviewQueue([...shuffled, ...events.slice(0, 3)], at)).toEqual(
      reviewQueue(events, at),
    );
  });
});

describe("reviewItems", () => {
  const item = "activity:rust/ownership";
  test("a new item is due when added", () => {
    const [state] = reviewItems([added(item, "2026-10-01T10:00:00.000Z")]);
    expect(state?.state).toBe("new");
    expect(state?.due).toBe("2026-10-01T10:00:00.000Z");
  });
  test("a better grade schedules the item further away", () => {
    const due = (rating: "again" | "good") =>
      Date.parse(
        reviewItems([
          added(item, "2026-10-01T10:00:00.000Z"),
          result(item, "2026-10-01T10:00:00.000Z", "good"),
          result(item, "2026-10-01T10:10:00.000Z", "good"),
          result(item, "2026-10-05T10:00:00.000Z", rating),
        ])[0]!.due,
      );
    expect(due("good")).toBeGreaterThan(due("again"));
  });
  test("an add and a result at the same instant apply in that order", () => {
    const at = "2026-10-01T10:00:00.000Z";
    const add = {
      ...added(item, at),
      eventId: "ffffffff-ffff-4fff-bfff-ffffffffffff",
    };
    const graded = {
      ...result(item, at, "good"),
      eventId: "00000000-0000-4000-8000-000000000000",
    };
    expect(reviewItems([graded, add])[0]?.reps).toBe(1);
  });
  test("results for an item that was never added are ignored", () => {
    expect(
      reviewItems([result(item, "2026-10-01T10:00:00.000Z", "good")]),
    ).toEqual([]);
  });
  test("adding a retired item again restores it with its history", () => {
    const first = added(item, "2026-10-01T10:00:00.000Z");
    const graded = result(item, "2026-10-01T10:00:00.000Z", "good");
    const retired: ReviewEvent = {
      ...first,
      eventId: next(),
      occurredAt: "2026-10-02T10:00:00.000Z",
      kind: "review.item_retired",
    } as ReviewEvent;
    expect(reviewItems([first, graded, retired])).toEqual([]);
    const [back] = reviewItems([
      first,
      graded,
      retired,
      added(item, "2026-10-03T10:00:00.000Z"),
    ]);
    expect(back?.reps).toBe(1);
  });
  test("a later add with another revision does not reset the item", () => {
    const history = [
      added(item, "2026-10-01T10:00:00.000Z"),
      result(item, "2026-10-01T10:00:00.000Z", "good"),
    ];
    const edited = {
      ...added(item, "2026-10-02T10:00:00.000Z"),
      revision: "d".repeat(64),
    };
    expect(reviewItems([...history, edited])).toEqual(reviewItems(history));
  });
});
