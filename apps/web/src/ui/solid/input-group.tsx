/** @jsxImportSource @solidjs/web */
import { cn } from "cn";
import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import { callHandler } from "../primitives/handlers";
import {
  inputGroupAddonVariants,
  inputGroupButtonVariants,
  type InputGroupAddonVariantsProps,
  type InputGroupButtonVariantsProps,
} from "../variants/input-group";
import { Button, type ButtonProps } from "./button";
import { Input } from "./input";
import { Textarea } from "./textarea";

export function InputGroup(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const local = props;
  const rest = omit(props, "class");
  return (
    <div
      data-slot="input-group"
      role="group"
      class={cn(
        "group/input-group relative flex h-8 w-full min-w-0 items-center rounded-lg border border-input transition-colors outline-none in-data-[slot=combobox-content]:focus-within:border-inherit in-data-[slot=combobox-content]:focus-within:ring-0 has-disabled:bg-input/50 has-disabled:opacity-50 has-[[data-slot=input-group-control]:focus-visible]:border-ring has-[[data-slot=input-group-control]:focus-visible]:ring-3 has-[[data-slot=input-group-control]:focus-visible]:ring-ring/50 has-[[data-slot][aria-invalid=true]]:border-destructive has-[[data-slot][aria-invalid=true]]:ring-3 has-[[data-slot][aria-invalid=true]]:ring-destructive/20 has-[>[data-align=block-end]]:h-auto has-[>[data-align=block-end]]:flex-col has-[>[data-align=block-start]]:h-auto has-[>[data-align=block-start]]:flex-col has-[>textarea]:h-auto dark:bg-input/30 dark:has-disabled:bg-input/80 dark:has-[[data-slot][aria-invalid=true]]:ring-destructive/40 has-[>[data-align=block-end]]:[&>input]:pt-3 has-[>[data-align=block-start]]:[&>input]:pb-3 has-[>[data-align=inline-end]]:[&>input]:pr-1.5 has-[>[data-align=inline-start]]:[&>input]:pl-1.5",
        local.class,
      )}
      {...rest}
    />
  );
}

export interface InputGroupAddonProps
  extends JSX.HTMLAttributes<HTMLDivElement>, InputGroupAddonVariantsProps {}

export function InputGroupAddon(props: InputGroupAddonProps) {
  const local = props;
  const rest = omit(props, "class", "align", "onClick");
  return (
    <div
      role="group"
      data-slot="input-group-addon"
      data-align={local.align ?? "inline-start"}
      class={cn(inputGroupAddonVariants({ align: local.align }), local.class)}
      {...rest}
      onClick={(event) => {
        if (!(event.target as HTMLElement).closest("button")) {
          event.currentTarget.parentElement?.querySelector("input")?.focus();
        }
        callHandler(local.onClick, event);
      }}
    />
  );
}

export interface InputGroupButtonProps
  extends Omit<ButtonProps, "size">, InputGroupButtonVariantsProps {}

export function InputGroupButton(props: InputGroupButtonProps) {
  const local = props;
  const rest = omit(props, "class", "size", "variant");
  return (
    <Button
      data-size={local.size ?? "xs"}
      variant={local.variant ?? "ghost"}
      class={cn(inputGroupButtonVariants({ size: local.size }), local.class)}
      {...rest}
    />
  );
}

export function InputGroupText(props: JSX.HTMLAttributes<HTMLSpanElement>) {
  const local = props;
  const rest = omit(props, "class");
  return (
    <span
      class={cn(
        "flex items-center gap-2 text-sm text-muted-foreground [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4",
        local.class,
      )}
      {...rest}
    />
  );
}

export function InputGroupInput(
  props: JSX.InputHTMLAttributes<HTMLInputElement>,
) {
  const local = props;
  const rest = omit(props, "class");
  return (
    <Input
      data-slot="input-group-control"
      class={cn(
        "flex-1 rounded-none border-0 bg-transparent shadow-none ring-0 focus-visible:ring-0 disabled:bg-transparent aria-invalid:ring-0 dark:bg-transparent dark:disabled:bg-transparent",
        local.class,
      )}
      {...rest}
    />
  );
}

export function InputGroupTextarea(
  props: JSX.TextareaHTMLAttributes<HTMLTextAreaElement>,
) {
  const local = props;
  const rest = omit(props, "class");
  return (
    <Textarea
      data-slot="input-group-control"
      class={cn(
        "flex-1 resize-none rounded-none border-0 bg-transparent py-2 shadow-none ring-0 focus-visible:ring-0 disabled:bg-transparent aria-invalid:ring-0 dark:bg-transparent dark:disabled:bg-transparent",
        local.class,
      )}
      {...rest}
    />
  );
}
