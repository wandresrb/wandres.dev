import {
  achievementsSchema,
  timezoneSchema,
  learningAwards,
  constancyAwards,
  civilDay,
  nextCivilDay,
  type AcceptedEvidence,
  type Grant,
} from "./achievement-rules";
import { reviewEventSchema, type ReviewEvent } from "./contract/index";
import { reviewItems } from "./contract/review/schedule";
import type { Database } from "./env";
import { deterministicUuid, readJson } from "./learning";
const json = (data: unknown, status = 200) =>
  Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
export async function achievementsRequest(
  request: Request,
  path: string,
  db: Database,
  userId: string,
  now = new Date(),
) {
  const zones = (
    await db
      .prepare(
        "SELECT zone,effective_at FROM constancy_zone WHERE user_id=? ORDER BY effective_at",
      )
      .bind(userId)
      .all<{ zone: string; effective_at: string }>()
  ).results;
  const currentZone = zones
    .filter((z) => z.effective_at <= now.toISOString())
    .at(-1);
  if (path === "achievements/settings") {
    if (request.method !== "PUT")
      return json({ error: "method_not_allowed" }, 405);
    const raw = await readJson(request);
    if ("error" in raw) return json({ error: raw.error }, 400);
    const parsed = timezoneSchema.safeParse(
      (raw.value as { zone?: unknown })?.zone,
    );
    if (!parsed.success) return json({ error: "invalid_timezone" }, 400);
    const effectiveAt = currentZone
      ? nextCivilDay(now, currentZone.zone)
      : new Date(Math.floor(now.getTime() / 1000) * 1000).toISOString();
    await db.batch([
      db
        .prepare(
          "DELETE FROM constancy_zone WHERE user_id=? AND effective_at>?",
        )
        .bind(userId, now.toISOString()),
      db
        .prepare(
          "INSERT INTO constancy_zone(user_id,effective_at,zone) VALUES(?,?,?) ON CONFLICT(user_id,effective_at) DO UPDATE SET zone=excluded.zone",
        )
        .bind(userId, effectiveAt, parsed.data),
    ]);
    return json({ zone: parsed.data, effectiveAt });
  }
  if (path !== "achievements" || request.method !== "GET")
    return json({ error: "method_not_allowed" }, 405);
  const evidence = (
    await db
      .prepare(
        "SELECT e.event_id,e.lesson_id,e.activity_id,e.exercise_id,e.source,e.passed,p.received_at FROM learning_evidence e JOIN study_progress_event p ON p.event_id=e.event_id WHERE e.user_id=? ORDER BY p.received_at,p.rowid",
      )
      .bind(userId)
      .all<{
        event_id: string;
        lesson_id: string | null;
        activity_id: string;
        exercise_id: string | null;
        source: string;
        passed: number;
        received_at: number;
      }>()
  ).results;
  const accepted: AcceptedEvidence[] = evidence
    .filter((e) => e.passed && e.received_at * 1000 <= now.getTime())
    .flatMap((e) => {
      const counts =
        e.source === "server_verified"
          ? Boolean(e.exercise_id)
          : e.source === "server_evaluated" || e.source === "client_reported";
      if (!counts) return [];
      return [
        {
          eventId: e.event_id,
          lessonId: e.lesson_id ?? "",
          ref: e.exercise_id ?? e.activity_id,
          kind:
            e.source === "server_verified"
              ? ("exercise" as const)
              : ("proof" as const),
          acceptedAt: new Date(e.received_at * 1000).toISOString(),
        },
      ];
    });
  const learning = learningAwards(accepted);
  const sources = [...learning.sources];
  const automatic = new Set(
    await Promise.all(
      evidence
        .filter((e) => e.source !== "server_verified")
        .map((e) =>
          deterministicUuid(`wandres:review-result:v1:${e.event_id}`),
        ),
    ),
  );
  const reviewRows = (
    await db
      .prepare(
        "SELECT payload,received_at FROM review_event WHERE user_id=? ORDER BY received_at,seq",
      )
      .bind(userId)
      .all<{ payload: string; received_at: number }>()
  ).results;
  const histories = new Map<string, ReviewEvent[]>();
  for (const row of reviewRows) {
    if (row.received_at * 1000 > now.getTime()) continue;
    const parsed = reviewEventSchema.safeParse(JSON.parse(row.payload));
    if (!parsed.success) continue;
    const event = {
      ...parsed.data,
      occurredAt: new Date(row.received_at * 1000).toISOString(),
    };
    const history = histories.get(event.itemId) ?? [];
    if (event.kind === "review.item_added") {
      const proof = evidence.find(
        (e) =>
          (e.activity_id === event.ref || e.exercise_id === event.ref) &&
          e.received_at <= row.received_at,
      );
      if (
        !proof ||
        event.itemId !==
          `${proof.source === "server_verified" ? "exercise" : "activity"}:${event.ref}`
      )
        continue;
    }
    const item = reviewItems(history).find((i) => i.itemId === event.itemId);
    const valid =
      event.kind === "review.result" &&
      !automatic.has(event.eventId) &&
      item &&
      item.due <= event.occurredAt;
    if (valid)
      sources.push({
        eventId: event.eventId,
        lessonId: "",
        ref: event.itemId,
        kind: "review",
        acceptedAt: event.occurredAt,
      });
    if (
      event.kind !== "review.result" ||
      valid ||
      automatic.has(event.eventId)
    ) {
      history.push(event);
      histories.set(event.itemId, history);
    }
  }
  const activityRows = sources.flatMap((source) => {
    const zone = zones
      .filter((z) => z.effective_at <= source.acceptedAt)
      .at(-1);
    return zone
      ? [
          {
            ...source,
            date: civilDay(new Date(source.acceptedAt), zone.zone),
            zone: zone.zone,
          },
        ]
      : [];
  });
  for (let offset = 0; offset < activityRows.length; offset += 100) {
    await db
      .prepare(
        `INSERT INTO constancy_activity(user_id,event_id,kind,ref,civil_date,zone,accepted_at)
       SELECT ?,json_extract(value,'$.eventId'),json_extract(value,'$.kind'),
         json_extract(value,'$.ref'),json_extract(value,'$.date'),
         json_extract(value,'$.zone'),json_extract(value,'$.acceptedAt')
       FROM json_each(?) WHERE true
       ON CONFLICT(user_id,kind,ref,civil_date) DO NOTHING`,
      )
      .bind(userId, JSON.stringify(activityRows.slice(offset, offset + 100)))
      .run();
  }
  const days = (
    await db
      .prepare(
        "SELECT civil_date AS date,accepted_at AS acceptedAt,event_id AS eventId,kind,ref FROM constancy_activity WHERE user_id=? AND accepted_at<=? ORDER BY civil_date,accepted_at",
      )
      .bind(userId, now.toISOString())
      .all<{
        date: string;
        acceptedAt: string;
        eventId: string;
        kind: string;
        ref: string;
      }>()
  ).results;
  const today = civilDay(now, currentZone?.zone ?? "UTC");
  const logicalToday = days.reduce(
    (latest, day) => (day.date > latest ? day.date : latest),
    today,
  );
  const constancy = constancyAwards(days, logicalToday);
  for (const grant of [...learning.grants, ...constancy.grants])
    await db
      .prepare(
        "INSERT INTO achievement_grant(user_id,award_id,scope,rule_version,earned_at,evidence_json) VALUES(?,?,?,?,?,?) ON CONFLICT(user_id,award_id,scope,rule_version) DO NOTHING",
      )
      .bind(
        userId,
        grant.id,
        grant.scope,
        grant.ruleVersion,
        grant.earnedAt,
        JSON.stringify(grant.evidenceRefs),
      )
      .run();
  const grants = (
    await db
      .prepare(
        "SELECT award_id AS id,scope,rule_version AS ruleVersion,earned_at AS earnedAt,evidence_json FROM achievement_grant WHERE user_id=? ORDER BY earned_at,award_id",
      )
      .bind(userId)
      .all<Grant & { evidence_json: string }>()
  ).results.map(({ evidence_json, ...g }) => ({
    ...g,
    evidenceRefs: JSON.parse(evidence_json),
  }));
  const pending = zones.find((z) => z.effective_at > now.toISOString());
  return json(
    achievementsSchema.parse({
      version: 1,
      grants,
      evidence: [
        ...accepted,
        ...sources.filter((s) => s.kind === "review"),
      ].filter((e) => grants.some((g) => g.evidenceRefs.includes(e.eventId))),
      progress: { ...learning.progress, ...constancy.progress },
      constancy: {
        zone: currentZone?.zone ?? null,
        pendingZone: pending?.zone ?? null,
        effectiveAt: pending?.effective_at ?? null,
        today,
        refreshAt: nextCivilDay(now, currentZone?.zone ?? "UTC"),
        current: constancy.current,
        longest: constancy.longest,
        restAvailable: constancy.restAvailable,
        days: constancy.days,
      },
    }),
  );
}

export function syncAchievements(db: Database, userId: string) {
  return achievementsRequest(
    new Request("https://internal/api/achievements"),
    "achievements",
    db,
    userId,
  );
}
