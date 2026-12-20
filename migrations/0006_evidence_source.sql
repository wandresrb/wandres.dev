-- Who produced each piece of evidence. server_evaluated: an activity graded by
-- this Worker (every row before this migration). server_verified: an exercise
-- verified by the verification Worker (repo desktop). Then activity_id repeats
-- the exercise id, exercise_id names it and session_id is that Worker's session
-- public_id (UUID v7, no FK: the session lives in its own D1).
ALTER TABLE learning_evidence ADD COLUMN source TEXT NOT NULL DEFAULT 'server_evaluated'
  CHECK (source IN ('server_evaluated', 'server_verified'));
ALTER TABLE learning_evidence ADD COLUMN exercise_id TEXT;
ALTER TABLE learning_evidence ADD COLUMN session_id TEXT;
CREATE UNIQUE INDEX evidence_session ON learning_evidence(session_id) WHERE session_id IS NOT NULL;
