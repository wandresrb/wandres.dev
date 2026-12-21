import { narrativeBatchSchema, type NarrativeEvent } from "./contract/study";
import type { Database } from "./env";
import { readJson } from "./learning";
const json = (data: unknown, status = 200) =>
  Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
export async function topicsProgress(db: Database, userId: string) {
  const [n, e] = await Promise.all([
    db
      .prepare(
        "SELECT payload FROM study_moment_event WHERE user_id=? ORDER BY occurred_at,event_id",
      )
      .bind(userId)
      .all<{ payload: string }>(),
    db
      .prepare(
        "SELECT activity_id,exercise_id,source,passed FROM learning_evidence WHERE user_id=?",
      )
      .bind(userId)
      .all<{
        activity_id: string;
        exercise_id: string | null;
        source: "server_evaluated" | "server_verified" | "client_reported";
        passed: number;
      }>(),
  ]);
  const narrative = n.results.map(
    (row) => JSON.parse(row.payload) as NarrativeEvent,
  );
  const evidence = e.results.map((row) => ({
    activityId: row.activity_id,
    passed: Boolean(row.passed),
    exerciseId: row.exercise_id,
    source: row.source,
  }));
  return { version: 1 as const, narrative, evidence };
}

export async function studyTopicsRequest(
  request: Request,
  path: string,
  db: Database,
  userId: string,
) {
  if (request.method === "GET" && path === "study/topics/progress")
    return json(await topicsProgress(db, userId));
  if (request.method !== "POST" || path !== "study/moments/events")
    return json({ error: "not_found" }, 404);
  const raw = await readJson(request);
  if ("error" in raw)
    return json(
      { error: raw.error },
      raw.error === "payload_too_large" ? 413 : 400,
    );
  const parsed = narrativeBatchSchema.safeParse(raw.value);
  if (!parsed.success) return json({ error: "invalid_moment_events" }, 400);
  const results = [];
  for (const event of parsed.data.events) {
    const payload = JSON.stringify(event);
    await db
      .prepare(
        "INSERT INTO study_moment_event(event_id,user_id,topic_id,moment_id,content_revision,occurred_at,payload) VALUES(?,?,?,?,?,?,?) ON CONFLICT(event_id) DO NOTHING",
      )
      .bind(
        event.eventId,
        userId,
        event.topicId,
        event.momentId,
        event.revision ?? null,
        event.occurredAt,
        payload,
      )
      .run();
    const existing = await db
      .prepare(
        "SELECT user_id,payload FROM study_moment_event WHERE event_id=?",
      )
      .bind(event.eventId)
      .first<{ user_id: string; payload: string }>();
    results.push(
      existing?.user_id === userId && existing.payload === payload
        ? { eventId: event.eventId, status: "accepted" }
        : {
            eventId: event.eventId,
            status: "conflict",
            error: "moment_event_conflict",
          },
    );
  }
  return json({ results });
}
