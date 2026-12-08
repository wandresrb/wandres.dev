/** @jsxImportSource @solidjs/web */
import { topicExperience } from "../../lib/study/topic-experiences";
import { For, Show } from "solid-js";
import { createSignal } from "@lib/reactivo";
import { useAccount } from "../../lib/account";
import type { StudyTopic, StudyActivity } from "@lib/contract/study";
import { studyStore, submitStudy } from "../../lib/study/study-store";
export default function StudyMomentActivity(props: {
  topic: StudyTopic;
  momentId: string;
  activity?: StudyActivity | undefined;
  next: string;
  serverEvaluated?: boolean;
}) {
  const account = useAccount();
  const [chosen, setChosen] = createSignal<string[]>([]),
    [values, setValues] = createSignal<Record<string, number>>({}),
    [feedback, setFeedback] = createSignal(""),
    [busy, setBusy] = createSignal(false),
    [step, setStep] = createSignal(0);
  const experience = topicExperience(props.topic.id);
  const narrative = experience?.narrative ?? [];

  const [note, setNote] = createSignal("");
  const [explored, setExplored] = createSignal(false);
  const a = () => props.activity;
  let fieldset: HTMLFieldSetElement | undefined;
  async function submit() {
    if (busy()) return;
    setBusy(true);
    try {
      const activity = a();
      if (!activity) return;
      const picked = Array.from(
        fieldset?.querySelectorAll<HTMLInputElement>("input:checked") ?? [],
        (input) => input.value,
      );
      const response =
        activity.kind === "numeric"
          ? { values: values() }
          : activity.kind === "single-choice"
            ? { choiceId: picked[0] }
            : activity.kind === "multiple-choice"
              ? { choiceIds: picked }
              : { choiceIds: chosen() };
      const result = await submitStudy(
        props.topic,
        activity,
        response,
        undefined,
        { serverEvaluated: props.serverEvaluated === true },
      );
      setExplored(!("error" in result) && result.outcome === "passed");
      setFeedback(
        !("error" in result)
          ? result.feedback
          : result.error === "not_graded"
            ? result.message
            : "Completa la respuesta antes de comprobarla.",
      );
    } catch {
      setFeedback("No pudimos guardar. Reintenta antes de salir.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section
      class="flex flex-col gap-4 rounded-xl border border-border bg-card p-5"
      aria-label="Actividad del momento"
    >
      <Show
        when={a()}
        fallback={
          <>
            <p class="type-body-sm">
              {props.momentId === "walkthrough"
                ? narrative.length > 0
                  ? `Recorre las ${narrative.length} observaciones del ejemplo. Al pasar al siguiente momento, este cuenta como leído.`
                  : "Lee el recorrido de esta página. Al pasar al siguiente momento, este cuenta como leído."
                : (experience?.reflection ??
                  "Escribe tu predicción. Esta reflexión no se califica.")}
            </p>
            <Show when={props.momentId === "phenomenon"}>
              <label class="flex flex-col gap-2">
                Tu reflexión (solo mientras esta página esté abierta)
                <textarea
                  class="min-h-24 rounded-md border border-input bg-background p-3"
                  value={note()}
                  onInput={(e) => setNote(e.currentTarget.value)}
                />
              </label>
            </Show>
            <Show
              when={props.momentId === "walkthrough" && narrative.length > 0}
            >
              <p role="status">
                Paso {step() + 1} de {narrative.length}: {narrative[step()]}
              </p>
              <Show when={experience}>
                <div
                  class="rounded-lg bg-muted p-3"
                  aria-label="Estado del recorrido"
                >
                  <For
                    each={experience!.describe(
                      experience!.operations.slice(0, step()),
                    )}
                  >
                    {(line) => <p>{line}</p>}
                  </For>
                </div>
              </Show>
              <button
                class="min-h-11 underline focus-ring"
                disabled={step() === narrative.length - 1}
                onClick={() => setStep((n) => n + 1)}
              >
                Siguiente observación
              </button>
            </Show>
          </>
        }
      >
        {(activity) => (
          <fieldset ref={fieldset} class="flex flex-col gap-3">
            <legend class="mb-3 type-label">{activity().prompt}</legend>
            <Show
              when={activity().kind === "numeric"}
              fallback={
                <>
                  <Show
                    when={
                      activity().kind === "ordering" ||
                      activity().kind === "simulation"
                    }
                  >
                    <p class="type-caption">
                      Selecciona las operaciones en orden. Puedes reiniciar la
                      secuencia.
                    </p>
                    <Show when={activity().kind === "simulation" && experience}>
                      <div role="status" class="rounded-lg bg-muted p-3">
                        <For each={experience!.describe(chosen())}>
                          {(line) => <p>{line}</p>}
                        </For>
                      </div>
                    </Show>
                    <ol class="list-decimal pl-5">
                      <For each={chosen()}>
                        {(id) => (
                          <li>
                            {
                              (
                                activity() as Exclude<
                                  StudyActivity,
                                  { kind: "numeric" }
                                >
                              ).choices.find((c) => c.id === id)?.label
                            }
                          </li>
                        )}
                      </For>
                    </ol>
                    <button
                      class="min-h-11 self-start underline focus-ring"
                      onClick={() => setChosen([])}
                    >
                      Reiniciar secuencia
                    </button>
                  </Show>
                  <For
                    each={
                      (
                        activity() as Exclude<
                          StudyActivity,
                          { kind: "numeric" }
                        >
                      ).choices
                    }
                  >
                    {(c) => (
                      <Show
                        when={
                          activity().kind === "single-choice" ||
                          activity().kind === "multiple-choice"
                        }
                        fallback={
                          <button
                            class="min-h-11 rounded-lg border border-input p-3 text-left focus-ring disabled:opacity-50"
                            disabled={chosen().includes(c.id)}
                            onClick={() => setChosen((v) => [...v, c.id])}
                          >
                            {c.label}
                          </button>
                        }
                      >
                        <label class="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border border-input p-3">
                          <input
                            type={
                              activity().kind === "single-choice"
                                ? "radio"
                                : "checkbox"
                            }
                            name={activity().id}
                            value={c.id}
                          />
                          {c.label}
                        </label>
                      </Show>
                    )}
                  </For>
                </>
              }
            >
              <For
                each={
                  (activity() as Extract<StudyActivity, { kind: "numeric" }>)
                    .fields
                }
              >
                {(f) => (
                  <label class="flex flex-col gap-2">
                    {f.label}
                    <input
                      class="min-h-11 rounded-md border border-input bg-background px-3"
                      type="number"
                      step="1"
                      onInput={(e) =>
                        setValues((v) => ({
                          ...v,
                          [f.id]:
                            e.currentTarget.value === ""
                              ? NaN
                              : Number(e.currentTarget.value),
                        }))
                      }
                    />
                  </label>
                )}
              </For>
            </Show>
          </fieldset>
        )}
      </Show>
      <Show when={a()}>
        <button
          disabled={busy()}
          class="min-h-11 self-start rounded-full bg-foreground px-5 py-3 font-semibold text-background disabled:opacity-50 focus-ring"
          onClick={() => void submit()}
        >
          {busy() ? "Guardando…" : "Comprobar"}
        </button>
      </Show>
      <p role="status" class="type-body-sm">
        {feedback()}
      </p>
      <Show when={account()}>
        <p class="type-caption" role="status">
          {studyStore.message()}
        </p>
      </Show>
      <Show when={a() && account()}>
        <details>
          <summary class="min-h-11 cursor-pointer focus-ring">
            Intentos enviados desde esta página
          </summary>
          <ol class="flex flex-col gap-3">
            <For
              each={studyStore
                .events()
                .filter(
                  (e) =>
                    e.kind === "progress" &&
                    "activityId" in e.payload &&
                    e.payload.activityId === a()?.id,
                )}
            >
              {(e) => (
                <li class="type-caption">
                  <time datetime={e.at}>
                    {new Date(e.at).toLocaleString("es")}
                  </time>{" "}
                  · {e.passed ? "Aprobado" : "Revisar"} ·{" "}
                  {e.error
                    ? "No se guardó"
                    : e.confirmed
                      ? "Guardado en tu cuenta"
                      : "Guardando…"}
                  <p>{e.feedback}</p>
                  <pre class="overflow-x-auto whitespace-pre-wrap">
                    {JSON.stringify(
                      "response" in e.payload ? e.payload.response : {},
                    )}
                  </pre>
                </li>
              )}
            </For>
          </ol>
        </details>
      </Show>
      <Show when={explored()}>
        <a class="min-h-11 self-start underline focus-ring" href={props.next}>
          Continuar
        </a>
      </Show>
    </section>
  );
}
