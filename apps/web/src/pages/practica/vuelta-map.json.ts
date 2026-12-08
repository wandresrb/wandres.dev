import type { APIRoute } from "astro";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parse } from "yaml";
import { temaHref, topicHref } from "../../lib/study/courses";
import { curriculumDir, problemIds } from "../../lib/study/curriculum-dir";
import { studyLessonPages } from "../../lib/study/lesson-pages";
import { studyTemas } from "../../lib/study/temas";
import { buildVueltaMap, type Pasada } from "../../lib/study/vuelta";

export const prerender = true;

export const GET: APIRoute = async () => {
  const rutas = join(curriculumDir(), "rutas");
  const pasadas = readdirSync(rutas)
    .filter((f) => f.endsWith(".yaml"))
    .flatMap(
      (f) =>
        (parse(readFileSync(join(rutas, f), "utf8")) as { pasadas?: Pasada[] })
          .pasadas ?? [],
    );
  const problems = problemIds();
  const pages = (await studyLessonPages()).map((p) => {
    const topic = p.adapted?.topic;
    const file = topic
      ? join(
          process.cwd(),
          "src/content",
          topic.trackId,
          "topics",
          topic.slug,
          "vuelve-a.json",
        )
      : undefined;
    return {
      slug: p.slug,
      lessonId: p.lesson.id,
      href: p.href,
      ...(topic && {
        topic: {
          href: topicHref(topic),
          moments: topic.moments.map((m) => m.id),
          ...(file &&
            existsSync(file) && {
              vuelveA: JSON.parse(readFileSync(file, "utf8")) as Record<
                string,
                string
              >,
            }),
        },
      }),
    };
  });
  const temas = (await studyTemas()).map(({ tema }) => ({
    slug: tema.slug,
    href: temaHref(tema),
    secciones: tema.secciones,
  }));
  return new Response(
    JSON.stringify(buildVueltaMap(pasadas, pages, problems, temas)),
    {
      headers: { "Content-Type": "application/json; charset=utf-8" },
    },
  );
};
