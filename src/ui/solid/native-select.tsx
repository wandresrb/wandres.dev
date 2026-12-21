/** @jsxImportSource @solidjs/web */
import { cn } from "cn";
import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";

export function NativeSelect(
  props: JSX.SelectHTMLAttributes<HTMLSelectElement>,
) {
  const rest = omit(props, "class");
  return (
    <select
      data-slot="native-select"
      class={cn(
        "h-8 w-full min-w-0 rounded-lg border border-input bg-transparent px-2 py-1 text-sm transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:bg-input/30",
        props.class,
      )}
      {...rest}
    />
  );
}
