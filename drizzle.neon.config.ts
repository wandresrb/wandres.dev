import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/neon/schema.ts",
  out: "./drizzle/neon",
  dbCredentials: { url: process.env.DATABASE_URL ?? "" },
});
