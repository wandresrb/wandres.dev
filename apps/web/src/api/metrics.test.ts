import { describe, expect, test } from "bun:test";
import type { ProgressEvent } from "./contract/index";
import { learningMetric } from "./metrics";

const revision = "a".repeat(64);
const base = {
  version: 2 as const,
  eventId: "11111111-1111-4111-8111-111111111111",
  deviceId: "device-secret-id",
  occurredAt: "2026-10-11T00:00:00.000Z",
  content: { trackId: "rust", lessonId: "rust/n8-move-semantics", revision },
  context: { journeyId: "principal", stepId: "paso-1", position: "1" },
};
const attemptId = "22222222-2222-4222-8222-222222222222";
const personal = [base.eventId, base.deviceId, attemptId, "user-1"];

const flat = (point: ReturnType<typeof learningMetric>) =>
  JSON.stringify(point);

describe("learningMetric", () => {
  test("records an evaluated activity without personal ids or the response", () => {
    const event = {
      ...base,
      kind: "activity.submitted",
      activityId: "rust/predice-move",
      attemptId,
      response: { choiceId: "b", note: "texto libre" },
    } as ProgressEvent;
    const point = learningMetric(event, { outcome: "passed" });
    expect(point?.blobs).toEqual([
      "activity.submitted",
      "rust",
      "rust/n8-move-semantics",
      "rust/predice-move",
      "passed",
      revision,
    ]);
    expect(point?.doubles).toEqual([1, 0]);
    for (const id of [...personal, "texto libre"])
      expect(flat(point)).not.toContain(id);
  });
  test("records exercise results with their runtime", () => {
    const event = {
      ...base,
      kind: "exercise.result_recorded",
      exerciseId: "ds-heap-rust",
      attemptId,
      outcome: "failed",
      runtimeMs: 840,
    } as ProgressEvent;
    const point = learningMetric(event);
    expect(point?.blobs?.[4]).toBe("failed");
    expect(point?.doubles).toEqual([0, 840]);
    for (const id of personal) expect(flat(point)).not.toContain(id);
  });
  test("does not measure position saves", () => {
    const event = {
      ...base,
      kind: "position.saved",
      position: {},
    } as unknown as ProgressEvent;
    expect(learningMetric(event)).toBeNull();
  });
});
