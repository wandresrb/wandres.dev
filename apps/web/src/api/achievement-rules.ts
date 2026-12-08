import { z } from "zod";
export const awardIds = [
  "first-proof",
  "first-exercise",
  "practice-10",
  "bridge",
  "streak-3",
  "streak-7",
  "streak-30",
  "weeks-4",
  "review-10",
  "return",
] as const;
export type AwardId = (typeof awardIds)[number];
export const timezoneSchema = z
  .string()
  .max(100)
  .refine((zone) => {
    try {
      new Intl.DateTimeFormat("en", { timeZone: zone });
      return zone === "UTC" || zone.includes("/");
    } catch {
      return false;
    }
  }, "Zona IANA inválida");
export const grantSchema = z.object({
  id: z.enum(awardIds),
  ruleVersion: z.literal(1),
  scope: z.literal("global"),
  earnedAt: z.iso.datetime(),
  evidenceRefs: z.array(z.string()).min(1),
});
export const achievementsSchema = z.object({
  version: z.literal(1),
  grants: z.array(grantSchema),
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
    zone: timezoneSchema.nullable(),
    pendingZone: timezoneSchema.nullable(),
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
export type Grant = z.infer<typeof grantSchema>;
export type AcceptedEvidence = {
  eventId: string;
  lessonId: string;
  ref: string;
  kind: "proof" | "exercise" | "review";
  acceptedAt: string;
};
export function civilDay(at: Date, zone: string) {
  const parts = new Intl.DateTimeFormat("en", {
    timeZone: zone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(at);
  return ["year", "month", "day"]
    .map((k) => parts.find((p) => p.type === k)!.value)
    .join("-");
}
export const shiftDay = (day: string, amount: number) =>
  new Date(Date.parse(day + "T12:00:00Z") + amount * 86400000)
    .toISOString()
    .slice(0, 10);
export function weekStart(day: string) {
  const weekday = new Date(day + "T12:00:00Z").getUTCDay();
  return shiftDay(day, -((weekday + 6) % 7));
}
export function nextCivilDay(at: Date, zone: string) {
  const day = civilDay(at, zone);
  let lo = at.getTime(),
    hi = lo + 27 * 3600000;
  while (hi - lo > 1) {
    const mid = Math.floor((hi + lo) / 2);
    if (civilDay(new Date(mid), zone) === day) lo = mid;
    else hi = mid;
  }
  return new Date(hi).toISOString();
}
function streakTimeline(days: readonly string[], today: string) {
  const active = new Set(days.filter((d) => d <= today));
  let current = 0,
    longest = 0;
  const rests = new Set<string>();
  const counts = new Map<string, number>();
  const first = [...active].sort()[0];
  if (first)
    for (let day = first; day <= today; day = shiftDay(day, 1)) {
      if (active.has(day)) {
        current++;
        counts.set(day, current);
        longest = Math.max(longest, current);
      } else if (day !== today && current > 0) {
        const week = weekStart(day);
        if (!rests.has(week)) rests.add(week);
        else current = 0;
      }
    }
  return {
    current,
    longest,
    restAvailable: !rests.has(weekStart(today)),
    counts,
  };
}
export function streak(days: readonly string[], today: string) {
  const { counts: _counts, ...state } = streakTimeline(days, today);
  return state;
}
export function learningAwards(rows: readonly AcceptedEvidence[]) {
  const sorted = [...rows]
    .filter((r) => r.kind !== "review")
    .sort(
      (a, b) =>
        a.acceptedAt.localeCompare(b.acceptedAt) ||
        a.eventId.localeCompare(b.eventId),
    );
  const proofs = new Map<string, AcceptedEvidence>(),
    exercises = new Map<string, AcceptedEvidence>();
  for (const row of sorted) {
    const map = row.kind === "proof" ? proofs : exercises;
    if (!map.has(row.ref)) map.set(row.ref, row);
  }
  const grants: Grant[] = [];
  const grant = (id: AwardId, evidence: AcceptedEvidence[]) => {
    if (evidence.length)
      grants.push({
        id,
        ruleVersion: 1,
        scope: "global",
        earnedAt: evidence.at(-1)!.acceptedAt,
        evidenceRefs: evidence.map((e) => e.eventId),
      });
  };
  if (proofs.size) grant("first-proof", [[...proofs.values()][0]!]);
  if (exercises.size) grant("first-exercise", [[...exercises.values()][0]!]);
  if (exercises.size >= 10)
    grant("practice-10", [...exercises.values()].slice(0, 10));
  const seenProof = new Map<string, AcceptedEvidence>(),
    seenExercise = new Map<string, AcceptedEvidence>();
  for (const row of sorted) {
    const own = row.kind === "proof" ? seenProof : seenExercise,
      other = row.kind === "proof" ? seenExercise : seenProof;
    if (!own.has(row.lessonId)) own.set(row.lessonId, row);
    const paired = other.get(row.lessonId);
    if (paired) {
      grant("bridge", [paired, row]);
      break;
    }
  }
  return {
    grants,
    sources: [...proofs.values(), ...exercises.values()],
    progress: {
      "first-proof": Math.min(1, proofs.size),
      "first-exercise": Math.min(1, exercises.size),
      "practice-10": Math.min(10, exercises.size),
      bridge: grants.some((g) => g.id === "bridge") ? 1 : 0,
    },
  };
}
export function constancyAwards(
  rows: readonly {
    date: string;
    acceptedAt: string;
    eventId: string;
    kind: string;
    ref: string;
  }[],
  today: string,
) {
  const sorted = [...rows]
    .filter((r) => r.date <= today)
    .sort(
      (a, b) =>
        a.date.localeCompare(b.date) ||
        a.acceptedAt.localeCompare(b.acceptedAt),
    );
  const daily = new Map<string, typeof sorted>();
  for (const row of sorted)
    daily.set(row.date, [...(daily.get(row.date) ?? []), row]);
  const days = [...daily.keys()];
  const timeline = streakTimeline(days, today);
  const grants: Grant[] = [];
  const byEvent = new Map(sorted.map((row) => [row.eventId, row]));
  const give = (id: AwardId, row: (typeof sorted)[number], refs: string[]) => {
    if (!grants.some((g) => g.id === id))
      grants.push({
        id,
        ruleVersion: 1,
        scope: "global",
        earnedAt: refs.reduce((at, ref) => {
          const accepted = byEvent.get(ref)?.acceptedAt;
          return accepted && accepted > at ? accepted : at;
        }, row.acceptedAt),
        evidenceRefs: refs,
      });
  };
  const weeks = new Map<string, string[]>();
  const reviewed = new Map<string, (typeof sorted)[number]>();
  for (let i = 0; i < days.length; i++) {
    const date = days[i]!,
      row = daily.get(date)![0]!;
    const current = timeline.counts.get(date)!;
    for (const threshold of [3, 7, 30] as const)
      if (
        current >= threshold &&
        !grants.some((g) => g.id === `streak-${threshold}`)
      )
        give(
          `streak-${threshold}`,
          row,
          days
            .slice(i + 1 - current, i + 1)
            .map((d) => daily.get(d)![0]!.eventId),
        );
    if (i > 0 && days[i - 1]! <= shiftDay(date, -8))
      give("return", row, [daily.get(days[i - 1]!)![0]!.eventId, row.eventId]);
    const week = weekStart(date);
    weeks.set(week, [...(weeks.get(week) ?? []), date]);
    if (
      [0, 1, 2, 3].every(
        (n) => (weeks.get(shiftDay(week, -7 * n))?.length ?? 0) >= 3,
      )
    )
      give(
        "weeks-4",
        row,
        [0, 1, 2, 3].flatMap((n) =>
          weeks
            .get(shiftDay(week, -7 * n))!
            .slice(0, 3)
            .map((d) => daily.get(d)![0]!.eventId),
        ),
      );
    for (const review of daily.get(date)!.filter((r) => r.kind === "review")) {
      if (!reviewed.has(review.ref)) reviewed.set(review.ref, review);
      if (reviewed.size >= 10 && !grants.some((g) => g.id === "review-10"))
        give(
          "review-10",
          review,
          [...reviewed.values()].slice(0, 10).map((r) => r.eventId),
        );
    }
  }
  return {
    grants,
    days: days.map((date) => ({ date, count: daily.get(date)!.length })),
    ...streak(days, today),
    progress: {
      "streak-3": Math.min(3, streak(days, today).current),
      "streak-7": Math.min(7, streak(days, today).current),
      "streak-30": Math.min(30, streak(days, today).current),
      "review-10": Math.min(10, reviewed.size),
    },
  };
}
