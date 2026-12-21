CREATE SCHEMA "frameworks";
--> statement-breakpoint
CREATE SCHEMA "concepts";
--> statement-breakpoint
CREATE SCHEMA "curriculum";
--> statement-breakpoint
CREATE TYPE "public"."activity_kind" AS ENUM('exercise', 'quiz', 'evaluation', 'project');--> statement-breakpoint
CREATE TYPE "public"."author_role" AS ENUM('owner', 'editor');--> statement-breakpoint
CREATE TYPE "public"."draft_kind" AS ENUM('outline', 'lesson', 'activity', 'hidden');--> statement-breakpoint
CREATE TYPE "public"."enrollment_role" AS ENUM('student', 'teacher', 'assistant');--> statement-breakpoint
CREATE TYPE "public"."outcome_status" AS ENUM('passed', 'failed');--> statement-breakpoint
CREATE TYPE "public"."release_action" AS ENUM('publish', 'rollback');--> statement-breakpoint
CREATE TYPE "public"."revision_origin" AS ENUM('human', 'ai', 'import');--> statement-breakpoint
CREATE TYPE "public"."submission_status" AS ENUM('queued', 'running', 'passed', 'failed', 'error');--> statement-breakpoint
CREATE TYPE "public"."suggestion_status" AS ENUM('proposed', 'accepted', 'rejected');--> statement-breakpoint
CREATE TYPE "public"."visibility" AS ENUM('public', 'private');--> statement-breakpoint
CREATE TYPE "frameworks"."core_tier" AS ENUM('cs_core', 'ka_core', 'non_core');--> statement-breakpoint
CREATE TYPE "frameworks"."node_kind" AS ENUM('area', 'unit', 'topic');--> statement-breakpoint
CREATE TYPE "frameworks"."skill" AS ENUM('explain', 'apply', 'evaluate', 'develop');--> statement-breakpoint
CREATE TYPE "concepts"."misconception_evidence" AS ENUM('proposed', 'documented');--> statement-breakpoint
CREATE TYPE "curriculum"."block_kind" AS ENUM('prose', 'code', 'figure', 'activity');--> statement-breakpoint
CREATE TYPE "curriculum"."concept_role" AS ENUM('introduce', 'deepen', 'review');--> statement-breakpoint
CREATE TYPE "curriculum"."grade" AS ENUM('apply', 'choose', 'define', 'propose');--> statement-breakpoint
CREATE TYPE "curriculum"."layer" AS ENUM('foundations', 'theory', 'machine', 'languages', 'systems', 'engineering', 'security', 'intelligence', 'product', 'craft');--> statement-breakpoint
CREATE TYPE "curriculum"."offering_kind" AS ENUM('course', 'project');--> statement-breakpoint
CREATE TYPE "curriculum"."origin" AS ENUM('academic', 'industry');--> statement-breakpoint
CREATE TYPE "curriculum"."publish_status" AS ENUM('draft', 'published', 'archived');--> statement-breakpoint
CREATE TYPE "curriculum"."revisit_kind" AS ENUM('returns_to', 'picks_up');--> statement-breakpoint
CREATE TYPE "curriculum"."route_status" AS ENUM('planned', 'draft', 'published', 'archived');--> statement-breakpoint
CREATE TYPE "curriculum"."route_type" AS ENUM('core', 'specialty', 'tool');--> statement-breakpoint
CREATE TYPE "curriculum"."tier" AS ENUM('junior', 'mid', 'senior', 'staff', 'principal', 'distinguished');--> statement-breakpoint
CREATE TABLE "content_object" (
	"hash" text PRIMARY KEY NOT NULL,
	"visibility" "visibility" NOT NULL,
	"media_type" text NOT NULL,
	"size_bytes" integer NOT NULL,
	"created_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "manifest" (
	"hash" text PRIMARY KEY NOT NULL,
	"parent_hash" text,
	"visibility" "visibility" NOT NULL,
	"entry_count" integer NOT NULL,
	"created_by" text NOT NULL,
	"created_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "frameworks"."competency_area" (
	"framework_id" text NOT NULL,
	"id" text NOT NULL,
	"name" text NOT NULL,
	CONSTRAINT "competency_area_framework_id_id_pk" PRIMARY KEY("framework_id","id")
);
--> statement-breakpoint
CREATE TABLE "frameworks"."competency_area_member" (
	"framework_id" text NOT NULL,
	"competency_area_id" text NOT NULL,
	"area_code" text NOT NULL,
	CONSTRAINT "competency_area_member_pk" PRIMARY KEY("framework_id","competency_area_id","area_code")
);
--> statement-breakpoint
CREATE TABLE "frameworks"."disposition" (
	"framework_id" text NOT NULL,
	"area_code" text NOT NULL,
	"name" text NOT NULL,
	"justification" text,
	CONSTRAINT "disposition_framework_id_area_code_name_pk" PRIMARY KEY("framework_id","area_code","name")
);
--> statement-breakpoint
CREATE TABLE "frameworks"."framework" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"publisher" text NOT NULL,
	"version" text NOT NULL,
	"published_on" date,
	"source_url" text,
	"supersedes_id" text
);
--> statement-breakpoint
CREATE TABLE "frameworks"."learning_outcome" (
	"framework_id" text NOT NULL,
	"unit_code" text NOT NULL,
	"number" integer NOT NULL,
	"tier" "frameworks"."core_tier",
	"text" text NOT NULL,
	CONSTRAINT "learning_outcome_framework_id_unit_code_number_pk" PRIMARY KEY("framework_id","unit_code","number")
);
--> statement-breakpoint
CREATE TABLE "frameworks"."node" (
	"framework_id" text NOT NULL,
	"code" text NOT NULL,
	"parent_code" text,
	"kind" "frameworks"."node_kind" NOT NULL,
	"title" text NOT NULL,
	"title_es" text,
	"tier" "frameworks"."core_tier",
	"position" integer NOT NULL,
	CONSTRAINT "node_framework_id_code_pk" PRIMARY KEY("framework_id","code")
);
--> statement-breakpoint
CREATE TABLE "frameworks"."node_see_also" (
	"framework_id" text NOT NULL,
	"from_code" text NOT NULL,
	"to_code" text NOT NULL,
	CONSTRAINT "node_see_also_framework_id_from_code_to_code_pk" PRIMARY KEY("framework_id","from_code","to_code")
);
--> statement-breakpoint
CREATE TABLE "frameworks"."topic_group" (
	"framework_id" text NOT NULL,
	"unit_code" text NOT NULL,
	"position" integer NOT NULL,
	"tier" "frameworks"."core_tier" NOT NULL,
	"hours" numeric(5, 2),
	CONSTRAINT "topic_group_framework_id_unit_code_position_pk" PRIMARY KEY("framework_id","unit_code","position")
);
--> statement-breakpoint
CREATE TABLE "frameworks"."topic_group_member" (
	"framework_id" text NOT NULL,
	"unit_code" text NOT NULL,
	"group_position" integer NOT NULL,
	"topic_code" text NOT NULL,
	"skill" "frameworks"."skill" NOT NULL,
	CONSTRAINT "topic_group_member_pk" PRIMARY KEY("framework_id","unit_code","group_position","topic_code","skill")
);
--> statement-breakpoint
CREATE TABLE "frameworks"."unit_hours" (
	"framework_id" text NOT NULL,
	"unit_code" text NOT NULL,
	"tier" "frameworks"."core_tier" NOT NULL,
	"position" integer NOT NULL,
	"hours" numeric(5, 2) NOT NULL,
	"shared_with" text,
	"counted_here" boolean DEFAULT true NOT NULL,
	CONSTRAINT "unit_hours_framework_id_unit_code_tier_position_pk" PRIMARY KEY("framework_id","unit_code","tier","position")
);
--> statement-breakpoint
CREATE TABLE "concepts"."concept" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"created_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "concepts"."concept_confusion" (
	"concept_id" text NOT NULL,
	"confused_with_id" text NOT NULL,
	CONSTRAINT "concept_confusion_concept_id_confused_with_id_pk" PRIMARY KEY("concept_id","confused_with_id")
);
--> statement-breakpoint
CREATE TABLE "concepts"."concept_form" (
	"concept_id" text NOT NULL,
	"level" smallint NOT NULL,
	"form_id" text NOT NULL,
	"description" text NOT NULL,
	"skill" "frameworks"."skill",
	CONSTRAINT "concept_form_concept_id_level_form_id_pk" PRIMARY KEY("concept_id","level","form_id")
);
--> statement-breakpoint
CREATE TABLE "concepts"."concept_level" (
	"concept_id" text NOT NULL,
	"level" smallint NOT NULL,
	"description" text NOT NULL,
	CONSTRAINT "concept_level_concept_id_level_pk" PRIMARY KEY("concept_id","level")
);
--> statement-breakpoint
CREATE TABLE "concepts"."concept_prerequisite" (
	"concept_id" text NOT NULL,
	"level" smallint NOT NULL,
	"requires_concept_id" text NOT NULL,
	"requires_level" smallint NOT NULL,
	CONSTRAINT "concept_prerequisite_pk" PRIMARY KEY("concept_id","level","requires_concept_id","requires_level")
);
--> statement-breakpoint
CREATE TABLE "concepts"."misconception" (
	"id" text PRIMARY KEY NOT NULL,
	"concept_id" text NOT NULL,
	"level" smallint,
	"description" text NOT NULL,
	"evidence" "concepts"."misconception_evidence" DEFAULT 'proposed' NOT NULL,
	"source" text
);
--> statement-breakpoint
CREATE TABLE "curriculum"."lesson" (
	"id" text PRIMARY KEY NOT NULL,
	"module_id" text NOT NULL,
	"slug" text NOT NULL,
	"title" text NOT NULL,
	"position" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "curriculum"."lesson_block" (
	"lesson_id" text NOT NULL,
	"position" integer NOT NULL,
	"kind" "curriculum"."block_kind" NOT NULL,
	"content_path" text,
	"component" text,
	"reveal" text,
	"concept_id" text,
	"level" smallint,
	"activity_id" text,
	CONSTRAINT "lesson_block_lesson_id_position_pk" PRIMARY KEY("lesson_id","position")
);
--> statement-breakpoint
CREATE TABLE "curriculum"."lesson_concept" (
	"lesson_id" text NOT NULL,
	"concept_id" text NOT NULL,
	"level" smallint NOT NULL,
	"role" "curriculum"."concept_role" NOT NULL,
	CONSTRAINT "lesson_concept_lesson_id_concept_id_level_pk" PRIMARY KEY("lesson_id","concept_id","level")
);
--> statement-breakpoint
CREATE TABLE "curriculum"."module" (
	"id" text PRIMARY KEY NOT NULL,
	"offering_id" text NOT NULL,
	"slug" text NOT NULL,
	"title" text NOT NULL,
	"idea" text,
	"error" text,
	"question" text,
	"practice" text,
	"exam" text,
	"level" smallint,
	"hours" numeric(5, 2),
	"position" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "curriculum"."module_concept" (
	"module_id" text NOT NULL,
	"concept_id" text NOT NULL,
	"level" smallint NOT NULL,
	"planned" boolean DEFAULT false NOT NULL,
	CONSTRAINT "module_concept_module_id_concept_id_level_pk" PRIMARY KEY("module_id","concept_id","level")
);
--> statement-breakpoint
CREATE TABLE "curriculum"."module_coverage" (
	"module_id" text NOT NULL,
	"framework_id" text NOT NULL,
	"node_code" text NOT NULL,
	"skill" "frameworks"."skill",
	CONSTRAINT "module_coverage_module_id_framework_id_node_code_pk" PRIMARY KEY("module_id","framework_id","node_code")
);
--> statement-breakpoint
CREATE TABLE "curriculum"."module_revisit" (
	"module_id" text NOT NULL,
	"route_id" text NOT NULL,
	"kind" "curriculum"."revisit_kind" NOT NULL,
	CONSTRAINT "module_revisit_module_id_route_id_kind_pk" PRIMARY KEY("module_id","route_id","kind")
);
--> statement-breakpoint
CREATE TABLE "curriculum"."offering" (
	"id" text PRIMARY KEY NOT NULL,
	"route_id" text NOT NULL,
	"kind" "curriculum"."offering_kind" NOT NULL,
	"tier" "curriculum"."tier",
	"slug" text NOT NULL,
	"title" text NOT NULL,
	"description" text,
	"status" "curriculum"."publish_status" NOT NULL,
	"position" integer NOT NULL,
	"content_path" text,
	"current_version_id" text,
	CONSTRAINT "offering_course_has_tier" CHECK (("curriculum"."offering"."kind" = 'course') = ("curriculum"."offering"."tier" is not null))
);
--> statement-breakpoint
CREATE TABLE "curriculum"."route" (
	"id" text PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"title" text NOT NULL,
	"layer" "curriculum"."layer" NOT NULL,
	"type" "curriculum"."route_type" NOT NULL,
	"status" "curriculum"."route_status" NOT NULL,
	"origin" "curriculum"."origin" NOT NULL,
	"outcome" text NOT NULL,
	"exam_asks" text,
	"exam_verifies" text,
	"used_in" text[],
	"parent_id" text,
	"branches_from" text,
	"family_id" text,
	"position" integer NOT NULL,
	"content_path" text,
	CONSTRAINT "route_slug_unique" UNIQUE("slug"),
	CONSTRAINT "route_parent_is_specialty" CHECK ("curriculum"."route"."parent_id" is null or "curriculum"."route"."type" = 'specialty')
);
--> statement-breakpoint
CREATE TABLE "curriculum"."route_family" (
	"id" text PRIMARY KEY NOT NULL,
	"route_id" text NOT NULL,
	"slug" text NOT NULL,
	"title" text NOT NULL,
	"trunk_id" text,
	"transversal" boolean DEFAULT false NOT NULL,
	"position" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "curriculum"."route_grade" (
	"route_id" text NOT NULL,
	"grade" "curriculum"."grade" NOT NULL,
	"description" text NOT NULL,
	CONSTRAINT "route_grade_route_id_grade_pk" PRIMARY KEY("route_id","grade")
);
--> statement-breakpoint
CREATE TABLE "curriculum"."route_interleave" (
	"route_id" text NOT NULL,
	"position" integer NOT NULL,
	"label" text NOT NULL,
	CONSTRAINT "route_interleave_route_id_position_pk" PRIMARY KEY("route_id","position")
);
--> statement-breakpoint
CREATE TABLE "curriculum"."route_interleave_concept" (
	"route_id" text NOT NULL,
	"position" integer NOT NULL,
	"concept_id" text NOT NULL,
	CONSTRAINT "route_interleave_concept_route_id_position_concept_id_pk" PRIMARY KEY("route_id","position","concept_id")
);
--> statement-breakpoint
CREATE TABLE "curriculum"."route_prerequisite" (
	"route_id" text NOT NULL,
	"requires_route_id" text NOT NULL,
	CONSTRAINT "route_prerequisite_route_id_requires_route_id_pk" PRIMARY KEY("route_id","requires_route_id")
);
--> statement-breakpoint
CREATE TABLE "curriculum"."route_reference" (
	"route_id" text NOT NULL,
	"position" integer NOT NULL,
	"citation" text NOT NULL,
	CONSTRAINT "route_reference_route_id_position_pk" PRIMARY KEY("route_id","position")
);
--> statement-breakpoint
CREATE TABLE "curriculum"."route_scope" (
	"route_id" text NOT NULL,
	"framework_id" text NOT NULL,
	"node_code" text NOT NULL,
	CONSTRAINT "route_scope_route_id_framework_id_node_code_pk" PRIMARY KEY("route_id","framework_id","node_code")
);
--> statement-breakpoint
CREATE TABLE "curriculum"."route_task" (
	"route_id" text NOT NULL,
	"task_id" text NOT NULL,
	CONSTRAINT "route_task_route_id_task_id_pk" PRIMARY KEY("route_id","task_id")
);
--> statement-breakpoint
CREATE TABLE "curriculum"."route_tool" (
	"route_id" text NOT NULL,
	"tool_route_id" text NOT NULL,
	"family_id" text,
	CONSTRAINT "route_tool_route_id_tool_route_id_pk" PRIMARY KEY("route_id","tool_route_id")
);
--> statement-breakpoint
CREATE TABLE "curriculum"."task" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"competency" text
);
--> statement-breakpoint
CREATE TABLE "curriculum"."task_knowledge" (
	"task_id" text NOT NULL,
	"framework_id" text NOT NULL,
	"node_code" text NOT NULL,
	CONSTRAINT "task_knowledge_task_id_framework_id_node_code_pk" PRIMARY KEY("task_id","framework_id","node_code")
);
--> statement-breakpoint
CREATE TABLE "curriculum"."task_skill" (
	"task_id" text NOT NULL,
	"skill" "frameworks"."skill" NOT NULL,
	CONSTRAINT "task_skill_task_id_skill_pk" PRIMARY KEY("task_id","skill")
);
--> statement-breakpoint
CREATE TABLE "activity" (
	"id" text PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"kind" "activity_kind" NOT NULL,
	"language" text,
	"runner_profile" text,
	"created_by" text NOT NULL,
	"created_at" timestamp with time zone NOT NULL,
	CONSTRAINT "activity_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "activity_concept" (
	"activity_id" text NOT NULL,
	"concept_id" text NOT NULL,
	"level" smallint NOT NULL,
	"form_id" text NOT NULL,
	CONSTRAINT "activity_concept_activity_id_concept_id_level_form_id_pk" PRIMARY KEY("activity_id","concept_id","level","form_id")
);
--> statement-breakpoint
CREATE TABLE "activity_version" (
	"id" text PRIMARY KEY NOT NULL,
	"activity_id" text NOT NULL,
	"parent_version_id" text,
	"manifest_hash" text NOT NULL,
	"private_manifest_hash" text,
	"published_at" timestamp with time zone NOT NULL,
	"invalidated_at" timestamp with time zone,
	"invalidation_reason" text
);
--> statement-breakpoint
CREATE TABLE "cohort" (
	"id" text PRIMARY KEY NOT NULL,
	"offering_id" text NOT NULL,
	"name" text NOT NULL,
	"starts_at" timestamp with time zone,
	"ends_at" timestamp with time zone,
	"created_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "curriculum_release" (
	"id" text PRIMARY KEY NOT NULL,
	"manifest_hash" text NOT NULL,
	"parent_id" text,
	"released_by" text NOT NULL,
	"released_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "enrollment" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"offering_id" text NOT NULL,
	"cohort_id" text,
	"role" "enrollment_role" NOT NULL,
	"enrolled_at" timestamp with time zone NOT NULL,
	CONSTRAINT "enrollment_user_id_offering_id_cohort_id_key" UNIQUE NULLS NOT DISTINCT("user_id","offering_id","cohort_id")
);
--> statement-breakpoint
CREATE TABLE "evaluation_item" (
	"evaluation_version_id" text NOT NULL,
	"activity_version_id" text NOT NULL,
	"position" integer NOT NULL,
	"weight" integer DEFAULT 1 NOT NULL,
	CONSTRAINT "evaluation_item_evaluation_version_id_activity_version_id_pk" PRIMARY KEY("evaluation_version_id","activity_version_id")
);
--> statement-breakpoint
CREATE TABLE "offering_author" (
	"offering_id" text NOT NULL,
	"user_id" text NOT NULL,
	"role" "author_role" NOT NULL,
	"added_at" timestamp with time zone NOT NULL,
	CONSTRAINT "offering_author_offering_id_user_id_pk" PRIMARY KEY("offering_id","user_id")
);
--> statement-breakpoint
CREATE TABLE "offering_release" (
	"id" text PRIMARY KEY NOT NULL,
	"offering_id" text NOT NULL,
	"version_id" text NOT NULL,
	"action" "release_action" NOT NULL,
	"released_by" text NOT NULL,
	"released_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "offering_version" (
	"id" text PRIMARY KEY NOT NULL,
	"offering_id" text NOT NULL,
	"parent_version_id" text,
	"manifest_hash" text NOT NULL,
	"private_manifest_hash" text,
	"curriculum_release_id" text NOT NULL,
	"published_by" text NOT NULL,
	"published_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "offering_version_activity" (
	"offering_version_id" text NOT NULL,
	"activity_version_id" text NOT NULL,
	"lesson_id" text,
	"position" integer NOT NULL,
	CONSTRAINT "offering_version_activity_pk" PRIMARY KEY("offering_version_id","activity_version_id")
);
--> statement-breakpoint
CREATE TABLE "ai_session" (
	"id" text PRIMARY KEY NOT NULL,
	"offering_id" text NOT NULL,
	"user_id" text NOT NULL,
	"created_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "ai_suggestion" (
	"id" text PRIMARY KEY NOT NULL,
	"session_id" text NOT NULL,
	"document_id" text NOT NULL,
	"base_revision_id" text,
	"patch_hash" text NOT NULL,
	"status" "suggestion_status" NOT NULL,
	"model" text NOT NULL,
	"input_tokens" integer NOT NULL,
	"output_tokens" integer NOT NULL,
	"created_at" timestamp with time zone NOT NULL,
	"decided_by" text,
	"decided_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "asset" (
	"id" text PRIMARY KEY NOT NULL,
	"offering_id" text NOT NULL,
	"object_hash" text NOT NULL,
	"uploaded_by" text NOT NULL,
	"created_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "draft_document" (
	"id" text PRIMARY KEY NOT NULL,
	"offering_id" text NOT NULL,
	"kind" "draft_kind" NOT NULL,
	"path" text NOT NULL,
	"title" text NOT NULL,
	"room_id" text NOT NULL,
	"head_revision_id" text,
	"created_at" timestamp with time zone NOT NULL,
	"updated_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "draft_revision" (
	"id" text PRIMARY KEY NOT NULL,
	"document_id" text NOT NULL,
	"parent_revision_id" text,
	"object_hash" text NOT NULL,
	"origin" "revision_origin" NOT NULL,
	"author_id" text NOT NULL,
	"message" text,
	"created_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "offering_version_revision" (
	"offering_version_id" text NOT NULL,
	"revision_id" text NOT NULL,
	CONSTRAINT "offering_version_revision_offering_version_id_revision_id_pk" PRIMARY KEY("offering_version_id","revision_id")
);
--> statement-breakpoint
CREATE TABLE "activity_difficulty" (
	"activity_version_id" text PRIMARY KEY NOT NULL,
	"attempts" integer NOT NULL,
	"pass_rate" real NOT NULL,
	"median_attempts_to_pass" real,
	"updated_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "activity_outcome" (
	"user_id" text NOT NULL,
	"activity_id" text NOT NULL,
	"status" "outcome_status" NOT NULL,
	"passing_submission_id" text,
	"passing_snapshot_hash" text,
	"attempts" integer NOT NULL,
	"first_passed_at" timestamp with time zone,
	"updated_at" timestamp with time zone NOT NULL,
	CONSTRAINT "activity_outcome_user_id_activity_id_pk" PRIMARY KEY("user_id","activity_id")
);
--> statement-breakpoint
CREATE TABLE "mentor_comment" (
	"id" text PRIMARY KEY NOT NULL,
	"author_id" text NOT NULL,
	"submission_id" text,
	"snapshot_hash" text,
	"path" text,
	"line" integer,
	"body" text NOT NULL,
	"created_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "submission" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"activity_version_id" text NOT NULL,
	"enrollment_id" text,
	"snapshot_hash" text,
	"answer_hash" text,
	"status" "submission_status" NOT NULL,
	"tests_passed" integer,
	"tests_total" integer,
	"details_key" text,
	"created_at" timestamp with time zone NOT NULL,
	"finished_at" timestamp with time zone,
	"details_expire_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
ALTER TABLE "manifest" ADD CONSTRAINT "manifest_hash_content_object_hash_fk" FOREIGN KEY ("hash") REFERENCES "public"."content_object"("hash") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "manifest" ADD CONSTRAINT "manifest_parent_hash_manifest_hash_fk" FOREIGN KEY ("parent_hash") REFERENCES "public"."manifest"("hash") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "frameworks"."competency_area" ADD CONSTRAINT "competency_area_framework_id_framework_id_fk" FOREIGN KEY ("framework_id") REFERENCES "frameworks"."framework"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "frameworks"."competency_area_member" ADD CONSTRAINT "competency_area_member_competency_fk" FOREIGN KEY ("framework_id","competency_area_id") REFERENCES "frameworks"."competency_area"("framework_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "frameworks"."competency_area_member" ADD CONSTRAINT "competency_area_member_area_fk" FOREIGN KEY ("framework_id","area_code") REFERENCES "frameworks"."node"("framework_id","code") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "frameworks"."disposition" ADD CONSTRAINT "disposition_area_fk" FOREIGN KEY ("framework_id","area_code") REFERENCES "frameworks"."node"("framework_id","code") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "frameworks"."framework" ADD CONSTRAINT "framework_supersedes_id_framework_id_fk" FOREIGN KEY ("supersedes_id") REFERENCES "frameworks"."framework"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "frameworks"."learning_outcome" ADD CONSTRAINT "learning_outcome_unit_fk" FOREIGN KEY ("framework_id","unit_code") REFERENCES "frameworks"."node"("framework_id","code") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "frameworks"."node" ADD CONSTRAINT "node_framework_id_framework_id_fk" FOREIGN KEY ("framework_id") REFERENCES "frameworks"."framework"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "frameworks"."node" ADD CONSTRAINT "node_parent_fk" FOREIGN KEY ("framework_id","parent_code") REFERENCES "frameworks"."node"("framework_id","code") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "frameworks"."node_see_also" ADD CONSTRAINT "node_see_also_from_fk" FOREIGN KEY ("framework_id","from_code") REFERENCES "frameworks"."node"("framework_id","code") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "frameworks"."node_see_also" ADD CONSTRAINT "node_see_also_to_fk" FOREIGN KEY ("framework_id","to_code") REFERENCES "frameworks"."node"("framework_id","code") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "frameworks"."topic_group" ADD CONSTRAINT "topic_group_unit_fk" FOREIGN KEY ("framework_id","unit_code") REFERENCES "frameworks"."node"("framework_id","code") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "frameworks"."topic_group_member" ADD CONSTRAINT "topic_group_member_group_fk" FOREIGN KEY ("framework_id","unit_code","group_position") REFERENCES "frameworks"."topic_group"("framework_id","unit_code","position") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "frameworks"."topic_group_member" ADD CONSTRAINT "topic_group_member_topic_fk" FOREIGN KEY ("framework_id","topic_code") REFERENCES "frameworks"."node"("framework_id","code") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "frameworks"."unit_hours" ADD CONSTRAINT "unit_hours_unit_fk" FOREIGN KEY ("framework_id","unit_code") REFERENCES "frameworks"."node"("framework_id","code") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "concepts"."concept_confusion" ADD CONSTRAINT "concept_confusion_concept_id_concept_id_fk" FOREIGN KEY ("concept_id") REFERENCES "concepts"."concept"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "concepts"."concept_confusion" ADD CONSTRAINT "concept_confusion_confused_with_id_concept_id_fk" FOREIGN KEY ("confused_with_id") REFERENCES "concepts"."concept"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "concepts"."concept_form" ADD CONSTRAINT "concept_form_concept_id_level_concept_level_concept_id_level_fk" FOREIGN KEY ("concept_id","level") REFERENCES "concepts"."concept_level"("concept_id","level") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "concepts"."concept_level" ADD CONSTRAINT "concept_level_concept_id_concept_id_fk" FOREIGN KEY ("concept_id") REFERENCES "concepts"."concept"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "concepts"."concept_prerequisite" ADD CONSTRAINT "concept_prerequisite_level_fk" FOREIGN KEY ("concept_id","level") REFERENCES "concepts"."concept_level"("concept_id","level") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "concepts"."concept_prerequisite" ADD CONSTRAINT "concept_prerequisite_requires_level_fk" FOREIGN KEY ("requires_concept_id","requires_level") REFERENCES "concepts"."concept_level"("concept_id","level") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "concepts"."misconception" ADD CONSTRAINT "misconception_concept_id_concept_id_fk" FOREIGN KEY ("concept_id") REFERENCES "concepts"."concept"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "concepts"."misconception" ADD CONSTRAINT "misconception_concept_level_fk" FOREIGN KEY ("concept_id","level") REFERENCES "concepts"."concept_level"("concept_id","level") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "curriculum"."lesson" ADD CONSTRAINT "lesson_module_id_module_id_fk" FOREIGN KEY ("module_id") REFERENCES "curriculum"."module"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "curriculum"."lesson_block" ADD CONSTRAINT "lesson_block_lesson_id_lesson_id_fk" FOREIGN KEY ("lesson_id") REFERENCES "curriculum"."lesson"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "curriculum"."lesson_block" ADD CONSTRAINT "lesson_block_activity_id_activity_id_fk" FOREIGN KEY ("activity_id") REFERENCES "public"."activity"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "curriculum"."lesson_block" ADD CONSTRAINT "lesson_block_concept_level_fk" FOREIGN KEY ("concept_id","level") REFERENCES "concepts"."concept_level"("concept_id","level") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "curriculum"."lesson_concept" ADD CONSTRAINT "lesson_concept_lesson_id_lesson_id_fk" FOREIGN KEY ("lesson_id") REFERENCES "curriculum"."lesson"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "curriculum"."lesson_concept" ADD CONSTRAINT "lesson_concept_concept_level_fk" FOREIGN KEY ("concept_id","level") REFERENCES "concepts"."concept_level"("concept_id","level") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "curriculum"."module" ADD CONSTRAINT "module_offering_id_offering_id_fk" FOREIGN KEY ("offering_id") REFERENCES "curriculum"."offering"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "curriculum"."module_concept" ADD CONSTRAINT "module_concept_module_id_module_id_fk" FOREIGN KEY ("module_id") REFERENCES "curriculum"."module"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "curriculum"."module_concept" ADD CONSTRAINT "module_concept_concept_level_fk" FOREIGN KEY ("concept_id","level") REFERENCES "concepts"."concept_level"("concept_id","level") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "curriculum"."module_coverage" ADD CONSTRAINT "module_coverage_module_id_module_id_fk" FOREIGN KEY ("module_id") REFERENCES "curriculum"."module"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "curriculum"."module_coverage" ADD CONSTRAINT "module_coverage_node_fk" FOREIGN KEY ("framework_id","node_code") REFERENCES "frameworks"."node"("framework_id","code") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "curriculum"."module_revisit" ADD CONSTRAINT "module_revisit_module_id_module_id_fk" FOREIGN KEY ("module_id") REFERENCES "curriculum"."module"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "curriculum"."module_revisit" ADD CONSTRAINT "module_revisit_route_id_route_id_fk" FOREIGN KEY ("route_id") REFERENCES "curriculum"."route"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "curriculum"."offering" ADD CONSTRAINT "offering_route_id_route_id_fk" FOREIGN KEY ("route_id") REFERENCES "curriculum"."route"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "curriculum"."offering" ADD CONSTRAINT "offering_current_version_id_offering_version_id_fk" FOREIGN KEY ("current_version_id") REFERENCES "public"."offering_version"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "curriculum"."route" ADD CONSTRAINT "route_parent_id_route_id_fk" FOREIGN KEY ("parent_id") REFERENCES "curriculum"."route"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "curriculum"."route" ADD CONSTRAINT "route_branches_from_module_id_fk" FOREIGN KEY ("branches_from") REFERENCES "curriculum"."module"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "curriculum"."route" ADD CONSTRAINT "route_family_id_route_family_id_fk" FOREIGN KEY ("family_id") REFERENCES "curriculum"."route_family"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "curriculum"."route_family" ADD CONSTRAINT "route_family_route_id_route_id_fk" FOREIGN KEY ("route_id") REFERENCES "curriculum"."route"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "curriculum"."route_family" ADD CONSTRAINT "route_family_trunk_id_route_id_fk" FOREIGN KEY ("trunk_id") REFERENCES "curriculum"."route"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "curriculum"."route_grade" ADD CONSTRAINT "route_grade_route_id_route_id_fk" FOREIGN KEY ("route_id") REFERENCES "curriculum"."route"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "curriculum"."route_interleave" ADD CONSTRAINT "route_interleave_route_id_route_id_fk" FOREIGN KEY ("route_id") REFERENCES "curriculum"."route"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "curriculum"."route_interleave_concept" ADD CONSTRAINT "route_interleave_concept_concept_id_concept_id_fk" FOREIGN KEY ("concept_id") REFERENCES "concepts"."concept"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "curriculum"."route_interleave_concept" ADD CONSTRAINT "route_interleave_concept_pair_fk" FOREIGN KEY ("route_id","position") REFERENCES "curriculum"."route_interleave"("route_id","position") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "curriculum"."route_prerequisite" ADD CONSTRAINT "route_prerequisite_route_id_route_id_fk" FOREIGN KEY ("route_id") REFERENCES "curriculum"."route"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "curriculum"."route_prerequisite" ADD CONSTRAINT "route_prerequisite_requires_route_id_route_id_fk" FOREIGN KEY ("requires_route_id") REFERENCES "curriculum"."route"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "curriculum"."route_reference" ADD CONSTRAINT "route_reference_route_id_route_id_fk" FOREIGN KEY ("route_id") REFERENCES "curriculum"."route"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "curriculum"."route_scope" ADD CONSTRAINT "route_scope_route_id_route_id_fk" FOREIGN KEY ("route_id") REFERENCES "curriculum"."route"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "curriculum"."route_scope" ADD CONSTRAINT "route_scope_node_fk" FOREIGN KEY ("framework_id","node_code") REFERENCES "frameworks"."node"("framework_id","code") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "curriculum"."route_task" ADD CONSTRAINT "route_task_route_id_route_id_fk" FOREIGN KEY ("route_id") REFERENCES "curriculum"."route"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "curriculum"."route_task" ADD CONSTRAINT "route_task_task_id_task_id_fk" FOREIGN KEY ("task_id") REFERENCES "curriculum"."task"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "curriculum"."route_tool" ADD CONSTRAINT "route_tool_route_id_route_id_fk" FOREIGN KEY ("route_id") REFERENCES "curriculum"."route"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "curriculum"."route_tool" ADD CONSTRAINT "route_tool_tool_route_id_route_id_fk" FOREIGN KEY ("tool_route_id") REFERENCES "curriculum"."route"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "curriculum"."route_tool" ADD CONSTRAINT "route_tool_family_id_route_family_id_fk" FOREIGN KEY ("family_id") REFERENCES "curriculum"."route_family"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "curriculum"."task_knowledge" ADD CONSTRAINT "task_knowledge_task_id_task_id_fk" FOREIGN KEY ("task_id") REFERENCES "curriculum"."task"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "curriculum"."task_knowledge" ADD CONSTRAINT "task_knowledge_node_fk" FOREIGN KEY ("framework_id","node_code") REFERENCES "frameworks"."node"("framework_id","code") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "curriculum"."task_skill" ADD CONSTRAINT "task_skill_task_id_task_id_fk" FOREIGN KEY ("task_id") REFERENCES "curriculum"."task"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "activity_concept" ADD CONSTRAINT "activity_concept_activity_id_activity_id_fk" FOREIGN KEY ("activity_id") REFERENCES "public"."activity"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "activity_concept" ADD CONSTRAINT "activity_concept_form_fk" FOREIGN KEY ("concept_id","level","form_id") REFERENCES "concepts"."concept_form"("concept_id","level","form_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "activity_version" ADD CONSTRAINT "activity_version_activity_id_activity_id_fk" FOREIGN KEY ("activity_id") REFERENCES "public"."activity"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "activity_version" ADD CONSTRAINT "activity_version_parent_version_id_activity_version_id_fk" FOREIGN KEY ("parent_version_id") REFERENCES "public"."activity_version"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "activity_version" ADD CONSTRAINT "activity_version_manifest_hash_manifest_hash_fk" FOREIGN KEY ("manifest_hash") REFERENCES "public"."manifest"("hash") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "activity_version" ADD CONSTRAINT "activity_version_private_manifest_hash_manifest_hash_fk" FOREIGN KEY ("private_manifest_hash") REFERENCES "public"."manifest"("hash") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cohort" ADD CONSTRAINT "cohort_offering_id_offering_id_fk" FOREIGN KEY ("offering_id") REFERENCES "curriculum"."offering"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "curriculum_release" ADD CONSTRAINT "curriculum_release_manifest_hash_manifest_hash_fk" FOREIGN KEY ("manifest_hash") REFERENCES "public"."manifest"("hash") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "curriculum_release" ADD CONSTRAINT "curriculum_release_parent_id_curriculum_release_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."curriculum_release"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "enrollment" ADD CONSTRAINT "enrollment_offering_id_offering_id_fk" FOREIGN KEY ("offering_id") REFERENCES "curriculum"."offering"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "enrollment" ADD CONSTRAINT "enrollment_cohort_id_cohort_id_fk" FOREIGN KEY ("cohort_id") REFERENCES "public"."cohort"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "evaluation_item" ADD CONSTRAINT "evaluation_item_evaluation_version_id_activity_version_id_fk" FOREIGN KEY ("evaluation_version_id") REFERENCES "public"."activity_version"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "evaluation_item" ADD CONSTRAINT "evaluation_item_activity_version_id_activity_version_id_fk" FOREIGN KEY ("activity_version_id") REFERENCES "public"."activity_version"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "offering_author" ADD CONSTRAINT "offering_author_offering_id_offering_id_fk" FOREIGN KEY ("offering_id") REFERENCES "curriculum"."offering"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "offering_release" ADD CONSTRAINT "offering_release_offering_id_offering_id_fk" FOREIGN KEY ("offering_id") REFERENCES "curriculum"."offering"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "offering_release" ADD CONSTRAINT "offering_release_version_id_offering_version_id_fk" FOREIGN KEY ("version_id") REFERENCES "public"."offering_version"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "offering_version" ADD CONSTRAINT "offering_version_offering_id_offering_id_fk" FOREIGN KEY ("offering_id") REFERENCES "curriculum"."offering"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "offering_version" ADD CONSTRAINT "offering_version_parent_version_id_offering_version_id_fk" FOREIGN KEY ("parent_version_id") REFERENCES "public"."offering_version"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "offering_version" ADD CONSTRAINT "offering_version_manifest_hash_manifest_hash_fk" FOREIGN KEY ("manifest_hash") REFERENCES "public"."manifest"("hash") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "offering_version" ADD CONSTRAINT "offering_version_private_manifest_hash_manifest_hash_fk" FOREIGN KEY ("private_manifest_hash") REFERENCES "public"."manifest"("hash") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "offering_version" ADD CONSTRAINT "offering_version_curriculum_release_id_curriculum_release_id_fk" FOREIGN KEY ("curriculum_release_id") REFERENCES "public"."curriculum_release"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "offering_version_activity" ADD CONSTRAINT "offering_version_activity_lesson_id_lesson_id_fk" FOREIGN KEY ("lesson_id") REFERENCES "curriculum"."lesson"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "offering_version_activity" ADD CONSTRAINT "offering_version_activity_version_fk" FOREIGN KEY ("offering_version_id") REFERENCES "public"."offering_version"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "offering_version_activity" ADD CONSTRAINT "offering_version_activity_activity_version_fk" FOREIGN KEY ("activity_version_id") REFERENCES "public"."activity_version"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ai_session" ADD CONSTRAINT "ai_session_offering_id_offering_id_fk" FOREIGN KEY ("offering_id") REFERENCES "curriculum"."offering"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ai_suggestion" ADD CONSTRAINT "ai_suggestion_session_id_ai_session_id_fk" FOREIGN KEY ("session_id") REFERENCES "public"."ai_session"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ai_suggestion" ADD CONSTRAINT "ai_suggestion_document_id_draft_document_id_fk" FOREIGN KEY ("document_id") REFERENCES "public"."draft_document"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ai_suggestion" ADD CONSTRAINT "ai_suggestion_base_revision_id_draft_revision_id_fk" FOREIGN KEY ("base_revision_id") REFERENCES "public"."draft_revision"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ai_suggestion" ADD CONSTRAINT "ai_suggestion_patch_hash_content_object_hash_fk" FOREIGN KEY ("patch_hash") REFERENCES "public"."content_object"("hash") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "asset" ADD CONSTRAINT "asset_offering_id_offering_id_fk" FOREIGN KEY ("offering_id") REFERENCES "curriculum"."offering"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "asset" ADD CONSTRAINT "asset_object_hash_content_object_hash_fk" FOREIGN KEY ("object_hash") REFERENCES "public"."content_object"("hash") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "draft_document" ADD CONSTRAINT "draft_document_offering_id_offering_id_fk" FOREIGN KEY ("offering_id") REFERENCES "curriculum"."offering"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "draft_revision" ADD CONSTRAINT "draft_revision_document_id_draft_document_id_fk" FOREIGN KEY ("document_id") REFERENCES "public"."draft_document"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "draft_revision" ADD CONSTRAINT "draft_revision_parent_revision_id_draft_revision_id_fk" FOREIGN KEY ("parent_revision_id") REFERENCES "public"."draft_revision"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "draft_revision" ADD CONSTRAINT "draft_revision_object_hash_content_object_hash_fk" FOREIGN KEY ("object_hash") REFERENCES "public"."content_object"("hash") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "offering_version_revision" ADD CONSTRAINT "offering_version_revision_revision_id_draft_revision_id_fk" FOREIGN KEY ("revision_id") REFERENCES "public"."draft_revision"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "offering_version_revision" ADD CONSTRAINT "offering_version_revision_version_fk" FOREIGN KEY ("offering_version_id") REFERENCES "public"."offering_version"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "activity_difficulty" ADD CONSTRAINT "activity_difficulty_activity_version_id_activity_version_id_fk" FOREIGN KEY ("activity_version_id") REFERENCES "public"."activity_version"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "activity_outcome" ADD CONSTRAINT "activity_outcome_activity_id_activity_id_fk" FOREIGN KEY ("activity_id") REFERENCES "public"."activity"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "activity_outcome" ADD CONSTRAINT "activity_outcome_passing_submission_id_submission_id_fk" FOREIGN KEY ("passing_submission_id") REFERENCES "public"."submission"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mentor_comment" ADD CONSTRAINT "mentor_comment_submission_id_submission_id_fk" FOREIGN KEY ("submission_id") REFERENCES "public"."submission"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "submission" ADD CONSTRAINT "submission_activity_version_id_activity_version_id_fk" FOREIGN KEY ("activity_version_id") REFERENCES "public"."activity_version"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "submission" ADD CONSTRAINT "submission_enrollment_id_enrollment_id_fk" FOREIGN KEY ("enrollment_id") REFERENCES "public"."enrollment"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "node_framework_id_parent_code_index" ON "frameworks"."node" USING btree ("framework_id","parent_code");--> statement-breakpoint
CREATE INDEX "concept_prerequisite_requires_concept_id_requires_level_index" ON "concepts"."concept_prerequisite" USING btree ("requires_concept_id","requires_level");--> statement-breakpoint
CREATE INDEX "misconception_concept_id_level_index" ON "concepts"."misconception" USING btree ("concept_id","level");--> statement-breakpoint
CREATE UNIQUE INDEX "lesson_module_id_slug_index" ON "curriculum"."lesson" USING btree ("module_id","slug");--> statement-breakpoint
CREATE UNIQUE INDEX "lesson_module_id_position_index" ON "curriculum"."lesson" USING btree ("module_id","position");--> statement-breakpoint
CREATE INDEX "lesson_block_concept_id_level_index" ON "curriculum"."lesson_block" USING btree ("concept_id","level");--> statement-breakpoint
CREATE INDEX "lesson_block_activity_id_index" ON "curriculum"."lesson_block" USING btree ("activity_id");--> statement-breakpoint
CREATE INDEX "lesson_concept_concept_id_level_index" ON "curriculum"."lesson_concept" USING btree ("concept_id","level");--> statement-breakpoint
CREATE UNIQUE INDEX "module_offering_id_slug_index" ON "curriculum"."module" USING btree ("offering_id","slug");--> statement-breakpoint
CREATE UNIQUE INDEX "module_offering_id_position_index" ON "curriculum"."module" USING btree ("offering_id","position");--> statement-breakpoint
CREATE INDEX "module_concept_concept_id_level_index" ON "curriculum"."module_concept" USING btree ("concept_id","level");--> statement-breakpoint
CREATE INDEX "module_coverage_framework_id_node_code_index" ON "curriculum"."module_coverage" USING btree ("framework_id","node_code");--> statement-breakpoint
CREATE INDEX "module_revisit_route_id_index" ON "curriculum"."module_revisit" USING btree ("route_id");--> statement-breakpoint
CREATE UNIQUE INDEX "offering_route_id_slug_index" ON "curriculum"."offering" USING btree ("route_id","slug");--> statement-breakpoint
CREATE UNIQUE INDEX "offering_route_id_position_index" ON "curriculum"."offering" USING btree ("route_id","position");--> statement-breakpoint
CREATE UNIQUE INDEX "offering_route_id_tier_index" ON "curriculum"."offering" USING btree ("route_id","tier");--> statement-breakpoint
CREATE INDEX "route_parent_id_index" ON "curriculum"."route" USING btree ("parent_id");--> statement-breakpoint
CREATE INDEX "route_family_id_index" ON "curriculum"."route" USING btree ("family_id");--> statement-breakpoint
CREATE UNIQUE INDEX "route_family_route_id_slug_index" ON "curriculum"."route_family" USING btree ("route_id","slug");--> statement-breakpoint
CREATE UNIQUE INDEX "route_family_route_id_position_index" ON "curriculum"."route_family" USING btree ("route_id","position");--> statement-breakpoint
CREATE INDEX "route_prerequisite_requires_route_id_index" ON "curriculum"."route_prerequisite" USING btree ("requires_route_id");--> statement-breakpoint
CREATE INDEX "route_scope_framework_id_node_code_index" ON "curriculum"."route_scope" USING btree ("framework_id","node_code");--> statement-breakpoint
CREATE INDEX "route_tool_tool_route_id_index" ON "curriculum"."route_tool" USING btree ("tool_route_id");--> statement-breakpoint
CREATE UNIQUE INDEX "asset_offering_id_object_hash_idx" ON "asset" USING btree ("offering_id","object_hash");--> statement-breakpoint
CREATE UNIQUE INDEX "draft_document_offering_id_path_idx" ON "draft_document" USING btree ("offering_id","path");--> statement-breakpoint
CREATE INDEX "submission_user_id_activity_version_id_created_at_idx" ON "submission" USING btree ("user_id","activity_version_id","created_at");--> statement-breakpoint
CREATE INDEX "submission_details_expire_at_idx" ON "submission" USING btree ("details_expire_at");