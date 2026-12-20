-- GitHub App user authorization per wandres user (POST /api/github/token).
-- refresh_token is AES-GCM encrypted with the GITHUB_TOKEN_KEY secret and
-- rotates on every refresh. Deleting the row forces a new authorization.
CREATE TABLE github_authorization (
  user_id TEXT PRIMARY KEY REFERENCES user(id),
  github_user_id INTEGER NOT NULL,
  github_login TEXT NOT NULL,
  refresh_token TEXT NOT NULL,
  refresh_expires_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
