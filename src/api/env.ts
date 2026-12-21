import { env } from "cloudflare:workers";
import type { AuthEnv } from "./auth";
import type { RateLimiter } from "./rate-limit";
import type { MetricsDataset } from "./metrics";
import type { GitHubEnv } from "./github";
export interface Statement {
  bind(...values: unknown[]): Statement;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  all<T = Record<string, unknown>>(): Promise<{ results: T[] }>;
  run(): Promise<unknown>;
}
export interface Database {
  exec(sql: string): Promise<unknown>;
  prepare(sql: string): Statement;
  batch(statements: Statement[]): Promise<unknown[]>;
}
export interface RuntimeEnv extends AuthEnv, GitHubEnv {
  DB: Database;
  HYPERDRIVE: { connectionString: string };
  AUTH_LIMIT?: RateLimiter;
  API_LIMIT?: RateLimiter;
  METRICS?: MetricsDataset;
  USER_HUB?: UserHubNamespace;
}
export interface UserHubNamespace {
  idFromName(name: string): unknown;
  get(id: unknown): {
    fetch(request: Request): Promise<Response>;
    notify(message: import("./user-hub").LiveMessage): Promise<number>;
  };
}
export const runtimeEnv = () => env as unknown as RuntimeEnv;
