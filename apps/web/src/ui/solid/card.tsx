/** @jsxImportSource @solidjs/web */
import { cn } from "cn";
import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";

type Props = JSX.HTMLAttributes<HTMLDivElement>;

export interface CardProps extends Props {
  size?: "default" | "sm";
}

export function Card(props: CardProps) {
  const local = props;
  const rest = omit(props, "class", "size");
  return (
    <div
      data-slot="card"
      data-size={local.size ?? "default"}
      class={cn(
        "group/card flex flex-col gap-(--card-spacing) overflow-hidden rounded-xl bg-card py-(--card-spacing) text-sm text-card-foreground ring-1 ring-foreground/10 [--card-spacing:--spacing(4)] has-data-[slot=card-footer]:pb-0 has-[>img:first-child]:pt-0 data-[size=sm]:[--card-spacing:--spacing(3)] data-[size=sm]:has-data-[slot=card-footer]:pb-0 *:[img:first-child]:rounded-t-xl *:[img:last-child]:rounded-b-xl",
        local.class,
      )}
      {...rest}
    />
  );
}

export function CardHeader(props: Props) {
  const local = props;
  const rest = omit(props, "class");
  return (
    <div
      data-slot="card-header"
      class={cn(
        "group/card-header @container/card-header grid auto-rows-min items-start gap-1 rounded-t-xl px-(--card-spacing) has-data-[slot=card-action]:grid-cols-[1fr_auto] has-data-[slot=card-description]:grid-rows-[auto_auto] [.border-b]:pb-(--card-spacing)",
        local.class,
      )}
      {...rest}
    />
  );
}

export function CardTitle(props: Props) {
  const local = props;
  const rest = omit(props, "class");
  return (
    <div
      data-slot="card-title"
      class={cn(
        "text-base leading-snug font-medium group-data-[size=sm]/card:text-sm",
        local.class,
      )}
      {...rest}
    />
  );
}

export function CardDescription(props: Props) {
  const local = props;
  const rest = omit(props, "class");
  return (
    <div
      data-slot="card-description"
      class={cn("text-sm text-muted-foreground", local.class)}
      {...rest}
    />
  );
}

export function CardAction(props: Props) {
  const local = props;
  const rest = omit(props, "class");
  return (
    <div
      data-slot="card-action"
      class={cn(
        "col-start-2 row-span-2 row-start-1 self-start justify-self-end",
        local.class,
      )}
      {...rest}
    />
  );
}

export function CardContent(props: Props) {
  const local = props;
  const rest = omit(props, "class");
  return (
    <div
      data-slot="card-content"
      class={cn("px-(--card-spacing)", local.class)}
      {...rest}
    />
  );
}

export function CardFooter(props: Props) {
  const local = props;
  const rest = omit(props, "class");
  return (
    <div
      data-slot="card-footer"
      class={cn(
        "flex items-center rounded-b-xl border-t bg-muted/50 p-(--card-spacing)",
        local.class,
      )}
      {...rest}
    />
  );
}
