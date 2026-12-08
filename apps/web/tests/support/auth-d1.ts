import type { Database } from "../../src/api/env";
import { sqliteD1 } from "./sqlite-d1";

export async function authD1(migrations: string[] = []) {
  const { db, sqlite } = await sqliteD1([]);
  sqlite.run("DROP TABLE user");
  await db.exec(
    await Bun.file(
      new URL("../../migrations/0001_auth.sql", import.meta.url),
    ).text(),
  );
  for (const migration of migrations)
    await db.exec(
      await Bun.file(
        new URL(`../../migrations/${migration}`, import.meta.url),
      ).text(),
    );
  const prepare = (sql: string) => {
    const statement = db.prepare(sql);
    return {
      bind(...values: unknown[]) {
        statement.bind(...values);
        return this;
      },
      first: () => statement.first(),
      run: () => statement.run(),
      async all() {
        const { results } = await statement.all();
        const row = sqlite.query("SELECT changes() AS changes").get() as {
          changes: number;
        };
        return { results, meta: { changes: row.changes } };
      },
    };
  };
  const batch = (statements: { all(): Promise<unknown> }[]) =>
    Promise.all(statements.map((statement) => statement.all()));
  return { sqlite, db: { ...db, prepare, batch } as unknown as Database };
}
