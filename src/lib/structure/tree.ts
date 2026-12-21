import { getCollection, type CollectionEntry } from "astro:content";

const byPosition = <T extends { data: { position: number } }>(a: T, b: T) =>
  a.data.position - b.data.position;

export const structureHref = (id: string) => `/${id}`;

export interface LessonNode {
  id: string;
  href: string;
  entry: CollectionEntry<"lessons">;
}
export interface ModuleNode {
  id: string;
  entry: CollectionEntry<"modules">;
  lessons: LessonNode[];
}
export interface OfferingNode {
  id: string;
  entry: CollectionEntry<"offerings">;
  modules: ModuleNode[];
}
export interface RouteNode {
  id: string;
  href: string;
  entry: CollectionEntry<"routes">;
  offerings: OfferingNode[];
}

export async function structureTree(): Promise<RouteNode[]> {
  const [routes, offerings, modules, lessons] = await Promise.all([
    getCollection("routes"),
    getCollection("offerings"),
    getCollection("modules"),
    getCollection("lessons"),
  ]);
  return routes.sort(byPosition).map((route) => ({
    id: route.id,
    href: structureHref(route.id),
    entry: route,
    offerings: offerings
      .filter((o) => o.data.route === route.id)
      .sort(byPosition)
      .map((offering) => ({
        id: offering.id,
        entry: offering,
        modules: modules
          .filter((m) => m.data.offering === offering.id)
          .sort(byPosition)
          .map((module) => ({
            id: module.id,
            entry: module,
            lessons: lessons
              .filter((l) => l.data.module === module.id)
              .sort(byPosition)
              .map((lesson) => ({
                id: lesson.id,
                href: structureHref(lesson.id),
                entry: lesson,
              })),
          })),
      })),
  }));
}
