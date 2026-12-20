import { createEffect } from "solid-js";
import { createPresence, type PresenceAttrs } from "./presence";

export interface ModalOptions {
  open: () => boolean;
  onOpenChange: (open: boolean) => void;
  modal?: () => boolean;
  dismissOnBackdrop?: () => boolean;
}

export interface Modal {
  ref: (el: HTMLDialogElement) => void;
  attrs: () => PresenceAttrs;
  onClick: (event: MouseEvent) => void;
}

export function createModal(options: ModalOptions): Modal {
  let dialog: HTMLDialogElement | undefined;
  const presence = createPresence(options.open, () => dialog?.close());

  createEffect(
    () => ({ open: options.open(), modal: options.modal?.() }),
    ({ open, modal }) => {
      if (!dialog || !open || dialog.open) return;
      if (modal === false) dialog.show();
      else dialog.showModal();
    },
  );

  return {
    attrs: presence.attrs,
    ref: (el) => {
      dialog = el;
      presence.ref(el);
      el.addEventListener("cancel", (event) => {
        event.preventDefault();
        options.onOpenChange(false);
      });
    },
    onClick: (event) => {
      if (options.dismissOnBackdrop?.() === false) return;
      const slot = (event.target as HTMLElement).dataset.slot ?? "";
      if (slot.endsWith("-overlay") || slot.endsWith("-viewport")) {
        options.onOpenChange(false);
      }
    },
  };
}
