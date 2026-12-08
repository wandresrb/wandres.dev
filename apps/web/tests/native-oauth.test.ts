import { beforeAll, beforeEach, expect, mock, test } from "bun:test";
import type { Database as SQLite } from "bun:sqlite";
import type { RuntimeEnv } from "../src/api/env";
import { createAuth, type AuthEnv } from "../src/api/auth";
import { fakeExercises } from "./support/exercise-content";
import { authD1 } from "./support/auth-d1";

const MIGRATIONS = [
  "0002_learning.sql",
  "0003_study_progress.sql",
  "0004_exercise_root.sql",
  "0005_review_event.sql",
  "0006_evidence_source.sql",
  "0007_github_authorization.sql",
  "0008_diagnosis_summary.sql",
  "0009_study_moments.sql",
  "0010_achievements.sql",
  "0011_content_agnostic.sql",
  "0012_concepts.sql",
];
const ORIGIN = "http://localhost:4321";
const CLIENT = "wandres-desktop-test";
const REDIRECT = "http://127.0.0.1/oauth/callback";
const PREVIEW_SUFFIX = "-wandres-dev.wandresrb.workers.dev";
const revision = "c".repeat(64);
const deviceId = "00000000-0000-4000-8000-000000000010";

const runtime: { env: Record<string, unknown> } = { env: {} };
const background: Promise<unknown>[] = [];
mock.module("cloudflare:workers", () => ({
  env: new Proxy(
    {},
    {
      get: (_, key) => runtime.env[key as string],
      has: (_, key) => key in runtime.env,
    },
  ),
  waitUntil: (work: Promise<unknown>) => background.push(work),
}));

mock.module("../src/api/exercise-catalog", () => ({
  exerciseContent: fakeExercises({
    [revision]: { problemId: "heap-a", variants: [], tarea: null },
  }),
}));

let handleApi: (request: Request, path: string) => Promise<Response>;
let handleAuth: (request: Request) => Promise<Response>;
beforeAll(async () => {
  ({ handleApi } = await import("../src/api/routes/api"));
  ({ handleAuth } = await import("../src/api/routes/auth"));
});

const authEnv = (overrides: Partial<AuthEnv> = {}): AuthEnv => ({
  BETTER_AUTH_URL: ORIGIN,
  BETTER_AUTH_SECRET: "s".repeat(40),
  NATIVE_CLIENT_ID: CLIENT,
  GITHUB_CLIENT_ID: "github",
  GITHUB_CLIENT_SECRET: "github-secret",
  GITLAB_CLIENT_ID: "gitlab",
  GITLAB_CLIENT_SECRET: "gitlab-secret",
  TURNSTILE_SECRET_KEY: "turnstile",
  ...overrides,
});

async function seedNative(origin = ORIGIN) {
  const seeded = Bun.spawn(["bun", "scripts/seed-native.ts"], {
    cwd: new URL("..", import.meta.url).pathname,
    env: { ...process.env, BETTER_AUTH_URL: origin, NATIVE_CLIENT_ID: CLIENT },
    stdout: "pipe",
  });
  return new Response(seeded.stdout).text();
}

let db: Awaited<ReturnType<typeof authD1>>["db"];
let sqlite: SQLite;

async function signedCookie(
  env: AuthEnv,
  origin: string,
  userId: string,
  name = "alice",
) {
  const auth = createAuth(env, db as never, origin);
  const context = await auth.$context;
  sqlite
    .query(
      "INSERT OR IGNORE INTO user(id,name,email,emailVerified,createdAt,updatedAt) VALUES(?,?,?,1,datetime('now'),datetime('now'))",
    )
    .run(userId, name, `${name}@wandres.test`);
  const session = await context.internalAdapter.createSession(userId);
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(env.BETTER_AUTH_SECRET),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = Buffer.from(
    await crypto.subtle.sign(
      "HMAC",
      key,
      new TextEncoder().encode(session.token),
    ),
  ).toString("base64");
  return `${context.authCookies.sessionToken.name}=${encodeURIComponent(`${session.token}.${signature}`)}`;
}

const base64url = (bytes: ArrayBuffer) =>
  Buffer.from(bytes).toString("base64url");
async function pkce() {
  const verifier = base64url(crypto.getRandomValues(new Uint8Array(32)).buffer);
  const challenge = base64url(
    await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier)),
  );
  return { verifier, challenge };
}

