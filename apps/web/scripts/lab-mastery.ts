import type { StudyActivity } from "../src/api/contract/study";
import type { ResolvedMastery } from "../src/api/lab-grading";
import { buildConceptCatalog } from "./concept-catalog";

export type LabRoute = {
  ruta: string;
  pasadas?: { tema: string; concepto: string; nivel: number }[];
};

export type { ResolvedMastery };

export function resolveMastery(
  route: LabRoute,
  tema: string,
  prefix: string,
  activities: StudyActivity[],
  forms: Record<
    string,
    Record<string, { id: string }[]>
  > = buildConceptCatalog().forms,
): Record<string, ResolvedMastery> {
  const resolved: Record<string, ResolvedMastery> = {};
  for (const activity of activities) {
    if (!activity.mastery) continue;
    const targets = activity.mastery.concepts.map(({ concept, form }) => {
      const passes = (route.pasadas ?? []).filter(
        (pass) => pass.tema === tema && pass.concepto === concept,
      );
      if (passes.length !== 1)
        throw new Error(
          `${activity.id}: el concepto ${concept} necesita una sola pasada en el tema ${tema} (hay ${passes.length})`,
        );
      const level = passes[0]!.nivel;
      if (!forms[concept]?.[String(level)]?.some((f) => f.id === form))
        throw new Error(
          `${activity.id}: la forma ${form} no está en ${concept} nivel ${level} del catálogo`,
        );
      return { conceptId: concept, level, formId: form };
    });
    resolved[activity.id] = {
      routeId: route.ruta,
      topicId: tema,
      variantId: `${prefix}${activity.mastery.variant}`,
      targets,
    };
  }
  return resolved;
}
