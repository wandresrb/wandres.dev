import type { TechId } from "@ui/solid/tech-icon";
import { AREAS, AREA_TONE, type CatalogRoute } from "../learn/routes";

export interface StudyRoute extends CatalogRoute {
  href: string;
  areaName: string;
  tone: string;
  brand: string;
  brandInk: string;
}

const BLACK = "color-mix(in oklab, var(--foreground) 72%, var(--card))";
const BRAND: Partial<Record<TechId, string>> = {
  rust: BLACK,
  neovim: "#57a143",
  c: "#a8b9cc",
  swift: "#f05138",
  lua: "#2c2d72",
  linux: BLACK,
  css: "#1572b6",
  three: BLACK,
  webgpu: "#005a9c",
  astro: "#bc52ee",
  solid: "#2c4f7c",
  ios: BLACK,
  cloudflare: "#f38020",
  tauri: "#24c8d8",
};
const GOLD = "#e3b94b";

function luminance(hex: string): number {
  const match = /^#([0-9a-f]{6})$/i.exec(hex);
  if (!match?.[1]) return 0;
  const value = parseInt(match[1], 16);
  const [r, g, b] = [value >> 16, (value >> 8) & 255, value & 255].map((c) => {
    const x = c / 255;
    return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * (r ?? 0) + 0.7152 * (g ?? 0) + 0.0722 * (b ?? 0);
}

export function brandColors(mark: CatalogRoute["mark"]) {
  const brand = ("tech" in mark && BRAND[mark.tech]) || GOLD;
  const ink =
    luminance(brand) > 0.35
      ? `color-mix(in oklab, ${brand} 55%, #1d1d1f)`
      : brand;
  return { brand, brandInk: ink };
}

export function routeLabel(
  route: Pick<StudyRoute, "title" | "description" | "areaName">,
  progress: { done: number; total: number } | undefined,
  account: boolean,
): string {
  const started = progress && progress.done > 0;
  return [
    `${route.title}.`,
    route.description,
    `${route.areaName}.`,
    started
      ? `${progress.done} de ${progress.total} lecciones.`
      : account
        ? "Sin empezar."
        : "",
  ]
    .filter(Boolean)
    .join(" ");
}

export const studyRoutes = (catalog: CatalogRoute[]): StudyRoute[] =>
  catalog.flatMap((route) =>
    route.status === "open" && route.href
      ? [
          {
            ...route,
            href: route.href,
            areaName: AREAS[route.area],
            tone: AREA_TONE[route.area],
            ...brandColors(route.mark),
          },
        ]
      : [],
  );
