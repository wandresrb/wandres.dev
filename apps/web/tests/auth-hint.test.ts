import { describe, expect, test } from "bun:test";
import { memoryAdapter } from "better-auth/adapters/memory";
import {
  ACCOUNT_HINT,
  cookieChange,
  createAuth,
  getSession,
  type AuthEnv,
} from "../src/api/auth";

const env = {
  BETTER_AUTH_URL: "https://wandres.test",
  BETTER_AUTH_SECRET: "a-test-secret-that-is-long-enough-32",
  NATIVE_CLIENT_ID: "n",
  GITHUB_CLIENT_ID: "g",
  GITHUB_CLIENT_SECRET: "g",
  GITLAB_CLIENT_ID: "g",
  GITLAB_CLIENT_SECRET: "g",
  TURNSTILE_SECRET_KEY: "t",
} satisfies AuthEnv;
const DAY = 24 * 60 * 60 * 1000;

async function signed(value: string, secret: string) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const mac = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(value),
  );
  return encodeURIComponent(`${value}.${Buffer.from(mac).toString("base64")}`);
}

async function signedIn(age = 0) {
  const db: Record<string, Record<string, unknown>[]> = {
    user: [],
    session: [],
    account: [],
    verification: [],
    jwks: [],
    oauthClient: [],
    oauthRefreshToken: [],
    oauthAccessToken: [],
    oauthConsent: [],
    oauthResource: [],
  };
  const auth = createAuth(env, memoryAdapter(db), env.BETTER_AUTH_URL);
  const ctx = await auth.$context;
  const user = await ctx.internalAdapter.createUser(
    {
      name: "Ada",
      email: "ada@example.com",
      emailVerified: true,
    },
    { method: "magic-link" },
  );
  const session = await ctx.internalAdapter.createSession(user.id);
  if (age)
    await ctx.internalAdapter.updateSession(session.token, {
      expiresAt: new Date(session.expiresAt.getTime() - age),
    });
  const name = ctx.authCookies.sessionToken.name;
  const cookie = `${name}=${await signed(session.token, env.BETTER_AUTH_SECRET)}`;
  return { auth, ctx, user, session, headers: new Headers({ cookie }) };
}

const hintOf = (setCookies: string[]) =>
  setCookies.find((c) => c.startsWith(`${ACCOUNT_HINT}=`));

describe("cookieChange", () => {
  test("tells a set cookie from an expired one, the last entry wins", () => {
    expect(cookieChange(["a=1; Path=/"], "a")).toBe("set");
    expect(cookieChange(["a=; Max-Age=0; Path=/"], "a")).toBe("expired");
    expect(cookieChange(["a=1; Path=/", "a=; Max-Age=0"], "a")).toBe("expired");
    expect(cookieChange(["ab=1; Path=/"], "a")).toBeUndefined();
  });
});

describe("account hint", () => {
  test("a fresh session is read without rewriting the session cookie", async () => {
    const { auth, headers, user } = await signedIn();
    const read = await getSession(auth, headers);
    expect(read.session?.user.id).toBe(user.id);
    expect(hintOf(read.setCookies)).toBeUndefined();
  });

  test("a refreshed session reaches the browser with the hint", async () => {
    const { auth, ctx, headers, user } = await signedIn(2 * DAY);
    const read = await getSession(auth, headers);
    expect(read.session?.user.id).toBe(user.id);
    expect(
      cookieChange(read.setCookies, ctx.authCookies.sessionToken.name),
    ).toBe("set");
    const hint = hintOf(read.setCookies);
    expect(hint).toContain("Max-Age=604800");
    expect(hint).toContain("Secure");
    expect(hint).not.toContain("HttpOnly");
    const value = hint!.slice(ACCOUNT_HINT.length + 1).split(";")[0]!;
    expect(JSON.parse(decodeURIComponent(value))).toEqual({
      i: user.id,
      n: "Ada",
      e: "ada@example.com",
    });
  });

  test("signing out expires the hint", async () => {
    const { auth, headers } = await signedIn();
    const { headers: written } = await auth.api.signOut({
      headers,
      returnHeaders: true,
    });
    expect(hintOf(written.getSetCookie())).toStartWith(
      `${ACCOUNT_HINT}=; Path=/; Max-Age=0`,
    );
  });

  test("an expired session expires the hint", async () => {
    const { auth, headers } = await signedIn(8 * DAY);
    const read = await getSession(auth, headers);
    expect(read.session).toBeNull();
    expect(hintOf(read.setCookies)).toStartWith(
      `${ACCOUNT_HINT}=; Path=/; Max-Age=0`,
    );
  });
});
