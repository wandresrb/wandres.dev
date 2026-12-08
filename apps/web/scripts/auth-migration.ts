import { Database } from "bun:sqlite";
import { getMigrations } from "better-auth/db/migration";
import { authOptions } from "../src/api/auth";
const options = authOptions(
  {
    BETTER_AUTH_URL: "http://localhost:4321",
    BETTER_AUTH_SECRET: "migration-only-not-a-deployed-secret-0123456789",
    NATIVE_CLIENT_ID: "wandres-desktop-dev",
    GITHUB_CLIENT_ID: "migration",
    GITHUB_CLIENT_SECRET: "migration",
    GITLAB_CLIENT_ID: "migration",
    GITLAB_CLIENT_SECRET: "migration",
    TURNSTILE_SECRET_KEY: "migration",
  },
  new Database(":memory:"),
  "http://localhost:4321",
);
const migrations = await getMigrations(options);
await Bun.write(
  new URL("../migrations/0001_auth.sql", import.meta.url),
  await migrations.compileMigrations(),
);
console.log("Generated Better Auth schema; no deployment performed.");
