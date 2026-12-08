import { expect, test } from "bun:test";
import { labIsomorph, type ReviewActivity } from "./review-catalog";

const entry = (id: string, form: string): ReviewActivity => ({
  title: id,
  href: "/x",
  activity: {
    id,
    lessonId: "t",
    kind: "single-choice",
    prompt: "p",
    choices: [
      { id: "a", label: "a" },
      { id: "b", label: "b" },
    ],
    answer: "a",
    feedback: { correct: "", incorrect: "" },
    mastery: {
      variant: id.split("-")[0]!,
      concepts: [{ concept: "heap-binario", form }],
    },
  },
});
const catalog = [
  entry("a1-i1", "juzgar-array"),
  entry("a1-i2", "juzgar-array"),
  entry("a2-i1", "juzgar-arbol-dibujado"),
];
const at = (activityId: string, firstAt: string) => ({ activityId, firstAt });

test("the review asks another isomorph of the same form, never the enrolled one", () => {
  const picked = labIsomorph(
    catalog[0]!,
    catalog,
    [at("a1-i1", "2026-11-20T00:00:00Z")],
    new Date("2026-11-21T00:00:00Z"),
  );
  expect(picked.activity.id).toBe("a1-i2");
});

test("without an isomorph left, it asks the item's own", () => {
  const picked = labIsomorph(
    catalog[0]!,
    catalog,
    [at("a1-i1", "2026-11-20T00:00:00Z"), at("a1-i2", "2026-11-20T00:00:00Z")],
    new Date("2026-11-21T00:00:00Z"),
  );
  expect(picked.activity.id).toBe("a1-i1");
});

test("an item outside the lab is left as it is", () => {
  const plain = { ...catalog[0]!, activity: { ...catalog[0]!.activity } };
  delete plain.activity.mastery;
  expect(labIsomorph(plain, catalog, [])).toBe(plain);
});
