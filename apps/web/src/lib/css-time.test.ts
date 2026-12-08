import { describe, expect, test } from "bun:test";
import { cssTimeToSeconds } from "./css-time";

describe("cssTimeToSeconds", () => {
  test("reads milliseconds, as the tokens are written", () => {
    expect(cssTimeToSeconds("1400ms")).toBe(1.4);
    expect(cssTimeToSeconds("0ms")).toBe(0);
  });

  test("reads seconds, as the build minifies them", () => {
    expect(cssTimeToSeconds("1.4s")).toBe(1.4);
    expect(cssTimeToSeconds(".45s")).toBe(0.45);
    expect(cssTimeToSeconds("0s")).toBe(0);
  });

  test("ignores the whitespace of a custom property", () => {
    expect(cssTimeToSeconds(" 800ms ")).toBe(0.8);
  });

  test("returns null when there is no time to read", () => {
    expect(cssTimeToSeconds("")).toBeNull();
    expect(cssTimeToSeconds("fast")).toBeNull();
  });
});
