CREATE TABLE learning_attempt (
 id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES user(id),
 exercise_id TEXT NOT NULL, revision TEXT NOT NULL, created_at TEXT NOT NULL
);
CREATE INDEX learning_attempt_owner ON learning_attempt(user_id);
CREATE TABLE progress_event (
 event_id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES user(id),
 attempt_id TEXT NOT NULL REFERENCES learning_attempt(id),
 kind TEXT NOT NULL, run_id TEXT, outcome TEXT, payload TEXT NOT NULL,
 received_at INTEGER NOT NULL DEFAULT(unixepoch())
);
CREATE INDEX progress_owner ON progress_event(user_id,received_at);
CREATE TABLE learning_evidence (
 event_id TEXT PRIMARY KEY,user_id TEXT NOT NULL REFERENCES user(id),
 lesson_id TEXT NOT NULL,revision TEXT NOT NULL,activity_id TEXT NOT NULL,passed INTEGER NOT NULL
);
CREATE INDEX evidence_owner ON learning_evidence(user_id,revision);

