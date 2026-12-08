import { describe, expect, test } from "bun:test";
import {
  authOptions,
  authOrigin,
  isPreviewWebOrigin,
  type AuthEnv,
} from "./auth";

const base = {
  BETTER_AUTH_SECRET: "s",
  NATIVE_CLIENT_ID: "n",
  GITHUB_CLIENT_ID: "g",
  GITHUB_CLIENT_SECRET: "g",
  GITLAB_CLIENT_ID: "g",
  GITLAB_CLIENT_SECRET: "g",
  TURNSTILE_SECRET_KEY: "t",
} satisfies AuthEnv;
const preview: AuthEnv = {
  ...base,
  BETTER_AUTH_PREVIEW_HOST_SUFFIX: "-wandres-dev.wandresrb.workers.dev",
};

describe("authOrigin", () => {
  test("production uses BETTER_AUTH_URL whatever the request host", () => {
    expect(
      authOrigin(
        { ...preview, BETTER_AUTH_URL: "https://wandres.dev" },
        "https://evil.example/api/auth/session",
      ),
    ).toBe("https://wandres.dev");
  });
  test("a preview takes the origin of its own hostname", () => {
    expect(
      authOrigin(
        preview,
        "https://feat-x-wandres-dev.wandresrb.workers.dev/api/auth/session",
      ),
    ).toBe("https://feat-x-wandres-dev.wandresrb.workers.dev");
  });
  test("rejects hosts outside the suffix, plain http and a missing suffix", () => {
    expect(() =>
      authOrigin(
        preview,
        "https://wandres-dev.wandresrb.workers.dev.evil.example/",
      ),
    ).toThrow();
    expect(() =>
      authOrigin(preview, "http://feat-x-wandres-dev.wandresrb.workers.dev/"),
    ).toThrow();
    expect(() =>
      authOrigin(base, "https://feat-x-wandres-dev.wandresrb.workers.dev/"),
    ).toThrow();
  });
});

describe("isPreviewWebOrigin", () => {
  const paired: AuthEnv = {
    ...base,
    BETTER_AUTH_PREVIEW_HOST_SUFFIX: "-wandres-api.wandresrb.workers.dev",
    WEB_PREVIEW_HOST_SUFFIX: "-wandres-dev.wandresrb.workers.dev",
  };
  const api = "https://feat-x-wandres-api.wandresrb.workers.dev";
  test("accepts the branch alias and the deployment hash of a web preview", () => {
    for (const from of [
      "https://feat-x-wandres-dev.wandresrb.workers.dev",
      "https://da6afc23-wandres-dev.wandresrb.workers.dev",
    ])
      expect(isPreviewWebOrigin(paired, api, from)).toBe(true);
  });
  test("rejects other sites, http, paths and lookalike hosts", () => {
    for (const from of [
      null,
      "https://evil.example",
      "http://feat-x-wandres-dev.wandresrb.workers.dev",
      "https://feat-x-wandres-dev.wandresrb.workers.dev/path",
      "https://-wandres-dev.wandresrb.workers.dev",
      "https://a.b-wandres-dev.wandresrb.workers.dev",
      "https://feat-x-wandres-dev.wandresrb.workers.dev.evil.example",
      "https://feat-x-wandres-api.wandresrb.workers.dev",
    ])
      expect(isPreviewWebOrigin(paired, api, from)).toBe(false);
  });
  test("is never true in production", () => {
    expect(
      isPreviewWebOrigin(
        { ...paired, BETTER_AUTH_URL: "https://wandres.dev" },
        "https://wandres.dev",
        "https://feat-x-wandres-dev.wandresrb.workers.dev",
      ),
    ).toBe(false);
  });
  test("trusts every web preview alias for callbacks only in previews", () => {
    const trusted = (e: AuthEnv, origin: string) =>
      authOptions(e, {} as never, origin).trustedOrigins;
    expect(trusted(paired, api)).toContain(
      "https://*-wandres-dev.wandresrb.workers.dev",
    );
    expect(
      trusted(
        { ...paired, BETTER_AUTH_URL: "https://wandres.dev" },
        "https://wandres.dev",
      ),
    ).toEqual(["https://wandres.dev"]);
  });
});
