import { expect, test } from "bun:test";
import { ofrecerIsomorfo, siguienteIsomorfo } from "./tema-isomorfos";

const ids = ["t/a1-i1", "t/a1-i2", "t/a4-i1"];
const now = new Date("2026-11-20T12:00:00Z");

test("offers the first instance the person never answered", () => {
  expect(ofrecerIsomorfo(ids, [], now)).toEqual({
    estado: "nuevo",
    id: "t/a1-i1",
  });
  expect(
    ofrecerIsomorfo(
      ids,
      [{ activityId: "t/a1-i1", firstAt: "2026-11-19T00:00:00Z" }],
      now,
    ),
  ).toEqual({ estado: "nuevo", id: "t/a1-i2" });
});

test("ignores attempts on other forms", () => {
  expect(
    ofrecerIsomorfo(
      ids,
      [{ activityId: "t/b1-i1", firstAt: "2026-11-19T00:00:00Z" }],
      now,
    ),
  ).toEqual({ estado: "nuevo", id: "t/a1-i1" });
});

test("the 7 days count from the first attempt, and the oldest first attempt comes back", () => {
  const intentos = [
    { activityId: "t/a1-i1", firstAt: "2026-11-14T00:00:00Z" },
    { activityId: "t/a1-i2", firstAt: "2026-11-16T00:00:00Z" },
    { activityId: "t/a4-i1", firstAt: "2026-11-18T00:00:00Z" },
    { activityId: "t/a1-i2", firstAt: "2026-11-17T00:00:00Z" },
  ];
  expect(ofrecerIsomorfo(ids, intentos, now)).toEqual({
    estado: "agotado",
    desde: "2026-11-21T00:00:00.000Z",
  });
  expect(
    ofrecerIsomorfo(ids, intentos, new Date("2026-11-21T00:00:00Z")),
  ).toEqual({ estado: "repetido", id: "t/a1-i1" });
});

test("in the page, a failure moves on to an instance not answered yet", () => {
  expect(siguienteIsomorfo(ids, new Set(["t/a1-i1"]))).toBe("t/a1-i2");
  expect(siguienteIsomorfo(ids, new Set(ids))).toBeUndefined();
});
