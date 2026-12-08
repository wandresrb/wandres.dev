/** @jsxImportSource @solidjs/web */
import { Alert, AlertDescription, AlertTitle } from "@ui/solid/alert";
import { Button } from "@ui/solid/button";
import { Status } from "@ui/solid/status";
import { calloutTones } from "@ui/variants/callout";
import type {
  ContentRef,
  ProgressEventV2,
  RouteContext,
} from "@lib/contract/index";
import { For, Show } from "solid-js";
import { createSignal, createMemo } from "@lib/reactivo";
import { studyDeviceId } from "@lib/study/device";
import { useAccount } from "../../lib/account";
import { studyStore, submitProgress } from "../../lib/study/study-store";

type Choice = { id: string; label: string };
export default function ConceptCheck(props: {
  activityId: string;
  prompt: string;
  choices: Choice[];
  correctChoiceId: string;
  feedback: { correct: string; incorrect: string };
  placement?: "before" | "after";
  reviewAnchor?: string | undefined;
  review?: { app: "web" | "any" } | null | undefined;
  content: ContentRef;
  context: RouteContext;
}) {
  const account = useAccount();
  const [choiceId, setChoiceId] = createSignal("");
  const [localFeedback, setFeedback] = createSignal("");
  const [localPassed, setPassed] = createSignal<boolean>();
  const [localStatus, setStatus] = createSignal("");
  const [submitting, setSubmitting] = createSignal(false);
  const [answered, setAnswered] = createSignal(false);
  const activityAnchor = `activity-${props.activityId.replaceAll("/", "-")}`;
  const titleId = `${activityAnchor}-title`;

  const [submittedId, setSubmittedId] = createSignal("");
  const [shownId, setShownId] = createSignal("");
  const row = createMemo(() =>
    shownId() ? studyStore.events().find((e) => e.id === shownId()) : undefined,
  );
  const status = () => {
    const r = row();
    if (!r) return localStatus();
    if (r.error) return r.error;
    if (r.confirmed) return "Guardado en tu cuenta.";
    return "Guardando…";
  };
  const passed = () => {
    const r = row();
    return r?.confirmed && !r.error && r.passed !== undefined
      ? r.passed
      : localPassed();
  };
  const feedback = () => {
    const r = row();
    return r?.confirmed && !r.error && r.feedback
      ? r.feedback
      : localFeedback();
  };

  function retry() {
    setShownId("");
    setChoiceId("");
    setFeedback("");
    setPassed(undefined);
    setStatus("");
    setAnswered(false);
  }

  async function submit(event: SubmitEvent) {
    event.preventDefault();
    const selected = choiceId();
    if (!selected) {
      setStatus("Elige una respuesta antes de comprobarla.");
      return;
    }

    const localPassed = selected === props.correctChoiceId;
    setAnswered(true);
    setPassed(localPassed);
    setFeedback(
      localPassed ? props.feedback.correct : props.feedback.incorrect,
    );
    if (props.placement === "before") {
      setStatus("Esta predicción no registra evidencia de aprendizaje.");
      return;
    }
    if (!account()) return;
    setStatus("Guardando la respuesta…");
    setSubmitting(true);

    const attemptId = crypto.randomUUID();
    const progressEvent: ProgressEventV2 = {
      version: 2,
      eventId: crypto.randomUUID(),
      deviceId: studyDeviceId(),
      kind: "activity.submitted",
      occurredAt: new Date().toISOString(),
      content: props.content,
      context: props.context,
      activityId: props.activityId,
      attemptId,
      response: { choiceId: selected },
      outcome: localPassed ? "passed" : "failed",
      ...(props.review !== undefined && { review: props.review }),
    };

    try {
      const stored = await submitProgress(progressEvent, {
        outcome: localPassed ? "passed" : "failed",
        feedback: localPassed
          ? props.feedback.correct
          : props.feedback.incorrect,
      });
      setSubmittedId(progressEvent.eventId);
      setShownId(progressEvent.eventId);
      setStatus(stored ? "Guardado en tu cuenta." : "");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      id={activityAnchor}
      class="rounded-xl border border-border bg-card p-5 mx-auto mt-8 max-w-4xl"
      aria-labelledby={titleId}
    >
      <p class="type-eyebrow text-gold-text">
        {props.placement === "before" ? "Predicción" : "Comprobación"}
      </p>
      <h3 id={titleId} class="mt-3 text-lg font-semibold text-foreground">
        {props.prompt}
      </h3>
      <Show when={!answered()}>
        <form onSubmit={submit}>
          <fieldset disabled={submitting()} aria-labelledby={titleId}>
            <div class="mt-4 grid gap-3">
              <For each={props.choices}>
                {(choice) => (
                  <label class="flex cursor-pointer items-start gap-3 rounded-lg border border-border bg-background/40 p-3 text-sm leading-6 transition-colors has-[:checked]:border-primary has-[:checked]:bg-primary/10">
                    <input
                      type="radio"
                      name={props.activityId}
                      value={choice.id}
                      checked={choiceId() === choice.id}
                      onInput={() => setChoiceId(choice.id)}
                      class="mt-1 size-4 accent-primary"
                    />
                    <span>{choice.label}</span>
                  </label>
                )}
              </For>
            </div>
            <Button class="mt-4" type="submit" disabled={submitting()}>
              {submitting()
                ? "Comprobando…"
                : props.placement === "before"
                  ? "Comprobar predicción"
                  : "Comprobar"}
            </Button>
          </fieldset>
        </form>
      </Show>
      <Show when={feedback()}>
        <Alert class={`mt-4 ${calloutTones[passed() ? "success" : "warning"]}`}>
          <AlertTitle>
            {passed() ? "Respuesta correcta" : "Revisa el modelo"}
          </AlertTitle>
          <AlertDescription>{feedback()}</AlertDescription>
        </Alert>
      </Show>
      <Show when={passed() === false && !submitting()}>
        <div class="mt-4 flex flex-wrap items-center gap-3">
          <Show when={props.reviewAnchor}>
            <a
              class="text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:underline"
              href={`#${props.reviewAnchor}`}
            >
              Ir al refuerzo
            </a>
          </Show>
          <Button type="button" variant="outline" onClick={retry}>
            Reintentar con otra respuesta
          </Button>
        </div>
      </Show>
      <Status class="mt-3">{status()}</Status>
      <Show
        when={studyStore
          .events()
          .some((e) => e.id === submittedId() && !e.confirmed)}
      >
        <button
          class="min-h-11 underline focus-ring"
          onClick={() => void studyStore.resolvePending(submittedId(), false)}
        >
          Reintentar el envío
        </button>
        <button
          class="ml-3 min-h-11 underline focus-ring"
          onClick={() => void studyStore.resolvePending(submittedId(), true)}
        >
          Descartar
        </button>
      </Show>
    </section>
  );
}
