CREATE TABLE exercise_root (
  exercise_id TEXT NOT NULL,
  manifest_id TEXT NOT NULL,
  content_revision TEXT NOT NULL,
  checker_blob_id TEXT NOT NULL,
  runner_profile TEXT NOT NULL,
  published_at TEXT NOT NULL,
  PRIMARY KEY(exercise_id, manifest_id, content_revision)
);

CREATE INDEX exercise_root_manifest ON exercise_root(manifest_id);
