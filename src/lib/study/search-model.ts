export interface StudySearchItem {
  value: string;
  label: string;
  href: string;
  mark?: string;
  meta?: string;
  keywords: string[];
}
export interface StudySearchGroup {
  heading: string;
  items: StudySearchItem[];
}

export type CompactStudySearchItem = [
  value: string,
  label: string,
  href: string,
  extraKeywords?: string[],
  mark?: string | null,
  meta?: string,
];
export type CompactStudySearchGroup = [
  heading: string,
  items: CompactStudySearchItem[],
];

export function compactStudySearchGroups(
  groups: StudySearchGroup[],
): CompactStudySearchGroup[] {
  return groups.map((group) => [
    group.heading,
    group.items.map(({ value, label, href, keywords, mark, meta }) => {
      if (keywords[0] !== label) throw new Error(`search_keywords:${value}`);
      const extra = keywords.slice(1);
      const item: CompactStudySearchItem = [value, label, href];
      if (extra.length || mark !== undefined || meta !== undefined)
        item.push(extra);
      if (mark !== undefined || meta !== undefined) item.push(mark ?? null);
      if (meta !== undefined) item.push(meta);
      return item;
    }),
  ]);
}

export function expandStudySearchGroups(value: unknown): unknown {
  if (!Array.isArray(value)) return value;
  return value.map((group: unknown) => {
    if (!Array.isArray(group) || !Array.isArray(group[1])) return group;
    return {
      heading: group[0],
      items: group[1].map((item: unknown) => {
        if (!Array.isArray(item)) return item;
        const [itemValue, label, href, extra, mark, meta] = item;
        return {
          value: itemValue,
          label,
          href,
          keywords: [label, ...(Array.isArray(extra) ? extra : [])],
          ...(mark != null && { mark }),
          ...(meta !== undefined && { meta }),
        };
      }),
    };
  });
}

export function isStudySearchGroups(
  value: unknown,
): value is StudySearchGroup[] {
  return (
    Array.isArray(value) &&
    value.every(
      (group) =>
        group &&
        typeof group.heading === "string" &&
        Array.isArray(group.items) &&
        group.items.every(
          (item: StudySearchItem) =>
            item &&
            typeof item.value === "string" &&
            typeof item.label === "string" &&
            typeof item.href === "string" &&
            item.href.startsWith("/") &&
            !item.href.startsWith("//") &&
            Array.isArray(item.keywords) &&
            item.keywords.every((keyword) => typeof keyword === "string") &&
            (item.mark === undefined || typeof item.mark === "string") &&
            (item.meta === undefined || typeof item.meta === "string"),
        ),
    )
  );
}
export interface StudySearchCatalog {
  routes: { id: string; title: string; href: string; mark: string }[];
  subroutes?: {
    id: string;
    title: string;
    href: string;
    mark: string;
    routeTitle: string;
  }[];
  lessons: {
    id: string;
    title: string;
    href: string;
    exerciseIds: string[];
    routeTitle: string;
    position: string;
  }[];
  moments: {
    id: string;
    title: string;
    topicTitle: string;
    href: string;
    lessonId: string;
  }[];
  exercises: {
    id: string;
    title: string;
    lessonId: string;
    manifestId?: string;
    href?: string;
  }[];
}

export function buildStudySearchGroups(
  catalog: StudySearchCatalog,
): StudySearchGroup[] {
  const lessons = new Map(catalog.lessons.map((lesson) => [lesson.id, lesson]));
  const item = (
    kind: string,
    id: string,
    label: string,
    href: string,
    keywords: string[] = [],
    meta?: string,
  ): StudySearchItem => ({
    value: `${kind}:${id}`,
    label,
    href,
    keywords: [...new Set([label, ...keywords])],
    ...(meta && { meta }),
  });
  return [
    {
      heading: "Lecciones",
      items: catalog.lessons.map((lesson) =>
        item(
          "lesson",
          lesson.id,
          lesson.title,
          lesson.href,
          [],
          `${lesson.routeTitle} · ${lesson.position}`,
        ),
      ),
    },
    {
      heading: "Ejercicios",
      items: catalog.exercises.flatMap((exercise) => {
        const lesson = lessons.get(exercise.lessonId);
        return lesson?.exerciseIds.includes(exercise.id) &&
          exercise.manifestId &&
          exercise.href
          ? [
              item(
                "exercise",
                exercise.id,
                exercise.title,
                exercise.href,
                [lesson.title],
                lesson.title,
              ),
            ]
          : [];
      }),
    },
    {
      heading: "Rutas",
      items: [
        ...catalog.routes.map((route) => ({
          ...item("route", route.id, route.title, route.href),
          mark: route.mark,
        })),
        ...(catalog.subroutes ?? []).map((subroute) => ({
          ...item(
            "subroute",
            subroute.id,
            subroute.title,
            subroute.href,
            [subroute.routeTitle],
            subroute.routeTitle,
          ),
          mark: subroute.mark,
        })),
      ],
    },
    {
      heading: "Momentos",
      items: catalog.moments
        .filter((moment) => lessons.has(moment.lessonId))
        .map((moment) =>
          item(
            "moment",
            moment.id,
            `${moment.topicTitle} · ${moment.title}`,
            moment.href,
            [],
            lessons.get(moment.lessonId)!.routeTitle,
          ),
        ),
    },
  ].filter((group) => group.items.length > 0);
}
