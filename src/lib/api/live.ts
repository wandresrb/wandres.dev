export type LiveNotice = { type: "progress" | "review"; at: string };

const listeners = new Set<(notice: LiveNotice) => void>();
let socket: WebSocket | undefined;
let retry: ReturnType<typeof setTimeout> | undefined;
let delay = 2_000;

function connect() {
  const url = new URL("/api/live", window.location.href);
  url.protocol = url.protocol === "https:" ? "wss:" : "ws:";
  const current = new WebSocket(url);
  socket = current;
  current.addEventListener("open", () => (delay = 2_000));
  current.addEventListener("message", (event) => {
    let notice: LiveNotice;
    try {
      notice = JSON.parse(String(event.data)) as LiveNotice;
    } catch {
      return;
    }
    for (const listener of listeners) listener(notice);
  });
  current.addEventListener("close", () => {
    if (socket !== current) return;
    socket = undefined;
    retry = setTimeout(() => {
      retry = undefined;
      if (listeners.size) connect();
    }, delay);
    delay = Math.min(delay * 2, 60_000);
  });
}

export function subscribeLive(
  onNotice: (notice: LiveNotice) => void,
): () => void {
  listeners.add(onNotice);
  if (listeners.size === 1 && !socket && retry === undefined) connect();
  return () => {
    listeners.delete(onNotice);
    if (listeners.size) return;
    clearTimeout(retry);
    retry = undefined;
    const closing = socket;
    socket = undefined;
    delay = 2_000;
    closing?.close(1000, "unmount");
  };
}
