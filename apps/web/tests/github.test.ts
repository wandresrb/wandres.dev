import { beforeEach, expect, test } from "bun:test";
import type { Database } from "../src/api/env";
import {
  decryptToken,
  encryptToken,
  githubCallback,
  githubToken,
  signState,
  verifyState,
} from "../src/api/github";
import { sqliteD1 } from "./support/sqlite-d1";

const key = Buffer.from(new Uint8Array(32).fill(7)).toString("base64");
const env = {
  GITHUB_APP_SLUG: "wandres-dev-preview",
  GITHUB_APP_CLIENT_ID: "Iv1.test",
  GITHUB_APP_CLIENT_SECRET: "secret",
  GITHUB_TOKEN_KEY: key,
};
const now = new Date("2026-10-12T10:00:00.000Z");
let db: Database;
let calls: { url: string; body?: string | undefined }[];
let refreshCount: number;

beforeEach(async () => {
  ({ db } = await sqliteD1(["0007_github_authorization.sql"]));
  calls = [];
  refreshCount = 0;
});

const fakeFetch =
  (overrides: { refresh?: "fail"; repo?: number } = {}) =>
  async (input: string, init?: RequestInit) => {
    const url = String(input);
    const body = init?.body ? String(init.body) : undefined;
    calls.push({ url, body });
    if (url.endsWith("/login/oauth/access_token")) {
      const params = new URLSearchParams(body);
      if (params.get("grant_type") === "refresh_token") {
        if (overrides.refresh === "fail")
          return Response.json({ error: "bad_refresh_token" });
        refreshCount += 1;
      }
      return Response.json({
        access_token: `ghu_access_${refreshCount}`,
        expires_in: 28800,
        refresh_token: `ghr_refresh_${refreshCount}`,
        refresh_token_expires_in: 15897600,
      });
    }
    if (url.endsWith("/user")) return Response.json({ id: 42, login: "ana" });
    if (url.endsWith("/user/repos"))
      return new Response("{}", { status: overrides.repo ?? 201 });
    return new Response("not found", { status: 404 });
  };
const deps = (overrides?: Parameters<typeof fakeFetch>[0]) => ({
  fetch: fakeFetch(overrides),
  now: () => now,
});
const callback = async (state: string, code = "code-1") =>
  githubCallback(
    new Request(
      `https://wandres.dev/api/github/callback?code=${code}&installation_id=9&setup_action=install&state=${encodeURIComponent(state)}`,
    ),
    env,
    db,
    deps(),
  );
const token = (body: unknown, overrides?: Parameters<typeof fakeFetch>[0]) =>
  githubToken(
    new Request("https://wandres.dev/api/github/token", { method: "POST" }),
    env,
    db,
    "alice",
    deps(overrides),
    body,
  );

test("cifra los refresh tokens y firma el state con expiración", async () => {
  const sealed = await encryptToken(key, "ghr_x");
  expect(sealed).not.toContain("ghr_x");
  expect(await decryptToken(key, sealed)).toBe("ghr_x");
  const state = await signState(key, "alice", now);
  expect(await verifyState(key, state, now)).toBe("alice");
  const [payload, signature] = state.split(".");
  const flipped = `${payload}.${signature!.slice(0, 10)}${signature![10] === "A" ? "B" : "A"}${signature!.slice(11)}`;
  expect(await verifyState(key, flipped, now)).toBeNull();
  const forged = `${Buffer.from(JSON.stringify({ u: "bob", e: 9e9 })).toString("base64url")}.${signature}`;
  expect(await verifyState(key, forged, now)).toBeNull();
  expect(
    await verifyState(key, state, new Date(now.getTime() + 31 * 60 * 1000)),
  ).toBeNull();
});

test("sin autorización responde 409 con las URLs de instalación y autorización", async () => {
  const response = await token({ repo: "wandres-ds-heap-rust", create: true });
  expect(response.status).toBe(409);
  const body = (await response.json()) as {
    installUrl: string;
    authorizeUrl: string;
  };
  expect(body.installUrl).toStartWith(
    "https://github.com/apps/wandres-dev-preview/installations/new?state=",
  );
  expect(body.authorizeUrl).toContain("client_id=Iv1.test");
  const state = decodeURIComponent(
    new URL(body.installUrl).searchParams.get("state")!,
  );
  expect(await verifyState(key, state, now)).toBe("alice");
});

test("el callback guarda la autorización y el token crea el repo y rota el refresh", async () => {
  const page = await callback(await signState(key, "alice", now));
  expect(page.status).toBe(200);
  expect(await page.text()).toContain("ana");
  const stored = await db
    .prepare(
      "SELECT github_login,refresh_token FROM github_authorization WHERE user_id=?",
    )
    .bind("alice")
    .first<{ github_login: string; refresh_token: string }>();
  expect(stored?.github_login).toBe("ana");
  expect(stored?.refresh_token).not.toContain("ghr_");

  const response = await token({ repo: "wandres-ds-heap-rust", create: true });
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({
    token: "ghu_access_1",
    expiresAt: "2026-10-12T18:00:00.000Z",
    owner: "ana",
    repo: "wandres-ds-heap-rust",
  });
  const repoCall = calls.find((call) => call.url.endsWith("/user/repos"));
  expect(JSON.parse(repoCall!.body!)).toEqual({
    name: "wandres-ds-heap-rust",
    private: true,
    auto_init: false,
  });
  const rotated = await db
    .prepare("SELECT refresh_token FROM github_authorization WHERE user_id=?")
    .bind("alice")
    .first<{ refresh_token: string }>();
  expect(await decryptToken(key, rotated!.refresh_token)).toBe("ghr_refresh_1");
  expect(
    (await token({ repo: "wandres-ds-heap-rust", create: true }, { repo: 422 }))
      .status,
  ).toBe(200);
});

test("un refresh revocado borra la autorización y vuelve a pedirla", async () => {
  await callback(await signState(key, "alice", now));
  const response = await token(
    { repo: "wandres-ds-heap-rust" },
    { refresh: "fail" },
  );
  expect(response.status).toBe(409);
  const left = await db
    .prepare("SELECT 1 FROM github_authorization WHERE user_id=?")
    .bind("alice")
    .first();
  expect(left).toBeNull();
});

test("rechaza repos fuera del prefijo, callbacks sin state válido y falta de configuración", async () => {
  expect((await token({ repo: "otro-repo" })).status).toBe(400);
  expect((await token({ repo: "wandres-../x" })).status).toBe(400);
  expect((await callback("nope")).status).toBe(400);
  const missing = await githubToken(
    new Request("https://wandres.dev/api/github/token", { method: "POST" }),
    {},
    db,
    "alice",
    deps(),
    { repo: "wandres-ds-heap-rust" },
  );
  expect(missing.status).toBe(503);
});
