export const reservedSlugs = [
  "study",
  "progress",
  "review",
  "sign-in",
  "download",
  "about",
  "404",
  "api",
  "exercise",
  "search-index",
  "_astro",
  "achievements",
  "images",
] as const;

export interface StudyCourse {
  trackId: string;
  slug: string;
  lessons: string;
}
export function validateCourses(courses: readonly StudyCourse[]) {
  const slugs = new Set<string>();
  const tracks = new Set<string>();
  const reserved = new Set<string>(reservedSlugs);
  for (const c of courses) {
    if (
      !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(c.slug) ||
      reserved.has(c.slug) ||
      slugs.has(c.slug) ||
      tracks.has(c.trackId)
    )
      throw new Error(`Curso duplicado o ruta inválida: ${c.slug}`);
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(c.trackId))
      throw new Error(`Track inválido: ${c.trackId}`);
    slugs.add(c.slug);
    tracks.add(c.trackId);
  }
  return courses;
}
export const studyCourses = validateCourses([
  {
    trackId: "estructuras-datos",
    slug: "datastructures",
    lessons: "[^_]*.mdx",
  },
  { trackId: "algoritmos", slug: "algoritmos", lessons: "n*.mdx" },
  ...[
    "rust",
    "neovim",
    "animacion",
    "astro",
    "build",
    "c23",
    "canvas",
    "cloudflare",
    "cpp",
    "css",
    "devtools",
    "ios",
    "kernel",
    "lua",
    "meson",
    "rendimiento",
    "solid",
    "swift",
    "tauri",
    "three",
    "webgpu",
  ].map((id) => ({ trackId: id, slug: id, lessons: "[^_]*.mdx" })),
]);
export function courseForTrack(trackId: string) {
  const course = studyCourses.find((c) => c.trackId === trackId);
  if (!course) throw new Error(`Curso no publicado: ${trackId}`);
  return course;
}
export const courseHref = (course: StudyCourse) => `/${course.slug}`;
export const topicHref = (topic: { trackId: string; slug: string }) =>
  `${courseHref(courseForTrack(topic.trackId))}/${topic.slug}`;
export const momentHref = (
  topic: { trackId: string; slug: string },
  id: string,
) => `${topicHref(topic)}/${id}`;
export const topicStartHref = (topic: {
  trackId: string;
  slug: string;
  moments: readonly { id: string }[];
}) =>
  topic.moments[0] ? momentHref(topic, topic.moments[0].id) : topicHref(topic);
export const coursePatterns = {
  tracks: "*/_track.md",
  lessons: studyCourses.map((c) => `${c.trackId}/${c.lessons}`),
  activities: studyCourses.map((c) => `${c.trackId}/activities/*.yaml`),
  moments: studyCourses.map((c) => `${c.trackId}/topics/*/moments/*.mdx`),
  topics: studyCourses.map((c) => `${c.trackId}/topics/*/topic.json`),
  topicActivities: studyCourses.map(
    (c) => `${c.trackId}/topics/*/activities/*.yaml`,
  ),
  temas: studyCourses.map((c) => `${c.trackId}/temas/*/tema.json`),
  temaTextos: studyCourses.map((c) => `${c.trackId}/temas/*/tema.mdx`),
  temaEjercicios: studyCourses.map(
    (c) => `${c.trackId}/temas/*/ejercicios/*.yaml`,
  ),
};
export const temaHref = (tema: { trackId: string; slug: string }) =>
  `${courseHref(courseForTrack(tema.trackId))}/${tema.slug}`;

export function lessonHref(trackId: string, slug: string) {
  if (!/^[a-z0-9-]+(?:\/[a-z0-9-]+)*$/.test(slug))
    throw new Error(`Slug de lección inválido: ${slug}`);
  return `${courseHref(courseForTrack(trackId))}/${slug}`;
}
export function validateLessonPaths(
  pages: readonly {
    href: string;
    slug: string;
    track: { id: string };
    lesson: { slug: string };
  }[],
) {
  const paths = pages.flatMap((p) =>
    p.slug === p.lesson.slug
      ? [p.href]
      : [p.href, lessonHref(p.track.id, p.lesson.slug)],
  );
  if (new Set(paths).size !== paths.length)
    throw new Error("URLs de lecciones o alias duplicadas");
}

export function currentHref(href: string) {
  const study = href.match(/^\/study\/([a-z0-9-]+)(\/.*)?$/);
  if (study && studyCourses.some((c) => c.slug === study[1]))
    return `/${study[1]}${study[2] ?? ""}`;
  const backup = href.match(
    /^\/study-backup\/([a-z0-9-]+)\/(?:lecciones|recorridos\/principal)\/([a-z0-9-]+)\/?$/,
  );
  const course = backup && studyCourses.find((c) => c.trackId === backup[1]);
  if (course) return lessonHref(course.trackId, backup![2]!);
  return href.startsWith("/study") ? "/study" : href;
}
