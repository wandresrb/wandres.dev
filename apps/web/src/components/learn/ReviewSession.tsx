/** @jsxImportSource @solidjs/web */
import { For, onSettled, Show, untrack } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import { pillVariants } from "@ui/variants/pill";
import CodigoEnLinea, { Enunciado } from "./tema/CodigoEnLinea";
import { evaluateStudyResponse } from "@lib/contract/study";
import type { ReviewDue, ReviewItemState } from "@lib/contract/index";
import {
  labIsomorph,
  resolveReview,
  type ReviewActivity,
} from "../../lib/study/review-catalog";
import type { Intento } from "../../lib/study/tema-isomorfos";
import ArbolHeap from "./tema/ArbolHeap";
import { publishAccount } from "../../lib/account";
import { reloadApi, reviewQueue, useApi } from "../../lib/api/resources";
import {
  studyStore,
  submitLabReview,
  submitReview,
} from "../../lib/study/study-store";
import { studyDeviceId } from "../../lib/study/device";

interface SessionProps {
  catalog: ReviewActivity[];
  queue: ReviewDue;
  userId: string;
  attempts: Intento[];
}

export default function ReviewSession(props: SessionProps) {
  reviewQueue.seed(props.queue);
  const queueApi = useApi(reviewQueue);
  const queueData = () => queueApi.data() ?? props.queue;
  const [pinned, setPinned] = createSignal<ReviewItemState>();
  const itemTitle = (item: ReviewItemState) =>
    props.catalog.find((e) => e.activity.id === item.ref)?.activity.prompt ??
    (item.app === "desktop"
      ? "Práctica en la app de Mac"
      : "Repaso de contenido no disponible");
  const queue = () => queueData().due;
  const unresolved = () =>
    studyStore.events().filter((e) => e.kind === "review" && !e.confirmed);
  const available = () =>
    queue().filter(
      (item) =>
        resolveReview(item, props.catalog).status === "ready" &&
        !studyStore
          .events()
          .some(
            (e) =>
              (("itemId" in e.payload && e.payload.itemId === item.itemId) ||
                ("reviewItemId" in e.payload &&
                  e.payload.reviewItemId === item.itemId)) &&
              Date.parse(e.payload.occurredAt) >= Date.parse(item.due),
          ),
    );
  const current = createMemo(() => pinned() ?? available()[0]);
  const currentId = createMemo(() => current()?.itemId);
  onSettled(() => {
    publishAccount(props.userId);
  });
  return (
    <div class="flex flex-wrap gap-8">
      <section
        aria-label="Sesión de repaso"
        class="flex min-w-0 flex-[999_1_40rem] flex-col gap-5"
      >
        <Show when={queueApi.status() === "error"}>
          <p role="alert">No pudimos cargar tu cola.</p>
          <button class="min-h-11 underline focus-ring" onClick={reloadApi}>
            Reintentar
          </button>
        </Show>
        <Show when={queueApi.status() !== "error"}>
          <Show
            when={currentId()}
            keyed
            fallback={
              <p role="status">
                {queue().length
                  ? "No quedan ítems disponibles para responder aquí. Revisa los pendientes de tu cola."
                  : "No tienes repasos pendientes para hoy."}
              </p>
            }
          >
            {(_id) => (
              <Question
                item={untrack(current)!}
                catalog={props.catalog}
                attempts={props.attempts}
                onPin={setPinned}
                nextDue={() =>
                  queueData().upcoming.find((i) => i.itemId === currentId())
                    ?.due
                }
              />
            )}
          </Show>
        </Show>
        <p class="type-caption" role="status">
          {studyStore.message()}
        </p>
        <Show when={studyStore.events().some((e) => e.error)}>
          <For each={studyStore.events().filter((e) => e.error)}>
            {(row) => (
              <div class="rounded-md border border-border p-3">
                <p>{row.error}</p>
                <Show when={row.error}>
                  <button
                    class="min-h-11 underline focus-ring"
                    onClick={() =>
                      void studyStore.resolvePending(row.id, false)
                    }
                  >
                    Reintentar el mismo envío
                  </button>
                </Show>
                <button
                  class="ml-3 min-h-11 underline focus-ring"
                  onClick={() => void studyStore.resolvePending(row.id, true)}
                >
                  Descartar
                </button>
              </div>
            )}
          </For>
        </Show>
      </section>
      <aside
        aria-label="Tu cola"
        class="flex min-w-0 flex-[1_1_17.5rem] flex-col gap-3"
      >
        <h2 class="type-title-sm">Tu cola · {queue().length} pendientes</h2>
        <ol class="divide-y divide-border">
          <For each={queue()}>
            {(item) => {
              const resolution = () => resolveReview(item, props.catalog);
              return (
                <li
                  class="py-3"
                  aria-current={
                    currentId() === item.itemId ? "true" : undefined
                  }
                >
                  <p>{itemTitle(item)}</p>
                  <p class="type-caption">
                    {resolution().status === "desktop"
                      ? "Pendiente en la app de Mac; no bloquea los demás."
                      : resolution().status === "missing"
                        ? "Pendiente: actividad no disponible en esta web."
                        : unresolved().some(
                              (e) =>
                                "itemId" in e.payload &&
                                e.payload.itemId === item.itemId,
                            )
                          ? "Sin guardar"
                          : "Se resuelve aquí"}
                  </p>
                </li>
              );
            }}
          </For>
        </ol>
        <p class="type-caption">
          Los ejercicios de Mac permanecen pendientes allá.
        </p>
      </aside>
    </div>
  );
}

