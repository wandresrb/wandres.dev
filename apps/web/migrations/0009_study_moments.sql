CREATE TABLE study_moment_event (
 event_id TEXT PRIMARY KEY,
 user_id TEXT NOT NULL REFERENCES user(id),
 topic_id TEXT NOT NULL,
 moment_id TEXT NOT NULL,
 content_revision TEXT NOT NULL,
 occurred_at TEXT NOT NULL,
 payload TEXT NOT NULL
);
CREATE INDEX study_moment_owner_topic ON study_moment_event(user_id, topic_id);
