import { authOrigin, createAuth } from "../auth";
import { runtimeEnv } from "../env";
import { linkPreviewClients } from "../preview-oauth";
import { clientIp, rateLimitResponse } from "../rate-limit";
export async function handleAuth(request: Request) {
  const e = runtimeEnv();
  if (request.method !== "GET") {
    const limited = await rateLimitResponse(e.AUTH_LIMIT, clientIp(request));
    if (limited) return limited;
  }
  const origin = authOrigin(e, request.url);
  await linkPreviewClients(e, e.DB, origin);
  return createAuth(
    e,
    e.DB as unknown as Parameters<typeof createAuth>[1],
    origin,
  ).handler(request);
}
