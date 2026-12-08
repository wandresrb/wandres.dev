export type ExerciseVersion = {
  problemId: string;
  variants: {
    variant: string;
    conceptId: string;
    level: number;
    formId: string;
  }[];
  tarea: { id: string; grado: string } | null;
  invalidated?: { reason: string; since: string } | null;
};

export type Invalidation = {
  versionHash: string;
  problemId: string;
  part: string;
  partHash: string;
  reason: string;
  invalidatedAt: string;
};

export type Alternative = {
  problemId: string;
  version: string;
  variant: string;
  formId: string;
};

export interface ExerciseContent {
  version(hash: string): Promise<ExerciseVersion | null>;
  hasProblem(problemId: string): Promise<boolean>;
  invalidations(): Promise<Invalidation[]>;
  alternatives(conceptId: string, level: number): Promise<Alternative[]>;
}
