import type { ProgressSnapshot, ReviewDue } from "@lib/contract/index";
import {
  parts,
  projectTopic,
  type StudyTopic,
  type StudyEvidence,
  type NarrativeEvent,
} from "@lib/contract/study";
import type { TopicOutlinePart } from "@ui/solid/topic-outline";
import {
  courseHref,
  currentHref,
  momentHref,
  studyCourses,
  topicHref,
} from "./courses";

const routeOf = (trackId: string) => {
  const course = studyCourses.find((c) => c.trackId === trackId);
  return course ? courseHref(course) : "/study";
};
import { currentTopic, expandCurrentTopicCatalog } from "./current-topic";
import type { ProgressMetaFile } from "./progress-meta-client";
import { routeAdvance, type ProgressMeta } from "./progress-view";
import { routeStates, type RouteLessonState } from "./route-states";

export interface TopicsRemote {
  evidence: StudyEvidence[];
  narrative: Pick<NarrativeEvent, "topicId" | "momentId">[];
}

export function lessonsDone(
  snapshot: Pick<ProgressSnapshot, "evidence">,
  remote: TopicsRemote,
  pilots: StudyTopic[],
): Set<string> {
  const pilotLessons = new Set(pilots.map((t) => t.lessonId));
  const done = new Set<string>();
  for (const record of snapshot.evidence)
    if (record.passed && record.lessonId && !pilotLessons.has(record.lessonId))
      done.add(record.lessonId);
  for (const topic of pilots) {
    const state = projectTopic(topic, remote.evidence, remote.narrative);
    if (state.total && state.done === state.total) done.add(topic.lessonId);
  }
  return done;
}

export function latestPosition(
  snapshot: Pick<ProgressSnapshot, "positions">,
  trackId?: string,
) {
  return snapshot.positions
    .filter((p) => !trackId || p.trackId === trackId)
    .sort(
      (a, b) =>
        Date.parse(b.updatedAt) - Date.parse(a.updatedAt) ||
        a.lessonId.localeCompare(b.lessonId),
    )[0];
}

export interface RouteUnit {
  number: number;
  title: string;
  lessons: RouteLesson[];
}

export interface RouteLesson {
  id: string;
  title: string;
  href: string;
}

export function routeUnits(
  meta: ProgressMetaFile,
  trackId: string,
): RouteUnit[] {
  const units = new Map<number, RouteUnit>();
  for (const [id, lesson] of Object.entries(meta.lessons)) {
    if (lesson.trackId !== trackId || lesson.unlisted) continue;
    const number = lesson.unit ?? 0;
    const unit = units.get(number) ?? {
      number,
      title: lesson.section ?? `Nivel ${number}`,
      lessons: [] as RouteLesson[],
    };
    unit.lessons.push({
      id,
      title: meta.topics[id]?.title ?? lesson.title,
      href: lesson.href,
    });
    units.set(number, unit);
  }
  return [...units.values()].sort((a, b) => a.number - b.number);
}

export interface RouteView {
  done: number;
  total: number;
  states: Record<string, RouteLessonState>;
  current?: { id: string; title: string; href: string } | undefined;
  reviewDue: number;
  resume: Record<string, string>;
}

