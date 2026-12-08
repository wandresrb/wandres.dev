import type { Database } from "./env";
import { syncAchievements } from "./achievements";

export { progressSnapshot } from "./learning";
export { topicsProgress } from "./study-topics";
export { reviewDue } from "./review";
export { completedExercises, exerciseResults } from "./exercise-progress";
export { labAttempts, type LabAttempt } from "./concept-evidence";
export { conceptStates } from "./mastery-store";

export async function achievements(db: Database, userId: string) {
  const response = await syncAchievements(db, userId);
  if (!response.ok) throw new Error(`achievements: ${response.status}`);
  return response.json() as Promise<unknown>;
}
