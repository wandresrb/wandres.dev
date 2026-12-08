import type {
  EvidenceRecord,
  ProgressSnapshot,
  ReviewDue,
  ReviewEvent,
  ReviewItemState,
} from "@lib/contract/index";
import type { RouteMarkId } from "../../components/learn/routes";
import { nextLesson } from "./next-topic";

export interface TrackMeta {
  id: string;
  name: string;
  mark?: RouteMarkId;
  total: number;
  href: string;
}

export interface ProgressMeta {
  tracks: TrackMeta[];
  lessons: Record<
    string,
    {
      title: string;
      trackId: string;
      href: string;
      unit?: number;
      section?: string;
      duration?: string;
      unlisted?: boolean;
      tema?: boolean;
    }
  >;
  activities: Record<string, { lessonId: string; prompt: string }>;
  exercises: Record<string, { title: string; lessonId: string }>;
}

const MONTHS = [
  "ene",
  "feb",
  "mar",
  "abr",
  "may",
  "jun",
  "jul",
  "ago",
  "sep",
  "oct",
  "nov",
  "dic",
];
const DAY_MS = 864e5;

export function dayKey(at: string | Date, timeZone?: string) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(typeof at === "string" ? new Date(at) : at);
}

const keyTime = (key: string) => Date.parse(`${key}T00:00:00Z`);
const timeKey = (time: number) => new Date(time).toISOString().slice(0, 10);
const addDays = (key: string, days: number) =>
  timeKey(keyTime(key) + days * DAY_MS);
const daysBetween = (from: string, to: string) =>
  Math.round((keyTime(to) - keyTime(from)) / DAY_MS);
const weekStart = (key: string) =>
  addDays(key, -((new Date(keyTime(key)).getUTCDay() + 6) % 7));
export const shortDate = (key: string) => {
  const date = new Date(keyTime(key));
  return `${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]}`;
};

export function relativeDay(at: string, now: Date, timeZone?: string) {
  const day = dayKey(at, timeZone);
  const diff = daysBetween(day, dayKey(now, timeZone));
  if (diff <= 0) return "hoy";
  if (diff === 1) return "ayer";
  if (diff < 7) return `hace ${diff} días`;
  return shortDate(day);
}

export interface WeekCount {
  start: string;
  label: string;
  value: number;
}

export function weeklyCounts(
  instants: string[],
  now: Date,
  weeks = 8,
  timeZone?: string,
): WeekCount[] {
  const current = weekStart(dayKey(now, timeZone));
  const result = Array.from({ length: weeks }, (_, i) => {
    const start = addDays(current, (i - weeks + 1) * 7);
    return { start, label: shortDate(start), value: 0 };
  });
  const index = new Map(result.map((week, i) => [week.start, i]));
  for (const at of instants) {
    const i = index.get(weekStart(dayKey(at, timeZone)));
    const week = i === undefined ? undefined : result[i];
    if (week) week.value += 1;
  }
  return result;
}

export function weeklyReviewed(
  events: ReviewEvent[],
  now: Date,
  weeks = 8,
  timeZone?: string,
) {
  const seen = new Set<string>();
  const instants: string[] = [];
  for (const event of events) {
    if (event.kind !== "review.result" || seen.has(event.eventId)) continue;
    seen.add(event.eventId);
    instants.push(event.occurredAt);
  }
  const counts = weeklyCounts(instants, now, weeks, timeZone);
  return {
    weeks: counts,
    total: counts.reduce((sum, week) => sum + week.value, 0),
  };
}

export function weeklyChecks(
  evidence: EvidenceRecord[],
  now: Date,
  weeks = 8,
  timeZone?: string,
) {
  return weeklyCounts(
    evidence.flatMap((record) =>
      record.recordedAt ? [record.recordedAt] : [],
    ),
    now,
    weeks,
    timeZone,
  );
}

function lessonOfItem(item: ReviewItemState, meta: ProgressMeta) {
  if (item.itemId.startsWith("activity:"))
    return meta.activities[item.ref]?.lessonId;
  if (item.itemId.startsWith("exercise:"))
    return meta.exercises[item.ref]?.lessonId;
  return undefined;
}

export interface ReviewOverview {
  dueCount: number;
  desktopOnly: number;
  tomorrow: number;
  dayAfter: number;
  next?: string;
  byRoute: { trackId: string; name: string; count: number }[];
}

