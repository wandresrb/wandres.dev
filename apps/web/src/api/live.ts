import type { UserHubNamespace } from "./env";
import type { LiveMessage } from "./user-hub";

const hub = (namespace: UserHubNamespace, userId: string) =>
  namespace.get(namespace.idFromName(userId));

export async function liveUpgrade(
  namespace: UserHubNamespace | undefined,
  request: Request,
  userId: string,
): Promise<Response> {
  if (request.headers.get("upgrade")?.toLowerCase() !== "websocket")
    return Response.json({ error: "websocket_required" }, { status: 426 });
  if (!namespace)
    return Response.json({ error: "live_unavailable" }, { status: 503 });
  return hub(namespace, userId).fetch(request);
}

export function liveNotify(
  namespace: UserHubNamespace,
  userId: string,
  type: LiveMessage["type"],
): Promise<number> {
  return hub(namespace, userId).notify({ type, at: new Date().toISOString() });
}

export function liveNotice(
  path: string,
  method: string,
  status: number,
): "progress" | "review" | null {
  if (method === "GET" || status < 200 || status >= 300) return null;
  if (path.startsWith("review/")) return "review";
  if (
    path.startsWith("progress/") ||
    path === "study/moments/events" ||
    path === "achievements/settings"
  )
    return "progress";
  return null;
}
