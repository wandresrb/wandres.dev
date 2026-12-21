-- Privacy mode of desktop: only weekly counts per concept are uploaded, never
-- the individual diagnoses. The client sends the week's total, so a resend
-- replaces it. Never evidence.
CREATE TABLE diagnosis_summary (
  user_id TEXT NOT NULL REFERENCES user(id),
  week TEXT NOT NULL,
  concept TEXT NOT NULL,
  count INTEGER NOT NULL,
  updated_at TEXT NOT NULL,
  PRIMARY KEY (user_id, week, concept)
);