export function reviewOverview(
  due: ReviewDue,
  meta: ProgressMeta,
  timeZone?: string,
): ReviewOverview {
  const today = dayKey(due.at, timeZone);
  const countOn = (offset: number) =>
    due.upcoming.filter(
      (item) => dayKey(item.due, timeZone) === addDays(today, offset),
    ).length;
  const names = new Map(meta.tracks.map((track) => [track.id, track.name]));
  const byRoute = new Map<string, number>();
  for (const item of due.due) {
    const lessonId = lessonOfItem(item, meta);
    const trackId = (lessonId && meta.lessons[lessonId]?.trackId) || "";
    byRoute.set(trackId, (byRoute.get(trackId) ?? 0) + 1);
  }
  return {
    dueCount: due.due.length,
    desktopOnly: due.due.filter((item) => item.app === "desktop").length,
    tomorrow: countOn(1),
    dayAfter: countOn(2),
    ...(due.upcoming[0] && { next: dayKey(due.upcoming[0].due, timeZone) }),
    byRoute: [...byRoute]
      .map(([trackId, count]) => ({
        trackId,
        name: names.get(trackId) ?? "Otros",
        count,
      }))
      .sort(
        (a, b) =>
          Number(!a.trackId) - Number(!b.trackId) ||
          b.count - a.count ||
          a.name.localeCompare(b.name),
      ),
  };
}

export interface RouteAdvance {
  track: TrackMeta;
  done: number;
  current?: { title: string; href: string };
  next?: { lessonId: string; title: string; href: string; duration?: string };
}

export function routeAdvance(
  snapshot: Pick<ProgressSnapshot, "positions" | "evidence">,
  meta: ProgressMeta,
  done?: ReadonlySet<string>,
): RouteAdvance[] {
  const passed = new Set<string>(done);
  const lastActivity = new Map<string, string>();
  const touch = (trackId: string, at: string | undefined) => {
    if (at && at > (lastActivity.get(trackId) ?? ""))
      lastActivity.set(trackId, at);
  };
  for (const record of snapshot.evidence) {
    if (!record.lessonId) continue;
    const lesson = meta.lessons[record.lessonId];
    if (!lesson) continue;
    touch(lesson.trackId, record.recordedAt);
    if (!done && record.passed) passed.add(record.lessonId);
  }
  const positions = snapshot.positions.filter(
    (position) => !meta.lessons[position.lessonId]?.unlisted,
  );
  for (const position of positions) touch(position.trackId, position.updatedAt);

  return meta.tracks
    .flatMap((track): RouteAdvance[] => {
      const listed = (lessonId: string) =>
        meta.lessons[lessonId]?.trackId === track.id &&
        !meta.lessons[lessonId]?.unlisted;
      const done = [...passed].filter(listed).length;
      const position = positions
        .filter((candidate) => candidate.trackId === track.id)
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0];
      if (!done && !position) return [];
      const order = Object.keys(meta.lessons).filter(listed);
      const nextId = nextLesson(order, passed, position?.lessonId);
      const next = nextId ? meta.lessons[nextId] : undefined;
      return [
        {
          track,
          done,
          ...(position && {
            current: { title: position.title, href: position.href },
          }),
          ...(nextId &&
            next && {
              next: {
                lessonId: nextId,
                title: next.title,
                href: next.href,
                ...(next.duration && { duration: next.duration }),
              },
            }),
        },
      ];
    })
    .sort((a, b) =>
      (lastActivity.get(b.track.id) ?? "").localeCompare(
        lastActivity.get(a.track.id) ?? "",
      ),
    );
}

export interface EvidenceRow {
  eventId: string;
  label: string;
  verified: boolean;
  lessonTitle: string;
  href?: string;
  passed: boolean;
  when: string;
}

export function evidenceSummary(
  evidence: EvidenceRecord[],
  meta: ProgressMeta,
  now: Date,
  limit = 6,
  timeZone?: string,
) {
  const ok = evidence.filter((record) => record.passed).length;
  const recent = [...evidence]
    .sort((a, b) => (b.recordedAt ?? "").localeCompare(a.recordedAt ?? ""))
    .slice(0, limit)
    .map((record): EvidenceRow => {
      const verified = record.source === "server_verified";
      const lesson = record.lessonId
        ? meta.lessons[record.lessonId]
        : undefined;
      return {
        eventId: record.eventId,
        label: verified
          ? (meta.exercises[record.exerciseId ?? record.activityId]?.title ??
            "Ejercicio verificado")
          : (meta.activities[record.activityId]?.prompt ?? "Comprobación"),
        verified,
        lessonTitle: lesson?.title ?? "Lección que ya no está publicada",
        ...(lesson && { href: lesson.href }),
        passed: record.passed,
        when: record.recordedAt
          ? relativeDay(record.recordedAt, now, timeZone)
          : "—",
      };
    });
  return { total: evidence.length, ok, review: evidence.length - ok, recent };
}
