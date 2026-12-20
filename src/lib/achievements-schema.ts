import { z } from "zod";

z.config({ jitless: true });

export const achievementsSchema = z.object({
  version: z.literal(1),
  grants: z.array(
    z.object({
      id: z.string(),
      ruleVersion: z.literal(1),
      scope: z.literal("global"),
      earnedAt: z.iso.datetime(),
      evidenceRefs: z.array(z.string()).min(1),
    }),
  ),
  evidence: z.array(
    z.object({
      eventId: z.string(),
      lessonId: z.string(),
      ref: z.string(),
      kind: z.enum(["proof", "exercise", "review"]),
      acceptedAt: z.iso.datetime(),
    }),
  ),
  progress: z.record(z.string(), z.number().int().nonnegative()),
  constancy: z.object({
    zone: z.string().nullable(),
    pendingZone: z.string().nullable(),
    effectiveAt: z.iso.datetime().nullable(),
    today: z.string(),
    refreshAt: z.iso.datetime(),
    current: z.number().int().nonnegative(),
    longest: z.number().int().nonnegative(),
    restAvailable: z.boolean(),
    days: z.array(
      z.object({ date: z.string(), count: z.number().int().positive() }),
    ),
  }),
});
export type Achievements = z.infer<typeof achievementsSchema>;
