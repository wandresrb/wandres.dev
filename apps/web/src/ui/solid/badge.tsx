/** @jsxImportSource solid-js */
import { cn } from "cn";
import { splitProps, type JSX } from "solid-js";
import { badgeVariants, type BadgeVariantsProps } from "../variants/badge";

export { badgeVariants };

export interface BadgeProps
  extends JSX.HTMLAttributes<HTMLSpanElement>, BadgeVariantsProps {}

export function Badge(props: BadgeProps) {
  const [local, rest] = splitProps(props, ["class", "variant"]);
  return (
    <span
      data-slot="badge"
      data-variant={local.variant ?? "default"}
      class={cn(badgeVariants({ variant: local.variant }), local.class)}
      {...rest}
    />
  );
}
