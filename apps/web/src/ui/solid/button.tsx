/** @jsxImportSource solid-js */
import { cn } from "cn";
import { splitProps, type JSX } from "solid-js";
import { dataAttrs } from "../primitives/attrs";
import { buttonVariants, type ButtonVariantsProps } from "../variants/button";

export { buttonVariants };

export interface ButtonProps
  extends JSX.ButtonHTMLAttributes<HTMLButtonElement>, ButtonVariantsProps {}

export function Button(props: ButtonProps) {
  const [local, rest] = splitProps(props, ["class", "variant", "size"]);
  return (
    <button
      type="button"
      data-slot="button"
      class={cn(
        buttonVariants({ variant: local.variant, size: local.size }),
        local.class,
      )}
      {...dataAttrs({ disabled: rest.disabled })}
      {...rest}
    />
  );
}
