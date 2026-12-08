import { lessonHref, studyCourses } from "./courses";
import { getCollection, type CollectionEntry } from "astro:content";
import { buildStudyTracks } from "./graph-model";

export type StudyLessonEntry = CollectionEntry<"studyLessons">;
export type StudyTrackEntry = CollectionEntry<"studyTracks">;
export type StudyActivityEntry = CollectionEntry<"studyActivities">;

export type StudyLesson = {
  id: string;
  slug: string;
  trackId: string;
  position: string;
  entry: StudyLessonEntry;
};

export type StudyTrack = {
  id: string;
  slug: string;
  entry: StudyTrackEntry;
  requires: string[];
  lessons: StudyLesson[];
};

export type StudyGraph = {
  tracks: StudyTrack[];
  lessons: StudyLesson[];
  activities: StudyActivityEntry[];
};

async function generateStudyGraph(): Promise<StudyGraph> {
  const [tracks, lessons, activities] = await Promise.all([
    getCollection("studyTracks"),
    getCollection("studyLessons"),
    getCollection("studyActivities"),
  ]);
  const published = tracks.filter((t) =>
    studyCourses.some((c) => c.trackId === t.id),
  );
  const builtTracks: StudyTrack[] = buildStudyTracks({
    tracks: published,
    lessons,
  });
  const activitiesById = new Map<string, StudyActivityEntry>();
  for (const activity of activities) {
    if (activitiesById.has(activity.data.id)) {
      throw new Error(`Actividad duplicada: ${activity.data.id}`);
    }
    activitiesById.set(activity.data.id, activity);
  }
  for (const lesson of builtTracks.flatMap((track) => track.lessons)) {
    for (const activityId of lesson.entry.data.activities) {
      const activity = activitiesById.get(activityId);
      if (!activity) {
        throw new Error(`Actividad inexistente en ${lesson.id}: ${activityId}`);
      }
      if (activity.data.lessonId !== lesson.id) {
        throw new Error(
          `Actividad ${activityId} pertenece a ${activity.data.lessonId}, no a ${lesson.id}`,
        );
      }
    }
  }
  return {
    tracks: builtTracks,
    lessons: builtTracks.flatMap((track) => track.lessons),
    activities,
  };
}

let built: Promise<StudyGraph> | undefined;
export function studyGraph(): Promise<StudyGraph> {
  return import.meta.env.PROD
    ? (built ??= generateStudyGraph())
    : generateStudyGraph();
}

let activitiesById: Promise<Map<string, StudyActivityEntry>> | undefined;
async function generateActivitiesById() {
  return new Map(
    (await getCollection("studyActivities")).map(
      (entry) => [entry.data.id, entry] as const,
    ),
  );
}
export function studyActivitiesById() {
  return import.meta.env.PROD
    ? (activitiesById ??= generateActivitiesById())
    : generateActivitiesById();
}

export async function studyTrack(slug: string) {
  const graph = await studyGraph();
  const track = graph.tracks.find((candidate) => candidate.slug === slug);
  if (!track) throw new Error(`Track desconocido: ${slug}`);
  return { graph, track };
}

export function routeLessonUrl(track: StudyTrack, lesson: StudyLesson) {
  return lessonHref(track.id, lesson.slug);
}
