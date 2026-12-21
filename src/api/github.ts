import type { Database } from "./env";

export interface GitHubEnv {
  GITHUB_APP_SLUG?: string;
  GITHUB_APP_CLIENT_ID?: string;
  GITHUB_APP_CLIENT_SECRET?: string;
  GITHUB_TOKEN_KEY?: string;
}

export interface GitHubDeps {
  fetch: (input: string, init?: RequestInit) => Promise<Response>;
  now: () => Date;
}

const json = (data: unknown, status = 200) =>
  Response.json(data, { status, headers: { "Cache-Control": "no-store" } });

const STATE_TTL_SECONDS = 30 * 60;
const USER_AGENT = "wandres.dev";
export const REPO_PATTERN = /^wandres-[a-z0-9][a-z0-9-]{0,80}$/;

const base64url = (bytes: Uint8Array) =>
  btoa(String.fromCharCode(...bytes))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replace(/=+$/, "");
const fromBase64 = (value: string) =>
  Uint8Array.from(atob(value.replaceAll("-", "+").replaceAll("_", "/")), (c) =>
    c.charCodeAt(0),
  );

async function keys(secret: string) {
  const raw = fromBase64(secret.trim());
  if (raw.length !== 32) throw new Error("GITHUB_TOKEN_KEY must be 32 bytes");
  const [aes, hmac] = await Promise.all([
    crypto.subtle.importKey("raw", raw, "AES-GCM", false, [
      "encrypt",
      "decrypt",
    ]),
    crypto.subtle.importKey(
      "raw",
      raw,
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign", "verify"],
    ),
  ]);
  return { aes, hmac };
}

export async function encryptToken(secret: string, token: string) {
  const { aes } = await keys(secret);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const data = new Uint8Array(
    await crypto.subtle.encrypt(
      { name: "AES-GCM", iv },
      aes,
      new TextEncoder().encode(token),
    ),
  );
  return `${base64url(iv)}.${base64url(data)}`;
}

export async function decryptToken(secret: string, sealed: string) {
  const { aes } = await keys(secret);
  const [iv, data] = sealed.split(".");
  const plain = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: fromBase64(iv!) },
    aes,
    fromBase64(data!),
  );
  return new TextDecoder().decode(plain);
}

export async function signState(secret: string, userId: string, now: Date) {
  const { hmac } = await keys(secret);
  const payload = base64url(
    new TextEncoder().encode(
      JSON.stringify({
        u: userId,
        e: Math.floor(now.getTime() / 1000) + STATE_TTL_SECONDS,
      }),
    ),
  );
  const signature = new Uint8Array(
    await crypto.subtle.sign("HMAC", hmac, new TextEncoder().encode(payload)),
  );
  return `${payload}.${base64url(signature)}`;
}

export async function verifyState(secret: string, state: string, now: Date) {
  const { hmac } = await keys(secret);
  const [payload, signature] = state.split(".");
  if (!payload || !signature) return null;
  const valid = await crypto.subtle.verify(
    "HMAC",
    hmac,
    fromBase64(signature),
    new TextEncoder().encode(payload),
  );
  if (!valid) return null;
  const data = JSON.parse(new TextDecoder().decode(fromBase64(payload))) as {
    u?: unknown;
    e?: unknown;
  };
  if (typeof data.u !== "string" || typeof data.e !== "number") return null;
  if (data.e < now.getTime() / 1000) return null;
  return data.u;
}

function configured(env: GitHubEnv) {
  const { GITHUB_APP_SLUG, GITHUB_APP_CLIENT_ID, GITHUB_APP_CLIENT_SECRET } =
    env;
  const { GITHUB_TOKEN_KEY } = env;
  if (
    !GITHUB_APP_SLUG ||
    !GITHUB_APP_CLIENT_ID ||
    !GITHUB_APP_CLIENT_SECRET ||
    !GITHUB_TOKEN_KEY
  )
    return null;
  return {
    slug: GITHUB_APP_SLUG,
    clientId: GITHUB_APP_CLIENT_ID,
    clientSecret: GITHUB_APP_CLIENT_SECRET,
    key: GITHUB_TOKEN_KEY,
  };
}

type TokenGrant = {
  access_token?: string;
  expires_in?: number;
  refresh_token?: string;
  refresh_token_expires_in?: number;
  error?: string;
};

async function oauthToken(
  deps: GitHubDeps,
  params: Record<string, string>,
): Promise<TokenGrant> {
  const response = await deps.fetch(
    "https://github.com/login/oauth/access_token",
    {
      method: "POST",
      headers: {
        accept: "application/json",
        "content-type": "application/x-www-form-urlencoded",
        "user-agent": USER_AGENT,
      },
      body: new URLSearchParams(params),
    },
  );
  return (await response.json()) as TokenGrant;
}

async function githubApi(
  deps: GitHubDeps,
  token: string,
  path: string,
  init: RequestInit = {},
) {
  return deps.fetch(`https://api.github.com${path}`, {
    ...init,
    headers: {
      accept: "application/vnd.github+json",
      authorization: `Bearer ${token}`,
      "user-agent": USER_AGENT,
      "x-github-api-version": "2022-11-28",
      ...(init.body ? { "content-type": "application/json" } : {}),
    },
  });
}

const expiresAt = (now: Date, seconds = 0) =>
  new Date(now.getTime() + seconds * 1000).toISOString();

