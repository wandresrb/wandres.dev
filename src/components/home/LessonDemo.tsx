/** @jsxImportSource @solidjs/web */
import { createSignal, flush, For, onSettled, Show } from "solid-js";

type Gsap = (typeof import("gsap"))["gsap"];

const START = { len: 3, cap: 4 };
const LIMIT = 16;
const ANSWERS = [
  {
    id: "o1",
    label: "O(1)",
    right: false,
    text: "Casi: a veces un push copia todo el arreglo.",
  },
  {
    id: "on",
    label: "O(n)",
    right: false,
    text: "No: solo copia todo cuando el arreglo se llena.",
  },
  {
    id: "amortized",
    label: "O(1) amortizado",
    right: true,
    text: "Correcto: casi todos cuestan 1, y la copia ocasional se reparte entre todos.",
  },
] as const;

type AnswerId = (typeof ANSWERS)[number]["id"];

const reducedMotion = () =>
  matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function LessonDemo() {
  const [len, setLen] = createSignal(START.len);
  const [cap, setCap] = createSignal(START.cap);
  const [copies, setCopies] = createSignal(0);
  const [oldCap, setOldCap] = createSignal<number | null>(null);
  const [busy, setBusy] = createSignal(false);
  const [answer, setAnswer] = createSignal<AnswerId | null>(null);
  let array!: HTMLDivElement;
  let gsap: Gsap | undefined;

  onSettled(() => {
    void import("gsap").then((module) => {
      gsap = module.gsap;
    });
  });

  const cells = (block: "old" | "new") =>
    Array.from(
      array.querySelectorAll<HTMLElement>(`[data-block="${block}"] > i`),
    );

  const pop = (index: number) => {
    if (!gsap || reducedMotion()) return;
    const cell = cells("new")[index];
    if (cell)
      gsap.fromTo(
        cell,
        { scale: 0.7, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.3, ease: "power2.out" },
      );
  };

  const reset = () => {
    flush(() => {
      setLen(START.len);
      setCap(START.cap);
      setCopies(0);
    });
    if (gsap && !reducedMotion())
      gsap.from(cells("new"), {
        opacity: 0,
        y: 8,
        stagger: 0.03,
        duration: 0.3,
        ease: "power2.out",
      });
  };

  const grow = () => {
    const n = len();
    flush(() => {
      setOldCap(cap());
      setCap(cap() * 2);
      setCopies(copies() + n);
    });
    const finish = () => {
      flush(() => {
        setOldCap(null);
        setLen(n + 1);
        setBusy(false);
      });
      pop(n);
    };
    if (!gsap || reducedMotion()) return finish();
    setBusy(true);
    const from = cells("old");
    const to = cells("new");
    const copy = gsap.timeline({ onComplete: finish });
    copy.from(
      to.slice(n),
      { opacity: 0, duration: 0.25, ease: "power2.out" },
      0,
    );
    to.slice(0, n).forEach((cell, i) => {
      const a = from[i]!.getBoundingClientRect();
      const b = cell.getBoundingClientRect();
      copy.fromTo(
        cell,
        { x: a.left - b.left, y: a.top - b.top },
        { x: 0, y: 0, duration: 0.45, ease: "power2.inOut" },
        0.1 + i * 0.07,
      );
    });
    const old = array.querySelector('[data-block="old"]');
    if (old)
      copy.to(old, {
        opacity: 0,
        height: 0,
        marginBottom: -10,
        duration: 0.3,
        ease: "power2.inOut",
      });
  };

  const push = () => {
    if (busy()) return;
    if (len() >= LIMIT) return reset();
    if (len() < cap()) {
      const n = len();
      setLen(n + 1);
      return pop(n);
    }
    grow();
  };

  const chosen = () => ANSWERS.find((a) => a.id === answer());

  return (
    <>
      <div class="lesson-array" ref={array} data-lesson-enter>
        <Show when={oldCap()}>
          {(size) => (
            <div class="lesson-block" data-block="old" aria-hidden="true">
              <For each={Array.from({ length: size() })} keyed={false}>
                {(_, i) => <i data-filled>{i + 1}</i>}
              </For>
            </div>
          )}
        </Show>
        <div class="lesson-block" data-block="new" aria-hidden="true">
          <For each={Array.from({ length: cap() })} keyed={false}>
            {(_, i) => (
              <i
                data-filled={i < len() || undefined}
                data-scene-free={i >= len() || undefined}
              >
                {i < len() ? i + 1 : ""}
              </i>
            )}
          </For>
        </div>
      </div>
      <div class="lesson-control" data-lesson-enter>
        <button
          type="button"
          class="lesson-push focus-ring"
          onClick={push}
          disabled={busy()}
        >
          {len() >= LIMIT ? "reiniciar" : `push(${len() + 1})`}
        </button>
        <span class="home-meta" aria-live="polite">
          len {len()} · cap {cap()} · copias {copies()}
        </span>
      </div>
      <div class="lesson-question" data-lesson-enter>
        <span class="lesson-q">¿Cuánto cuesta un push, en promedio?</span>
        <div class="lesson-options" role="group" aria-label="Respuestas">
          <For each={ANSWERS}>
            {(option) => (
              <button
                type="button"
                class="focus-ring"
                aria-pressed={answer() === option.id ? "true" : "false"}
                data-wrong={!option.right || undefined}
                onClick={() => setAnswer(option.id)}
              >
                {option.label}
              </button>
            )}
          </For>
        </div>
        <span
          class="lesson-feedback"
          data-right={chosen()?.right || undefined}
          aria-live="polite"
        >
          {chosen()?.text}
        </span>
      </div>
    </>
  );
}
