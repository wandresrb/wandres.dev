import { esCifra } from "@lib/caracteres";
export interface VueltaMap {
  problems: string[];
  concepts: Record<string, string>;
}

export type Vuelta =
  | { kind: "redirect"; href: string }
  | { kind: "unknown-problem" }
  | { kind: "unknown-concept" };

export interface VueltaPage {
  slug: string;
  lessonId: string;
  href: string;
  topic?: {
    href: string;
    moments: readonly string[];
    vuelveA?: Readonly<Record<string, string>>;
  };
}
export interface VueltaTema {
  slug: string;
  href: string;
  secciones: readonly { id: string; etapa: string; concepto: string }[];
}
export interface Pasada {
  tema: string;
  concepto: string;
}

function esLeccionDe(lessonId: string, tema: string) {
  const sufijo = `-${tema}`;
  if (!lessonId.endsWith(sufijo)) return false;
  const antes = lessonId.slice(0, -sufijo.length);
  const n = antes.lastIndexOf("/n");
  const cifras = antes.slice(n + 2);
  return n >= 0 && cifras !== "" && [...cifras].every(esCifra);
}

function pageOf(pages: readonly VueltaPage[], tema: string) {
  return pages.find((p) => p.slug === tema || esLeccionDe(p.lessonId, tema));
}

export function buildVueltaMap(
  pasadas: readonly Pasada[],
  pages: readonly VueltaPage[],
  problems: readonly string[],
  temas: readonly VueltaTema[] = [],
): VueltaMap {
  for (const page of pages) {
    const { topic } = page;
    for (const [concepto, moment] of Object.entries(topic?.vuelveA ?? {})) {
      if (!topic!.moments.includes(moment))
        throw new Error(
          `vuelve-a.json de ${page.slug}: «${concepto}» apunta al momento «${moment}», que no existe`,
        );
      if (
        pasadas.some(
          (p) =>
            p.concepto === concepto && temas.some((t) => t.slug === p.tema),
        )
      )
        continue;
      if (
        !pasadas.some(
          (p) => p.concepto === concepto && pageOf(pages, p.tema) === page,
        )
      )
        throw new Error(
          `vuelve-a.json de ${page.slug}: «${concepto}» no es un concepto de este tema`,
        );
    }
  }
  const concepts: Record<string, string> = {};
  for (const { tema, concepto } of pasadas) {
    if (concepts[concepto]) continue;
    const v3 = temas.find((t) => t.slug === tema);
    if (v3) {
      const seccion = v3.secciones.find(
        (s) => s.etapa === "teoria" && s.concepto === concepto,
      );
      if (!seccion)
        throw new Error(
          `el tema ${v3.slug} no tiene una sección de teoría para «${concepto}»`,
        );
      concepts[concepto] = `${v3.href}#${seccion.id}`;
      continue;
    }
    const page = pageOf(pages, tema);
    if (!page) continue;
    const moment = page.topic?.vuelveA?.[concepto];
    concepts[concepto] = moment ? `${page.topic!.href}/${moment}` : page.href;
  }
  return { problems: [...problems].sort(), concepts };
}

export function resolveVuelta(
  map: VueltaMap,
  problema: string | null,
  concepto: string | null,
): Vuelta {
  if (!problema || !map.problems.includes(problema))
    return { kind: "unknown-problem" };
  const href =
    concepto && Object.hasOwn(map.concepts, concepto)
      ? map.concepts[concepto]
      : undefined;
  return typeof href === "string" && href.startsWith("/")
    ? { kind: "redirect", href }
    : { kind: "unknown-concept" };
}
