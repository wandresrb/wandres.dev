-- The API no longer knows the lessons: it stores what clients report and the content
-- revision is no longer required (an installed app may still send it and it is ignored).
-- SQLite cannot relax NOT NULL or a CHECK in place, so each table is rebuilt with its rows.
-- study_progress_event: lesson and track are NULL for exercise events, which have no lesson.
-- content_revision is nullable.
CREATE TABLE study_progress_event_new (
  event_id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES user(id),
  kind TEXT NOT NULL,
  lesson_id TEXT,
  track_id TEXT,
  content_revision TEXT,
  occurred_at TEXT NOT NULL,
  payload TEXT NOT NULL,
  received_at INTEGER NOT NULL DEFAULT(unixepoch())
);
INSERT INTO study_progress_event_new(event_id,user_id,kind,lesson_id,track_id,content_revision,occurred_at,payload,received_at)
  SELECT event_id,user_id,kind,lesson_id,track_id,content_revision,occurred_at,payload,received_at FROM study_progress_event;
DROP TABLE study_progress_event;
ALTER TABLE study_progress_event_new RENAME TO study_progress_event;
CREATE INDEX study_progress_event_owner ON study_progress_event(user_id, received_at DESC);

-- learning_evidence: source gains client_reported, a check the client graded itself.
-- Lesson and revision are NULL for exercise evidence.
CREATE TABLE learning_evidence_new (
  event_id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES user(id),
  lesson_id TEXT,
  revision TEXT,
  activity_id TEXT NOT NULL,
  passed INTEGER NOT NULL,
  source TEXT NOT NULL DEFAULT 'server_evaluated'
    CHECK (source IN ('server_evaluated', 'server_verified', 'client_reported')),
  exercise_id TEXT,
  session_id TEXT
);
INSERT INTO learning_evidence_new(event_id,user_id,lesson_id,revision,activity_id,passed,source,exercise_id,session_id)
  SELECT event_id,user_id,lesson_id,revision,activity_id,passed,source,exercise_id,session_id FROM learning_evidence;
DROP TABLE learning_evidence;
ALTER TABLE learning_evidence_new RENAME TO learning_evidence;
CREATE INDEX evidence_owner ON learning_evidence(user_id);
CREATE UNIQUE INDEX evidence_session ON learning_evidence(session_id) WHERE session_id IS NOT NULL;

-- study_position and study_moment_event: only content_revision becomes nullable.
CREATE TABLE study_position_new (
  user_id TEXT NOT NULL REFERENCES user(id),
  track_id TEXT NOT NULL,
  lesson_id TEXT NOT NULL,
  content_revision TEXT,
  position_json TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  PRIMARY KEY(user_id, track_id)
);
INSERT INTO study_position_new(user_id,track_id,lesson_id,content_revision,position_json,updated_at)
  SELECT user_id,track_id,lesson_id,content_revision,position_json,updated_at FROM study_position;
DROP TABLE study_position;
ALTER TABLE study_position_new RENAME TO study_position;

CREATE TABLE study_moment_event_new (
  event_id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES user(id),
  topic_id TEXT NOT NULL,
  moment_id TEXT NOT NULL,
  content_revision TEXT,
  occurred_at TEXT NOT NULL,
  payload TEXT NOT NULL
);
INSERT INTO study_moment_event_new(event_id,user_id,topic_id,moment_id,content_revision,occurred_at,payload)
  SELECT event_id,user_id,topic_id,moment_id,content_revision,occurred_at,payload FROM study_moment_event;
DROP TABLE study_moment_event;
ALTER TABLE study_moment_event_new RENAME TO study_moment_event;
CREATE INDEX study_moment_owner_topic ON study_moment_event(user_id, topic_id);
