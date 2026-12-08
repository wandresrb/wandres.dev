import {
  reviewQueue,
  reviewSchedulerParameters,
} from "../src/api/contract/review/schedule";
const rev = "c".repeat(64);
const dev = "00000000-0000-4000-8000-0000000000aa";
let n = 0;
const id = () => `00000000-0000-4000-8000-${String(++n).padStart(12, "0")}`;
const add = (
  itemId: string,
  at: string,
  itemKind = "comprehension",
  app = "any",
) => ({
  version: 1,
  eventId: id(),
  deviceId: dev,
  occurredAt: at,
  itemId,
  kind: "review.item_added",
  itemKind,
  app,
  ref: itemId.split(":")[1],
  revision: rev,
});
const res = (itemId: string, at: string, rating: string, app = "web") => ({
  version: 1,
  eventId: id(),
  deviceId: dev,
  occurredAt: at,
  itemId,
  kind: "review.result",
  rating,
  app,
  revision: rev,
});
const ret = (itemId: string, at: string) => ({
  version: 1,
  eventId: id(),
  deviceId: dev,
  occurredAt: at,
  itemId,
  kind: "review.item_retired",
});
const A = "activity:rust/predice-move",
  E = "exercise:ds-heap-rust",
  R = "activity:rust/borrow-mut";
const events = [
  add(A, "2026-10-01T10:00:00.000Z"),
  res(A, "2026-10-01T10:00:00.000Z", "good"),
  res(A, "2026-10-01T10:10:00.000Z", "good"),
  res(A, "2026-10-04T09:00:00.000Z", "good"),
  res(A, "2026-10-12T09:00:00.000Z", "easy"),
  add(E, "2026-10-02T18:00:00.000Z", "skill", "desktop"),
  res(E, "2026-10-02T18:00:00.000Z", "good", "desktop"),
  res(E, "2026-10-02T18:10:00.000Z", "again", "desktop"),
  res(E, "2026-10-02T18:11:00.000Z", "hard", "desktop"),
  res(E, "2026-10-03T08:00:00.000Z", "good", "desktop"),
  add(R, "2026-10-03T12:00:00.000Z"),
  ret(R, "2026-10-05T12:00:00.000Z"),
];
const at = "2026-10-11T12:00:00.000Z";
const expected = reviewQueue(events as never, new Date(at));
const { w, ...rest } = reviewSchedulerParameters as never as Record<
  string,
  unknown
>;
console.log(
  JSON.stringify(
    {
      description:
        "FSRS parity vectors (ADR-0011). Clients must replay `events` (in any arrival order) and produce `expected` at `at`. Regenerate only when the parameters change.",
      parameters: { ...rest, w },
      at,
      events,
      expected,
    },
    null,
    2,
  ),
);
