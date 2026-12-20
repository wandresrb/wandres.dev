import { verifyJwsAccessToken } from "better-auth/oauth2";
import type { createAuth } from "./auth";

async function verifiedClaims(
  auth: ReturnType<typeof createAuth>,
  token: string,
  origin: string,
) {
  const jwks = await auth.api.getJwks();
  let claims;
  try {
    claims = await verifyJwsAccessToken(token, {
      jwksFetch: async () => jwks,
      verifyOptions: {
        issuer: `${origin}/api/auth`,
        audience: `${origin}/api`,
      },
    });
  } catch {
    throw { status: "UNAUTHORIZED" };
  }
  if (
    typeof claims.sub !== "string" ||
    claims.cnf !== undefined ||
    typeof claims.scope !== "string"
  ) {
    throw { status: "UNAUTHORIZED" };
  }
  return {
    sub: claims.sub,
    clientId:
      typeof claims.client_id === "string" ? claims.client_id : undefined,
    scopes: claims.scope.split(" "),
  };
}

export async function verifyDesktopBearer(
  auth: ReturnType<typeof createAuth>,
  token: string,
  origin: string,
  requiredScope:
    | "progress:read"
    | "progress:write"
    | "checker:read"
    | "review:read"
    | "review:write"
    | "github:token",
): Promise<string> {
  const claims = await verifiedClaims(auth, token, origin);
  if (claims.clientId !== undefined && claims.sub === claims.clientId) {
    throw { status: "UNAUTHORIZED" };
  }
  if (!claims.scopes.includes(requiredScope)) throw { status: "FORBIDDEN" };
  return claims.sub;
}

export function bearerVerificationFailure(error: unknown): Response {
  const status =
    error && typeof error === "object" && "status" in error
      ? error.status
      : undefined;
  if (status === "FORBIDDEN" || status === 403) {
    return Response.json(
      { error: "insufficient_scope" },
      { status: 403, headers: { "Cache-Control": "no-store" } },
    );
  }
  if (status === "UNAUTHORIZED" || status === 401) {
    return Response.json(
      { error: "invalid_token" },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  }
  return Response.json(
    { error: "token_verification_unavailable" },
    { status: 503, headers: { "Cache-Control": "no-store" } },
  );
}
