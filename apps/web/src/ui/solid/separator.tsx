/** @jsxImportSource @solidjs/web */
import { cn } from "cn";
import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";

export interface SeparatorProps extends JSX.HTMLAttributes<HTMLDivElement> {
  orientation?: "horizontal" | "vertical";
}

export function Separator(props: SeparatorProps) {
  const local = props;
  const rest = omit(props, "class", "orientation");
  const orientation = () => local.orientation ?? "horizontal";
  return (
    <div
      role="separator"
      data-slot="separator"
      aria-orientation={orientation()}
      data-orientation={orientation()}
      class={cn(
        "shrink-0 bg-border data-horizontal:h-px data-horizontal:w-full data-vertical:w-px data-vertical:self-stretch",
        local.class,
      )}
      {...rest}
    />
  );
}
