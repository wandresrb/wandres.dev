CREATE TABLE achievement_grant (
  user_id TEXT NOT NULL REFERENCES user(id), award_id TEXT NOT NULL,
  scope TEXT NOT NULL, rule_version INTEGER NOT NULL, earned_at TEXT NOT NULL,
  evidence_json TEXT NOT NULL,
  PRIMARY KEY(user_id,award_id,scope,rule_version)
);
CREATE TABLE constancy_zone (
  user_id TEXT NOT NULL REFERENCES user(id), effective_at TEXT NOT NULL,
  zone TEXT NOT NULL, PRIMARY KEY(user_id,effective_at)
);
CREATE TABLE constancy_activity (
  user_id TEXT NOT NULL REFERENCES user(id), event_id TEXT NOT NULL,
  kind TEXT NOT NULL, ref TEXT NOT NULL, civil_date TEXT NOT NULL,
  zone TEXT NOT NULL, accepted_at TEXT NOT NULL,
  PRIMARY KEY(user_id,kind,ref,civil_date)
);
CREATE INDEX constancy_owner_day ON constancy_activity(user_id,civil_date);
