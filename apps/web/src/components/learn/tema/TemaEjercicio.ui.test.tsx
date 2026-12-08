/** @jsxImportSource @solidjs/web */
import { render } from "@solidjs/web";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { TemaEjercicio as Ejercicio } from "@lib/study/tema-model";
import TemaEjercicio from "./TemaEjercicio";
import { inlineParts } from "./CodigoEnLinea";

const { submitTemaExercise } = vi.hoisted(() => ({
  submitTemaExercise: vi.fn(),
}));
vi.mock("@lib/study/study-store", () => ({
  submitTemaExercise,
  studyStore: { message: () => "" },
}));
vi.mock("@lib/account", () => ({ useAccount: () => () => undefined }));

const feedback = { correct: "Bien", incorrect: "Revisa" };
const choices = [
  { id: "a", label: "Opción A" },
  { id: "b", label: "Opción B" },
];
const ejercicio = (id: string) =>
  ({
    id,
    lessonId: "lesson",
    kind: "single-choice",
    prompt: "Elige una",
    feedback,
    choices,
    answer: "a",
  }) as unknown as Ejercicio;

let host: HTMLDivElement;
let dispose: () => void;

const click = (text: string) =>
  [...host.querySelectorAll("button")]
    .find((b) => b.textContent === text)!
    .click();
const review = (call: number) => submitTemaExercise.mock.calls[call]![4];

beforeEach(() => {
  submitTemaExercise.mockReset();
  submitTemaExercise.mockResolvedValue({
    outcome: "failed",
    feedback: "Revisa",
  });
  host = document.createElement("div");
  document.body.append(host);
});
afterEach(() => {
  dispose();
  host.remove();
});

describe("inscripción en el repaso", () => {
  it("solo el primer envío de la isla inscribe la forma, aunque pruebe otro caso", async () => {
    dispose = render(
      () => (
        <TemaEjercicio
          tema={{ trackId: "track", lessonId: "lesson" }}
          position={1}
          ejercicios={[ejercicio("i1"), ejercicio("i2")]}
          forma={{ nombre: "Forma" }}
          enrolar
        />
      ),
      host,
    );
    host.querySelector<HTMLInputElement>('input[value="b"]')!.click();
    click("Comprobar");
    await vi.waitFor(() => expect(host.textContent).toContain("Todavía no"));
    click("Probar con otro caso");
    host.querySelector<HTMLInputElement>('input[value="b"]')!.click();
    click("Comprobar");
    await vi.waitFor(() => expect(submitTemaExercise).toHaveBeenCalledTimes(2));
    expect(review(0)).toEqual({ app: "web" });
    expect(review(1)).toBeUndefined();
  });
});

describe("code in an exercise", () => {
  it("shows inline code as code, in the prompt, the choices and the feedback", async () => {
    submitTemaExercise.mockResolvedValue({ outcome: "failed", feedback: "" });
    const conCodigo = {
      ...ejercicio("codigo"),
      prompt: "¿Qué hace `std::move`?\n\n```cpp\nauto b = std::move(a);\n```",
      choices: [
        { id: "a", label: "Convierte a `T&&`" },
        { id: "b", label: "Copia" },
      ],
    } as unknown as Ejercicio;
    dispose = render(
      () => (
        <TemaEjercicio
          tema={{ trackId: "t", lessonId: "lesson" }}
          position={1}
          ejercicios={[conCodigo]}
        />
      ),
      host,
    );
    expect(host.textContent).not.toContain("`");
    expect(
      [...host.querySelectorAll("code")].map((c) => c.textContent),
    ).toEqual(["std::move", "T&&"]);
    expect(host.querySelector("pre")?.textContent).toBe(
      "auto b = std::move(a);",
    );
  });

  it("leaves a lone backtick as text", () => {
    expect(inlineParts("una ` sola")).toEqual([
      { code: false, text: "una ` sola" },
    ]);
  });
});
