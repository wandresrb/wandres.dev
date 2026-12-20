import { readdir } from "node:fs/promises";
import { resolve } from "node:path";
import { getCollection } from "astro:content";
import {
  AREAS,
  trackHours,
  type AreaId,
  type CatalogRoute,
  type RouteStatus,
} from "../../components/learn/routes";
import { courseHref, studyCourses } from "./courses";
import { studyGraph } from "./graph";
import { temasListados } from "./tema-model";
import { studyTemas } from "./temas";
import { subrutasDe } from "./subrutas";

const contentRoot = resolve(process.cwd(), "src/content");

async function lessonFiles(trackId: string) {
  const files = await readdir(resolve(contentRoot, trackId));
  return files.filter((f) => f.endsWith(".mdx") && !f.startsWith("_")).length;
}

const STATUS_ORDER: RouteStatus[] = ["open", "prep", "plan"];
const AREA_ORDER = Object.keys(AREAS) as AreaId[];

async function generateStudyCatalog(): Promise<CatalogRoute[]> {
  const [tracks, planned, graph, temas] = await Promise.all([
    getCollection("studyTracks"),
    getCollection("plannedRoutes"),
    studyGraph(),
    studyTemas(),
  ]);
  const routes: CatalogRoute[] = [];
  for (const { id, data } of tracks) {
    const course = studyCourses.find((c) => c.trackId === id);
    const published = graph.tracks.find((t) => t.id === id);
    const listados = temasListados(temas, id);
    const durations = listados.length
      ? listados.map((t) => t.tema.duration)
      : (published?.lessons.map((l) => l.entry.data.duration) ?? []);
    routes.push({
      id,
      title: data.title,
      description: data.description,
      area: data.area,
      mark: data.mark,
      status: course ? "open" : "prep",
      lessons:
        listados.length ||
        (published ? published.lessons.length : await lessonFiles(id)),
      hours: trackHours(durations),
      subrutas: subrutasDe(id).map((s) => s.titulo),
      ...(course && { href: courseHref(course) }),
    });
  }
  for (const { id, data } of planned) {
    if (routes.some((route) => route.id === id))
      throw new Error(`Ruta planeada que ya tiene contenido: ${id}`);
    routes.push({
      ...data,
      description: "",
      status: "plan",
      lessons: 0,
      hours: "",
    });
  }
  return routes.sort(
    (a, b) =>
      STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status) ||
      AREA_ORDER.indexOf(a.area) - AREA_ORDER.indexOf(b.area) ||
      a.title.localeCompare(b.title, "es"),
  );
}

let built: Promise<CatalogRoute[]> | undefined;
export function studyCatalog(): Promise<CatalogRoute[]> {
  return import.meta.env.PROD
    ? (built ??= generateStudyCatalog())
    : generateStudyCatalog();
}

export async function catalogRoute(id: string) {
  const route = (await studyCatalog()).find((r) => r.id === id);
  if (!route) throw new Error(`Ruta fuera del catálogo: ${id}`);
  return route;
}