function authorizeUrl(
  origin: string,
  challenge: string | null,
  extra: Record<string, string> = {},
) {
  const url = new URL("/api/auth/oauth2/authorize", origin);
  const params = {
    client_id: CLIENT,
    redirect_uri: REDIRECT,
    response_type: "code",
    scope: "openid profile email offline_access progress:read progress:write",
    state: "estado-1",
    resource: `${origin}/api`,
    ...(challenge && {
      code_challenge: challenge,
      code_challenge_method: "S256",
    }),
    ...extra,
  };
  for (const [key, value] of Object.entries(params))
    url.searchParams.set(key, value);
  return url;
}

async function authorize(
  origin: string,
  cookie: string,
  challenge: string | null,
  extra: Record<string, string> = {},
) {
  const response = await handleAuth(
    new Request(authorizeUrl(origin, challenge, extra), {
      headers: { cookie },
      redirect: "manual",
    }),
  );
  const location = response.headers.get("location");
  return {
    response,
    location: location ? new URL(location, origin) : undefined,
  };
}

const tokenRequest = (origin: string, params: Record<string, string>) =>
  handleAuth(
    new Request(`${origin}/api/auth/oauth2/token`, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ client_id: CLIENT, ...params }),
    }),
  );

async function login(origin = ORIGIN, scope?: string) {
  const { verifier, challenge } = await pkce();
  const cookie = await signedCookie(
    runtime.env as unknown as AuthEnv,
    origin,
    "alice",
  );
  const { location } = await authorize(
    origin,
    cookie,
    challenge,
    scope ? { scope } : {},
  );
  const code = location!.searchParams.get("code")!;
  const response = await tokenRequest(origin, {
    grant_type: "authorization_code",
    code,
    code_verifier: verifier,
    redirect_uri: REDIRECT,
    resource: `${origin}/api`,
  });
  return {
    response,
    tokens: (await response.clone().json()) as {
      access_token: string;
      refresh_token?: string;
      token_type: string;
      scope?: string;
    },
  };
}

const api = (
  path: string,
  token: string | null,
  init: RequestInit = {},
  origin = ORIGIN,
) =>
  handleApi(
    new Request(`${origin}/api/${path}`, {
      ...init,
      headers: {
        ...(token && { authorization: `Bearer ${token}` }),
        ...init.headers,
      },
    }),
    path,
  );

const attempt = (overrides: Record<string, unknown> = {}) => ({
  deviceId,
  exerciseId: "heap-a",
  artifactRevision: revision,
  attemptId: crypto.randomUUID(),
  startedAt: Date.parse("2026-10-31T10:00:00.000Z"),
  finishedAt: Date.parse("2026-10-31T10:00:05.000Z"),
  outcome: "passed",
  runtimeMs: 120,
  codeHash: null,
  ...overrides,
});

beforeEach(async () => {
  ({ db, sqlite } = await authD1(MIGRATIONS));
  await db.exec(await seedNative());
  runtime.env = {
    ...authEnv(),
    DB: db,
  } satisfies Partial<RuntimeEnv>;
});

test("el flujo del cliente nativo: authorize con PKCE, token y bearer contra la API", async () => {
  const { verifier, challenge } = await pkce();
  const cookie = await signedCookie(
    runtime.env as unknown as AuthEnv,
    ORIGIN,
    "alice",
  );
  const { response, location } = await authorize(ORIGIN, cookie, challenge);
  expect(response.status).toBe(302);
  expect(location!.origin + location!.pathname).toBe(REDIRECT);
  expect(location!.searchParams.get("state")).toBe("estado-1");
  const code = location!.searchParams.get("code")!;
  expect(code).toBeTruthy();

  const rejected = await tokenRequest(ORIGIN, {
    grant_type: "authorization_code",
    code,
    code_verifier: "x".repeat(43),
    redirect_uri: REDIRECT,
    resource: `${ORIGIN}/api`,
  });
  expect(rejected.status).toBeGreaterThanOrEqual(400);
  expect(rejected.status).toBeLessThan(500);

  const { response: tokenResponse, tokens } = await login();
  expect(tokenResponse.status).toBe(200);
  expect(tokens.token_type).toBe("Bearer");
  expect(tokens.refresh_token).toBeTruthy();
  const [, payload] = tokens.access_token.split(".");
  const claims = JSON.parse(Buffer.from(payload!, "base64url").toString());
  expect(claims).toMatchObject({
    iss: `${ORIGIN}/api/auth`,
    client_id: CLIENT,
  });
  expect(claims.aud).toContain(`${ORIGIN}/api`);
  expect(claims.scope.split(" ")).toEqual(
    expect.arrayContaining(["progress:read", "progress:write"]),
  );
  expect(claims.sub).not.toBe(CLIENT);
  expect(verifier).toBeTruthy();

  const me = await api("me", tokens.access_token);
  expect(me.status).toBe(200);
  expect(await me.json()).toEqual({ id: claims.sub });
});

