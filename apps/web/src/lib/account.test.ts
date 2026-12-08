import { describe, expect, test } from "bun:test";
import { createRoot } from "solid-js";
import {
  forgetAccount,
  publishAccount,
  publishedAccount,
  useAccount,
} from "./account";

describe("account", () => {
  test("publishAccount is idempotent", () => {
    expect(publishedAccount()).toBeUndefined();
    publishAccount("user-1");
    publishAccount("user-1");
    expect(publishedAccount()).toBe("user-1");
  });

  test("useAccount reads undefined until the island mounts", () => {
    publishAccount("user-1");
    createRoot((dispose) => {
      const account = useAccount();
      expect(account()).toBeUndefined();
      dispose();
    });
  });

  test("forgetAccount drops the published id (a 401 from /api)", () => {
    publishAccount("user-1");
    forgetAccount();
    expect(publishedAccount()).toBeUndefined();
  });
});