async function storeGrant(
  db: Database,
  key: string,
  userId: string,
  grant: Required<Pick<TokenGrant, "refresh_token">> & TokenGrant,
  github: { id: number; login: string },
  now: Date,
) {
  await db
    .prepare(
      "INSERT INTO github_authorization(user_id,github_user_id,github_login,refresh_token,refresh_expires_at,updated_at) VALUES(?,?,?,?,?,?) ON CONFLICT(user_id) DO UPDATE SET github_user_id=excluded.github_user_id,github_login=excluded.github_login,refresh_token=excluded.refresh_token,refresh_expires_at=excluded.refresh_expires_at,updated_at=excluded.updated_at",
    )
    .bind(
      userId,
      github.id,
      github.login,
      await encryptToken(key, grant.refresh_token),
      expiresAt(now, grant.refresh_token_expires_in ?? 15_897_600),
      now.toISOString(),
    )
    .run();
}

async function authorizationNeeded(
  config: NonNullable<ReturnType<typeof configured>>,
  userId: string,
  now: Date,
) {
  const state = encodeURIComponent(await signState(config.key, userId, now));
  return json(
    {
      error: "github_authorization_required",
      installUrl: `https://github.com/apps/${config.slug}/installations/new?state=${state}`,
      authorizeUrl: `https://github.com/login/oauth/authorize?client_id=${encodeURIComponent(config.clientId)}&state=${state}`,
    },
    409,
  );
}

const page = (title: string, body: string, status = 200) =>
  new Response(
    `<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${title}</title><body style="font-family:system-ui;max-width:32rem;margin:4rem auto;padding:0 1rem"><h1>${title}</h1><p>${body}</p></body></html>`,
    {
      status,
      headers: {
        "content-type": "text/html; charset=utf-8",
        "Cache-Control": "no-store",
      },
    },
  );

export async function githubCallback(
  request: Request,
  env: GitHubEnv,
  db: Database,
  deps: GitHubDeps,
) {
  const config = configured(env);
  if (!config)
    return page("GitHub no está configurado", "Inténtalo más tarde.", 503);
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const now = deps.now();
  const userId = state ? await verifyState(config.key, state, now) : null;
  if (!code || !userId)
    return page(
      "No pudimos conectar GitHub",
      "El enlace venció o no es válido. Vuelve a la app de wandres y pide conectar GitHub otra vez.",
      400,
    );
  const grant = await oauthToken(deps, {
    client_id: config.clientId,
    client_secret: config.clientSecret,
    code,
  });
  if (!grant.access_token || !grant.refresh_token)
    return page(
      "No pudimos conectar GitHub",
      "GitHub rechazó la autorización. Vuelve a intentarlo desde la app.",
      400,
    );
  const user = await githubApi(deps, grant.access_token, "/user");
  if (!user.ok)
    return page(
      "No pudimos conectar GitHub",
      "Inténtalo de nuevo en unos minutos.",
      502,
    );
  const github = (await user.json()) as { id: number; login: string };
  await storeGrant(
    db,
    config.key,
    userId,
    { ...grant, refresh_token: grant.refresh_token },
    github,
    now,
  );
  return page(
    "GitHub conectado",
    `Tu cuenta <strong>${github.login.replace(/[^A-Za-z0-9-]/g, "")}</strong> quedó conectada. Puedes volver a la app de wandres.`,
  );
}

export async function githubToken(
  request: Request,
  env: GitHubEnv,
  db: Database,
  userId: string,
  deps: GitHubDeps,
  body: unknown,
) {
  const config = configured(env);
  if (!config) return json({ error: "github_unavailable" }, 503);
  if (request.method !== "POST")
    return json({ error: "method_not_allowed" }, 405);
  const { repo, create } = (body ?? {}) as { repo?: unknown; create?: unknown };
  if (typeof repo !== "string" || !REPO_PATTERN.test(repo))
    return json({ error: "invalid_repo" }, 400);
  const now = deps.now();
  const stored = await db
    .prepare(
      "SELECT github_login,refresh_token,refresh_expires_at FROM github_authorization WHERE user_id=?",
    )
    .bind(userId)
    .first<{
      github_login: string;
      refresh_token: string;
      refresh_expires_at: string;
    }>();
  if (!stored || Date.parse(stored.refresh_expires_at) <= now.getTime())
    return authorizationNeeded(config, userId, now);

  const grant = await oauthToken(deps, {
    client_id: config.clientId,
    client_secret: config.clientSecret,
    grant_type: "refresh_token",
    refresh_token: await decryptToken(config.key, stored.refresh_token),
  });
  if (!grant.access_token || !grant.refresh_token) {
    await db
      .prepare("DELETE FROM github_authorization WHERE user_id=?")
      .bind(userId)
      .run();
    return authorizationNeeded(config, userId, now);
  }
  const user = await githubApi(deps, grant.access_token, "/user");
  if (!user.ok) return json({ error: "github_unavailable" }, 502);
  const github = (await user.json()) as { id: number; login: string };
  await storeGrant(
    db,
    config.key,
    userId,
    { ...grant, refresh_token: grant.refresh_token },
    github,
    now,
  );

  if (create === true) {
    const created = await githubApi(deps, grant.access_token, "/user/repos", {
      method: "POST",
      body: JSON.stringify({ name: repo, private: true, auto_init: false }),
    });
    if (!created.ok && created.status !== 422)
      return json({ error: "github_repo_create_failed" }, 502);
  }
  return json({
    token: grant.access_token,
    expiresAt: expiresAt(now, grant.expires_in ?? 28_800),
    owner: github.login,
    repo,
  });
}
