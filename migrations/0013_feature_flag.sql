CREATE TABLE feature_flag (
  name TEXT PRIMARY KEY CHECK (name GLOB '[a-z]*' AND name NOT GLOB '*[^a-z0-9-]*'),
  enabled INTEGER NOT NULL DEFAULT 0 CHECK (enabled IN (0, 1)),
  updated_at TEXT NOT NULL
);
INSERT INTO feature_flag(name, enabled, updated_at) VALUES ('ejemplo', 0, datetime('now'));
