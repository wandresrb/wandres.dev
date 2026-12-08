import { getCollection } from "astro:content";
import { assembleStudyTopics, type StudyTopics } from "./topic-model";

async function loadStudyTopics(): Promise<StudyTopics> {
  const [topics, activities, moments] = await Promise.all([
    getCollection("studyTopics"),
    getCollection("studyTopicActivities"),
    getCollection("studyMoments"),
  ]);
  return assembleStudyTopics(
    topics.map(({ id, data }) => ({ id, topic: data })),
    activities.map(({ id, data }) => ({ id, activity: data })),
    moments.map(({ id }) => id),
  );
}

let built: Promise<StudyTopics> | undefined;
export function studyTopics(): Promise<StudyTopics> {
  return import.meta.env.PROD
    ? (built ??= loadStudyTopics())
    : loadStudyTopics();
}
