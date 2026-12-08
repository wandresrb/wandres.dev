import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { z } from "zod";
import { apiFetch, apiSend } from "./client";

const schema = z.object({ n: z.number() });
const realFetch = globalThis.fetch;
let calls: { url: string; init: RequestInit }[] = [];

function reply(status: number, body: unknown = {}) {
  globalThis.fetch = (async (url: string, init: RequestInit) => {
    calls.push({ url, init });
    return new Response(JSON.stringify(body), { status });
  }) as unknown as typeof fetch;
}

beforeEach(() => {
  calls = [];
});
afterEach(() => {
  globalThis.fetch = realFetch;
});

describe("apiFetch", () => {
  test("sends the session cookie and returns the validated body", async () => {
    reply(200, { n: 3 });
    expect(await apiFetch("/api/x", schema)).toEqual({ n: 3 });
    expect(calls[0]!.url).toBe("/api/x");
    expect(calls[0]!.init.credentials).toBe("include");
  });

  test("a 401 is a missing session, not an error", async () => {
    reply(401);
    expect(await apiFetch("/api/x", schema)).toBeNull();
  });

  test("other statuses and invalid bodies throw", async () => {
    reply(500);
    await expect(apiFetch("/api/x", schema)).rejects.toThrow("500");
    reply(200, { n: "no" });
    await expect(apiFetch("/api/x", schema)).rejects.toThrow("inválida");
  });
});

describe("apiSend", () => {
  test("posts JSON with the session cookie", async () => {
    reply(200);
    await apiSend("/api/x", { a: 1 });
    expect(calls[0]!.url).toBe("/api/x");
    expect(calls[0]!.init.method).toBe("POST");
    expect(calls[0]!.init.credentials).toBe("include");
    expect(calls[0]!.init.headers).toEqual({
      "Content-Type": "application/json",
    });
    expect(calls[0]!.init.body).toBe('{"a":1}');
  });

  test("returns the response so callers handle every status", async () => {
    for (const status of [401, 409, 429, 503]) {
      reply(status);
      expect((await apiSend("/api/x", {})).status).toBe(status);
    }
  });

  test("times out by default and respects the caller's signal", async () => {
    reply(200);
    await apiSend("/api/x", {});
    expect(calls[0]!.init.signal).toBeInstanceOf(AbortSignal);
    expect(calls[0]!.init.signal!.aborted).toBe(false);
    const own = new AbortController();
    await apiSend("/api/x", {}, { signal: own.signal });
    expect(calls[1]!.init.signal).toBe(own.signal);
  });

  test("another verb goes through init.method", async () => {
    reply(200);
    await apiSend("/api/x", {}, { method: "PUT" });
    expect(calls[0]!.init.method).toBe("PUT");
  });
});
