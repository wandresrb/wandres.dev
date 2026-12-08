import { beforeEach, describe, expect, it, vi } from "vitest";
import type { StudyActivity, StudyTopic } from "@lib/contract/study";

const { apiSend, accountId } = vi.hoisted(() => ({
  apiSend: vi.fn(),
  accountId: { value: "user-1" as string | undefined },
}));
vi.mock("../../lib/api/client", () => ({ apiSend }));
vi.mock("../../lib/api/resources", () => ({ reloadApi: () => {} }));
vi.mock("../../lib/account", () => ({
  publishedAccount: () => accountId.value,
  useAccount: () => () => accountId.value,
}));

import { submitStudy } from "../../lib/study/study-store";

const activity = {
  id: "estructuras-datos/temas/heap/a1-i1",
  lessonId: "lesson",
  kind: "single-choice",
  prompt: "Elige",
  feedback: { correct: "Bien", incorrect: "Revisa" },
  choices: [
    { id: "a", label: "A" },
    { id: "b", label: "B" },
  ],
  answer: "a",
} as StudyActivity;
const topic = {
  id: "estructuras-datos/temas/heap",
  trackId: "estructuras-datos",
  lessonId: "lesson",
  moments: [{ id: "layers", activityId: activity.id }],
} as unknown as StudyTopic;

const answer = (body: unknown, status = 201) =>
  Promise.resolve(new Response(JSON.stringify(body), { status }));
const sentEvent = () => apiSend.mock.lastCall![1].events[0];

beforeEach(() => {
  apiSend.mockReset();
  accountId.value = "user-1";
});

describe("tema laboratorio (calificado por el servidor)", () => {
  it("muestra el resultado y el feedback del servidor y no manda outcome", async () => {
    apiSend.mockImplementation((_path, body) =>
      answer({
        results: [
          {
            eventId: body.events[0].eventId,
            status: "accepted",
            evaluation: {
              outcome: "failed",
              feedback: "Feedback del servidor",
            },
          },
        ],
      }),
    );
    const result = await submitStudy(
      topic,
      activity,
      { choiceId: "a" },
      undefined,
      { serverEvaluated: true },
    );
    expect(result).toEqual({
      outcome: "failed",
      feedback: "Feedback del servidor",
    });
    expect(sentEvent().response).toEqual({ choiceId: "a" });
    expect("outcome" in sentEvent()).toBe(false);
  });

  it("sin respuesta del servidor: mensaje claro y nada calificado en local", async () => {
    apiSend.mockRejectedValue(new Error("red"));
    const result = await submitStudy(
      topic,
      activity,
      { choiceId: "a" },
      undefined,
      { serverEvaluated: true },
    );
    expect(result).toMatchObject({ error: "not_graded" });
    expect("message" in result && result.message).toContain(
      "el servidor no respondió",
    );
  });

  it("sin cuenta no hay quien califique: no llama a la API", async () => {
    accountId.value = undefined;
    const result = await submitStudy(
      topic,
      activity,
      { choiceId: "a" },
      undefined,
      { serverEvaluated: true },
    );
    expect(result).toMatchObject({ error: "not_graded" });
    expect(apiSend).not.toHaveBeenCalled();
  });
});

describe("los demás temas", () => {
  it("la página califica y manda el outcome", async () => {
    apiSend.mockImplementation((_path, body) =>
      answer({
        results: [{ eventId: body.events[0].eventId, status: "accepted" }],
      }),
    );
    const result = await submitStudy(topic, activity, { choiceId: "b" });
    expect(result).toEqual({ outcome: "failed", feedback: "Revisa" });
    expect(sentEvent().outcome).toBe("failed");
  });
});
