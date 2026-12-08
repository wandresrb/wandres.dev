import { describe, expect, test } from "bun:test";
import { clientIp, rateLimitResponse, type RateLimiter } from "./rate-limit";

const limiter = (success: boolean, keys: string[] = []): RateLimiter => ({
  limit: async ({ key }) => {
    keys.push(key);
    return { success };
  },
});

describe("rateLimitResponse", () => {
  test("passes when the binding allows the key", async () => {
    const keys: string[] = [];
    expect(await rateLimitResponse(limiter(true, keys), "user-1")).toBeNull();
    expect(keys).toEqual(["user-1"]);
  });
  test("answers 429 without caching when the key is over the limit", async () => {
    const response = await rateLimitResponse(limiter(false), "user-1");
    expect(response?.status).toBe(429);
    expect(response?.headers.get("Cache-Control")).toBe("no-store");
    expect(await response?.json()).toEqual({ error: "rate_limited" });
  });
  test("passes without a binding", async () => {
    expect(await rateLimitResponse(undefined, "user-1")).toBeNull();
  });
});

describe("clientIp", () => {
  test("reads the address Cloudflare reports", () => {
    const request = new Request("https://wandres.dev/api/auth/x", {
      headers: { "cf-connecting-ip": "203.0.113.7" },
    });
    expect(clientIp(request)).toBe("203.0.113.7");
  });
});
