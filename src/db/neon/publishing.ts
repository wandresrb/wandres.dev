import {
  type AnyPgColumn,
  foreignKey,
  integer,
  pgTable,
  primaryKey,
  smallint,
  text,
  timestamp,
  unique,
} from "drizzle-orm/pg-core";
import {
  activityKind,
  authorRole,
  enrollmentRole,
  releaseAction,
} from "./enums";
import { manifest } from "./content-store";
import { conceptForm } from "./concepts";
import { lesson, offering } from "./curriculum";

export const offeringAuthor = pgTable(
  "offering_author",
  {
    offeringId: text("offering_id")
      .notNull()
      .references(() => offering.id),
    userId: text("user_id").notNull(),
    role: authorRole("role").notNull(),
    addedAt: timestamp("added_at", { withTimezone: true }).notNull(),
  },
  (t) => [primaryKey({ columns: [t.offeringId, t.userId] })],
);

export const curriculumRelease = pgTable("curriculum_release", {
  id: text("id").primaryKey(),
  manifestHash: text("manifest_hash")
    .notNull()
    .references(() => manifest.hash),
  parentId: text("parent_id").references(
    (): AnyPgColumn => curriculumRelease.id,
  ),
  releasedBy: text("released_by").notNull(),
  releasedAt: timestamp("released_at", { withTimezone: true }).notNull(),
});

export const offeringVersion = pgTable("offering_version", {
  id: text("id").primaryKey(),
  offeringId: text("offering_id")
    .notNull()
    .references(() => offering.id),
  parentVersionId: text("parent_version_id").references(
    (): AnyPgColumn => offeringVersion.id,
  ),
  manifestHash: text("manifest_hash")
    .notNull()
    .references(() => manifest.hash),
  privateManifestHash: text("private_manifest_hash").references(
    () => manifest.hash,
  ),
  curriculumReleaseId: text("curriculum_release_id")
    .notNull()
    .references(() => curriculumRelease.id),
  publishedBy: text("published_by").notNull(),
  publishedAt: timestamp("published_at", { withTimezone: true }).notNull(),
});

export const offeringRelease = pgTable("offering_release", {
  id: text("id").primaryKey(),
  offeringId: text("offering_id")
    .notNull()
    .references(() => offering.id),
  versionId: text("version_id")
    .notNull()
    .references(() => offeringVersion.id),
  action: releaseAction("action").notNull(),
  releasedBy: text("released_by").notNull(),
  releasedAt: timestamp("released_at", { withTimezone: true }).notNull(),
});

export const activity = pgTable("activity", {
  id: text("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  kind: activityKind("kind").notNull(),
  language: text("language"),
  runnerProfile: text("runner_profile"),
  createdBy: text("created_by").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull(),
});

export const activityVersion = pgTable("activity_version", {
  id: text("id").primaryKey(),
  activityId: text("activity_id")
    .notNull()
    .references(() => activity.id),
  parentVersionId: text("parent_version_id").references(
    (): AnyPgColumn => activityVersion.id,
  ),
  manifestHash: text("manifest_hash")
    .notNull()
    .references(() => manifest.hash),
  privateManifestHash: text("private_manifest_hash").references(
    () => manifest.hash,
  ),
  publishedAt: timestamp("published_at", { withTimezone: true }).notNull(),
  invalidatedAt: timestamp("invalidated_at", { withTimezone: true }),
  invalidationReason: text("invalidation_reason"),
});

export const activityConcept = pgTable(
  "activity_concept",
  {
    activityId: text("activity_id")
      .notNull()
      .references(() => activity.id),
    conceptId: text("concept_id").notNull(),
    level: smallint("level").notNull(),
    formId: text("form_id").notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.activityId, t.conceptId, t.level, t.formId] }),
    foreignKey({
      name: "activity_concept_form_fk",
      columns: [t.conceptId, t.level, t.formId],
      foreignColumns: [
        conceptForm.conceptId,
        conceptForm.level,
        conceptForm.formId,
      ],
    }),
  ],
);

export const offeringVersionActivity = pgTable(
  "offering_version_activity",
  {
    offeringVersionId: text("offering_version_id").notNull(),
    activityVersionId: text("activity_version_id").notNull(),
    lessonId: text("lesson_id").references(() => lesson.id),
    position: integer("position").notNull(),
  },
  (t) => [
    primaryKey({
      name: "offering_version_activity_pk",
      columns: [t.offeringVersionId, t.activityVersionId],
    }),
    foreignKey({
      name: "offering_version_activity_version_fk",
      columns: [t.offeringVersionId],
      foreignColumns: [offeringVersion.id],
    }),
    foreignKey({
      name: "offering_version_activity_activity_version_fk",
      columns: [t.activityVersionId],
      foreignColumns: [activityVersion.id],
    }),
  ],
);

export const evaluationItem = pgTable(
  "evaluation_item",
  {
    evaluationVersionId: text("evaluation_version_id")
      .notNull()
      .references(() => activityVersion.id),
    activityVersionId: text("activity_version_id")
      .notNull()
      .references(() => activityVersion.id),
    position: integer("position").notNull(),
    weight: integer("weight").notNull().default(1),
  },
  (t) => [
    primaryKey({ columns: [t.evaluationVersionId, t.activityVersionId] }),
  ],
);

export const cohort = pgTable("cohort", {
  id: text("id").primaryKey(),
  offeringId: text("offering_id")
    .notNull()
    .references(() => offering.id),
  name: text("name").notNull(),
  startsAt: timestamp("starts_at", { withTimezone: true }),
  endsAt: timestamp("ends_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull(),
});

export const enrollment = pgTable(
  "enrollment",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").notNull(),
    offeringId: text("offering_id")
      .notNull()
      .references(() => offering.id),
    cohortId: text("cohort_id").references(() => cohort.id),
    role: enrollmentRole("role").notNull(),
    enrolledAt: timestamp("enrolled_at", { withTimezone: true }).notNull(),
  },
  (t) => [
    unique("enrollment_user_id_offering_id_cohort_id_key")
      .on(t.userId, t.offeringId, t.cohortId)
      .nullsNotDistinct(),
  ],
);
