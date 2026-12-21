import {
  type AnyPgColumn,
  integer,
  pgTable,
  text,
  timestamp,
} from "drizzle-orm/pg-core";
import { visibility } from "./enums";

export const contentObject = pgTable("content_object", {
  hash: text("hash").primaryKey(),
  visibility: visibility("visibility").notNull(),
  mediaType: text("media_type").notNull(),
  sizeBytes: integer("size_bytes").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull(),
});

export const manifest = pgTable("manifest", {
  hash: text("hash")
    .primaryKey()
    .references(() => contentObject.hash),
  parentHash: text("parent_hash").references((): AnyPgColumn => manifest.hash),
  visibility: visibility("visibility").notNull(),
  entryCount: integer("entry_count").notNull(),
  createdBy: text("created_by").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull(),
});
