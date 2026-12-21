import type { Database } from "./env";
import type { ExerciseContent } from "./exercise-content";

export type ExerciseCheck =
  | "valid"
  | "exercise_not_found"
  | "artifact_revision_mismatch"
  | "version_not_found";

export async function resolveStudyExercise(
  db: Database,
  attempt: { exerciseId: string; artifactRevision: string },
  content?: ExerciseContent,
): Promise<ExerciseCheck> {
  if (content) {
    const version = await content.version(attempt.artifactRevision);
    if (version)
      return version.problemId === attempt.exerciseId
        ? "valid"
        : "artifact_revision_mismatch";
  }
  const root = await db
    .prepare(
      "SELECT 1 FROM exercise_root WHERE exercise_id = ?1 AND manifest_id = ?2 LIMIT 1",
    )
    .bind(attempt.exerciseId, attempt.artifactRevision)
    .first();
  if (root) return "valid";
  const known = await db
    .prepare("SELECT 1 FROM exercise_root WHERE exercise_id = ?1 LIMIT 1")
    .bind(attempt.exerciseId)
    .first();
  if (known) return "artifact_revision_mismatch";
  const problem = content
    ? await content.hasProblem(attempt.exerciseId)
    : false;
  return problem ? "version_not_found" : "exercise_not_found";
}

export async function validateStudyExercise(
  db: Database,
  event: { exerciseId: string; artifactRevision?: string },
  content?: ExerciseContent,
): Promise<ExerciseCheck> {
  if (!event.artifactRevision) return "artifact_revision_mismatch";
  return resolveStudyExercise(
    db,
    {
      exerciseId: event.exerciseId,
      artifactRevision: event.artifactRevision,
    },
    content,
  );
}