test("userinfo responde con el alumno del token y exige un bearer válido", async () => {
  const { tokens } = await login();
  const info = await handleAuth(
    new Request(`${ORIGIN}/api/auth/oauth2/userinfo`, {
      headers: { authorization: `Bearer ${tokens.access_token}` },
    }),
  );
  expect(info.status).toBe(200);
  expect(await info.json()).toMatchObject({
    email: "alice@wandres.test",
    name: "alice",
  });
  const anonymous = await handleAuth(
    new Request(`${ORIGIN}/api/auth/oauth2/userinfo`),
  );
  expect(anonymous.status).toBeGreaterThanOrEqual(400);
  const forged = await handleAuth(
    new Request(`${ORIGIN}/api/auth/oauth2/userinfo`, {
      headers: { authorization: "Bearer a.b.c" },
    }),
  );
  expect(forged.status).toBeGreaterThanOrEqual(400);
});

test("un intento y un recibo viajan con el bearer y se leen en el snapshot", async () => {
  const { tokens } = await login();
  const body = attempt();
  const sent = await api("progress/attempts", tokens.access_token, {
    method: "POST",
    body: JSON.stringify(body),
  });
  expect(sent.status).toBe(201);
  expect(await sent.json()).toEqual({
    attemptId: body.attemptId,
    accepted: true,
  });
  const snapshot = (await (
    await api("progress", tokens.access_token)
  ).json()) as { attempts: { attemptId: string }[] };
  expect(snapshot.attempts.map((item) => item.attemptId)).toEqual([
    body.attemptId,
  ]);
  await Promise.allSettled(background);
});

test("el bearer de un alumno no lee ni escribe el progreso de otro", async () => {
  const { tokens } = await login();
  await api("progress/attempts", tokens.access_token, {
    method: "POST",
    body: JSON.stringify(attempt()),
  });
  const bobCookie = await signedCookie(
    runtime.env as unknown as AuthEnv,
    ORIGIN,
    "bob",
    "bob",
  );
  const { verifier, challenge } = await pkce();
  const { location } = await authorize(ORIGIN, bobCookie, challenge);
  const bob = (await (
    await tokenRequest(ORIGIN, {
      grant_type: "authorization_code",
      code: location!.searchParams.get("code")!,
      code_verifier: verifier,
      redirect_uri: REDIRECT,
      resource: `${ORIGIN}/api`,
    })
  ).json()) as { access_token: string };
  const snapshot = (await (await api("progress", bob.access_token)).json()) as {
    attempts: unknown[];
  };
  expect(snapshot.attempts).toEqual([]);
  const rows = sqlite
    .query("SELECT DISTINCT user_id FROM study_progress_event")
    .all();
  expect(rows).toEqual([{ user_id: "alice" }]);
});

test("el scope del token decide qué rutas abre", async () => {
  const { tokens } = await login(ORIGIN, "openid progress:read");
  const read = await api("progress", tokens.access_token);
  expect(read.status).toBe(200);
  const write = await api("progress/attempts", tokens.access_token, {
    method: "POST",
    body: JSON.stringify(attempt()),
  });
  expect(write.status).toBe(403);
  expect(await write.json()).toEqual({ error: "insufficient_scope" });
  const review = await api("review/events", tokens.access_token, {
    method: "POST",
    body: "{}",
  });
  expect(review.status).toBe(403);
  const github = await api("github/token", tokens.access_token, {
    method: "POST",
    body: "{}",
  });
  expect(github.status).toBe(403);
  expect(
    sqlite.query("SELECT count(*) AS n FROM study_progress_event").get(),
  ).toEqual({ n: 0 });
});

