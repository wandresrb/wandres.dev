import { describe, expect, test } from "bun:test";
import {
  HEADER_CACHE,
  HEADER_TTL,
  isFresh,
  readAccountHint,
  readHeaderCache,
} from "./account-hint";

const hint = (value: unknown) =>
  `theme=dark; wd_account=${encodeURIComponent(JSON.stringify(value))}; x=1`;

describe("readAccountHint", () => {
  test("reads id, name and email from the cookie the server writes", () => {
    expect(
      readAccountHint(hint({ i: "u1", n: "Ada", e: "ada@example.com" })),
    ).toEqual({ id: "u1", name: "Ada", email: "ada@example.com" });
  });

  test("falls back to the email as the name", () => {
    expect(readAccountHint(hint({ i: "u1", n: "", e: "a@b.c" }))?.name).toBe(
      "a@b.c",
    );
  });

  test("is undefined without the cookie, without an id or when broken", () => {
    expect(readAccountHint("theme=dark")).toBeUndefined();
    expect(readAccountHint("xwd_account=1")).toBeUndefined();
    expect(readAccountHint(hint({ n: "Ada" }))).toBeUndefined();
    expect(readAccountHint("wd_account=%7Bnot-json")).toBeUndefined();
  });
});

describe("header cache", () => {
  const store = (value: unknown) => ({
    getItem: (key: string) =>
      key === HEADER_CACHE ? JSON.stringify(value) : null,
  });

  test("belongs to one account", () => {
    const cache = { a: "u1", s: 3, t: true, d: 2, at: 1 };
    expect(readHeaderCache(store(cache), "u1")).toEqual(cache);
    expect(readHeaderCache(store(cache), "u2")).toBeUndefined();
    expect(readHeaderCache(undefined, "u1")).toBeUndefined();
  });

  test("is fresh for HEADER_TTL", () => {
    const cache = { a: "u1", s: 0, t: false, d: 0, at: 1_000 };
    expect(isFresh(cache, 1_000 + HEADER_TTL - 1)).toBe(true);
    expect(isFresh(cache, 1_000 + HEADER_TTL)).toBe(false);
    expect(isFresh(undefined, 0)).toBe(false);
  });
});

describe("ACCOUNT_INIT", () => {
  async function run(cookie: string, cache: unknown, pathname = "/rust") {
    const { ACCOUNT_INIT } = await import("@ui/primitives/account-init.mjs");
    const dataset: Record<string, string> = {};
    const props: Record<string, string> = {};
    const document = {
      cookie,
      documentElement: {
        dataset,
        style: { setProperty: (k: string, v: string) => (props[k] = v) },
      },
    };
    const sessionStorage = { getItem: () => JSON.stringify(cache) };
    const replaced: string[] = [];
    const location = {
      pathname,
      search: "?x=1",
      hash: "",
      replace: (url: string) => replaced.push(url),
    };
    new Function("document", "sessionStorage", "location", ACCOUNT_INIT)(
      document,
      sessionStorage,
      location,
    );
    return { dataset, props, replaced };
  }

  test("paints the account and its cached numbers", async () => {
    const { dataset, props } = await run(
      hint({ i: "u1", n: "ada", e: "ada@example.com" }),
      { a: "u1", s: 4, t: true, d: 0, at: 1 },
    );
    expect(Object.keys(dataset).sort()).toEqual([
      "account",
      "streak",
      "streakToday",
    ]);
    expect(props["--account-initial"]).toBe('"A"');
    expect(props["--header-streak"]).toBe('"4"');
  });

  test("ignores another account's numbers and a visitor", async () => {
    expect(
      Object.keys(
        (await run(hint({ i: "u1", n: "Ada" }), { a: "u2", s: 4, d: 3 }))
          .dataset,
      ),
    ).toEqual(["account"]);
    expect((await run("theme=dark", null)).dataset).toEqual({});
  });

  test("sends an account from the home to the study home, and a visitor nowhere", async () => {
    const account = hint({ i: "u1", n: "Ada" });
    expect((await run(account, null, "/")).replaced).toEqual(["/study?x=1"]);
    expect((await run(account, null, "/rust")).replaced).toEqual([]);
    expect((await run("theme=dark", null, "/")).replaced).toEqual([]);
  });
});
