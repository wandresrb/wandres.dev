import { readdir, readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { parse } from "yaml";
import { studyActivitySchema, studyTopicSchema } from "@lib/contract/study";
import { studyCourses, type StudyCourse } from "./courses";
import {
  assembleStudyTopics,
  type TopicActivitySource,
  type TopicSource,
} from "./topic-model";

const contentRoot = resolve(import.meta.dirname, "../../content");

export async function topicSourcesOnDisk(
  root = contentRoot,
  courses: readonly StudyCourse[] = studyCourses,
) {
  const topics: TopicSource[] = [];
  const activities: TopicActivitySource[] = [];
  const momentIds: string[] = [];
  for (const { trackId } of courses) {
    const dir = resolve(root, trackId, "topics");
    const slugs = await readdir(dir).catch(() => [] as string[]);
    for (const slug of slugs) {
      const path = `${trackId}/topics/${slug}`;
      topics.push({
        id: path,
        topic: studyTopicSchema.parse(
          JSON.parse(await readFile(resolve(root, path, "topic.json"), "utf8")),
        ),
      });
      for (const file of await readdir(resolve(root, path, "activities")))
        activities.push({
          id: `${path}/activities/${file.replace(/\.yaml$/, "")}`,
          activity: studyActivitySchema.parse(
            parse(
              await readFile(resolve(root, path, "activities", file), "utf8"),
            ),
          ),
        });
      for (const file of await readdir(resolve(root, path, "moments")))
        momentIds.push(`${path}/moments/${file.replace(/\.mdx$/, "")}`);
    }
  }
  return { topics, activities, momentIds };
}

export async function studyTopicsOnDisk() {
  const { topics, activities, momentIds } = await topicSourcesOnDisk();
  return assembleStudyTopics(topics, activities, momentIds);
}
