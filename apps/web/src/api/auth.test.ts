import { describe, expect, test } from "bun:test";
import { authOptions, authOrigin, type AuthEnv } from "./auth";

const base = {
  BETTER_AUTH_SECRET: "s",
  NATIVE_CLIENT_ID: "n",
  GITHUB_CLIENT_ID: "g",
  GITHUB_CLIENT_SECRET: "g",
  GITLAB_CLIENT_ID: "g",
  GITLAB_CLIENT_SECRET: "g",
  TURNSTILE_SECRET_KEY: "t",
} satisfies AuthEnv;

describe("authOrigin", () => {
  test("uses BETTER_AUTH_URL", () => {
    expect(
      authOrigin({ ...base, BETTER_AUTH_URL: "https://wandres.dev" }),
    ).toBe("https://wandres.dev");
  });
  test("fails without BETTER_AUTH_URL", () => {
    expect(() => authOrigin(base)).toThrow();
  });
});

describe("authOptions", () => {
  test("trusts only its own origin", () => {
    expect(
      authOptions(
        { ...base, BETTER_AUTH_URL: "https://wandres.dev" },
        {} as never,
        "https://wandres.dev",
      ).trustedOrigins,
    ).toEqual(["https://wandres.dev"]);
  });
});
