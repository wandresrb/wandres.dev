/** @jsxImportSource solid-js */
import { cn } from "cn";
import { splitProps, type JSX } from "solid-js";

export function Skeleton(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <div
      data-slot="skeleton"
      class={cn("animate-pulse rounded-md bg-muted", local.class)}
      {...rest}
    />
  );
}
