import {
  index,
  integer,
  pgTable,
  primaryKey,
  real,
  text,
  timestamp,
} from "drizzle-orm/pg-core";
import { outcomeStatus, submissionStatus } from "./enums";
import { activity, activityVersion, enrollment } from "./publishing";

export const submission = pgTable(
  "submission",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").notNull(),
    activityVersionId: text("activity_version_id")
      .notNull()
      .references(() => activityVersion.id),
    enrollmentId: text("enrollment_id").references(() => enrollment.id),
    snapshotHash: text("snapshot_hash"),
    answerHash: text("answer_hash"),
    status: submissionStatus("status").notNull(),
    testsPassed: integer("tests_passed"),
    testsTotal: integer("tests_total"),
    detailsKey: text("details_key"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull(),
    finishedAt: timestamp("finished_at", { withTimezone: true }),
    detailsExpireAt: timestamp("details_expire_at", {
      withTimezone: true,
    }).notNull(),
  },
  (t) => [
    index("submission_user_id_activity_version_id_created_at_idx").on(
      t.userId,
      t.activityVersionId,
      t.createdAt,
    ),
    index("submission_details_expire_at_idx").on(t.detailsExpireAt),
  ],
);

export const activityOutcome = pgTable(
  "activity_outcome",
  {
    userId: text("user_id").notNull(),
    activityId: text("activity_id")
      .notNull()
      .references(() => activity.id),
    status: outcomeStatus("status").notNull(),
    passingSubmissionId: text("passing_submission_id").references(
      () => submission.id,
    ),
    passingSnapshotHash: text("passing_snapshot_hash"),
    attempts: integer("attempts").notNull(),
    firstPassedAt: timestamp("first_passed_at", { withTimezone: true }),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.activityId] })],
);

export const mentorComment = pgTable("mentor_comment", {
  id: text("id").primaryKey(),
  authorId: text("author_id").notNull(),
  submissionId: text("submission_id").references(() => submission.id),
  snapshotHash: text("snapshot_hash"),
  path: text("path"),
  line: integer("line"),
  body: text("body").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull(),
});

export const activityDifficulty = pgTable("activity_difficulty", {
  activityVersionId: text("activity_version_id")
    .primaryKey()
    .references(() => activityVersion.id),
  attempts: integer("attempts").notNull(),
  passRate: real("pass_rate").notNull(),
  medianAttemptsToPass: real("median_attempts_to_pass"),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull(),
});
