import { createHash } from "node:crypto";
import { STUDY_HOME } from "@lib/app-paths";
import { catalogRoute } from "./catalog";
import { topicOverrides } from "./current-topic";
import { temaHref, topicStartHref } from "./courses";
import { routeLessonUrl, studyGraph } from "./graph";
import type { ProgressMetaFile } from "./progress-meta-client";
import { studyTopics } from "./topics";
import { ordenarTemas, temasListados } from "./tema-model";
import { unidadesDe } from "./ruta-curriculo";
import { studyTemas } from "./temas";

async function generateProgressMeta(): Promise<ProgressMetaFile> {
  const [graph, pilots, temas] = await Promise.all([
    studyGraph(),
    studyTopics(),
    studyTemas(),
  ]);
  const activitiesById = new Map(graph.activities.map((a) => [a.data.id, a]));
  const meta: ProgressMetaFile = {
    tracks: [],
    lessons: {},
    activities: {},
    exercises: {},
    topics: {},
  };
  for (const track of graph.tracks) {
    const route = await catalogRoute(track.id);
    const first = track.lessons[0];
    const listados = temasListados(temas, track.id);
    meta.tracks.push({
      id: track.id,
      name: route.title,
      mark: route.mark,
      total: listados.length || track.lessons.length,
      href: listados[0]
        ? temaHref(listados[0].tema)
        : first
          ? routeLessonUrl(track, first)
          : STUDY_HOME,
    });
    for (const lesson of track.lessons) {
      const { duration, level } = lesson.entry.data;
      const section = track.entry.data.units.find(
        (unit) => unit.level === level,
      )?.title;
      meta.lessons[lesson.id] = {
        title: lesson.entry.data.title,
        trackId: track.id,
        href: routeLessonUrl(track, lesson),
        ...(listados.length > 0 ? { unlisted: true } : { unit: level }),
        ...(section && { section }),
        ...(duration && { duration }),
      };
      for (const id of lesson.entry.data.activities) {
        const activity = activitiesById.get(id);
        if (activity?.data.placement === "after")
          meta.activities[id] = {
            lessonId: lesson.id,
            prompt: activity.data.prompt,
          };
      }
    }
  }
  for (const { topic, activities } of pilots) {
    const lesson = meta.lessons[topic.lessonId];
    if (lesson) lesson.href = topicStartHref(topic);
    for (const activity of activities)
      meta.activities[activity.id] = {
        lessonId: activity.lessonId,
        prompt: activity.prompt,
      };
  }
  for (const { tema, ejercicios } of ordenarTemas(temas)) {
    const track = graph.tracks.find((t) => t.id === tema.trackId);
    const section =
      track?.entry.data.units.find((unit) => unit.level === tema.level)
        ?.title ??
      unidadesDe(tema.trackId).find((u) => u.numero === tema.level)?.titulo;
    meta.lessons[tema.id] = {
      title: tema.title,
      trackId: tema.trackId,
      href: temaHref(tema),
      tema: true,
      ...(tema.level === undefined ? { unlisted: true } : { unit: tema.level }),
      ...(section && { section }),
      ...(tema.duration && { duration: tema.duration }),
    };
    for (const e of ejercicios)
      meta.activities[e.id] = { lessonId: e.lessonId, prompt: e.prompt };
  }
  meta.topics = topicOverrides(
    meta.lessons,
    pilots.map((p) => p.topic),
  );
  return meta;
}

function serialize(meta: ProgressMetaFile) {
  const json = JSON.stringify(meta);
  const hash = createHash("sha256").update(json).digest("hex");
  return { json, hash, url: `/progress-meta/${hash}.json` };
}

let published: Promise<ReturnType<typeof serialize>> | undefined;
export function progressMetaFile() {
  const generate = async () => serialize(await generateProgressMeta());
  return import.meta.env.PROD ? (published ??= generate()) : generate();
}
