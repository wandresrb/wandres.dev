/** @jsxImportSource @solidjs/web */
import { cn } from "cn";
import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";

const TONE = {
  neutral: "text-muted-foreground",
  info: "text-info",
  success: "text-success",
  warning: "text-warning",
  error: "text-destructive",
} as const;

export interface StatusProps extends JSX.HTMLAttributes<HTMLParagraphElement> {
  tone?: keyof typeof TONE;
}

export function Status(props: StatusProps) {
  const local = props;
  const rest = omit(props, "class", "tone");
  return (
    <p
      role="status"
      class={cn("text-sm", TONE[local.tone ?? "neutral"], local.class)}
      {...rest}
    />
  );
}
