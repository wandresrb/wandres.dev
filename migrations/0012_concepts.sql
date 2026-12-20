-- Concept evidence and mastery projection (spec 0002, section 10.6). Additive: no existing table changes.
-- SQLite cannot add a CHECK later without rebuilding the table, so every CHECK is here from the start.

-- One row per concept of each event that counts for mastery. Append only.
-- Ids and codes only, never display text, so no language is fixed here.
CREATE TABLE concept_evidence (
  event_id TEXT NOT NULL,
  concept_id TEXT NOT NULL,
  level INTEGER NOT NULL CHECK (level >= 1),
  route_id TEXT NOT NULL,
  topic_id TEXT,
  task_id TEXT,
  grade TEXT,
  user_id TEXT NOT NULL REFERENCES user(id),
  origin TEXT NOT NULL CHECK (origin IN ('web', 'app', 'repaso')),
  verification TEXT NOT NULL
    CHECK (verification IN ('client_reported', 'server_evaluated', 'server_verified')),
  passed INTEGER NOT NULL CHECK (passed IN (0, 1)),
  variant_id TEXT NOT NULL,
  form_id TEXT,
  -- 1 when a hint was used or the solution was seen: the row does not cover its form.
  -- It comes in the event, never in the verify receipt.
  assisted INTEGER NOT NULL DEFAULT 0 CHECK (assisted IN (0, 1)),
  version_hash TEXT,
  -- Web: the instance (isomorph) shown. Only its first attempt can cover a form. NULL in the app and the review.
  instance_id TEXT,
  -- 0 when the instance was already attempted and failed: a later pass is assisted.
  first_attempt INTEGER NOT NULL DEFAULT 1 CHECK (first_attempt IN (0, 1)),
  context TEXT NOT NULL,
  occurred_at TEXT NOT NULL,
  PRIMARY KEY (event_id, concept_id),
  CHECK (verification <> 'server_verified' OR version_hash IS NOT NULL),
  CHECK (verification = 'client_reported' OR form_id IS NOT NULL),
  -- A graded web event names its instance.
  CHECK (origin <> 'web' OR verification = 'client_reported' OR instance_id IS NOT NULL),
  -- A pass after a failed attempt on the same instance is assisted, never a clean pass.
  CHECK (first_attempt = 1 OR passed = 0 OR assisted = 1)
);
CREATE INDEX concept_evidence_key ON concept_evidence(user_id, concept_id, level, occurred_at);
-- Is this the first attempt on this instance?
CREATE INDEX concept_evidence_instance ON concept_evidence(user_id, instance_id) WHERE instance_id IS NOT NULL;
-- Invalidating a version finds the trios with evidence from it.
CREATE INDEX concept_evidence_version ON concept_evidence(version_hash) WHERE version_hash IS NOT NULL;

-- Copy of the invalidated versions (the source is problem_version in the content D1).
-- All recalculation paths filter inside this database, since D1 has no JOIN across databases.
CREATE TABLE invalidated_version (
  version_hash TEXT PRIMARY KEY,
  invalidated_at TEXT NOT NULL,
  reason TEXT NOT NULL
);

-- The projection, one row per level. It can be deleted and recalculated from concept_evidence.
CREATE TABLE concept_state (
  user_id TEXT NOT NULL REFERENCES user(id),
  concept_id TEXT NOT NULL,
  level INTEGER NOT NULL CHECK (level >= 1),
  state TEXT NOT NULL CHECK (state IN ('visto', 'practicando', 'dominado', 'por_repasar')),
  passes_web INTEGER NOT NULL DEFAULT 0,
  passes_app INTEGER NOT NULL DEFAULT 0,
  passes_review INTEGER NOT NULL DEFAULT 0,
  forms_passed INTEGER NOT NULL DEFAULT 0,
  -- 0 means no analysis for this level: it can never count as mastered.
  forms_required INTEGER NOT NULL CHECK (forms_required >= 0),
  first_pass_at TEXT,
  last_pass_at TEXT,
  last_fail_at TEXT,
  lost_by_version TEXT,
  rule_version INTEGER NOT NULL,
  updated_at TEXT NOT NULL,
  PRIMARY KEY (user_id, concept_id, level)
);
-- The full recalculation walks the trios with an old rule_version.
CREATE INDEX concept_state_rule ON concept_state(rule_version);

-- Each review item is tied to a concept and a level, so the review can lower that level.
CREATE TABLE review_item_concept (
  user_id TEXT NOT NULL REFERENCES user(id),
  item_id TEXT NOT NULL,
  concept_id TEXT NOT NULL,
  level INTEGER NOT NULL CHECK (level >= 1),
  form_id TEXT,
  PRIMARY KEY (user_id, item_id, concept_id)
);
-- The primary key finds by item. Lowering a level finds the items of a trio.
CREATE INDEX review_item_concept_trio ON review_item_concept(user_id, concept_id, level);
