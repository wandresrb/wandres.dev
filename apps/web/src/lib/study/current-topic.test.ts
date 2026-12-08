import { expect, test } from "bun:test";
import type { LearningPosition } from "@lib/contract/index";
import {
  currentTopic,
  currentTopicCatalog,
  type CurrentTopicCatalog,
} from "./current-topic";
import { studyTopicsOnDisk } from "./topics-on-disk";
const position = (
  values: Partial<LearningPosition> = {},
): LearningPosition => ({
  trackId: "rust",
  lessonId: "rust/n8-que-es-ownership",
  revision: "a".repeat(64),
  mode: "route",
  route: {
    journeyId: "principal",
    stepId: "rust/n8-que-es-ownership",
    position: "8.1",
  },
  href: "/study/rust/ownership/layers",
  title: "Stale saved title",
  updatedAt: "2026-10-16T10:00:00.000Z",
  ...values,
});
const catalog: CurrentTopicCatalog = {
  "rust/n8-que-es-ownership": {
    title: "Ownership",
    trackId: "rust",
    href: "/rust/ownership",
    moments: [{ title: "Capas", href: "/rust/ownership/layers" }],
  },
  "rust/another": {
    title: "Another lesson",
    trackId: "rust",
    href: "/rust/another",
    moments: [],
  },
};
test("selects latest position independently of array order and uses published labels", () => {
  const result = currentTopic(
    {
      positions: [
        position({
          lessonId: "rust/another",
          updatedAt: "2026-10-15T10:00:00.000Z",
        }),
        position(),
      ],
    },
    catalog,
  );
  expect(result).toMatchObject({
    status: "ready",
    title: "Ownership",
    moment: "Capas",
    href: "/rust/ownership/layers",
    relocated: false,
  });
  expect(result).not.toHaveProperty("done");
  expect(result).not.toHaveProperty("completed");
});
test("empty positions do not select a sample topic", () =>
  expect(currentTopic({ positions: [] }, catalog)).toEqual({
    status: "empty",
  }));
test("unknown newest lesson never silently substitutes an older available topic", () => {
  expect(
    currentTopic(
      {
        positions: [
          position(),
          position({
            lessonId: "removed",
            updatedAt: "2026-10-16T11:00:00.000Z",
          }),
        ],
      },
      catalog,
    ),
  ).toEqual({ status: "unavailable" });
  expect(
    currentTopic({ positions: [position({ lessonId: "constructor" })] }, {}),
  ).toEqual({ status: "unavailable" });
});
test("a mismatched track is unavailable", () =>
  expect(
    currentTopic({ positions: [position({ trackId: "neovim" })] }, catalog),
  ).toEqual({ status: "unavailable" }));
for (const href of [
  "/study-backup/rust/old-path",
  "/study/rust/ownership/missing",
  "/study/rust/ownership/../../sign-in",
]) {
  test(`saved address ${href} falls back only to the canonical published entry`, () => {
    expect(
      currentTopic({ positions: [position({ href })] }, catalog),
    ).toMatchObject({
      status: "ready",
      href: "/rust/ownership",
      relocated: true,
      moment: undefined,
    });
  });
}
test("catalog uses published topic/moment routes and keeps ordinary lessons", async () => {
  const topics = (await studyTopicsOnDisk()).map((p) => p.topic);
  const result = currentTopicCatalog(
    {
      "rust/n8-que-es-ownership": {
        title: "Old title",
        trackId: "rust",
        href: "/rust/ownership",
      },
      "rust/another": {
        title: "Another",
        trackId: "rust",
        href: "/rust/another",
      },
    },
    topics,
  );
  expect(result["rust/n8-que-es-ownership"]?.title).toBe(
    "Ownership: dueño, préstamo y movimiento",
  );
  expect(
    result["rust/n8-que-es-ownership"]?.moments.some(
      (m) => m.href === "/rust/ownership/layers",
    ),
  ).toBe(true);
  expect(result["rust/another"]?.moments).toEqual([]);
  expect(
    currentTopic(
      {
        positions: [
          position({ lessonId: "rust/another", href: "/study/rust/another" }),
        ],
      },
      result,
    ),
  ).toMatchObject({
    status: "ready",
    href: "/rust/another",
    relocated: false,
  });
});
