import type {
  Alternative,
  ExerciseContent,
  ExerciseVersion,
  Invalidation,
} from "../../src/api/exercise-content";

export function fakeExercises(
  versions: Record<string, ExerciseVersion>,
  problems: string[] = [],
  extras: {
    invalidations?: Invalidation[];
    alternatives?: Record<string, Alternative[]>;
  } = {},
): ExerciseContent {
  const known = new Set([
    ...problems,
    ...Object.values(versions).map((v) => v.problemId),
  ]);
  return {
    version: async (hash) => versions[hash] ?? null,
    hasProblem: async (problemId) => known.has(problemId),
    invalidations: async () => extras.invalidations ?? [],
    alternatives: async (conceptId, level) =>
      extras.alternatives?.[`${conceptId}/${level}`] ?? [],
  };
}
