/** @jsxImportSource @solidjs/web */
import { cn } from "cn";
import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import { badgeVariants, type BadgeVariantsProps } from "../variants/badge";

export { badgeVariants };

export interface BadgeProps
  extends JSX.HTMLAttributes<HTMLSpanElement>, BadgeVariantsProps {}

export function Badge(props: BadgeProps) {
  const local = props;
  const rest = omit(props, "class", "variant");
  return (
    <span
      data-slot="badge"
      data-variant={local.variant ?? "default"}
      class={cn(badgeVariants({ variant: local.variant }), local.class)}
      {...rest}
    />
  );
}
