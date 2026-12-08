import { z } from "./zod";

export const conceptStateNameSchema = z.enum([
  "visto",
  "practicando",
  "dominado",
  "por_repasar",
]);
export const conceptLevelSchema = z.object({
  level: z.number().int().min(1),
  state: conceptStateNameSchema,
  passes: z.object({
    web: z.number().int().min(0),
    app: z.number().int().min(0),
    review: z.number().int().min(0),
  }),
  formsPassed: z.number().int().min(0),
  formsRequired: z.number().int().min(0),
  analyzed: z.boolean(),
  missingForms: z.array(z.string()),
  verification: z.object({
    serverVerified: z.number().int().min(0),
    serverEvaluated: z.number().int().min(0),
    clientReported: z.number().int().min(0),
  }),
  invalidated: z
    .object({
      reason: z.string().nullable(),
      version: z.string(),
      suggested: z
        .object({ problemId: z.string(), variant: z.string() })
        .nullable(),
    })
    .optional(),
});
export const conceptProgressSchema = z.object({
  conceptId: z.string(),
  sustainedLevel: z.number().int().min(1).nullable(),
  currentLevel: z.number().int().min(1).nullable(),
  levels: z.array(conceptLevelSchema),
  ruleVersion: z.number().int(),
});
export const conceptsProgressSchema = z.array(conceptProgressSchema);
export type ConceptProgress = z.infer<typeof conceptProgressSchema>;