export function routeView(
  trackId: string,
  snapshot: Pick<ProgressSnapshot, "positions" | "evidence">,
  remote: TopicsRemote,
  meta: ProgressMetaFile,
  pilots: StudyTopic[],
  queue: Pick<ReviewDue, "due">,
): RouteView {
  const lessons = Object.keys(meta.lessons).filter(
    (id) =>
      meta.lessons[id]?.trackId === trackId && !meta.lessons[id]?.unlisted,
  );
  const done = lessonsDone(snapshot, remote, pilots);
  const position = latestPosition(
    {
      positions: snapshot.positions.filter(
        (p) => !meta.lessons[p.lessonId]?.unlisted,
      ),
    },
    trackId,
  );
  const lesson = position && meta.lessons[position.lessonId];
  const states = routeStates(
    lessons.map((id) => ({ id, done: done.has(id) })),
    position?.lessonId,
  );
  const saved = position && currentHref(position.href);
  const topic = pilots.find((t) => t.lessonId === position?.lessonId);
  const resume =
    topic && topic.moments.some((m) => momentHref(topic, m.id) === saved)
      ? saved
      : lesson?.href;
  const inRoute = (ref: string) => {
    const lessonId =
      meta.activities[ref]?.lessonId ?? meta.exercises[ref]?.lessonId;
    return (
      lessonId !== undefined && meta.lessons[lessonId]?.trackId === trackId
    );
  };
  return {
    done: lessons.filter((id) => done.has(id)).length,
    total: lessons.length,
    states,
    current:
      position && lesson && resume
        ? {
            id: position.lessonId,
            title: meta.topics[position.lessonId]?.title ?? lesson.title,
            href: resume,
          }
        : undefined,
    reviewDue: queue.due.filter((item) => inRoute(item.ref)).length,
    resume: Object.fromEntries(
      pilots.flatMap((t) => {
        const id =
          t.trackId === trackId ? topicCurrent(t, snapshot) : undefined;
        return id ? [[t.lessonId, momentHref(t, id)]] : [];
      }),
    ),
  };
}

export function topicOutline(
  topic: StudyTopic,
  remote?: TopicsRemote,
  current?: string,
  open = false,
): TopicOutlinePart[] {
  const state = remote
    ? projectTopic(topic, remote.evidence, remote.narrative)
    : undefined;
  return parts.map((p, pi) => ({
    n: p.n,
    name: p.name,
    items: topic.moments
      .filter((m) => m.part === p.id)
      .map((m, i) => ({
        n: `${pi + 1}.${i + 1}`,
        name: m.title,
        href: topicHref(topic) + "/" + m.id,
        current: open && m.id === current,
        status: state?.moments.find((s) => s.id === m.id)?.completed
          ? ("done" as const)
          : m.id === current
            ? ("here" as const)
            : undefined,
      })),
  }));
}

export function topicCurrent(
  topic: StudyTopic,
  snapshot: Pick<ProgressSnapshot, "positions">,
) {
  const position = snapshot.positions.find(
    (p) => p.lessonId === topic.lessonId && p.trackId === topic.trackId,
  );
  const saved = position && currentHref(position.href);
  return topic.moments.find((m) => momentHref(topic, m.id) === saved)?.id;
}

const DAY_MS = 864e5;
const LETTERS = ["L", "M", "M", "J", "V", "S", "D"] as const;

export interface WeekDot {
  date: string;
  letter: (typeof LETTERS)[number];
  studied: boolean;
  today: boolean;
}

export function weekDots(
  days: readonly { date: string }[],
  today: string,
): WeekDot[] {
  const base = Date.parse(`${today}T00:00:00Z`);
  const monday = base - ((new Date(base).getUTCDay() + 6) % 7) * DAY_MS;
  const active = new Set(days.map((day) => day.date));
  return LETTERS.map((letter, i) => {
    const date = new Date(monday + i * DAY_MS).toISOString().slice(0, 10);
    return { date, letter, studied: active.has(date), today: date === today };
  });
}

export type SegmentState = "done" | "current" | "pending";

export interface PartSegments {
  id: string;
  name: string;
  segments: { id: string; state: SegmentState }[];
}

export function topicSegments(
  topic: Pick<StudyTopic, "moments">,
  completed: ReadonlySet<string>,
  currentId?: string,
): PartSegments[] {
  const current =
    currentId && topic.moments.some((m) => m.id === currentId)
      ? currentId
      : topic.moments.find((m) => !completed.has(m.id))?.id;
  return parts.map((part) => ({
    id: part.id,
    name: part.name,
    segments: topic.moments
      .filter((m) => m.part === part.id)
      .map((m) => ({
        id: m.id,
        state: (m.id === current
          ? "current"
          : completed.has(m.id)
            ? "done"
            : "pending") as SegmentState,
      })),
  }));
}

