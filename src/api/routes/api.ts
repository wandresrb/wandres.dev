import { achievementsRequest, syncAchievements } from "../achievements";
import { studyTopicsRequest } from "../study-topics";
import { authOrigin, createAuth, getSession, withSetCookies } from "../auth";
import { runtimeEnv } from "../env";
import { LIVE_HEADER, learningRequest, readJson } from "../learning";
import { validateStudyExercise } from "../exercise-validator";
import {
  bearerVerificationFailure,
  verifyDesktopBearer,
} from "../bearer-verification";
import { exerciseContent } from "../exercise-catalog";
import { rateLimitResponse } from "../rate-limit";
import { reviewRequest } from "../review";
import { githubCallback, githubToken } from "../github";
import { liveNotice, liveNotify, liveUpgrade } from "../live";
import { waitUntil } from "cloudflare:workers";
const json = (data: unknown, status = 200) =>
  Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
const githubDeps = {
  fetch: (...args: Parameters<typeof fetch>) => fetch(...args),
  now: () => new Date(),
};
const bearerScope = (path: string, method: string) =>
  path === "github/token"
    ? "github:token"
    : path === "live"
      ? "progress:read"
      : path.startsWith("review/")
        ? method === "GET"
          ? "review:read"
          : "review:write"
        : method === "GET"
          ? "progress:read"
          : "progress:write";
export async function handleApi(request: Request, path: string) {
  const e = runtimeEnv();
  const origin = authOrigin(e);
  const auth = createAuth(
    e,
    e.DB as unknown as Parameters<typeof createAuth>[1],
    origin,
  );
  let userId: string | undefined;
  let setCookies: string[] = [];
  const authorization = request.headers.get("authorization");
  if (path === "mcp") {
    const { mcpRequest } = await import("../mcp");
    return mcpRequest(request, auth, origin, e.DB);
  }
  if (path === "github/callback")
    return request.method === "GET"
      ? githubCallback(request, e, e.DB, githubDeps)
      : json({ error: "method_not_allowed" }, 405);
  if (authorization !== null) {
    try {
      if (!/^Bearer\s+\S+$/.test(authorization))
        return json({ error: "invalid_authorization" }, 401);
      userId = await verifyDesktopBearer(
        auth,
        authorization.replace(/^Bearer\s+/, ""),
        origin,
        bearerScope(path, request.method),
      );
    } catch (error) {
      return bearerVerificationFailure(error);
    }
  } else {
    try {
      const from = request.headers.get("origin");
      if ((request.method !== "GET" || path === "live") && from !== origin)
        return json({ error: "origin" }, 403);
      const read = await getSession(auth, request.headers);
      userId = read.session?.user.id;
      setCookies = read.setCookies;
    } catch {
      return json({ error: "unauthenticated" }, 401);
    }
  }
  if (!userId)
    return withSetCookies(json({ error: "unauthenticated" }, 401), setCookies);
  return withSetCookies(
    await authorized(request, path, e, origin, userId),
    setCookies,
  );
}

async function authorized(
  request: Request,
  path: string,
  e: ReturnType<typeof runtimeEnv>,
  origin: string,
  userId: string,
): Promise<Response> {
  const limited = await rateLimitResponse(e.API_LIMIT, userId);
  if (limited) return limited;
  if (path === "live") return liveUpgrade(e.USER_HUB, request, userId);
  if (path === "github/token") {
    const body = await readJson(request);
    if ("error" in body)
      return json(
        { error: body.error },
        body.error === "payload_too_large" ? 413 : 400,
      );
    return githubToken(request, e, e.DB, userId, githubDeps, body.value);
  }
  const response =
    path === "achievements" || path === "achievements/settings"
      ? await achievementsRequest(request, path, e.DB, userId)
      : path === "study/topics/progress" || path === "study/moments/events"
        ? await studyTopicsRequest(request, path, e.DB, userId)
        : path.startsWith("review/")
          ? await reviewRequest(request, path, e, userId)
          : await learningRequest(request, path, e, userId, {
              validateExercise: (exercise) =>
                validateStudyExercise(e.DB, exercise, exerciseContent),
              alternatives: (conceptId, level) =>
                exerciseContent.alternatives(conceptId, level),
            });
  if (
    response.ok &&
    request.method !== "GET" &&
    (path.startsWith("progress/") || path === "review/events")
  ) {
    waitUntil(
      syncAchievements(e.DB, userId).catch(() =>
        console.error("achievement_projection_failed"),
      ),
    );
  }
  const notices = new Set<"progress" | "review" | null>([
    liveNotice(path, request.method, response.status),
    response.headers.get(LIVE_HEADER) === "review" ? "review" : null,
  ]);
  const hub = e.USER_HUB;
  if (hub)
    for (const notice of notices)
      if (notice) waitUntil(liveNotify(hub, userId, notice).catch(() => 0));
  return response;
}
