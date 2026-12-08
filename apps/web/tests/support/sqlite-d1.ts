import { Database as SQLite } from "bun:sqlite";
import type { Database, Statement } from "../../src/api/env";

type SqlBinding = string | number | bigint | boolean | null | Uint8Array;

const isSqlBinding = (value: unknown): value is SqlBinding =>
  value === null ||
  ["string", "number", "bigint", "boolean"].includes(typeof value) ||
  value instanceof Uint8Array;

export async function sqliteD1(
  migrations: string[],
  directory = "../../migrations",
) {
  const sqlite = new SQLite(":memory:");
  const run = (sql: string) => {
    for (const statement of sql
      .split(";")
      .map((value) => value.trim())
      .filter(Boolean))
      sqlite.run(statement);
  };
  run(
    'CREATE TABLE user(id TEXT PRIMARY KEY); INSERT INTO user VALUES ("alice"),("bob");',
  );
  for (const migration of migrations)
    run(
      await Bun.file(
        new URL(`${directory}/${migration}`, import.meta.url),
      ).text(),
    );
  const prepare = (sql: string): Statement => {
    let args: SqlBinding[] = [];
    return {
      bind(...values) {
        if (!values.every(isSqlBinding))
          throw new TypeError("Binding SQLite no soportado en el test");
        args = values;
        return this;
      },
      async first<T>() {
        return sqlite.prepare(sql).get(...args) as T | null;
      },
      async all<T>() {
        return { results: sqlite.prepare(sql).all(...args) as T[] };
      },
      async run() {
        return sqlite.prepare(sql).run(...args);
      },
    };
  };
  const db: Database = {
    prepare,
    async exec(sql) {
      run(sql);
    },
    async batch(statements) {
      return Promise.all(statements.map((statement) => statement.run()));
    },
  };
  return { sqlite, db };
}
