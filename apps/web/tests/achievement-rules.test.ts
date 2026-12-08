import { describe, expect, test } from "bun:test";
import {
  civilDay,
  nextCivilDay,
  streak,
  shiftDay,
  weekStart,
  learningAwards,
  constancyAwards,
  timezoneSchema,
  type AcceptedEvidence,
} from "../src/api/achievement-rules";
const source = (
  ref: string,
  kind: AcceptedEvidence["kind"] = "proof",
  day = "2026-10-12",
  lessonId = "rust/ownership",
): AcceptedEvidence => ({
  ref,
  kind,
  lessonId,
  eventId: `${ref}:${day}`,
  acceptedAt: `${day}T15:00:00.000Z`,
});
const days = (start: string, count: number) =>
  Array.from({ length: count }, (_, i) => shiftDay(start, i));
const activity = (date: string, kind = "proof", ref = date) => ({
  date,
  kind,
  ref,
  eventId: `${kind}:${ref}:${date}`,
  acceptedAt: date + "T15:00:00.000Z",
});
describe("Constancy calendar", () => {
  test("uses IANA civil days and DST boundaries", () => {
    expect(civilDay(new Date("2026-10-13T01:00:00Z"), "America/Bogota")).toBe(
      "2026-10-12",
    );
    expect(
      nextCivilDay(new Date("2026-03-08T05:00:00Z"), "America/New_York"),
    ).toBe("2026-03-09T04:00:00.000Z");
    expect(
      nextCivilDay(new Date("2026-11-01T04:00:00Z"), "America/New_York"),
    ).toBe("2026-11-02T05:00:00.000Z");
    expect(timezoneSchema.safeParse("../wrong").success).toBe(false);
    expect(weekStart("2026-10-18")).toBe("2026-10-12");
  });
  test("one rest preserves the count, never adds an active day", () => {
    expect(streak(["2026-10-12", "2026-10-14"], "2026-10-14")).toEqual({
      current: 2,
      longest: 2,
      restAvailable: false,
    });
    expect(streak(["2026-10-12"], "2026-10-13").current).toBe(1);
    expect(streak(["2026-10-12"], "2026-10-14").current).toBe(1);
    expect(streak(["2026-10-12"], "2026-10-15").current).toBe(0);
  });
  test("the second missing day cuts the chain without resetting the week's rest budget", () => {
    const result = streak(["2026-10-12", "2026-10-16"], "2026-10-18");
    expect(result.current).toBe(0);
    expect(result.longest).toBe(1);
    expect(result.restAvailable).toBe(false);
  });
  test("Sunday and Monday can use rests from different weeks", () => {
    expect(streak(["2026-10-17", "2026-10-20"], "2026-10-20")).toEqual({
      current: 2,
      longest: 2,
      restAvailable: false,
    });
  });
  test("deduplicates activity dates and ignores future dates", () => {
    expect(
      streak(["2026-10-12", "2026-10-12", "2026-10-20"], "2026-10-12").current,
    ).toBe(1);
  });
});
describe("Permanent awards", () => {
  test("counts distinct exercises, pairs the same lesson and uses the first evidence", () => {
    const rows = [
      source("p"),
      ...Array.from({ length: 10 }, (_, i) => source(`ex${i}`, "exercise")),
      source("ex0", "exercise", "2026-10-13"),
    ];
    const result = learningAwards(rows);
    expect(result.grants.map((g) => g.id)).toEqual([
      "first-proof",
      "first-exercise",
      "practice-10",
      "bridge",
    ]);
    expect(
      result.grants.find((g) => g.id === "practice-10")!.evidenceRefs,
    ).toHaveLength(10);
    expect(result.sources).toHaveLength(11);
    expect(
      learningAwards([
        source("p"),
        source("e", "exercise", "2026-10-12", "other/lesson"),
      ]).grants.some((g) => g.id === "bridge"),
    ).toBe(false);
  });
  test("awards 3/7/30 active days and retains the achievement after a broken chain", () => {
    const rows = days("2026-09-01", 30).map((d) => activity(d));
    expect(constancyAwards(rows, "2026-10-10").grants.map((g) => g.id)).toEqual(
      expect.arrayContaining(["streak-3", "streak-7", "streak-30", "weeks-4"]),
    );
    expect(constancyAwards(rows, "2026-10-10").current).toBe(0);
    expect(
      constancyAwards(
        [activity("2026-10-12"), activity("2026-10-14")],
        "2026-10-14",
      ).grants.some((g) => g.id === "streak-3"),
    ).toBe(false);
  });
  test("four weeks with three days need no daily streak", () => {
    const dates = Array.from({ length: 4 }, (_, w) =>
      [0, 2, 4].map((n) => shiftDay("2026-09-07", w * 7 + n)),
    ).flat();
    const result = constancyAwards(
      dates.map((d) => activity(d)),
      dates.at(-1)!,
    );
    expect(
      result.grants.find((g) => g.id === "weeks-4")!.evidenceRefs,
    ).toHaveLength(12);
    expect(result.longest).toBeLessThan(7);
  });
  test("return requires seven complete empty days, and review counts distinct items", () => {
    expect(
      constancyAwards(
        [activity("2026-10-01"), activity("2026-10-08")],
        "2026-10-08",
      ).grants.some((g) => g.id === "return"),
    ).toBe(false);
    const rows = [
      activity("2026-10-01"),
      ...Array.from({ length: 10 }, (_, i) =>
        activity("2026-10-09", "review", `item${i}`),
      ),
    ];
    const result = constancyAwards(rows, "2026-10-09");
    expect(result.grants.map((g) => g.id)).toEqual(
      expect.arrayContaining(["return", "review-10"]),
    );
    expect(
      constancyAwards(
        [...rows.slice(0, 9), activity("2026-10-10", "review", "item0")],
        "2026-10-10",
      ).progress["review-10"],
    ).toBe(8);
  });
});

test("an award cannot predate its supporting evidence after a zone change", () => {
  const rows = [
    { ...activity("2026-10-11"), acceptedAt: "2026-10-14T15:00:00.000Z" },
    activity("2026-10-12"),
    activity("2026-10-13"),
  ];
  expect(
    constancyAwards(rows, "2026-10-14").grants.find((g) => g.id === "streak-3")!
      .earnedAt,
  ).toBe("2026-10-14T15:00:00.000Z");
});
