import { beforeEach, expect, test } from "bun:test";
import {
  reviewDueSchema,
  reviewEventPageSchema,
  type ReviewEvent,
} from "../src/api/contract/index";
import type { Database } from "../src/api/env";
import { reviewRequest } from "../src/api/review";
import { sqliteD1 } from "./support/sqlite-d1";

const revision = "b".repeat(64);
const deviceId = "00000000-0000-4000-8000-000000000020";
let db: Database;

beforeEach(async () => {
  ({ db } = await sqliteD1(["0005_review_event.sql"]));
});

const added = (itemId = "activity:rust/predice-move"): ReviewEvent => ({
  version: 1,
  eventId: crypto.randomUUID(),
  deviceId,
  occurredAt: "2026-10-11T10:00:00.000Z",
  itemId,
  kind: "review.item_added",
  itemKind: "comprehension",
  app: "any",
  ref: itemId.split(":")[1]!,
  revision,
});
const result = (itemId: string, occurredAt: string): ReviewEvent => ({
  version: 1,
  eventId: crypto.randomUUID(),
  deviceId,
  occurredAt,
  itemId,
  kind: "review.result",
  rating: "good",
  app: "desktop",
  revision,
});

const post = (events: unknown, userId = "alice") =>
  reviewRequest(
    new Request("http://localhost/api/review/events", {
      method: "POST",
      body: JSON.stringify({ events }),
    }),
    "review/events",
    { DB: db },
    userId,
  );
const page = async (after?: string, userId = "alice") => {
  const url = new URL("http://localhost/api/review/events");
  if (after) url.searchParams.set("after", after);
  const response = await reviewRequest(
    new Request(url),
    "review/events",
    { DB: db },
    userId,
  );
  return reviewEventPageSchema.parse(await response.json());
};

test("guarda un lote y lo devuelve en orden de recepción", async () => {
  const item = added();
  const late = result(item.itemId, "2026-10-11T09:00:00.000Z");
  const response = await post([item, late]);
  expect(response.status).toBe(200);
  expect((await response.json()).accepted).toEqual([
    item.eventId,
    late.eventId,
  ]);

  const first = await page();
  expect(first.events).toEqual([item, late]);
  expect(await page(first.cursor!)).toEqual({ events: [], cursor: null });
});

test("un reintento idéntico es un duplicado y uno distinto es un conflicto", async () => {
  const item = added();
  await post([item]);
  const retry = await post([item]);
  expect(retry.status).toBe(200);
  expect((await retry.json()).duplicates).toEqual([item.eventId]);

  const other = { ...item, app: "web" as const };
  const conflict = await post([other, added("exercise:ds-heap-rust")]);
  expect(conflict.status).toBe(409);
  const body = await conflict.json();
  expect(body.conflicts).toEqual([item.eventId]);
  expect(body.accepted).toHaveLength(1);
  expect(await post([item], "bob").then((r) => r.status)).toBe(409);
});

test("cada usuario solo ve sus eventos", async () => {
  await post([added()]);
  expect((await page(undefined, "bob")).events).toEqual([]);
});

test("rechaza ids de ítem fuera del formato y cursores inválidos", async () => {
  expect((await post([{ ...added(), itemId: "otro:x" }])).status).toBe(400);
  const response = await reviewRequest(
    new Request("http://localhost/api/review/events?after=-1"),
    "review/events",
    { DB: db },
    "alice",
  );
  expect(response.status).toBe(400);
});

const due = async (at: string, userId = "alice") => {
  const response = await reviewRequest(
    new Request(`http://localhost/api/review/due?at=${at}`),
    "review/due",
    { DB: db },
    userId,
  );
  return reviewDueSchema.parse(await response.json());
};

test("/due programa con FSRS lo que guardó /events", async () => {
  const item = added();
  await post([item, result(item.itemId, "2026-10-11T10:00:00.000Z")]);
  const now = await due("2026-10-11T10:00:00.000Z");
  expect(now.due).toEqual([]);
  expect(now.upcoming.map((state) => state.itemId)).toEqual([item.itemId]);
  const later = await due("2026-10-12T10:00:00.000Z");
  expect(later.due.map((state) => state.itemId)).toEqual([item.itemId]);
  expect((await due("2026-10-12T10:00:00.000Z", "bob")).due).toEqual([]);
});

test("/due rechaza fechas inválidas y métodos que no son GET", async () => {
  const bad = await reviewRequest(
    new Request("http://localhost/api/review/due?at=ayer"),
    "review/due",
    { DB: db },
    "alice",
  );
  expect(bad.status).toBe(400);
  const post = await reviewRequest(
    new Request("http://localhost/api/review/due", { method: "POST" }),
    "review/due",
    { DB: db },
    "alice",
  );
  expect(post.status).toBe(405);
});

test("concurrent identical submissions preserve one immutable event", async () => {
  const event = added();
  const responses = await Promise.all(
    Array.from({ length: 20 }, () => post([event])),
  );
  const bodies = await Promise.all(responses.map((r) => r.json()));
  expect(responses.every((r) => r.status === 200)).toBe(true);
  expect(bodies.flatMap((b) => b.accepted)).toEqual([event.eventId]);
  expect(bodies.flatMap((b) => b.duplicates)).toHaveLength(19);
  expect((await page()).events).toEqual([event]);
});

test("concurrent conflicting owners and payloads cannot overwrite the winner", async () => {
  const event = added();
  const altered = { ...event, ref: "rust/other" };
  const responses = await Promise.all([
    post([event]),
    post([altered]),
    post([event], "bob"),
  ]);
  expect(responses.map((r) => r.status)).toEqual([200, 409, 409]);
  expect((await page()).events).toEqual([event]);
  expect((await page(undefined, "bob")).events).toEqual([]);
});
