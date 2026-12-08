import { describe, expect, test } from "bun:test";
import { isAccountPage, safeReturnTo, signInHref } from "./app-paths";

const origin = "https://wandres.dev";

describe("isAccountPage", () => {
  test("matches the account pages with or without trailing slash", () => {
    for (const path of ["/review", "/review/", "/progress/", "/practice"])
      expect(isAccountPage(path)).toBe(true);
  });

  test("leaves the rest of the site public", () => {
    for (const path of [
      "/",
      "/study",
      "/study/",
      "/rust",
      "/study-backup",
      "/progress-meta/x.json",
      "/sign-in",
    ])
      expect(isAccountPage(path)).toBe(false);
  });
});

describe("signInHref", () => {
  test("encodes the page to return to", () => {
    expect(signInHref("/review?x=1")).toBe(
      "/sign-in?returnTo=%2Freview%3Fx%3D1",
    );
  });
});

describe("safeReturnTo", () => {
  test("falls back to the study home for unsafe or foreign targets", () => {
    for (const raw of [
      null,
      "",
      "//evil.com",
      "/\\evil.com",
      "/\t/evil.com",
      "https://evil.com/x",
      "javascript:alert(1)",
    ]) {
      expect(safeReturnTo(raw, origin)).toBe("https://wandres.dev/study");
    }
  });

  test("keeps same-origin paths with query and hash", () => {
    expect(safeReturnTo("/rust/n8?x=1#y", origin)).toBe(
      "https://wandres.dev/rust/n8?x=1#y",
    );
    expect(safeReturnTo("/progress", origin)).toBe(
      "https://wandres.dev/progress",
    );
  });
});
