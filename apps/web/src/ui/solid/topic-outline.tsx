/** @jsxImportSource @solidjs/web */
import { cn } from "cn";
import { For, Show, omit } from "solid-js";
import type { JSX } from "@solidjs/web";

export type TopicOutlineStatus = "done" | "here";

export interface TopicOutlineItem {
  n: string;
  name: string;
  href: string;
  current?: boolean | undefined;
  status?: TopicOutlineStatus | undefined;
}

export interface TopicOutlinePart {
  n: string;
  name: string;
  items: TopicOutlineItem[];
}

export interface TopicOutlineProps extends JSX.HTMLAttributes<HTMLDivElement> {
  topic: { name: string; href: string; current?: boolean; label?: string };
  parts: TopicOutlinePart[];
}

const STATUS: Record<TopicOutlineStatus, [string, string]> = {
  done: ["ok", "text-success"],
  here: ["aquí", "text-gold-text"],
};

export function TopicOutline(props: TopicOutlineProps) {
  const local = props;
  const rest = omit(props, "class", "topic", "parts");
  return (
    <div data-slot="topic-outline" class={cn(local.class)} {...rest}>
      <a
        href={local.topic.href}
        aria-current={local.topic.current ? "page" : undefined}
        class="block px-2.5 py-2 outline-row"
      >
        <span class="block type-caption text-muted-foreground">
          {local.topic.label ?? "Tema"}
        </span>
        <span class="type-nav font-semibold">{local.topic.name}</span>
      </a>
      <For each={local.parts}>
        {(part) => (
          <div>
            <p class="mx-2.5 mt-4.5 mb-1 type-label text-muted-foreground">
              <span class="type-step text-gold-text">{part.n}</span> {part.name}
            </p>
            <ol class="m-0 list-none p-0">
              <For each={part.items}>
                {(item) => (
                  <li>
                    <a
                      href={item.href}
                      aria-current={item.current ? "page" : undefined}
                      class="outline-item"
                    >
                      <span class="type-step text-muted-foreground">
                        {item.n}
                      </span>
                      <span
                        class={cn(
                          "type-nav leading-[1.3]",
                          item.current && "font-semibold",
                        )}
                      >
                        {item.name}
                      </span>
                      <Show when={item.status}>
                        {(status) => (
                          <span
                            class={cn(
                              "type-caption font-semibold",
                              STATUS[status()][1],
                            )}
                          >
                            {STATUS[status()][0]}
                          </span>
                        )}
                      </Show>
                    </a>
                  </li>
                )}
              </For>
            </ol>
          </div>
        )}
      </For>
    </div>
  );
}
