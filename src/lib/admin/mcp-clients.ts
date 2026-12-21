import { MCP_SCOPES, mcpResource } from "@api/auth";
import { runtimeEnv } from "@api/env";
import { authInstance } from "@lib/auth-instance";
import { FormError, type Fields } from "./form";

const LOOPBACK = /^http:\/\/(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?\//;

export async function mcpSettings() {
  const { origin } = await authInstance();
  const resource = mcpResource(origin);
  const { results } = await runtimeEnv()
    .DB.prepare(
      `SELECT c."clientId" AS client_id, c."name" AS name, c."redirectUris" AS redirect_uris,
              c."createdAt" AS created_at, u."email" AS owner,
              (SELECT max(t."createdAt") FROM "oauthRefreshToken" t WHERE t."clientId" = c."clientId") AS last_used
         FROM "oauthClient" c
         JOIN "oauthClientResource" r ON r."clientId" = c."clientId" AND r."resourceId" = ?
         LEFT JOIN "user" u ON u."id" = c."userId"
        ORDER BY c."createdAt" DESC`,
    )
    .bind(resource)
    .all<{
      client_id: string;
      name: string | null;
      redirect_uris: string;
      created_at: string | null;
      owner: string | null;
      last_used: string | null;
    }>();
  return {
    resource,
    clients: results.map((c) => ({
      ...c,
      redirectUris: JSON.parse(c.redirect_uris) as string[],
    })),
  };
}

export async function updateMcpClients(
  headers: Headers,
  fields: Fields,
  intent: string,
): Promise<string | void> {
  const { instance, origin } = await authInstance();
  switch (intent) {
    case "create": {
      const name = fields.text("name");
      const redirect = fields.text("redirect_uri");
      let url: URL;
      try {
        url = new URL(redirect);
      } catch {
        throw new FormError("invalid");
      }
      const loopback = LOOPBACK.test(url.href);
      if (!loopback && url.protocol !== "https:")
        throw new FormError("invalid");
      const client = await instance.api.adminCreateOAuthClient({
        headers,
        body: {
          client_name: name,
          redirect_uris: [url.href],
          token_endpoint_auth_method: "none",
          grant_types: ["authorization_code", "refresh_token"],
          response_types: ["code"],
          application_type: loopback ? "native" : "web",
          scope: ["openid", "offline_access", ...MCP_SCOPES].join(" "),
          resources: [mcpResource(origin)],
          require_pkce: true,
        },
      });
      return `/admin/settings?created=${encodeURIComponent(client.client_id)}`;
    }
    case "delete": {
      const clientId = fields.text("client_id");
      await runtimeEnv()
        .DB.prepare(
          `DELETE FROM "oauthClient" WHERE "clientId" = ? AND "clientId" IN (SELECT "clientId" FROM "oauthClientResource" WHERE "resourceId" = ?)`,
        )
        .bind(clientId, mcpResource(origin))
        .run();
      return;
    }
    default:
      throw new FormError("invalid");
  }
}
