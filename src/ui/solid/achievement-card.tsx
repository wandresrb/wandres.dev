/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";
export interface AchievementCardProps {
  name: string;
  family: string;
  rule: string;
  src: string;
  state: "earned" | "locked" | "unavailable";
  earnedAt?: string | undefined;
  progress?: number | undefined;
  total?: number | undefined;
  evidence?:
    | readonly { label: string; href?: string | undefined; at: string }[]
    | undefined;
}
export function AchievementCard(props: AchievementCardProps) {
  return (
    <article
      data-state={props.state}
      class="flex h-full min-w-0 flex-col items-center rounded-lg border border-border px-3 py-4 text-center"
    >
      <span class="type-label font-normal text-muted-foreground">
        {props.family}
      </span>
      <img
        src={props.src}
        alt=""
        width="128"
        height="128"
        loading="lazy"
        decoding="async"
        class={[
          "my-2 size-32 max-w-full",
          { "opacity-50 grayscale": props.state !== "earned" },
        ]}
      />
      <h3 class="type-body-sm font-heading font-semibold leading-snug text-foreground">
        {props.name}
      </h3>
      <p class="mt-1 type-caption text-muted-foreground">{props.rule}</p>
      <span
        class={[
          "mt-auto pt-3 type-label font-normal",
          props.state === "earned" ? "text-gold-text" : "text-muted-foreground",
        ]}
      >
        {props.state === "earned"
          ? "Obtenida"
          : props.state === "unavailable"
            ? "Aún no disponible"
            : "Por descubrir"}
      </span>
      <Show when={props.earnedAt}>
        {(date) => (
          <time class="type-caption text-muted-foreground" datetime={date()}>
            {new Date(date()).toLocaleDateString("es", { dateStyle: "medium" })}
          </time>
        )}
      </Show>
      <Show
        when={
          props.state === "locked" &&
          props.total &&
          props.progress !== undefined
        }
      >
        <p class="type-caption text-muted-foreground">
          {props.progress} de {props.total}
        </p>
      </Show>
      <Show when={props.state === "earned" && props.evidence?.length}>
        <details class="mt-2 max-w-full text-left type-caption">
          <summary class="min-h-11 cursor-pointer content-center focus-ring">
            Evidencia
          </summary>
          <ul class="list-disc break-all pl-4">
            <For each={props.evidence}>
              {(e) => (
                <li>
                  {e.href ? (
                    <a class="underline focus-ring" href={e.href}>
                      {e.label}
                    </a>
                  ) : (
                    e.label
                  )}
                  <time class="block text-muted-foreground" datetime={e.at}>
                    {new Date(e.at).toLocaleDateString("es", {
                      dateStyle: "medium",
                    })}
                  </time>
                </li>
              )}
            </For>
          </ul>
        </details>
      </Show>
    </article>
  );
}