test("sin bearer válido la API responde 401 y no acepta cookies ajenas al origen", async () => {
  expect((await api("progress", null)).status).toBe(401);
  const garbage = await api("progress", "a.b.c");
  expect(garbage.status).toBe(401);
  expect(await garbage.json()).toEqual({ error: "invalid_token" });
  const malformed = await handleApi(
    new Request(`${ORIGIN}/api/progress`, {
      headers: { authorization: "Basic abc" },
    }),
    "progress",
  );
  expect(malformed.status).toBe(401);
  expect(await malformed.json()).toEqual({ error: "invalid_authorization" });
  const cookie = await signedCookie(
    runtime.env as unknown as AuthEnv,
    ORIGIN,
    "alice",
  );
  const crossSite = await handleApi(
    new Request(`${ORIGIN}/api/progress/attempts`, {
      method: "POST",
      headers: { cookie, origin: "https://evil.example" },
      body: JSON.stringify(attempt()),
    }),
    "progress/attempts",
  );
  expect(crossSite.status).toBe(403);
  const sameSite = await handleApi(
    new Request(`${ORIGIN}/api/progress`, { headers: { cookie } }),
    "progress",
  );
  expect(sameSite.status).toBe(200);
});

test("el refresh token rinde un access token nuevo que la API acepta", async () => {
  const { tokens } = await login();
  const refreshed = await tokenRequest(ORIGIN, {
    grant_type: "refresh_token",
    refresh_token: tokens.refresh_token!,
    resource: `${ORIGIN}/api`,
  });
  expect(refreshed.status).toBe(200);
  const next = (await refreshed.json()) as { access_token: string };
  expect(next.access_token).not.toBe(tokens.access_token);
  expect((await api("me", next.access_token)).status).toBe(200);
});

test("el servidor rechaza lo que el cliente nativo no debe poder hacer", async () => {
  const cookie = await signedCookie(
    runtime.env as unknown as AuthEnv,
    ORIGIN,
    "alice",
  );
  const { challenge } = await pkce();
  const noPkce = await authorize(ORIGIN, cookie, null);
  expect(noPkce.location?.searchParams.get("code") ?? null).toBeNull();
  const foreign = await authorize(ORIGIN, cookie, challenge, {
    redirect_uri: "https://evil.example/callback",
  });
  expect(foreign.location?.origin).not.toBe("https://evil.example");
  const noResource = await authorize(ORIGIN, cookie, challenge, {
    resource: "https://evil.example/api",
  });
  expect(noResource.location?.searchParams.get("code") ?? null).toBeNull();
  const credentials = await tokenRequest(ORIGIN, {
    grant_type: "client_credentials",
    scope: "progress:write",
    resource: `${ORIGIN}/api`,
  });
  expect(credentials.status).toBeGreaterThanOrEqual(400);
  expect(await credentials.text()).not.toContain("access_token");
  const register = await handleAuth(
    new Request(`${ORIGIN}/api/auth/oauth2/register`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ redirect_uris: ["https://evil.example/cb"] }),
    }),
  );
  expect(register.status).toBeGreaterThanOrEqual(400);
  const jwtToken = await handleAuth(
    new Request(`${ORIGIN}/api/auth/token`, { headers: { cookie } }),
  );
  expect(jwtToken.status).toBe(404);
});

test("el JWKS publica la clave que verifica el bearer", async () => {
  await login();
  const jwks = await handleAuth(new Request(`${ORIGIN}/api/auth/jwks`));
  expect(jwks.status).toBe(200);
  const { keys } = (await jwks.json()) as {
    keys: { kty: string; d?: string }[];
  };
  expect(keys.length).toBeGreaterThan(0);
  expect(keys.every((key) => key.kty === "OKP" && key.d === undefined)).toBe(
    true,
  );
});

test("en un preview, linkPreviewClients abre authorize para el origen de la rama y nada más", async () => {
  const preview = "https://rama-x-wandres-dev.wandresrb.workers.dev";
  runtime.env = {
    ...authEnv({ BETTER_AUTH_PREVIEW_HOST_SUFFIX: PREVIEW_SUFFIX }),
    DB: db,
  };
  delete runtime.env.BETTER_AUTH_URL;
  const env = runtime.env as unknown as AuthEnv;
  const direct = createAuth(env, db as never, preview);
  const cookie = await signedCookie(env, preview, "alice");
  const { challenge } = await pkce();
  const before = await direct.handler(
    new Request(authorizeUrl(preview, challenge), {
      headers: { cookie },
      redirect: "manual",
    }),
  );
  expect(
    new URL(before.headers.get("location") ?? preview).searchParams.get("code"),
  ).toBeNull();
  const linked = await authorize(preview, cookie, challenge);
  expect(linked.location!.origin + linked.location!.pathname).toBe(REDIRECT);
  expect(linked.location!.searchParams.get("code")).toBeTruthy();
  const other = await authorize(preview, cookie, challenge, {
    resource: "https://otra-wandres-dev.wandresrb.workers.dev/api",
  });
  expect(other.location?.searchParams.get("code") ?? null).toBeNull();
});
