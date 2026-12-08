import { describe, expect, test } from "bun:test";
import type { UserHubNamespace } from "./env";
import { liveNotice, liveNotify, liveUpgrade } from "./live";

const namespace = (calls: string[] = []): UserHubNamespace => ({
  idFromName: (name) => `id:${name}`,
  get: (id) => ({
    fetch: async () => {
      calls.push(`fetch ${id}`);
      return new Response(null, { status: 204 });
    },
    notify: async (message) => {
      calls.push(`notify ${id} ${message.type}`);
      return 1;
    },
  }),
});

describe("liveNotice", () => {
  test("only successful writes notify", () => {
    expect(liveNotice("progress/events", "POST", 201)).toBe("progress");
    expect(liveNotice("progress/attempts", "POST", 201)).toBe("progress");
    expect(liveNotice("review/events", "POST", 200)).toBe("review");
    expect(liveNotice("progress", "GET", 200)).toBeNull();
    expect(liveNotice("progress/events", "POST", 409)).toBeNull();
  });
});

describe("liveUpgrade", () => {
  const upgrade = new Request("https://wandres.dev/api/live", {
    headers: { upgrade: "websocket" },
  });
  test("routes the upgrade to the authenticated user's hub", async () => {
    const calls: string[] = [];
    await liveUpgrade(namespace(calls), upgrade, "alice");
    expect(calls).toEqual(["fetch id:alice"]);
  });
  test("needs a websocket upgrade and the binding", async () => {
    expect(
      (await liveUpgrade(namespace(), new Request("https://w/api/live"), "a"))
        .status,
    ).toBe(426);
    expect((await liveUpgrade(undefined, upgrade, "alice")).status).toBe(503);
  });
});

test("liveNotify reaches the user's hub", async () => {
  const calls: string[] = [];
  await liveNotify(namespace(calls), "bob", "review");
  expect(calls).toEqual(["notify id:bob review"]);
});
