/** @jsxImportSource @solidjs/web */
import { cn } from "cn";
import {
  createContext,
  createUniqueId,
  onSettled,
  Show,
  omit,
  useContext,
} from "solid-js";
import { createSignal } from "@lib/reactivo";
import type { JSX } from "@solidjs/web";
import { createControllable } from "../primitives/controllable";
import { callHandler } from "../primitives/handlers";
import { createModal, type Modal } from "../primitives/modal";
import { Button } from "./button";
import { XIcon } from "./icons";

interface DialogState {
  open: () => boolean;
  setOpen: (open: boolean) => void;
  modal: Modal;
  titleId: string;
  descriptionId: string;
  hasTitle: () => boolean;
  setHasTitle: (present: boolean) => void;
  hasDescription: () => boolean;
  setHasDescription: (present: boolean) => void;
}

const DialogContext = createContext<DialogState>();

export function useDialog(): DialogState {
  const state = useContext(DialogContext);
  if (!state) throw new Error("Las partes van dentro de Dialog");
  return state;
}

export const DIALOG_RESET =
  "fixed inset-0 m-0 h-auto max-h-none w-auto max-w-none overflow-visible border-0 bg-transparent p-0 text-inherit backdrop:bg-transparent";

export interface DialogProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  modal?: boolean;
  dismissible?: boolean;
  children?: JSX.Element;
}

export function Dialog(props: DialogProps) {
  const [open, setOpen] = createControllable(
    () => props.open,
    () => props.defaultOpen ?? false,
    (value) => props.onOpenChange?.(value),
  );
  const modal = createModal({
    open,
    onOpenChange: setOpen,
    modal: () => props.modal ?? true,
    dismissOnBackdrop: props.dismissible ?? true,
  });
  const id = createUniqueId();
  const [hasTitle, setHasTitle] = createSignal(false);
  const [hasDescription, setHasDescription] = createSignal(false);
  return (
    <DialogContext
      value={{
        open,
        setOpen,
        modal,
        titleId: `${id}-title`,
        descriptionId: `${id}-description`,
        hasTitle,
        setHasTitle,
        hasDescription,
        setHasDescription,
      }}
    >
      {props.children}
    </DialogContext>
  );
}

export function DialogTrigger(
  props: JSX.ButtonHTMLAttributes<HTMLButtonElement>,
) {
  const dialog = useDialog();
  const local = props;
  const rest = omit(props, "onClick");
  return (
    <button
      type="button"
      data-slot="dialog-trigger"
      aria-haspopup="dialog"
      aria-expanded={dialog.open() ? "true" : "false"}
      {...rest}
      onClick={(event) => {
        dialog.setOpen(true);
        callHandler(local.onClick, event);
      }}
    />
  );
}

export function DialogClose(
  props: JSX.ButtonHTMLAttributes<HTMLButtonElement>,
) {
  const dialog = useDialog();
  const local = props;
  const rest = omit(props, "onClick");
  return (
    <button
      type="button"
      data-slot="dialog-close"
      {...rest}
      onClick={(event) => {
        dialog.setOpen(false);
        callHandler(local.onClick, event);
      }}
    />
  );
}

export function DialogPortal(props: { children?: JSX.Element }) {
  return <>{props.children}</>;
}

export function DialogOverlay(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const dialog = useDialog();
  const local = props;
  const rest = omit(props, "class");
  return (
    <div
      data-slot="dialog-overlay"
      class={cn(
        "fixed inset-0 isolate z-50 bg-black/10 duration-(--duration-fast) supports-backdrop-filter:backdrop-blur-xs data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0",
        local.class,
      )}
      {...dialog.modal.attrs()}
      {...rest}
    />
  );
}

export interface DialogContentProps extends JSX.HTMLAttributes<HTMLDivElement> {
  showCloseButton?: boolean;
}

export function DialogContent(props: DialogContentProps) {
  const dialog = useDialog();
  const local = props;
  const rest = omit(props, "class", "children", "showCloseButton");
  return (
    <dialog
      ref={dialog.modal.ref}
      class={DIALOG_RESET}
      aria-labelledby={dialog.hasTitle() ? dialog.titleId : undefined}
      aria-describedby={
        dialog.hasDescription() ? dialog.descriptionId : undefined
      }
      onClick={dialog.modal.onClick}
    >
      <DialogOverlay />
      <div
        data-slot="dialog-content"
        class={cn(
          "fixed top-1/2 left-1/2 z-50 grid w-full max-w-sm -translate-x-1/2 -translate-y-1/2 gap-4 rounded-xl bg-popover p-4 text-sm text-popover-foreground ring-1 ring-foreground/10 duration-(--duration-fast) outline-none data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95",
          local.class,
        )}
        {...dialog.modal.attrs()}
        {...rest}
      >
        {local.children}
        <Show when={local.showCloseButton ?? true}>
          <Button
            data-slot="dialog-close"
            variant="ghost"
            size="icon-sm"
            class="absolute top-2 right-2"
            onClick={() => dialog.setOpen(false)}
          >
            <XIcon />
            <span class="sr-only">Cerrar</span>
          </Button>
        </Show>
      </div>
    </dialog>
  );
}

export function DialogHeader(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const local = props;
  const rest = omit(props, "class");
  return (
    <div
      data-slot="dialog-header"
      class={cn("flex flex-col gap-2", local.class)}
      {...rest}
    />
  );
}

export interface DialogFooterProps extends JSX.HTMLAttributes<HTMLDivElement> {
  showCloseButton?: boolean;
}

export function DialogFooter(props: DialogFooterProps) {
  const dialog = useDialog();
  const local = props;
  const rest = omit(props, "class", "children", "showCloseButton");
  return (
    <div
      data-slot="dialog-footer"
      class={cn(
        "-mx-4 -mb-4 flex justify-end gap-2 rounded-b-xl border-t bg-muted/50 p-4",
        local.class,
      )}
      {...rest}
    >
      {local.children}
      <Show when={local.showCloseButton}>
        <Button variant="outline" onClick={() => dialog.setOpen(false)}>
          Cerrar
        </Button>
      </Show>
    </div>
  );
}

export function DialogTitle(props: JSX.HTMLAttributes<HTMLHeadingElement>) {
  const dialog = useDialog();
  const local = props;
  const rest = omit(props, "class");
  onSettled(() => {
    dialog.setHasTitle(true);
    return () => dialog.setHasTitle(false);
  });
  return (
    <h2
      id={dialog.titleId}
      data-slot="dialog-title"
      class={cn("text-base leading-none font-medium", local.class)}
      {...rest}
    />
  );
}

export function DialogDescription(
  props: JSX.HTMLAttributes<HTMLParagraphElement>,
) {
  const dialog = useDialog();
  const local = props;
  const rest = omit(props, "class");
  onSettled(() => {
    dialog.setHasDescription(true);
    return () => dialog.setHasDescription(false);
  });
  return (
    <p
      id={dialog.descriptionId}
      data-slot="dialog-description"
      class={cn(
        "text-sm text-muted-foreground *:[a]:underline *:[a]:underline-offset-3 *:[a]:hover:text-foreground",
        local.class,
      )}
      {...rest}
    />
  );
}
