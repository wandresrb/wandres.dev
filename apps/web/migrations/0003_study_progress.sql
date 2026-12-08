CREATE TABLE study_progress_event (
  event_id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES user(id),
  kind TEXT NOT NULL,
  lesson_id TEXT NOT NULL,
  track_id TEXT NOT NULL,
  content_revision TEXT NOT NULL,
  occurred_at TEXT NOT NULL,
  payload TEXT NOT NULL,
  received_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE INDEX study_progress_event_owner
  ON study_progress_event(user_id, received_at DESC);

CREATE TABLE study_position (
  user_id TEXT NOT NULL REFERENCES user(id),
  track_id TEXT NOT NULL,
  lesson_id TEXT NOT NULL,
  content_revision TEXT NOT NULL,
  position_json TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  PRIMARY KEY(user_id, track_id)
);
