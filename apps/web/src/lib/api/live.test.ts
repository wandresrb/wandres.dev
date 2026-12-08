import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { subscribeLive, type LiveNotice } from "./live";

class FakeSocket extends EventTarget {
  static all: FakeSocket[] = [];
  closed = false;
  constructor(readonly url: URL) {
    super();
    FakeSocket.all.push(this);
  }
  close() {
    this.closed = true;
  }
  send(data: unknown) {
    this.dispatchEvent(new MessageEvent("message", { data }));
  }
}

beforeEach(() => {
  FakeSocket.all = [];
  Object.assign(globalThis, {
    WebSocket: FakeSocket,
    window: {
      location: { href: "https://wandres.dev/rust" },
    },
  });
});
afterEach(() => {
  Reflect.deleteProperty(globalThis, "WebSocket");
  Reflect.deleteProperty(globalThis, "window");
});

describe("subscribeLive", () => {
  test("every subscriber shares one socket, closed with the last", () => {
    const seen: LiveNotice[][] = [[], []];
    const stopA = subscribeLive((n) => seen[0]!.push(n));
    const stopB = subscribeLive((n) => seen[1]!.push(n));
    expect(FakeSocket.all).toHaveLength(1);
    expect(FakeSocket.all[0]!.url.href).toBe("wss://wandres.dev/api/live");

    const notice: LiveNotice = { type: "progress", at: "2026-10-21T00:00:00Z" };
    FakeSocket.all[0]!.send(JSON.stringify(notice));
    FakeSocket.all[0]!.send("not json");
    expect(seen).toEqual([[notice], [notice]]);

    stopA();
    expect(FakeSocket.all[0]!.closed).toBe(false);
    stopB();
    expect(FakeSocket.all[0]!.closed).toBe(true);
  });
});
