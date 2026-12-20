/** @jsxImportSource @solidjs/web */
import { cn } from "cn";
import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import { dataAttrs } from "../primitives/attrs";
import { buttonVariants, type ButtonVariantsProps } from "../variants/button";

export { buttonVariants };

export interface ButtonProps
  extends JSX.ButtonHTMLAttributes<HTMLButtonElement>, ButtonVariantsProps {}

export function Button(props: ButtonProps) {
  const rest = omit(props, "class", "variant", "size");
  return (
    <button
      type="button"
      data-slot="button"
      class={cn(
        buttonVariants({ variant: props.variant, size: props.size }),
        props.class,
      )}
      {...dataAttrs({ disabled: Boolean(rest.disabled) })}
      {...rest}
    />
  );
}
