export type Handler<Ev> =
  | ((event: Ev) => void)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  | { 0: (data: any, event: Ev) => void; 1: any };

export function callHandler<Ev>(
  handler: Handler<Ev> | undefined,
  event: Ev,
): void {
  if (!handler) return;
  if (typeof handler === "function") handler(event);
  else handler[0](handler[1], event);
}
