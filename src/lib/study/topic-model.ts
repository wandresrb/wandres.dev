import {
  validateStudyReferences,
  type StudyActivity,
  type StudyTopic,
} from "@lib/contract/study";
import { studyCourses, type StudyCourse } from "./courses";

export interface TopicSource {
  id: string;
  topic: StudyTopic;
}
export interface TopicActivitySource {
  id: string;
  activity: StudyActivity;
}

export function assembleStudyTopics(
  topics: readonly TopicSource[],
  activities: readonly TopicActivitySource[],
  momentIds: readonly string[],
  courses: readonly StudyCourse[] = studyCourses,
) {
  const activityById = new Map(activities.map((a) => [a.id, a.activity]));
  const courseIndex = (trackId: string) =>
    courses.findIndex((c) => c.trackId === trackId);
  const result = topics
    .map(({ id: path, topic }) => {
      const [trackId] = path.split("/");
      if (
        !trackId ||
        courseIndex(trackId) < 0 ||
        topic.trackId !== trackId ||
        path !== `${trackId}/topics/${topic.slug}`
      )
        throw new Error(`El tema no pertenece al curso: ${path}`);
      const own = topic.moments
        .filter((m) => m.activityId)
        .map((m) => {
          const activity = activityById.get(`${path}/activities/${m.id}`);
          if (!activity)
            throw new Error(`Falta la actividad de ${path}/${m.id}`);
          return activity;
        });
      for (const m of topic.moments)
        if (m.content !== `${path}/moments/${m.id}`)
          throw new Error("Referencia de contenido inválida");
      validateStudyReferences(topic, own, [...momentIds]);
      return { topic, activities: own };
    })
    .sort(
      (a, b) =>
        courseIndex(a.topic.trackId) - courseIndex(b.topic.trackId) ||
        a.topic.slug.localeCompare(b.topic.slug),
    );
  if (
    new Set(result.map((p) => p.topic.id)).size !== result.length ||
    new Set(result.map((p) => p.topic.lessonId)).size !== result.length ||
    new Set(result.flatMap((p) => p.activities.map((a) => a.id))).size !==
      result.flatMap((p) => p.activities).length
  )
    throw new Error(
      "Identificadores de temas, lecciones o actividades duplicados",
    );
  return result;
}

export type StudyTopics = ReturnType<typeof assembleStudyTopics>;
