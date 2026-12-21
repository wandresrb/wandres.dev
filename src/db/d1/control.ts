import {
  integer,
  primaryKey,
  sqliteTable,
  text,
} from "drizzle-orm/sqlite-core";
import { user } from "./auth";

export const platformRoles = ["admin", "author", "teacher"] as const;
export const subscriptionStatuses = ["active", "past_due", "canceled"] as const;
export const gitProviders = ["github", "gitlab"] as const;

export const userRole = sqliteTable(
  "user_role",
  {
    userId: text("user_id")
      .notNull()
      .references(() => user.id),
    role: text("role", { enum: platformRoles }).notNull(),
    grantedBy: text("granted_by"),
    grantedAt: integer("granted_at", { mode: "timestamp_ms" }).notNull(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.role] })],
);

export const subscription = sqliteTable("subscription", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id),
  plan: text("plan").notNull(),
  status: text("status", { enum: subscriptionStatuses }).notNull(),
  provider: text("provider").notNull(),
  providerRef: text("provider_ref").notNull().unique(),
  currentPeriodEnd: integer("current_period_end", {
    mode: "timestamp_ms",
  }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
});

export const gitConnection = sqliteTable(
  "git_connection",
  {
    userId: text("user_id")
      .notNull()
      .references(() => user.id),
    provider: text("provider", { enum: gitProviders }).notNull(),
    externalUserId: text("external_user_id").notNull(),
    login: text("login").notNull(),
    refreshTokenEncrypted: text("refresh_token_encrypted").notNull(),
    refreshExpiresAt: integer("refresh_expires_at", {
      mode: "timestamp_ms",
    }).notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.provider] })],
);

export const featureFlag = sqliteTable("feature_flag", {
  name: text("name").primaryKey(),
  enabled: integer("enabled", { mode: "boolean" }).notNull().default(false),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
});
