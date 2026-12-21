import {
  foreignKey,
  type AnyPgColumn,
  integer,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { draftKind, revisionOrigin, suggestionStatus } from "./enums";
import { contentObject } from "./content-store";
import { offering } from "./curriculum";
import { offeringVersion } from "./publishing";

export const draftDocument = pgTable(
  "draft_document",
  {
    id: text("id").primaryKey(),
    offeringId: text("offering_id")
      .notNull()
      .references(() => offering.id),
    kind: draftKind("kind").notNull(),
    path: text("path").notNull(),
    title: text("title").notNull(),
    roomId: text("room_id").notNull(),
    headRevisionId: text("head_revision_id"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull(),
  },
  (t) => [
    uniqueIndex("draft_document_offering_id_path_idx").on(t.offeringId, t.path),
  ],
);

export const draftRevision = pgTable("draft_revision", {
  id: text("id").primaryKey(),
  documentId: text("document_id")
    .notNull()
    .references(() => draftDocument.id),
  parentRevisionId: text("parent_revision_id").references(
    (): AnyPgColumn => draftRevision.id,
  ),
  objectHash: text("object_hash")
    .notNull()
    .references(() => contentObject.hash),
  origin: revisionOrigin("origin").notNull(),
  authorId: text("author_id").notNull(),
  message: text("message"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull(),
});

export const offeringVersionRevision = pgTable(
  "offering_version_revision",
  {
    offeringVersionId: text("offering_version_id").notNull(),
    revisionId: text("revision_id")
      .notNull()
      .references(() => draftRevision.id),
  },
  (t) => [
    primaryKey({ columns: [t.offeringVersionId, t.revisionId] }),
    foreignKey({
      name: "offering_version_revision_version_fk",
      columns: [t.offeringVersionId],
      foreignColumns: [offeringVersion.id],
    }),
  ],
);

export const asset = pgTable(
  "asset",
  {
    id: text("id").primaryKey(),
    offeringId: text("offering_id")
      .notNull()
      .references(() => offering.id),
    objectHash: text("object_hash")
      .notNull()
      .references(() => contentObject.hash),
    uploadedBy: text("uploaded_by").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull(),
  },
  (t) => [
    uniqueIndex("asset_offering_id_object_hash_idx").on(
      t.offeringId,
      t.objectHash,
    ),
  ],
);

export const aiSession = pgTable("ai_session", {
  id: text("id").primaryKey(),
  offeringId: text("offering_id")
    .notNull()
    .references(() => offering.id),
  userId: text("user_id").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull(),
});

export const aiSuggestion = pgTable("ai_suggestion", {
  id: text("id").primaryKey(),
  sessionId: text("session_id")
    .notNull()
    .references(() => aiSession.id),
  documentId: text("document_id")
    .notNull()
    .references(() => draftDocument.id),
  baseRevisionId: text("base_revision_id").references(() => draftRevision.id),
  patchHash: text("patch_hash")
    .notNull()
    .references(() => contentObject.hash),
  status: suggestionStatus("status").notNull(),
  model: text("model").notNull(),
  inputTokens: integer("input_tokens").notNull(),
  outputTokens: integer("output_tokens").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull(),
  decidedBy: text("decided_by"),
  decidedAt: timestamp("decided_at", { withTimezone: true }),
});
