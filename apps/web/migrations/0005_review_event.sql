-- Shared review queue (RFC-0003): insert-only event log, idempotent by event_id.
-- `seq` gives each received event a total order for the sync cursor.
CREATE TABLE review_event (
  seq INTEGER PRIMARY KEY AUTOINCREMENT,
  event_id TEXT NOT NULL UNIQUE,
  user_id TEXT NOT NULL REFERENCES user(id),
  item_id TEXT NOT NULL,
  kind TEXT NOT NULL,
  occurred_at TEXT NOT NULL,
  payload TEXT NOT NULL,
  received_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE INDEX review_event_owner_seq ON review_event(user_id, seq);
CREATE INDEX review_event_owner_item ON review_event(user_id, item_id, occurred_at);
