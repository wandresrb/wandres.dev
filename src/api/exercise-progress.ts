import type { Database } from "./env";

export interface ExerciseResult {
  exerciseId: string;
  passed: boolean;
}

export async function exerciseResults(
  db: Database,
  userId: string,
): Promise<ExerciseResult[]> {
  const { results } = await db
    .prepare(
      `SELECT json_extract(payload, '$.exerciseId') AS exercise_id,
              MAX(json_extract(payload, '$.outcome') = 'passed') AS passed
         FROM study_progress_event
        WHERE user_id = ?1
          AND kind = 'exercise.result_recorded'
          AND json_extract(payload, '$.outcome') IN ('passed', 'failed')
        GROUP BY exercise_id
        ORDER BY exercise_id`,
    )
    .bind(userId)
    .all<{ exercise_id: string | null; passed: number }>();
  return results.flatMap((row) =>
    row.exercise_id
      ? [{ exerciseId: row.exercise_id, passed: row.passed === 1 }]
      : [],
  );
}

export async function completedExercises(
  db: Database,
  userId: string,
): Promise<string[]> {
  return (await exerciseResults(db, userId))
    .filter((r) => r.passed)
    .map((r) => r.exerciseId);
}
