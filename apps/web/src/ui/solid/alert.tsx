/** @jsxImportSource @solidjs/web */
import { cn } from "cn";
import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import { alertVariants, type AlertVariantsProps } from "../variants/alert";

export interface AlertProps
  extends JSX.HTMLAttributes<HTMLDivElement>, AlertVariantsProps {}

export function Alert(props: AlertProps) {
  const local = props;
  const rest = omit(props, "class", "variant");
  return (
    <div
      data-slot="alert"
      role="alert"
      class={cn(alertVariants({ variant: local.variant }), local.class)}
      {...rest}
    />
  );
}

export function AlertTitle(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const local = props;
  const rest = omit(props, "class");
  return (
    <div
      data-slot="alert-title"
      class={cn(
        "font-medium group-has-[>svg]/alert:col-start-2 [&_a]:underline [&_a]:underline-offset-3 [&_a]:hover:text-foreground",
        local.class,
      )}
      {...rest}
    />
  );
}

export function AlertDescription(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const local = props;
  const rest = omit(props, "class");
  return (
    <div
      data-slot="alert-description"
      class={cn(
        "text-sm text-pretty text-muted-foreground [&_a]:underline [&_a]:underline-offset-3 [&_a]:hover:text-foreground [&_p:not(:last-child)]:mb-4",
        local.class,
      )}
      {...rest}
    />
  );
}

export function AlertAction(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const local = props;
  const rest = omit(props, "class");
  return (
    <div
      data-slot="alert-action"
      class={cn("absolute top-2 right-2", local.class)}
      {...rest}
    />
  );
}
