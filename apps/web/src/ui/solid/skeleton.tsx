/** @jsxImportSource @solidjs/web */
import { cn } from "cn";
import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";

export function Skeleton(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const local = props;
  const rest = omit(props, "class");
  return (
    <div
      data-slot="skeleton"
      class={cn("animate-pulse rounded-md bg-muted", local.class)}
      {...rest}
    />
  );
}
