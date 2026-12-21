import { serializeStudySearchIndex } from "../study/search-index";
import type { StudySearchGroup } from "../study/search-model";
import { structureTree } from "./tree";

export async function structureSearchIndex() {
  const tree = await structureTree();
  const groups: StudySearchGroup[] = [
    {
      heading: "Rutas",
      items: tree.map((route) => ({
        value: `route:${route.id}`,
        label: route.entry.data.title,
        href: route.href,
        keywords: [route.entry.data.title],
      })),
    },
    {
      heading: "Lecciones",
      items: tree.flatMap((route) =>
        route.offerings.flatMap((offering) =>
          offering.modules.flatMap((module) =>
            module.lessons.map((lesson) => ({
              value: `lesson:${lesson.id}`,
              label: lesson.entry.data.title,
              href: lesson.href,
              meta: route.entry.data.title,
              keywords: [lesson.entry.data.title],
            })),
          ),
        ),
      ),
    },
  ].filter((group) => group.items.length > 0);
  return serializeStudySearchIndex(groups);
}
