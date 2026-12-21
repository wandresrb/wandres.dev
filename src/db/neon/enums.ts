import { pgEnum } from "drizzle-orm/pg-core";

export const releaseAction = pgEnum("release_action", ["publish", "rollback"]);
export const visibility = pgEnum("visibility", ["public", "private"]);
export const activityKind = pgEnum("activity_kind", [
  "exercise",
  "quiz",
  "evaluation",
  "project",
]);
export const enrollmentRole = pgEnum("enrollment_role", [
  "student",
  "teacher",
  "assistant",
]);
export const submissionStatus = pgEnum("submission_status", [
  "queued",
  "running",
  "passed",
  "failed",
  "error",
]);
export const outcomeStatus = pgEnum("outcome_status", ["passed", "failed"]);
export const draftKind = pgEnum("draft_kind", [
  "outline",
  "lesson",
  "activity",
  "hidden",
]);
export const revisionOrigin = pgEnum("revision_origin", [
  "human",
  "ai",
  "import",
]);
export const suggestionStatus = pgEnum("suggestion_status", [
  "proposed",
  "accepted",
  "rejected",
]);
export const authorRole = pgEnum("author_role", ["owner", "editor"]);
