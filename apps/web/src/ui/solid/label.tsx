/** @jsxImportSource @solidjs/web */
import { cn } from "cn";
import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";

export function Label(props: JSX.LabelHTMLAttributes<HTMLLabelElement>) {
  const local = props;
  const rest = omit(props, "class");
  return (
    <label
      data-slot="label"
      class={cn(
        "flex items-center gap-2 text-sm leading-none font-medium select-none group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-50",
        local.class,
      )}
      {...rest}
    />
  );
}
