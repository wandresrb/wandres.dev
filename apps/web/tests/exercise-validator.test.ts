import { expect, test } from "bun:test";
import type { Database } from "../src/api/env";
import {
  resolveStudyExercise,
  validateStudyExercise,
} from "../src/api/exercise-validator";

import { fakeExercises } from "./support/exercise-content";

const version = "a".repeat(64);
const dsIds = ["ds-sequence-rust", "ds-sequence-cpp"];
const manifest = (id: string) => (id === dsIds[0] ? "1" : "2").repeat(64);

const roots = dsIds.map((id) => ({
  exercise_id: id,
  manifest_id: manifest(id),
  content_revision: "a".repeat(64),
}));
const db = {
  prepare: (sql: string) => ({
    bind: (...values: unknown[]) => {
      const rows = roots.filter(
        (r) =>
          r.exercise_id === values[0] &&
          (!sql.includes("manifest_id = ?2") || r.manifest_id === values[1]),
      );
      return {
        first: async () => rows[0] ?? null,
        all: async () => ({ results: rows }),
      };
    },
  }),
} as unknown as Database;

test("both languages are known by their registered manifest, with no lesson", async () => {
  for (const exerciseId of dsIds)
    expect(
      await resolveStudyExercise(db, {
        exerciseId,
        artifactRevision: manifest(exerciseId),
      }),
    ).toBe("valid");
});

test("rejects an unregistered manifest and an unknown exercise", async () => {
  expect(
    await resolveStudyExercise(db, {
      exerciseId: dsIds[0]!,
      artifactRevision: "0".repeat(64),
    }),
  ).toBe("artifact_revision_mismatch");
  expect(
    await resolveStudyExercise(db, {
      exerciseId: "no-existe",
      artifactRevision: "0".repeat(64),
    }),
  ).toBe("exercise_not_found");
});

test("an event without a manifest is a mismatch", async () => {
  expect(await validateStudyExercise(db, { exerciseId: dsIds[0]! })).toBe(
    "artifact_revision_mismatch",
  );
});

test("resolveStudyExercise decide la versión publicada, el desajuste y la versión que falta", async () => {
  const content = fakeExercises(
    { [version]: { problemId: "heap-a", variants: [], tarea: null } },
    ["heap-b"],
  );
  const check = (exerciseId: string, artifactRevision: string) =>
    resolveStudyExercise(db, { exerciseId, artifactRevision }, content);
  expect(await check("heap-a", version)).toBe("valid");
  expect(await check("heap-b", version)).toBe("artifact_revision_mismatch");
  expect(await check("heap-b", "9".repeat(64))).toBe("version_not_found");
  expect(await check("no-existe", "9".repeat(64))).toBe("exercise_not_found");
});
