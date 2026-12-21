import {
  createExerciseContent,
  type CatalogoEjercicios,
} from "./catalog-content";
import generated from "./exercise-catalog.generated.json";

export const exerciseContent = createExerciseContent(
  generated as CatalogoEjercicios,
);
