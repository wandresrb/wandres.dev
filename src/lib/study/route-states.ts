export type RouteLessonState = "done" | "current";

export interface RouteLessonInput {
  id: string;
  done: boolean;
}

export function routeStates(
  lessons: RouteLessonInput[],
  currentId: string | undefined,
): Record<string, RouteLessonState> {
  const states: Record<string, RouteLessonState> = {};
  for (const lesson of lessons) {
    if (lesson.done) states[lesson.id] = "done";
    else if (lesson.id === currentId) states[lesson.id] = "current";
  }
  return states;
}