export function momentNumber(
  topic: Pick<StudyTopic, "moments">,
  momentId: string,
): string | undefined {
  const moment = topic.moments.find((m) => m.id === momentId);
  if (!moment) return undefined;
  const part = parts.findIndex((p) => p.id === moment.part);
  const index = topic.moments
    .filter((m) => m.part === moment.part)
    .findIndex((m) => m.id === momentId);
  return `${part + 1}.${index + 1}`;
}

export function withTopicTitles(
  meta: ProgressMeta & { topics: Record<string, { title: string }> },
): ProgressMeta {
  return {
    ...meta,
    lessons: Object.fromEntries(
      Object.entries(meta.lessons).map(([id, lesson]) => [
        id,
        { ...lesson, title: meta.topics[id]?.title ?? lesson.title },
      ]),
    ),
  };
}

export interface PartView {
  n: string;
  name: string;
  total: number;
  done: number;
  current?: number;
  currentName?: string;
}

export interface ContinueView {
  title: string;
  href: string;
  routeHref: string;
  trackId: string;
  trackName?: string | undefined;
  caption: string;
  number?: string | undefined;
  moment?: string | undefined;
  updatedAt: string;
  parts?: { done: number; total: number; parts: PartView[] } | undefined;
}

export interface StudyHomeView {
  continue?: ContinueView | undefined;
  routes: Record<string, { done: number; total: number }>;
}

export function partViews(
  topic: Pick<StudyTopic, "moments">,
  completed: ReadonlySet<string>,
  currentId?: string,
): PartView[] {
  return topicSegments(topic, completed, currentId).map((part) => {
    const n = parts.find((p) => p.id === part.id)?.n ?? "";
    const current = part.segments.findIndex((s) => s.state === "current");
    const currentMoment =
      current >= 0
        ? topic.moments.find((m) => m.id === part.segments[current]?.id)
        : undefined;
    return {
      n,
      name: part.name,
      total: part.segments.length,
      done: part.segments.filter((s) => s.state === "done").length,
      ...(current >= 0 && { current }),
      ...(currentMoment?.title && { currentName: currentMoment.title }),
    };
  });
}

export function studyHomeView(
  snapshot: ProgressSnapshot,
  remote: TopicsRemote,
  meta: ProgressMetaFile,
  pilots: StudyTopic[],
): StudyHomeView {
  const routes = Object.fromEntries(
    routeAdvance(
      snapshot,
      withTopicTitles(meta),
      lessonsDone(snapshot, remote, pilots),
    ).map((a) => [a.track.id, { done: a.done, total: a.track.total }]),
  );
  const topic = currentTopic(
    snapshot,
    expandCurrentTopicCatalog(meta.lessons, meta.topics),
  );
  const position = latestPosition(snapshot);
  const lesson = position ? meta.lessons[position.lessonId] : undefined;
  if (topic.status !== "ready" || !position || !lesson) return { routes };
  const pilot = pilots.find(
    (t) => t.lessonId === position.lessonId && t.trackId === position.trackId,
  );
  const pilotMoment = pilot?.moments.find(
    (m) => momentHref(pilot, m.id) === topic.href,
  );
  const trackName = meta.tracks.find((t) => t.id === lesson.trackId)?.name;
  const state = pilot
    ? projectTopic(pilot, remote.evidence, remote.narrative)
    : undefined;
  return {
    routes,
    continue: {
      title: topic.title,
      href: topic.href,
      routeHref: routeOf(lesson.trackId),
      trackId: lesson.trackId,
      trackName,
      caption: [
        trackName,
        lesson.unit === undefined ? undefined : `Unidad ${lesson.unit}`,
        lesson.section,
      ]
        .filter(Boolean)
        .join(" · "),
      number:
        pilot && pilotMoment ? momentNumber(pilot, pilotMoment.id) : undefined,
      moment: topic.moment,
      updatedAt: topic.updatedAt,
      parts:
        pilot && state
          ? {
              done: state.done,
              total: state.total,
              parts: partViews(
                pilot,
                new Set(
                  state.moments.filter((m) => m.completed).map((m) => m.id),
                ),
                pilotMoment?.id,
              ),
            }
          : undefined,
    },
  };
}
