/** @jsxImportSource @solidjs/web */
import { createEffect, createSignal, For, onSettled, Show } from "solid-js";
import type { gsap as Gsap } from "gsap";
import { pillVariants } from "@ui/variants/pill";
import { evaluateStudyResponse, type StudyActivity } from "@lib/contract/study";
import { useAccount } from "@lib/account";
import { studyStore, submitTemaExercise } from "@lib/study/study-store";
import type { TemaEjercicio as Ejercicio } from "@lib/study/tema-model";
import { registrar, avisar, controlDe } from "@lib/study/clase-control";
import ArbolHeap from "./ArbolHeap";
import CodigoEnLinea, { promptParts } from "./CodigoEnLinea";
import { reducido } from "./escenas/comun";
import Sello from "./Sello";
import TableroCubetas from "./TableroCubetas";

export default function TemaEjercicio(props: {
  tema: { trackId: string; lessonId: string };
  position: number;
  ejercicios: Ejercicio[];
  forma?: { nombre: string; repetido?: boolean } | undefined;
  enrolar?: boolean | undefined;
}) {
  const account = useAccount();
  const [index, setIndex] = createSignal(0);
  const [result, setResult] = createSignal<
    { outcome: "passed" | "failed"; feedback: string } | undefined
  >();
  const [error, setError] = createSignal("");
  const [busy, setBusy] = createSignal(false);
  const [enrolar, setEnrolar] = createSignal(() => props.enrolar);
  const [order, setOrder] = createSignal<string[]>([]);
  const [values, setValues] = createSignal<Record<string, number>>({});
  const current = () => props.ejercicios[index()];
  const hasNext = () => index() + 1 < props.ejercicios.length;
  let fieldset: HTMLFieldSetElement | undefined;
  let raiz: HTMLElement | undefined;
  let mover: typeof Gsap | undefined;
  let origen: DOMRect | undefined;
  const [enBarra, setEnBarra] = createSignal(false);

  onSettled(() => {
    if (!reducido())
      void import("gsap").then((m) => {
        mover = m.gsap;
      });
    const paso = raiz?.closest<HTMLElement>("[data-paso]")?.dataset.paso;
    if (!paso || controlDe(paso)) return;
    setEnBarra(true);
    registrar(paso, {
      siguiente: () => {
        if (result()) return false;
        void submit();
        return true;
      },
      anterior: () => false,
      estado: () => ({
        i: 0,
        total: 1,
        sonando: false,
        bloqueada: busy(),
        ...(result() ? {} : { etiqueta: "Comprobar" }),
      }),
    });
  });
  createEffect(
    () => [result(), busy()],
    () => {
      avisar();
    },
  );
  createEffect(
    () => result(),
    (r) => {
      if (r?.outcome === "failed" && raiz)
        mover?.fromTo(
          raiz,
          { x: -6 },
          {
            x: 0,
            duration: 0.36,
            ease: "elastic.out(1.4, 0.3)",
            clearProps: "transform",
          },
        );
    },
  );
  const entra = (el: HTMLElement) => {
    const desde = origen;
    origen = undefined;
    if (!desde || !mover) return;
    queueMicrotask(() => {
      const r = el.getBoundingClientRect();
      mover?.from(el, {
        x: desde.left - r.left,
        y: desde.top - r.top,
        duration: 0.35,
        ease: "power3.out",
        clearProps: "transform",
      });
    });
  };

  async function submit() {
    const activity = current();
    if (busy() || !activity) return;
    setBusy(true);
    setError("");
    try {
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
              : { choiceIds: order() };
      const graded = activity.calentamiento
        ? evaluateStudyResponse(activity, response)
        : await submitTemaExercise(
            props.tema,
            activity,
            response,
            props.position,
            enrolar() ? { app: "web" } : undefined,
          );
      if ("error" in graded) {
        setError("Completa la respuesta antes de comprobarla.");
        return;
      }
      setEnrolar(false);
      setResult(graded);
      document.dispatchEvent(
        new CustomEvent("tema:respondido", { detail: activity.id }),
      );
    } catch {
      setError("No pudimos guardar tu respuesta. Reintenta.");
    } finally {
      setBusy(false);
    }
  }

  function reset(next: boolean) {
    if (next) setIndex((i) => i + 1);
    setResult(undefined);
    setOrder([]);
    setValues({});
    setError("");
    fieldset?.querySelectorAll<HTMLInputElement>("input").forEach((input) => {
      input.checked = false;
      if (input.type === "number") input.value = "";
    });
  }

  const choices = (a: StudyActivity) => ("choices" in a ? a.choices : []);

  return (
    <section
      ref={raiz}
      data-resultado={result()?.outcome}
      class="ej not-prose my-6 flex flex-col gap-4 rounded-xl border border-border bg-card p-5"
      aria-label={
        props.forma
          ? `Ejercicio: ${props.forma.nombre.replaceAll("`", "")}`
          : "Ejercicio"
      }
    >
      <Show when={current()?.calentamiento}>
        <p class="type-caption text-muted-foreground">
          Calentamiento. No cuenta para nada ni se guarda: es para llegar con la
          pregunta en la cabeza. Si no la sabes, sigue leyendo.
        </p>
      </Show>
      <Show when={props.forma}>
        {(forma) => (
          <p class="type-caption text-muted-foreground">
            <CodigoEnLinea texto={forma().nombre} />
            <Show when={forma().repetido}>
              {" "}
              · Ya respondiste todos los casos de este ejercicio: este vuelve
              para practicar.
            </Show>
          </p>
        )}
      </Show>
      <Show when={current()} keyed>
        {(activity) => (
          <fieldset
            ref={fieldset}
            class="ej-cuerpo flex min-w-0 flex-col gap-3"
            disabled={result() !== undefined}
          >
            <legend class="sr-only">Pregunta</legend>
            <div class="ej-pregunta mb-1 flex flex-col gap-2 type-body font-medium">
              <For each={promptParts(activity.prompt)}>
                {(part) =>
                  part.code ? (
                    <pre class="escena-codigo overflow-x-auto rounded-2xl p-3 font-mono font-normal text-(--syntax-foreground)">
                      {part.text}
                    </pre>
                  ) : (
                    <p class="whitespace-pre-line">
                      <CodigoEnLinea texto={part.text} />
                    </p>
                  )
                }
              </For>
            </div>
            <Show when={activity.figura}>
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
            <Show when={activity.tablero} keyed>
              {(tablero) => (
                <div class="ej-tablero">
                  <TableroCubetas {...tablero} />
                </div>
              )}
            </Show>
            <Show when={activity.kind === "numeric" && activity}>
              {(numeric) => (
                <For
                  each={
                    (numeric() as Extract<StudyActivity, { kind: "numeric" }>)
                      .fields
                  }
                >
                  {(f) => (
                    <label class="flex flex-col gap-2">
                      {f.label}
                      <input
                        class="min-h-11 rounded-xl border border-(--glass-border) bg-(--glass) px-3 font-mono focus-ring"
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
              )}
            </Show>
            <Show
              when={
                activity.kind === "single-choice" ||
                activity.kind === "multiple-choice"
              }
            >
              <For each={choices(activity)}>
                {(c) => (
                  <label class="ej-opcion">
                    <input
                      type={
                        activity.kind === "single-choice" ? "radio" : "checkbox"
                      }
                      name={activity.id}
                      value={c.id}
                    />
                    <span>
                      <CodigoEnLinea texto={c.label} />
                    </span>
                  </label>
                )}
              </For>
            </Show>
            <Show
              when={
                activity.kind === "ordering" || activity.kind === "simulation"
              }
            >
              <p class="type-caption text-muted-foreground">
                Toca los pasos en orden. Toca uno ya puesto para quitarlo.
              </p>
              <ol class="ej-ranuras m-0 flex list-none flex-col gap-1.5 p-0">
                <For each={choices(activity)}>
                  {(_, i) => (
                    <li class="ej-ranura">
                      <span class="font-mono type-caption text-muted-foreground">
                        {i() + 1}
                      </span>
                      <Show when={order()[i()]} keyed>
                        {(id) => (
                          <button
                            type="button"
                            ref={entra}
                            class="ej-ficha focus-ring"
                            aria-label={`Quitar: ${choices(activity)
                              .find((c) => c.id === id)
                              ?.label.replaceAll("`", "")}`}
                            onClick={() =>
                              setOrder((v) => v.filter((x) => x !== id))
                            }
                          >
                            <CodigoEnLinea
                              texto={
                                choices(activity).find((c) => c.id === id)
                                  ?.label ?? ""
                              }
                            />
                          </button>
                        )}
                      </Show>
                    </li>
                  )}
                </For>
              </ol>
              <div class="flex flex-wrap gap-2">
                <For each={choices(activity)}>
                  {(c) => (
                    <button
                      type="button"
                      class="ej-ficha focus-ring"
                      disabled={order().includes(c.id)}
                      onClick={(e) => {
                        origen = e.currentTarget.getBoundingClientRect();
                        setOrder((v) => [...v, c.id]);
                      }}
                    >
                      <CodigoEnLinea texto={c.label} />
                    </button>
                  )}
                </For>
              </div>
            </Show>
          </fieldset>
        )}
      </Show>
      <Show when={!result() && !enBarra()}>
        <button
          type="button"
          disabled={busy()}
          class={[
            pillVariants({ tone: "glass", size: "sm" }),
            "self-start disabled:opacity-50",
          ]}
          onClick={() => void submit()}
        >
          {busy() ? "Guardando…" : "Comprobar"}
        </button>
      </Show>
      <div role="status" class="flex flex-col gap-3">
        <Show when={error()}>
          <p class="type-body-sm">{error()}</p>
        </Show>
        <Show when={result()}>
          {(r) => (
            <>
              <div class="ej-veredicto">
                <Sello bien={r().outcome === "passed"} />
                <p class="m-0 type-body-sm">
                  <strong>
                    {r().outcome === "passed" ? "Correcto. " : "Todavía no. "}
                  </strong>
                  <CodigoEnLinea texto={r().feedback} />
                </p>
              </div>
              <Show when={r().outcome === "failed"}>
                <Show
                  when={props.forma}
                  fallback={
                    <button
                      type="button"
                      class="min-h-11 self-start underline focus-ring"
                      onClick={() => reset(false)}
                    >
                      Volver a intentarlo
                    </button>
                  }
                >
                  <Show
                    when={hasNext()}
                    fallback={
                      <p class="type-caption">
                        Ya viste todos los casos de este ejercicio. Repasa la
                        sección y vuelve en unos días: te esperará otro.
                      </p>
                    }
                  >
                    <button
                      type="button"
                      class="min-h-11 self-start underline focus-ring"
                      onClick={() => reset(true)}
                    >
                      Probar con otro caso
                    </button>
                  </Show>
                </Show>
              </Show>
            </>
          )}
        </Show>
        <Show when={account() && studyStore.message()}>
          <p class="type-caption">{studyStore.message()}</p>
        </Show>
      </div>
    </section>
  );
}
