import type { AuthEnv } from "./auth";
import type { Database } from "./env";
import { resourceScopes } from "./oauth-scopes";

const linked = new Set<string>();

export async function linkPreviewClients(
  e: AuthEnv,
  db: Database,
  origin: string,
) {
  const client = e.NATIVE_CLIENT_ID;
  if (e.BETTER_AUTH_URL || !client || linked.has(origin)) return;
  const resource = origin + "/api";
  await db.batch([
    db
      .prepare(
        "INSERT INTO oauthResource(id,identifier,name,allowedScopes,accessTokenTtl,disabled,createdAt,updatedAt,policyVersion) VALUES(?,?,'wandres progress',?,900,0,datetime('now'),datetime('now'),1) ON CONFLICT(identifier) DO NOTHING",
      )
      .bind(`preview:${resource}`, resource, JSON.stringify(resourceScopes)),
    db
      .prepare(
        "INSERT INTO oauthClientResource(id,clientId,resourceId,createdAt) SELECT ?,?,?,datetime('now') WHERE EXISTS (SELECT 1 FROM oauthClient WHERE clientId=?) ON CONFLICT DO NOTHING",
      )
      .bind(`preview:${client}:${resource}`, client, resource, client),
  ]);
  const row = await db
    .prepare(
      "SELECT 1 FROM oauthClientResource WHERE clientId=? AND resourceId=?",
    )
    .bind(client, resource)
    .first();
  if (row) linked.add(origin);
}
