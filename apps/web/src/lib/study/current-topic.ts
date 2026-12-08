import type { ProgressSnapshot } from "@lib/contract/index";
import type { StudyTopic } from "@lib/contract/study";
import type { ProgressMeta } from "./progress-view";
import { currentHref, momentHref } from "./courses";

export interface CurrentTopicMeta {
  title: string;
  trackId: string;
  href: string;
  moments: { title: string; href: string }[];
}
export type CurrentTopicCatalog = Record<string, CurrentTopicMeta>;

export type TopicOverrides = Record<
  string,
  { title: string; moments: { title: string; href: string }[] }
>;

export function topicOverrides(
  lessons: ProgressMeta["lessons"],
  topics: StudyTopic[],
): TopicOverrides {
  const overrides: TopicOverrides = {};
  for (const [id, lesson] of Object.entries(lessons)) {
    const topic = topics.find(
      (t) => t.lessonId === id && t.trackId === lesson.trackId,
    );
    if (topic)
      overrides[id] = {
        title: topic.title,
        moments: topic.moments.map((m) => ({
          title: m.title,
          href: momentHref(topic, m.id),
        })),
      };
  }
  return overrides;
}

export function expandCurrentTopicCatalog(
  lessons: ProgressMeta["lessons"],
  overrides: TopicOverrides,
): CurrentTopicCatalog {
  return Object.fromEntries(
    Object.entries(lessons).map(([id, lesson]) => {
      const topic = Object.hasOwn(overrides, id) ? overrides[id] : undefined;
      return [
        id,
        {
          ...lesson,
          title: topic?.title ?? lesson.title,
          moments: topic?.moments ?? [],
        },
      ];
    }),
  );
}

export const currentTopicCatalog = (
  lessons: ProgressMeta["lessons"],
  topics: StudyTopic[],
) => expandCurrentTopicCatalog(lessons, topicOverrides(lessons, topics));

export function currentTopic(
  snapshot: Pick<ProgressSnapshot, "positions">,
  catalog: CurrentTopicCatalog,
) {
  const position = [...snapshot.positions].sort(
    (a, b) =>
      Date.parse(b.updatedAt) - Date.parse(a.updatedAt) ||
      a.lessonId.localeCompare(b.lessonId),
  )[0];
  if (!position) return { status: "empty" as const };
  const lesson = Object.hasOwn(catalog, position.lessonId)
    ? catalog[position.lessonId]
    : undefined;
  if (!lesson || lesson.trackId !== position.trackId)
    return { status: "unavailable" as const };
  const saved = currentHref(position.href);
  const moment = lesson.moments.find((m) => m.href === saved);
  return {
    status: "ready" as const,
    title: lesson.title,
    href: moment?.href ?? lesson.href,
    moment: moment?.title,
    updatedAt: position.updatedAt,
    relocated: !moment && saved !== lesson.href,
  };
}
