/** @jsxImportSource solid-js */
import { cn } from "cn";
import { splitProps, type JSX } from "solid-js";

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
  const [local, rest] = splitProps(props, ["class", "tone"]);
  return (
    <p
      role="status"
      class={cn("text-sm", TONE[local.tone ?? "neutral"], local.class)}
      {...rest}
    />
  );
}
