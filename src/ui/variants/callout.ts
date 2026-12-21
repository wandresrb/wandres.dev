export const calloutTones = {
  neutral: "border-border bg-card text-card-foreground",
  info: "border-info/25 bg-info/10 text-info",
  success: "border-success/25 bg-success/10 text-success",
  warning: "border-warning/25 bg-warning/10 text-warning",
  error: "border-destructive/25 bg-destructive/10 text-destructive",
} as const;

export type CalloutTone = keyof typeof calloutTones;
