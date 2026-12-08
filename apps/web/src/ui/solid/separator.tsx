/** @jsxImportSource solid-js */
import { cn } from "cn";
import { splitProps, type JSX } from "solid-js";

export interface SeparatorProps extends JSX.HTMLAttributes<HTMLDivElement> {
  orientation?: "horizontal" | "vertical";
}

export function Separator(props: SeparatorProps) {
  const [local, rest] = splitProps(props, ["class", "orientation"]);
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
