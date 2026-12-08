/** @jsxImportSource @solidjs/web */
import { lazy, onSettled, Show, Loading } from "solid-js";
import { createSignal } from "@lib/reactivo";

import { useAccount } from "../../lib/account";

const importPalette = () => import("./LearnSearchPalette");
const LearnSearchPalette = lazy(importPalette);

interface Props {
  indexUrl: string;
  class?: string;
}

export default function LearnSearch(props: Props) {
  const account = useAccount();
  let trigger!: HTMLButtonElement;
  const [open, setOpen] = createSignal(false);
  function changeOpen(next: boolean) {
    setOpen(next);
    if (!next) trigger.focus();
  }

  const preload = () =>
    void importPalette()
      .then((module) => module.loadStudySearch(props.indexUrl))
      .catch(() => {});

  onSettled(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        changeOpen(!open());
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });

  return (
    <>
      <button
        ref={trigger}
        type="button"
        aria-label="Buscar"
        aria-keyshortcuts="Meta+K Control+K"
        aria-haspopup="dialog"
        aria-expanded={open() ? "true" : "false"}
        class={
          "flex h-10 items-center gap-2 rounded-full px-3 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-ring " +
          (props.class ?? "")
        }
        onPointerEnter={preload}
        onFocus={preload}
        onClick={() => changeOpen(true)}
      >
        <svg
          aria-hidden="true"
          class="size-4 shrink-0"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
        >
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
        </svg>
        <kbd
          aria-hidden="true"
          class="rounded-full bg-foreground/6 px-1.75 type-caption max-sm:hidden"
        >
          ⌘K
        </kbd>
      </button>
      <Show when={open()}>
        <Loading>
          <LearnSearchPalette
            indexUrl={props.indexUrl}
            signedIn={account() !== undefined}
            open={open()}
            changeOpen={changeOpen}
          />
        </Loading>
      </Show>
    </>
  );
}
