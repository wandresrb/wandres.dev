import { createEffect, onCleanup, onSettled } from "solid-js";
import { createSignal } from "@lib/reactivo";

export type PresenceAttrs = {
  "data-open"?: "";
  "data-closed"?: "";
  "data-starting-style"?: "";
  "data-ending-style"?: "";
};

export interface Presence {
  attrs: () => PresenceAttrs;
  mounted: () => boolean;
  ref: (el: HTMLElement) => void;
}

type Phase = "closed" | "starting" | "open" | "ending";

const ATTRS: Record<Phase, PresenceAttrs> = {
  closed: { "data-closed": "" },
  starting: { "data-open": "", "data-starting-style": "" },
  open: { "data-open": "" },
  ending: { "data-closed": "", "data-ending-style": "" },
};

function settled(el: HTMLElement | undefined): Promise<unknown> {
  if (!el) return Promise.resolve();
  const finite = el
    .getAnimations({ subtree: true })
    .filter(
      (animation) => animation.effect?.getTiming().iterations !== Infinity,
    );
  return Promise.allSettled(finite.map((animation) => animation.finished));
}

export function createPresence(
  open: () => boolean,
  onExited?: () => void,
): Presence {
  const [phase, setPhase] = createSignal<Phase>(open() ? "starting" : "closed");
  let el: HTMLElement | undefined;
  let generation = 0;

  const enter = () => {
    const current = ++generation;
    setPhase("starting");
    requestAnimationFrame(() => {
      if (current === generation) setPhase("open");
    });
  };

  const exit = () => {
    const current = ++generation;
    setPhase("ending");
    requestAnimationFrame(() => {
      void settled(el).then(() => {
        if (current !== generation) return;
        setPhase("closed");
        onExited?.();
      });
    });
  };

  onSettled(() => {
    if (open()) enter();
  });
  createEffect(
    () => open(),
    (isOpen) => {
      if (isOpen) enter();
      else exit();
    },
    { defer: true },
  );
  onCleanup(() => {
    generation++;
  });

  return {
    attrs: () => ATTRS[phase()],
    mounted: () => phase() !== "closed",
    ref: (node) => {
      el = node;
    },
  };
}
