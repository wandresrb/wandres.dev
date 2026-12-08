import type { TechId } from "@ui/solid/tech-icon";

export const AREAS = {
  base: "Matemática y algoritmos",
  lang: "Lenguajes",
  sys: "Sistemas",
  maq: "La máquina",
  estado: "Estado y arquitectura",
  gfx: "Interfaces y gráficos",
  plat: "Plataformas",
  taller: "Taller",
} as const;
export type AreaId = keyof typeof AREAS;

export const AREA_TONE: Record<AreaId, string> = {
  base: "var(--area-base)",
  lang: "var(--area-lang)",
  sys: "var(--area-sys)",
  maq: "var(--area-maq)",
  estado: "var(--area-estado)",
  gfx: "var(--area-gfx)",
  plat: "var(--area-plat)",
  taller: "var(--area-taller)",
};

export type RouteMarkId = { tech: TechId } | { lucide: string };

export const encodeMark = (mark: RouteMarkId) =>
  "tech" in mark ? `tech:${mark.tech}` : `lucide:${mark.lucide}`;
export function decodeMark(value: string | undefined): RouteMarkId | undefined {
  const [kind, name] = value?.split(":") ?? [];
  if (!name) return undefined;
  if (kind === "tech") return { tech: name as TechId };
  if (kind === "lucide") return { lucide: name };
  return undefined;
}

export type RouteStatus = "open" | "prep" | "plan";

export interface CatalogRoute {
  id: string;
  title: string;
  description: string;
  area: AreaId;
  mark: RouteMarkId;
  status: RouteStatus;
  lessons: number;
  hours: string;
  href?: string;
  subrutas?: string[];
}

export function trackHours(durations: (string | undefined)[]): string {
  let minutes = 0;
  for (const duration of durations) {
    const match = duration?.match(/^(\d+) min$/);
    if (!match) return "";
    minutes += Number(match[1]);
  }
  return durations.length ? `${Math.round(minutes / 60)} h` : "";
}
