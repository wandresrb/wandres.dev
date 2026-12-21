import type {
  Alternative,
  ExerciseContent,
  ExerciseVersion,
  Invalidation,
} from "./exercise-content";

export type CatalogoEjercicios = {
  invalidaciones: Invalidation[];
  problemas: string[];
  versiones: Record<
    string,
    {
      invalidada?: { reason: string; since: string };
      problema: string;
      tarea?: { grado: string; id: string };
      variantes: {
        concepto: string;
        forma: string;
        nivel: number;
        variante: string;
      }[];
    }
  >;
  vigentes: Record<string, string>;
};

const PROBLEM_ID = /^[a-z0-9][a-z0-9-]{0,63}$/;
const HASH = /^[a-f0-9]{64}$/;
const CONCEPT_ID = /^[a-z0-9][a-z0-9-]{0,63}$/;

const orden = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);

export function createExerciseContent(
  catalogo: CatalogoEjercicios,
): ExerciseContent {
  const problemas = new Set(catalogo.problemas);
  return {
    async version(hash) {
      if (!HASH.test(hash)) return null;
      const v = Object.hasOwn(catalogo.versiones, hash)
        ? catalogo.versiones[hash]!
        : undefined;
      if (!v) return null;
      return {
        problemId: v.problema,
        variants: [...v.variantes]
          .sort((a, b) => orden(a.concepto, b.concepto))
          .map((x) => ({
            variant: x.variante,
            conceptId: x.concepto,
            level: x.nivel,
            formId: x.forma,
          })),
        tarea: v.tarea ? { id: v.tarea.id, grado: v.tarea.grado } : null,
        invalidated: v.invalidada ?? null,
      } satisfies ExerciseVersion;
    },
    async hasProblem(problemId) {
      return PROBLEM_ID.test(problemId) && problemas.has(problemId);
    },
    async invalidations() {
      return catalogo.invalidaciones.map((i) => ({ ...i }));
    },
    async alternatives(conceptId, level) {
      if (!CONCEPT_ID.test(conceptId) || !Number.isInteger(level)) return [];
      const out: Alternative[] = [];
      for (const [problemId, version] of Object.entries(catalogo.vigentes)) {
        const v = catalogo.versiones[version];
        if (!v || v.invalidada) continue;
        for (const x of v.variantes)
          if (x.concepto === conceptId && x.nivel === level)
            out.push({
              problemId,
              version,
              variant: x.variante,
              formId: x.forma,
            });
      }
      return out.sort(
        (a, b) =>
          orden(a.problemId, b.problemId) || orden(a.variant, b.variant),
      );
    },
  };
}
