import { beforeEach, expect, spyOn, test } from "bun:test";
import {
  FLAG_TTL_MS,
  FLAGS,
  isEnabled,
  readFlags,
  resetFlagCache,
} from "../src/api/flags";
import { cambiar } from "../scripts/flags";
import { sqliteD1 } from "./support/sqlite-d1";

beforeEach(() => resetFlagCache());

test("the migration creates the table with the example flag off", async () => {
  const { sqlite } = await sqliteD1(["0013_feature_flag.sql"]);
  expect(sqlite.query("SELECT name, enabled FROM feature_flag").all()).toEqual([
    { name: "ejemplo", enabled: 0 },
  ]);
});

test("the table rejects values that are not 0 or 1 and invalid names", async () => {
  const { sqlite } = await sqliteD1(["0013_feature_flag.sql"]);
  const insert = (name: string, enabled: number) => () =>
    sqlite.run(
      "INSERT INTO feature_flag(name, enabled, updated_at) VALUES (?, ?, 'x')",
      [name, enabled],
    );
  expect(insert("nuevo", 2)).toThrow();
  expect(insert("Nuevo", 1)).toThrow();
  expect(insert("con espacio", 1)).toThrow();
  expect(insert("nuevo-2", 1)).not.toThrow();
});

test("every flag in code is off by default", () => {
  expect(Object.values(FLAGS).every((value) => value === false)).toBe(true);
});

test("reads the value stored in D1", async () => {
  const { db, sqlite } = await sqliteD1(["0013_feature_flag.sql"]);
  expect(await isEnabled(db, "ejemplo")).toBe(false);
  resetFlagCache();
  sqlite.run(cambiar("ejemplo", "on"));
  expect(await isEnabled(db, "ejemplo")).toBe(true);
});

test("keeps the value for the TTL and rereads after it", async () => {
  const { db, sqlite } = await sqliteD1(["0013_feature_flag.sql"]);
  expect(await isEnabled(db, "ejemplo", 0)).toBe(false);
  sqlite.run(cambiar("ejemplo", "on"));
  expect(await isEnabled(db, "ejemplo", FLAG_TTL_MS - 1)).toBe(false);
  expect(await isEnabled(db, "ejemplo", FLAG_TTL_MS)).toBe(true);
});

test("shares one query between concurrent reads", async () => {
  const { db } = await sqliteD1(["0013_feature_flag.sql"]);
  let queries = 0;
  const counted = {
    ...db,
    prepare(sql: string) {
      queries++;
      return db.prepare(sql);
    },
  };
  await Promise.all([readFlags(counted, 0), readFlags(counted, 1)]);
  expect(queries).toBe(1);
});

test("ignores rows of flags that are not in code", async () => {
  const { db, sqlite } = await sqliteD1(["0013_feature_flag.sql"]);
  sqlite.run(
    "INSERT INTO feature_flag(name, enabled, updated_at) VALUES ('retirado', 1, 'x')",
  );
  expect(await readFlags(db)).toEqual({ ejemplo: false });
});

test("uses the defaults when the migration is not applied yet", async () => {
  const { db } = await sqliteD1([]);
  const warn = spyOn(console, "warn").mockImplementation(() => {});
  expect(await readFlags(db)).toEqual({ ...FLAGS });
  expect(warn).toHaveBeenCalledTimes(1);
  warn.mockRestore();
});
