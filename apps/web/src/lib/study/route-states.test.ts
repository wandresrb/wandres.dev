import { describe, expect, test } from "bun:test";
import { routeStates } from "./route-states";

const lessons = [
  { id: "a", done: true },
  { id: "b", done: false },
  { id: "c", done: false },
];

describe("routeStates", () => {
  test("done wins over current", () => {
    expect(routeStates(lessons, "a")).toEqual({ a: "done" });
    expect(routeStates(lessons, "b")).toEqual({ a: "done", b: "current" });
  });

  test("a lesson without progress has no state", () => {
    expect(routeStates(lessons, "b").c).toBeUndefined();
    expect(routeStates(lessons, undefined)).toEqual({ a: "done" });
  });
});
