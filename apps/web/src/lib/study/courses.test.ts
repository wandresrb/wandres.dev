import { describe, expect, test } from "bun:test";
import {
  lessonHref,
  validateLessonPaths,
  courseHref,
  courseForTrack,
  topicHref,
  momentHref,
  studyCourses,
  validateCourses,
  coursePatterns,
  currentHref,
  reservedSlugs,
} from "./courses";
import { assembleStudyTopics } from "./topic-model";
import { studyTopicsOnDisk, topicSourcesOnDisk } from "./topics-on-disk";

describe("Published study routes", () => {
  test("preserves canonical hierarchy and keeps unlisted courses unpublished", () => {
    expect(studyCourses.map(courseHref).slice(0, 4)).toEqual([
      "/datastructures",
      "/algoritmos",
      "/rust",
      "/neovim",
    ]);
    expect(courseForTrack("kernel").slug).toBe("kernel");
    expect(() => courseForTrack("matematica-discreta")).toThrow("no publicado");
    expect(
      coursePatterns.lessons.some((p) => p.includes("matematica-discreta")),
    ).toBe(false);
    const topic = { trackId: "rust", slug: "ownership" };
    expect(topicHref(topic)).toBe("/rust/ownership");
    expect(momentHref(topic, "layers")).toBe("/rust/ownership/layers");
  });
  test("accepts a future course without a new page and rejects collisions", () => {
    const future = {
      trackId: "matematica-discreta",
      slug: "matematica-discreta",
      lessons: "[^_]*.mdx",
    };
    expect(validateCourses([...studyCourses, future])).toHaveLength(
      studyCourses.length + 1,
    );
    expect(courseHref(future)).toBe("/matematica-discreta");
    for (const slug of [...reservedSlugs, "../escape", "rust"]) {
      expect(() =>
        validateCourses([...studyCourses, { ...future, slug }]),
      ).toThrow();
    }
    expect(() =>
      validateCourses([...studyCourses, { ...future, trackId: "rust" }]),
    ).toThrow();
  });
  test("discovers only registered courses and retains stable topic IDs", async () => {
    const loaded = await studyTopicsOnDisk();
    const ids = loaded.map((p) => p.topic.id);
    for (const id of ["rust/topics/ownership", "neovim/topics/modelo-modal"])
      expect(ids).toContain(id);
    expect(ids.indexOf("neovim/topics/modelo-modal")).toBeGreaterThan(
      ids.indexOf("rust/topics/ownership"),
    );
    expect(loaded.some((p) => p.topic.trackId === "swift")).toBe(false);
    expect(
      coursePatterns.topics.some((p) => p.includes("matematica-discreta")),
    ).toBe(false);
  });
  test("assembles several topics for a new course and validates their ownership", async () => {
    const course = { trackId: "example", slug: "example", lessons: "*.mdx" };
    const source = await topicSourcesOnDisk(undefined, [
      courseForTrack("rust"),
    ]);
    const from = "rust/topics/ownership";
    const own = (id: string) => id.startsWith(`${from}/`);
    const copy = (slug: string) => {
      const path = `${course.trackId}/topics/${slug}`;
      const rename = (text: string) =>
        text
          .replaceAll(from, path)
          .replaceAll("rust/n8-que-es-ownership", `example/${slug}`)
          .replaceAll('"rust"', `"${course.trackId}"`);
      const original = source.topics.find((t) => t.id === from)!.topic;
      const topic = JSON.parse(rename(JSON.stringify(original)));
      topic.slug = slug;
      return {
        topic: { id: path, topic },
        activities: source.activities
          .filter((a) => own(a.id))
          .map(({ id, activity }) => {
            const momentId = id.split("/").at(-1)!;
            const moment = topic.moments.find(
              (m: { id: string }) => m.id === momentId,
            );
            return {
              id: rename(id),
              activity: {
                ...activity,
                id: moment?.activityId ?? activity.id,
                lessonId: topic.lessonId,
              },
            };
          }),
        momentIds: source.momentIds.filter(own).map(rename),
      };
    };
    const first = copy("first");
    const second = copy("second");
    const assemble = (topics = [first.topic, second.topic]) =>
      assembleStudyTopics(
        topics,
        [...first.activities, ...second.activities],
        [...first.momentIds, ...second.momentIds],
        [course],
      );
    const topics = assemble();
    expect(topics.map((p) => p.topic.slug)).toEqual(["first", "second"]);
    expect(topics.every((p) => p.topic.moments.length === 14)).toBe(true);
    const foreign = {
      ...first.topic,
      topic: { ...first.topic.topic, trackId: "other" },
    };
    expect(() => assemble([foreign, second.topic])).toThrow("no pertenece");
  });
});

describe("Addresses saved before courses moved to the root", () => {
  test.each([
    ["/study/rust/n8-move-semantics", "/rust/n8-move-semantics"],
    ["/study/datastructures/heap/cost", "/datastructures/heap/cost"],
    ["/study/rust", "/rust"],
    [
      "/study-backup/rust/lecciones/n8-move-semantics",
      "/rust/n8-move-semantics",
    ],
    [
      "/study-backup/estructuras-datos/recorridos/principal/heap",
      "/datastructures/heap",
    ],
    ["/study-backup/conceptos/ownership", "/study"],
    ["/study/matematica-discreta/n1-x", "/study"],
    ["/rust/n8-move-semantics", "/rust/n8-move-semantics"],
  ])("%s → %s", (saved, current) => expect(currentHref(saved)).toBe(current));
});

describe("Readable lesson addresses", () => {
  test("generates canonical addresses across courses and nested content", () => {
    expect(lessonHref("rust", "n11-errores-comunes-strings")).toBe(
      "/rust/n11-errores-comunes-strings",
    );
    expect(lessonHref("neovim", "n1-modelo-modal")).toBe(
      "/neovim/n1-modelo-modal",
    );
    expect(lessonHref("estructuras-datos", "unit/topic")).toBe(
      "/datastructures/unit/topic",
    );
    expect(() => lessonHref("rust", "../escape")).toThrow();
  });
  test("rejects collisions between a topic and a legacy lesson alias", () => {
    const adapted = {
      href: "/datastructures/heap",
      slug: "heap",
      track: { id: "estructuras-datos" },
      lesson: { slug: "n1-heap" },
    };
    expect(() => validateLessonPaths([adapted])).not.toThrow();
    expect(() =>
      validateLessonPaths([
        adapted,
        {
          ...adapted,
          href: "/datastructures/n1-heap",
          slug: "n1-heap",
        },
      ]),
    ).toThrow("duplicadas");
  });
});
