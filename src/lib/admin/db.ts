import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { runtimeEnv } from "@api/env";

export type AdminDb = PostgresJsDatabase;

export async function withAdminDb<T>(fn: (db: AdminDb) => Promise<T>) {
  const client = postgres(runtimeEnv().HYPERDRIVE.connectionString, {
    max: 1,
    fetch_types: false,
  });
  try {
    return await fn(drizzle(client));
  } finally {
    await client.end();
  }
}
