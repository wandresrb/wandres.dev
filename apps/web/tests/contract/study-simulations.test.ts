import { expect, test } from "bun:test";
import {
  replayOwnership,
  replayModal,
  replaySimulation,
  simulationOperations,
} from "../../src/api/contract/study-simulations";
import {
  studyTopicSchema,
  studyActivitySchema,
  evaluateStudyResponse,
} from "../../src/api/contract/study";

const roots = ["rust/topics/ownership", "neovim/topics/modelo-modal"];
for (const path of roots) {
  const root = new URL(`../../src/content/${path}/`, import.meta.url);
  const topic = studyTopicSchema.parse(
    await Bun.file(new URL("topic.json", root)).json(),
  );
  const activities = await Promise.all(
    topic.moments
      .filter((m) => m.activityId)
      .map(async (m) =>
        studyActivitySchema.parse(
          Bun.YAML.parse(
            await Bun.file(new URL(`activities/${m.id}.yaml`, root)).text(),
          ),
        ),
      ),
  );
  for (const a of activities)
    test(`${path}: grade ${a.kind} ${a.id}`, () => {
      const response =
        a.kind === "numeric"
          ? { values: a.answer }
          : a.kind === "single-choice"
            ? { choiceId: a.answer }
            : { choiceIds: a.answer };
      expect(evaluateStudyResponse(a, response)).toMatchObject({
        outcome: "passed",
      });
      expect(evaluateStudyResponse(a, { passed: true })).toEqual({
        error: "invalid_activity_response",
      });
      const wrong =
        a.kind === "numeric"
          ? {
              values: Object.fromEntries(
                Object.entries(a.answer).map(([k, v]) => [k, v + 1]),
              ),
            }
          : a.kind === "single-choice"
            ? { choiceId: a.choices.find((c) => c.id !== a.answer)!.id }
            : a.kind === "multiple-choice"
              ? {
                  choiceIds: [
                    ...a.answer,
                    a.choices.find((c) => !a.answer.includes(c.id))!.id,
                  ],
                }
              : { choiceIds: [...a.answer].reverse() };
      expect(evaluateStudyResponse(a, wrong)).toMatchObject({
        outcome: "failed",
      });
    });
}
test("ownership tracks permissions, transfers and exactly one destruction", () => {
  expect(replayOwnership(["borrow"])).toMatchObject({
    owner: "s",
    borrowed: true,
    alive: true,
    complete: false,
  });
  expect(replayOwnership(["borrow", "move"]).error).toBeDefined();
  expect(replayOwnership(["drop"]).error).toBeDefined();
  expect(replayOwnership(["borrow", "end-borrow", "move"])).toMatchObject({
    owner: "t",
    borrowed: false,
    moved: true,
    alive: true,
  });
  expect(replayOwnership(simulationOperations.ownership)).toMatchObject({
    owner: null,
    alive: false,
    complete: true,
  });
  expect(
    replayOwnership([...simulationOperations.ownership, "drop"]).error,
  ).toBeDefined();
});
test("modal transitions preserve buffer until insertion and restore Normal cursor", () => {
  expect(replayModal(["word"])).toMatchObject({
    buffer: "uno dos",
    cursor: 4,
    mode: "Normal",
  });
  expect(replayModal(["word", "insert"])).toMatchObject({
    buffer: "uno dos",
    cursor: 4,
    mode: "Insertar",
  });
  expect(replayModal(["word", "insert", "text"])).toMatchObject({
    buffer: "uno Xdos",
    cursor: 5,
    mode: "Insertar",
    complete: false,
  });
  expect(replayModal(simulationOperations.modal)).toMatchObject({
    buffer: "uno Xdos",
    cursor: 4,
    mode: "Normal",
    complete: true,
  });
  expect(replayModal(["text"]).error).toBeDefined();
  expect(replayModal(["escape"]).error).toBeDefined();
});
test("models reject foreign operations and never complete an empty sequence", () => {
  for (const model of ["ownership", "modal"] as const) {
    expect(replaySimulation(model, []).complete).toBe(false);
    expect(replaySimulation(model, ["unknown"]).error).toBeDefined();
  }
});

test("a simulation names its model, and unknown or foreign models are rejected", () => {
  const ops = simulationOperations.ownership;
  const raw: Record<string, unknown> = {
    id: "ejemplo/simulation/check",
    lessonId: "ejemplo/leccion",
    kind: "simulation",
    prompt: "Ordena los pasos.",
    feedback: { correct: "Sí.", incorrect: "No." },
    choices: ops.map((id) => ({ id, label: id })),
    answer: [...ops],
    states: ["inicio", ...ops],
  };
  expect(
    studyActivitySchema.safeParse({ ...raw, model: "ownership" }).success,
  ).toBe(true);
  expect(studyActivitySchema.safeParse(raw).success).toBe(false);
  expect(
    studyActivitySchema.safeParse({ ...raw, model: "unknown" }).success,
  ).toBe(false);
  expect(
    studyActivitySchema.safeParse({ ...raw, model: "modal" }).success,
  ).toBe(false);
});
