/** @jsxImportSource @solidjs/web */
import { render } from "@solidjs/web";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { StudyActivity, StudyTopic } from "@lib/contract/study";
import StudyMomentActivity from "./StudyMomentActivity";

const { submitStudy } = vi.hoisted(() => ({ submitStudy: vi.fn() }));
vi.mock("../../lib/study/study-store", () => ({
  submitStudy,
  studyStore: { message: () => "", events: () => [] },
}));
vi.mock("../../lib/account", () => ({ useAccount: () => () => undefined }));

const feedback = { correct: "Bien", incorrect: "Revisa" };
const choices = [
  { id: "a", label: "Opción A" },
  { id: "b", label: "Opción B" },
  { id: "c", label: "Opción C" },
];
const single = {
  id: "act-single",
  lessonId: "lesson",
  kind: "single-choice",
  prompt: "Elige una",
  feedback,
  choices,
  answer: "a",
} as StudyActivity;
const multiple = {
  id: "act-multiple",
  lessonId: "lesson",
  kind: "multiple-choice",
  prompt: "Elige varias",
  feedback,
  choices,
  answer: ["a", "b"],
} as StudyActivity;
const topic = {
  id: "topic-de-prueba",
  trackId: "track",
  lessonId: "lesson",
  moments: [],
} as unknown as StudyTopic;

const failed = { outcome: "failed", feedback: "Revisa" };
let host: HTMLDivElement;
let dispose: () => void;

function mount(activity: StudyActivity, serverEvaluated = false) {
  dispose = render(
    () => (
      <StudyMomentActivity
        topic={topic}
        momentId="layers"
        activity={activity}
        next="/siguiente"
        serverEvaluated={serverEvaluated}
      />
    ),
    host,
  );
}
const input = (id: string) =>
  host.querySelector<HTMLInputElement>(`input[value="${id}"]`)!;
const markSilently = (id: string) => {
  input(id).checked = true;
};
const check = async () => {
  const before = submitStudy.mock.calls.length;
  host
    .querySelectorAll("button")
    .forEach((b) => b.textContent === "Comprobar" && b.click());
  await vi.waitFor(() => {
    expect(submitStudy.mock.calls.length).toBe(before + 1);
    expect(host.querySelector("button")!.disabled).toBe(false);
  });
};
const lastResponse = () => submitStudy.mock.lastCall![2];

beforeEach(() => {
  submitStudy.mockReset();
  submitStudy.mockResolvedValue(failed);
  host = document.createElement("div");
  document.body.append(host);
});
afterEach(() => {
  dispose();
  host.remove();
});

describe("single-choice", () => {
  it("envía la opción marcada sin que haya disparado change", async () => {
    mount(single);
    markSilently("b");
    await check();
    expect(lastResponse()).toEqual({ choiceId: "b" });
  });

  it("control: un clic normal se envía", async () => {
    mount(single);
    input("c").click();
    await check();
    expect(lastResponse()).toEqual({ choiceId: "c" });
  });

  it("reintento: el segundo envío lleva la opción nueva", async () => {
    mount(single);
    input("a").click();
    await check();
    input("b").click();
    await check();
    expect(submitStudy.mock.calls.map((c) => c[2])).toEqual([
      { choiceId: "a" },
      { choiceId: "b" },
    ]);
  });

  it("el DOM no se desmarca después de comprobar", async () => {
    mount(single);
    markSilently("b");
    await check();
    expect(input("b").checked).toBe(true);
    await check();
    expect(submitStudy.mock.calls.map((c) => c[2])).toEqual([
      { choiceId: "b" },
      { choiceId: "b" },
    ]);
  });

  it("cambiar después: A sin change y un clic en B envía B", async () => {
    mount(single);
    markSilently("a");
    input("b").click();
    await check();
    expect(lastResponse()).toEqual({ choiceId: "b" });
  });

  it("envío fallido: la selección sigue y el reintento envía lo mismo", async () => {
    mount(single);
    markSilently("c");
    submitStudy.mockRejectedValueOnce(new Error("red"));
    await check();
    expect(input("c").checked).toBe(true);
    await check();
    expect(submitStudy.mock.calls.map((c) => c[2])).toEqual([
      { choiceId: "c" },
      { choiceId: "c" },
    ]);
  });

  it("sin nada marcado pide completar la respuesta", async () => {
    submitStudy.mockResolvedValue({ error: "invalid_activity_response" });
    mount(single);
    await check();
    expect(host.textContent).toContain(
      "Completa la respuesta antes de comprobarla.",
    );
  });
});

describe("tema laboratorio", () => {
  it("pide el resultado al servidor y muestra su feedback", async () => {
    submitStudy.mockResolvedValue({
      outcome: "passed",
      feedback: "Lo calificó el servidor",
    });
    mount(single, true);
    input("a").click();
    await check();
    expect(submitStudy.mock.lastCall![4]).toEqual({ serverEvaluated: true });
    expect(host.textContent).toContain("Lo calificó el servidor");
    expect(host.textContent).toContain("Continuar");
  });

  it("sin respuesta del servidor: mensaje claro, selección intacta y reintento con lo mismo", async () => {
    submitStudy.mockResolvedValueOnce({
      error: "not_graded",
      message: "No pudimos comprobar tu respuesta: el servidor no respondió.",
    });
    mount(single, true);
    input("b").click();
    await check();
    expect(host.textContent).toContain("el servidor no respondió");
    expect(host.textContent).not.toContain("Continuar");
    expect(input("b").checked).toBe(true);
    await check();
    expect(submitStudy.mock.calls.map((c) => c[2])).toEqual([
      { choiceId: "b" },
      { choiceId: "b" },
    ]);
  });

  it("fuera del laboratorio no pide calificación al servidor", async () => {
    mount(single);
    input("a").click();
    await check();
    expect(submitStudy.mock.lastCall![4]).toEqual({ serverEvaluated: false });
  });
});

describe("recorrido narrado", () => {
  function mountWalkthrough(walkthroughTopic: StudyTopic) {
    dispose = render(
      () => (
        <StudyMomentActivity
          topic={walkthroughTopic}
          momentId="walkthrough"
          next="/siguiente"
        />
      ),
      host,
    );
  }

  it("sin observaciones remite a la página en vez de contar 0", () => {
    mountWalkthrough(topic);
    expect(host.textContent).not.toContain("0 observaciones");
    expect(host.textContent).toContain("Lee el recorrido de esta página");
  });

  it("con observaciones cuenta los pasos", () => {
    mountWalkthrough({
      ...topic,
      id: "rust/topics/ownership",
    } as StudyTopic);
    expect(host.textContent).toContain("Recorre las 5 observaciones");
    expect(host.textContent).toContain("Paso 1 de 5");
  });
});

describe("multiple-choice", () => {
  it("envía las casillas marcadas sin que haya disparado change", async () => {
    mount(multiple);
    markSilently("a");
    markSilently("c");
    await check();
    expect(lastResponse()).toEqual({ choiceIds: ["a", "c"] });
  });

  it("una casilla marcada y luego desmarcada no se envía", async () => {
    mount(multiple);
    input("a").click();
    input("b").click();
    input("a").click();
    await check();
    expect(lastResponse()).toEqual({ choiceIds: ["b"] });
  });
});
