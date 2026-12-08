import { studyGraph } from "./graph";
import { studyLessonPages } from "./lesson-pages";
import { courseForTrack, courseHref, momentHref } from "./courses";
import { catalogRoute } from "./catalog";
import { encodeMark } from "../../components/learn/routes";
import { buildStudySearchGroups, type StudySearchGroup } from "./search-model";
import { serializeStudySearchIndex } from "./search-index";
import { temaHref } from "./courses";
import { temasListados } from "./tema-model";
import { studyTemas } from "./temas";
import { subrutaAncla, subrutasDe } from "./subrutas";

async function generateStudySearchGroups(): Promise<StudySearchGroup[]> {
  const started = performance.now();
  const [graph, pages, temas] = await Promise.all([
    studyGraph(),
    studyLessonPages(),
    studyTemas(),
  ]);
  const routes = await Promise.all(
    graph.tracks.map(async (track) => ({
      id: track.id,
      title: track.entry.data.title,
      href: courseHref(courseForTrack(track.id)),
      mark: encodeMark((await catalogRoute(track.id)).mark),
    })),
  );
  const groups = buildStudySearchGroups({
    routes,
    subroutes: routes.flatMap((route) =>
      subrutasDe(route.id).map((subruta) => ({
        id: subruta.id,
        title: subruta.titulo,
        href: `${route.href}#${subrutaAncla(subruta.id)}`,
        mark: route.mark,
        routeTitle: route.title,
      })),
    ),
    lessons: [
      ...pages.map((page) => ({
        id: page.lesson.id,
        title: page.lesson.entry.data.title,
        href: page.href,
        exerciseIds: [],
        routeTitle: page.track.entry.data.title,
        position: page.lesson.position,
      })),
      ...graph.tracks.flatMap((track) =>
        temasListados(temas, track.id).map(({ tema }) => ({
          id: tema.id,
          title: tema.title,
          href: temaHref(tema),
          exerciseIds: [],
          routeTitle: track.entry.data.title,
          position: `${tema.level}.${tema.order}`,
        })),
      ),
    ],
    moments: pages.flatMap((page) =>
      page.adapted
        ? page.adapted.topic.moments.map((moment) => ({
            id: `${page.adapted!.topic.id}/${moment.id}`,
            title: moment.title,
            topicTitle: page.adapted!.topic.title,
            lessonId: page.lesson.id,
            href: momentHref(page.adapted!.topic, moment.id),
          }))
        : [],
    ),
    exercises: [],
  });
  if (import.meta.env.PROD)
    console.info(
      `[study-search] ${groups.reduce((n, group) => n + group.items.length, 0)} items, ${new TextEncoder().encode(serializeStudySearchIndex(groups).json).byteLength} bytes, ${(performance.now() - started).toFixed(1)} ms`,
    );
  return groups;
}

let built: Promise<StudySearchGroup[]> | undefined;
export function studySearchGroups() {
  return import.meta.env.PROD
    ? (built ??= generateStudySearchGroups())
    : generateStudySearchGroups();
}

let published:
  Promise<ReturnType<typeof serializeStudySearchIndex>> | undefined;
export function studySearchIndex() {
  const generate = async () =>
    serializeStudySearchIndex(await studySearchGroups());
  return import.meta.env.PROD ? (published ??= generate()) : generate();
}
