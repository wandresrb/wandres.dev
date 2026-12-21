import { runtimeEnv } from "@api/env";
import { authInstance } from "@lib/auth-instance";
import { FormError, type Fields } from "./form";

export const userRoles = { user: "Usuario", admin: "Admin" } as const;

const PAGE = 50;

export async function listUsers(
  headers: Headers,
  search: string | null,
  page: number,
) {
  const { instance } = await authInstance();
  const result = await instance.api.listUsers({
    headers,
    query: {
      limit: PAGE,
      offset: (page - 1) * PAGE,
      sortBy: "createdAt",
      sortDirection: "desc",
      ...(search
        ? {
            searchValue: search,
            searchField: "email",
            searchOperator: "contains",
          }
        : {}),
    },
  });
  const ids = result.users.map((u) => u.id);
  const providers = new Map<string, string[]>();
  if (ids.length) {
    const { results } = await runtimeEnv()
      .DB.prepare(
        `SELECT "userId" AS user_id, "providerId" AS provider FROM account WHERE "userId" IN (${ids.map(() => "?").join(",")})`,
      )
      .bind(...ids)
      .all<{ user_id: string; provider: string }>();
    for (const row of results)
      providers.set(row.user_id, [
        ...(providers.get(row.user_id) ?? []),
        row.provider,
      ]);
  }
  return {
    users: result.users.map((u) => ({
      ...u,
      providers: providers.get(u.id) ?? [],
    })),
    total: result.total,
    pages: Math.max(1, Math.ceil(result.total / PAGE)),
  };
}

export async function updateUser(
  headers: Headers,
  selfId: string,
  fields: Fields,
  intent: string,
) {
  const { instance } = await authInstance();
  const userId = fields.text("id");
  if (userId === selfId) throw new FormError("self");
  switch (intent) {
    case "role":
      await instance.api.setRole({
        headers,
        body: { userId, role: fields.oneOf("role", ["user", "admin"]) },
      });
      return;
    case "ban":
      await instance.api.banUser({
        headers,
        body: { userId, banReason: fields.optional("reason") ?? undefined },
      });
      return;
    case "unban":
      await instance.api.unbanUser({ headers, body: { userId } });
      return;
    case "revoke":
      await instance.api.revokeUserSessions({ headers, body: { userId } });
      return;
    default:
      throw new FormError("invalid");
  }
}
