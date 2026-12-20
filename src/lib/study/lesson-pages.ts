import { studyGraph } from "./graph";
import { studyTopics } from "./topics";
import { lessonHref, topicStartHref, validateLessonPaths } from "./courses";
async function generateLessonPages() {
  const [graph, topics] = await Promise.all([studyGraph(), studyTopics()]);
  const pages = graph.tracks.flatMap((track) =>
    track.lessons.map((lesson, i) => {
      const adapted = topics.find((p) => p.topic.lessonId === lesson.id);
      return {
        track,
        lesson,
        previous: track.lessons[i - 1],
        next: track.lessons[i + 1],
        adapted,
        slug: adapted?.topic.slug ?? lesson.slug,
        href: adapted
          ? topicStartHref(adapted.topic)
          : lessonHref(track.id, lesson.slug),
      };
    }),
  );
  validateLessonPaths(pages);
  return pages;
}

let built: ReturnType<typeof generateLessonPages> | undefined;
export function studyLessonPages() {
  return import.meta.env.PROD
    ? (built ??= generateLessonPages())
    : generateLessonPages();
}