function Question(props: {
  item: ReviewItemState;
  catalog: ReviewActivity[];
  attempts: Intento[];
  onPin: (item: ReviewItemState | undefined) => void;
  nextDue: () => string | undefined;
}) {
  const [chosen, setChosen] = createSignal<string[]>([]);
  const [values, setValues] = createSignal<Record<string, number>>({});
  const [feedback, setFeedback] = createSignal("");
  const [saved, setSaved] = createSignal(false);
  const [busy, setBusy] = createSignal(false);
  const [eventId, setEventId] = createSignal("");
  const lab = () => !!resolveEntry()?.activity.mastery;
  const resolveEntry = () => {
    const result = resolveReview(props.item, props.catalog);
    return result.status === "ready" ? result.entry : undefined;
  };
  const chosenEntry = (() => {
    const own = resolveEntry();
    return own ? labIsomorph(own, props.catalog, props.attempts) : undefined;
  })();
  const entry = () => chosenEntry;
  const activity = () => entry()?.activity;
  let fieldset: HTMLFieldSetElement | undefined;
  async function answer() {
    const a = activity();
    if (!a || busy() || saved()) return;
    const picked = Array.from(
      fieldset?.querySelectorAll<HTMLInputElement>("input:checked") ?? [],
      (input) => input.value,
    );
    const answerOf = (activity: typeof a) =>
      activity.kind === "numeric"
        ? { values: values() }
        : activity.kind === "single-choice"
          ? { choiceId: picked[0] }
          : activity.kind === "multiple-choice"
            ? { choiceIds: picked }
            : { choiceIds: chosen() };
    const result = evaluateStudyResponse(a, answerOf(a));
    if ("error" in result) {
      setFeedback("Completa la respuesta antes de comprobarla.");
      return;
    }
    setBusy(true);
    props.onPin(props.item);
    try {
      if (lab()) {
        const sent = await submitLabReview(a, answerOf(a), props.item.itemId);
        if ("error" in sent || !sent.stored) {
          props.onPin(undefined);
          setFeedback(
            "error" in sent
              ? "Completa la respuesta antes de comprobarla."
              : "Inicia sesión para registrar el repaso.",
          );
          return;
        }
        setSaved(true);
        setFeedback(sent.feedback);
        setEventId(
          studyStore
            .events()
            .findLast(
              (e) =>
                "reviewItemId" in e.payload &&
                e.payload.reviewItemId === props.item.itemId,
            )?.id ?? "",
        );
        return;
      }
      const id = crypto.randomUUID();
      const stored = await submitReview({
        version: 1,
        eventId: id,
        deviceId: studyDeviceId(),
        occurredAt: new Date().toISOString(),
        itemId: props.item.itemId,
        kind: "review.result",
        rating: result.outcome === "passed" ? "good" : "again",
        app: "web",
      });
      if (!stored) {
        props.onPin(undefined);
        setFeedback("Inicia sesión para registrar el repaso.");
        return;
      }
      setEventId(id);
      setSaved(true);
      setFeedback(result.feedback);
    } catch {
      props.onPin(undefined);
      setFeedback(
        "No pudimos guardar tu repaso. Revisa tu conexión y reintenta.",
      );
    } finally {
      setBusy(false);
    }
  }
  function next() {
    reloadApi();
    props.onPin(undefined);
  }
  const confirmed = () =>
    studyStore.events().some((e) => e.id === eventId() && e.confirmed);
  return (
    <Show when={entry()}>
      {(e) => (
        <section class="flex flex-col gap-4 rounded-xl border border-border bg-card p-5">
          <a class="type-caption underline focus-ring" href={e().href}>
            {e().title}
          </a>
          <fieldset
            ref={fieldset}
            disabled={busy() || saved()}
            class="flex min-w-0 flex-col gap-3"
          >
            <legend class="sr-only">Pregunta</legend>
            <div class="mb-3 flex flex-col gap-2 type-title-sm">
              <Enunciado prompt={e().activity.prompt} />
            </div>
            <Show when={e().figura}>
              {(figura) => (
                <div class="flex flex-wrap justify-center gap-6">
                  <For each={figura().arrays}>
                    {(valores, i) => (
                      <ArbolHeap
                        valores={valores}
                        indices={figura().indices}
                        titulo={
                          figura().arrays.length > 1
                            ? `Árbol ${i() + 1}`
                            : undefined
                        }
                      />
                    )}
                  </For>
                </div>
              )}
            </Show>
            <Show when={e().activity.kind !== "numeric"}>
              <Show
                when={
                  e().activity.kind === "ordering" ||
                  e().activity.kind === "simulation"
                }
              >
                <p>Selecciona las operaciones en orden.</p>
                <ol class="list-decimal pl-5">
                  <For each={chosen()}>
                    {(id) => (
                      <li>
                        {
                          (
                            e().activity as Exclude<
                              NonNullable<ReturnType<typeof activity>>,
                              { kind: "numeric" }
                            >
                          )?.choices.find((c) => c.id === id)?.label
                        }
                      </li>
                    )}
                  </For>
                </ol>
                <button
                  class="min-h-11 underline focus-ring"
                  onClick={() => setChosen([])}
                >
                  Reiniciar secuencia
                </button>
              </Show>
              <For
                each={
                  "choices" in e().activity
                    ? (
                        e().activity as Exclude<
                          NonNullable<ReturnType<typeof activity>>,
                          { kind: "numeric" }
                        >
                      ).choices
                    : []
                }
              >
                {(c) => (
                  <Show
                    when={
                      e().activity.kind === "single-choice" ||
                      e().activity.kind === "multiple-choice"
                    }
                    fallback={
                      <button
                        class="min-h-11 rounded-md border border-input p-3 text-left focus-ring"
                        disabled={chosen().includes(c.id)}
                        onClick={() => setChosen((v) => [...v, c.id])}
                      >
                        <CodigoEnLinea texto={c.label} />
                      </button>
                    }
                  >
                    <label class="flex min-h-11 items-center gap-3 rounded-md border border-input p-3">
                      <input
                        type={
                          e().activity.kind === "single-choice"
                            ? "radio"
                            : "checkbox"
                        }
                        name={`review-answer-${props.item.itemId}`}
                        value={c.id}
                      />
                      <span>
                        <CodigoEnLinea texto={c.label} />
                      </span>
                    </label>
                  </Show>
                )}
              </For>
            </Show>
            <For
              each={
                "fields" in e().activity
                  ? (
                      e().activity as Extract<
                        NonNullable<ReturnType<typeof activity>>,
                        { kind: "numeric" }
                      >
                    ).fields
                  : []
              }
            >
              {(f) => (
                <label class="flex flex-col gap-2">
                  {f.label}
                  <input
                    class="min-h-11 rounded-md border border-input bg-background px-3"
                    type="number"
                    step="1"
                    value={values()[f.id] ?? ""}
                    onInput={(ev) =>
                      setValues((v) => ({
                        ...v,
                        [f.id]:
                          ev.currentTarget.value === ""
                            ? NaN
                            : Number(ev.currentTarget.value),
                      }))
                    }
                  />
                </label>
              )}
            </For>
          </fieldset>
          <Show when={!saved()}>
            <button
              class={pillVariants({ tone: "ink", size: "sm" })}
              disabled={busy()}
              onClick={() => void answer()}
            >
              {busy() ? "Guardando…" : "Comprobar"}
            </button>
          </Show>
          <p role="status">
            <CodigoEnLinea texto={feedback()} />
          </p>
          <Show when={saved()}>
            <p role="status">
              {confirmed()
                ? props.nextDue()
                  ? `Repaso sincronizado. Próximo: ${new Date(props.nextDue()!).toLocaleString("es")}.`
                  : "Repaso sincronizado. Actualizando la próxima fecha…"
                : "Guardando tu repaso…"}
            </p>
            <button
              class={pillVariants({ tone: "ink", size: "sm" })}
              onClick={next}
            >
              Siguiente ítem
            </button>
          </Show>
        </section>
      )}
    </Show>
  );
}
