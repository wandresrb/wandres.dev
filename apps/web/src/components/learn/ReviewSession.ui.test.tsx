/** @jsxImportSource @solidjs/web */
import { render } from "@solidjs/web";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ReviewDue, ReviewItemState } from "@lib/contract/index";
import type { StudyActivity } from "@lib/contract/study";
import type { ReviewActivity } from "../../lib/study/review-catalog";
import ReviewSession from "./ReviewSession";

const { submitReview } = vi.hoisted(() => ({ submitReview: vi.fn() }));
vi.mock("../../lib/study/study-store", () => ({
  submitReview,
  studyStore: {
    message: () => "",
    events: () => [],
    resolvePending: vi.fn(),
  },
}));
vi.mock("../../lib/account", () => ({ publishAccount: () => {} }));
vi.mock("../../lib/study/device", () => ({ studyDeviceId: () => "device" }));
vi.mock("../../lib/api/resources", () => ({
  reviewQueue: { seed: () => {} },
  useApi: () => ({ data: () => undefined, status: () => "ready" }),
  reloadApi: vi.fn(),
}));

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
const single2 = {
  ...single,
  id: "act-single-2",
  prompt: "Elige otra",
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

const catalog: ReviewActivity[] = [single, single2, multiple].map((a) => ({
  activity: a,
  href: `/${a.id}`,
  title: a.id,
}));
const item = (n: number, ref: string): ReviewItemState =>
  ({
    itemId: `item-${n}`,
    itemKind: "comprehension",
    app: "web",
    ref,
    state: "review",
    due: "2026-01-01T00:00:00.000Z",
    reps: 1,
    lapses: 0,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  }) as any;
const queueOf = (...items: ReviewItemState[]): ReviewDue => ({
  at: "2026-01-02T00:00:00.000Z",
  due: items,
  upcoming: [],
});

let host: HTMLDivElement;
let dispose: () => void;

function mount(queue: ReviewDue) {
  dispose = render(
    () => (
      <ReviewSession
        catalog={catalog}
        queue={queue}
        userId="u1"
        attempts={[]}
      />
    ),
    host,
  );
}
const input = (letter: string) =>
  [...host.querySelectorAll("label")]
    .find((l) => l.textContent?.includes(`Opción ${letter}`))!
    .querySelector("input")!;
const inputs = () => [
  ...host.querySelectorAll<HTMLInputElement>("fieldset input"),
];
const markSilently = (label: string) => {
  const el = [...host.querySelectorAll("label")].find((l) =>
    l.textContent?.includes(label),
  )!;
  el.querySelector("input")!.checked = true;
};
const button = (text: string) =>
  [...host.querySelectorAll("button")].find((b) => b.textContent === text)!;
const check = async () => {
  const before = submitReview.mock.calls.length;
  button("Comprobar").click();
  await vi.waitFor(() => {
    const done = submitReview.mock.calls.length === before + 1;
    const refused = host.textContent?.includes("Completa la respuesta");
    expect(done || refused).toBe(true);
  });
};
const lastRating = () => submitReview.mock.lastCall![0].rating;

beforeEach(() => {
  submitReview.mockReset();
  submitReview.mockResolvedValue({});
  host = document.createElement("div");
  document.body.append(host);
});
afterEach(() => {
  dispose();
  host.remove();
});

describe("opción marcada antes de hidratar", () => {
  it("single-choice: envía la opción marcada sin change (correcta)", async () => {
    mount(queueOf(item(1, "act-single")));
    markSilently("Opción A");
    await check();
    expect(host.textContent).not.toContain("Completa la respuesta");
    expect(submitReview).toHaveBeenCalledTimes(1);
    expect(lastRating()).toBe("good");
  });

  it("single-choice: envía la opción marcada sin change (incorrecta)", async () => {
    mount(queueOf(item(1, "act-single")));
    markSilently("Opción B");
    await check();
    expect(submitReview).toHaveBeenCalledTimes(1);
    expect(lastRating()).toBe("again");
  });

  it("control: un clic normal se envía", async () => {
    mount(queueOf(item(1, "act-single")));
    input("A").click();
    await check();
    expect(submitReview).toHaveBeenCalledTimes(1);
    expect(lastRating()).toBe("good");
  });

  it("multiple-choice: envía las casillas marcadas sin change", async () => {
    mount(queueOf(item(1, "act-multiple")));
    markSilently("Opción A");
    markSilently("Opción B");
    await check();
    expect(submitReview).toHaveBeenCalledTimes(1);
    expect(lastRating()).toBe("good");
  });

  it("cambiar después: A sin change y un clic en B envía B", async () => {
    mount(queueOf(item(1, "act-single")));
    markSilently("Opción A");
    input("B").click();
    await check();
    expect(lastRating()).toBe("again");
  });

  it("cada ítem es su propio grupo de radios (name por ítem)", () => {
    mount(queueOf(item(1, "act-single"), item(2, "act-single-2")));
    const names = new Set(inputs().map((i) => i.name));
    expect(names).toEqual(new Set(["review-answer-item-1"]));
  });
});
