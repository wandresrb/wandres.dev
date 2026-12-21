import { isLabActivity } from "./lab-grading";
import {
  reviewEventBatchSchema,
  reviewEventSchema,
  type ReviewDue,
  type ReviewItemState,
  type ReviewEvent,
  type ReviewEventPage,
} from "./contract/index";
import { reviewQueue } from "./contract/review/schedule";
import type { RuntimeEnv } from "./env";
import { readJson } from "./learning";

const json = (data: unknown, status = 200) =>
  Response.json(data, { status, headers: { "Cache-Control": "no-store" } });

const PAGE_SIZE = 200;

export async function reviewRequest(
  request: Request,
  path: string,
  e: Pick<RuntimeEnv, "DB">,
  userId: string,
): Promise<Response> {
  if (path === "review/due")
    return request.method === "GET"
      ? dueQueue(request, e, userId)
      : json({ error: "method_not_allowed" }, 405);
  if (path !== "review/events") return json({ error: "not_found" }, 404);
  if (request.method === "GET") return eventPage(request, e, userId);
  if (request.method === "POST") return storeEvents(request, e, userId);
  return json({ error: "method_not_allowed" }, 405);
}

const gradedByServer = (event: ReviewEvent) =>
  event.kind === "review.result" &&
  event.itemId.startsWith("activity:") &&
  isLabActivity(event.itemId.slice("activity:".length));

async function storeEvents(
  request: Request,
  e: Pick<RuntimeEnv, "DB">,
  userId: string,
) {
  const body = await readJson(request);
  if ("error" in body)
    return json(
      { error: body.error },
      body.error === "payload_too_large" ? 413 : 400,
    );
  const parsed = reviewEventBatchSchema.safeParse(body.value);
  if (!parsed.success) return json({ error: "invalid_review_events" }, 400);

  const events = new Map<string, ReviewEvent>();
  for (const event of parsed.data.events) events.set(event.eventId, event);
  const accepted: string[] = [];
  const duplicates: string[] = [];
  const conflicts: string[] = [];
  const rejected: { eventId: string; error: "graded_by_server" }[] = [];
  for (const event of events.values()) {
    const payload = JSON.stringify(event);
    if (gradedByServer(event)) {
      const stored = await e.DB.prepare(
        "SELECT user_id,payload FROM review_event WHERE event_id=?",
      )
        .bind(event.eventId)
        .first<{ user_id: string; payload: string }>();
      if (
        stored?.user_id === userId &&
        JSON.stringify(
          reviewEventSchema.safeParse(JSON.parse(stored.payload)).data,
        ) === payload
      )
        duplicates.push(event.eventId);
      else rejected.push({ eventId: event.eventId, error: "graded_by_server" });
      continue;
    }
    const inserted = await e.DB.prepare(
      "INSERT INTO review_event(event_id,user_id,item_id,kind,occurred_at,payload) VALUES(?,?,?,?,?,?) ON CONFLICT(event_id) DO NOTHING RETURNING event_id",
    )
      .bind(
        event.eventId,
        userId,
        event.itemId,
        event.kind,
        event.occurredAt,
        payload,
      )
      .all<{ event_id: string }>();
    const stored = await e.DB.prepare(
      "SELECT user_id,payload FROM review_event WHERE event_id=?",
    )
      .bind(event.eventId)
      .first<{ user_id: string; payload: string }>();
    if (stored?.user_id !== userId || stored.payload !== payload)
      conflicts.push(event.eventId);
    else if (inserted.results.length) accepted.push(event.eventId);
    else duplicates.push(event.eventId);
  }

  return json(
    { accepted, duplicates, conflicts, ...(rejected.length && { rejected }) },
    conflicts.length || rejected.length ? 409 : 200,
  );
}

async function eventPage(
  request: Request,
  e: Pick<RuntimeEnv, "DB">,
  userId: string,
) {
  const after = new URL(request.url).searchParams.get("after") ?? "0";
  if (!/^\d{1,15}$/.test(after)) return json({ error: "invalid_cursor" }, 400);
  const rows = await e.DB.prepare(
    "SELECT seq,payload FROM review_event WHERE user_id=? AND seq>? ORDER BY seq LIMIT ?",
  )
    .bind(userId, Number(after), PAGE_SIZE)
    .all<{ seq: number; payload: string }>();
  const page: ReviewEventPage = {
    events: rows.results.map((row) => JSON.parse(row.payload) as ReviewEvent),
    cursor: rows.results.length ? String(rows.results.at(-1)!.seq) : null,
  };
  return json(page);
}

async function dueQueue(
  request: Request,
  e: Pick<RuntimeEnv, "DB">,
  userId: string,
) {
  const atParam = new URL(request.url).searchParams.get("at");
  const at = atParam === null ? new Date() : new Date(atParam);
  if (Number.isNaN(at.getTime())) return json({ error: "invalid_at" }, 400);
  return json(await reviewDue(e.DB, userId, at));
}

export async function reviewDue(
  db: RuntimeEnv["DB"],
  userId: string,
  at = new Date(),
): Promise<ReviewDue> {
  const rows = await db
    .prepare("SELECT payload FROM review_event WHERE user_id=?")
    .bind(userId)
    .all<{ payload: string }>();
  const events = rows.results.flatMap((row) => {
    const parsed = reviewEventSchema.safeParse(JSON.parse(row.payload));
    return parsed.success ? [parsed.data] : [];
  });
  return withExerciseManifests(reviewQueue(events, at), { DB: db });
}

async function withExerciseManifests(
  queue: ReviewDue,
  e: Pick<RuntimeEnv, "DB">,
): Promise<ReviewDue> {
  const refs = [
    ...new Set(
      [...queue.due, ...queue.upcoming]
        .filter((item) => item.itemKind === "skill")
        .map((item) => item.ref),
    ),
  ];
  const roots = new Map<string, { revision: string; manifest: string }[]>();
  for (let offset = 0; offset < refs.length; offset += 90) {
    const batch = refs.slice(offset, offset + 90);
    const rows = await e.DB.prepare(
      `SELECT exercise_id,content_revision,manifest_id FROM exercise_root WHERE exercise_id IN (${batch.map(() => "?").join(",")})`,
    )
      .bind(...batch)
      .all<{
        exercise_id: string;
        content_revision: string;
        manifest_id: string;
      }>();
    for (const row of rows.results) {
      if (!/^[a-f0-9]{64}$/.test(row.manifest_id)) continue;
      const list = roots.get(row.exercise_id) ?? [];
      list.push({ revision: row.content_revision, manifest: row.manifest_id });
      roots.set(row.exercise_id, list);
    }
  }
  const enrich = (item: ReviewItemState): ReviewItemState => {
    if (item.itemKind !== "skill") return item;
    const manifests = new Set(
      (roots.get(item.ref) ?? [])
        .filter((root) => !item.revision || root.revision === item.revision)
        .map((root) => root.manifest),
    );
    return manifests.size === 1
      ? { ...item, artifactRevision: [...manifests][0] }
      : item;
  };
  return {
    ...queue,
    due: queue.due.map(enrich),
    upcoming: queue.upcoming.map(enrich),
  };
}
