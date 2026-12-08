/** @jsxImportSource @solidjs/web */
import { cn } from "cn";
import type { LucideProps } from "@lucide/solid";
import { omit } from "solid-js";
import { LoaderCircleIcon } from "./icons";

export function Spinner(props: LucideProps) {
  const local = props;
  const rest = omit(props, "class");
  return (
    <LoaderCircleIcon
      data-slot="spinner"
      role="status"
      aria-hidden={undefined}
      aria-label="Cargando"
      class={cn("size-4 animate-spin", local.class)}
      {...rest}
    />
  );
}
