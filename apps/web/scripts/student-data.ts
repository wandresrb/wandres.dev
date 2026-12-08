export type Owned = { table: string; column: "user_id" | "userId" };

export const API_OWNED: readonly Owned[] = [
  { table: "oauthAccessToken", column: "userId" },
  { table: "oauthRefreshToken", column: "userId" },
  { table: "oauthConsent", column: "userId" },
  { table: "oauthClient", column: "userId" },
  { table: "session", column: "userId" },
  { table: "account", column: "userId" },
  { table: "github_authorization", column: "user_id" },
  { table: "learning_evidence", column: "user_id" },
  { table: "progress_event", column: "user_id" },
  { table: "learning_attempt", column: "user_id" },
  { table: "study_progress_event", column: "user_id" },
  { table: "study_position", column: "user_id" },
  { table: "study_moment_event", column: "user_id" },
  { table: "review_event", column: "user_id" },
  { table: "diagnosis_summary", column: "user_id" },
  { table: "achievement_grant", column: "user_id" },
  { table: "constancy_zone", column: "user_id" },
  { table: "constancy_activity", column: "user_id" },
  { table: "concept_evidence", column: "user_id" },
  { table: "concept_state", column: "user_id" },
  { table: "review_item_concept", column: "user_id" },
];

export const API_BY_EMAIL = { table: "verification", column: "value" };

const verificationOf = (userId: string, email: string) =>
  `(CASE WHEN json_valid("value") THEN lower(json_extract("value", '$.email')) END = lower(${literal(assertEmail(email))}) OR "value" = ${literal(userId)})`;

const USER_ID = /^[A-Za-z0-9_-]{1,128}$/;
const EMAIL = /^[^\s\\]{3,254}$/;

export function assertUserId(userId: string): string {
  if (!USER_ID.test(userId))
    throw new Error(`user_id inválido: ${JSON.stringify(userId)}`);
  return userId;
}

export function assertEmail(email: string): string {
  if (!EMAIL.test(email)) throw new Error("correo inválido para el borrado");
  return email;
}

const quote = (name: string) => `"${name.replaceAll('"', '""')}"`;
const literal = (value: string) => `'${value.replaceAll("'", "''")}'`;

const deleteFrom = ({ table, column }: Owned, userId: string) =>
  `DELETE FROM ${quote(table)} WHERE ${quote(column)} = ${literal(userId)};`;

export function apiDeleteSql(userId: string, email: string | null): string[] {
  assertUserId(userId);
  return [
    ...API_OWNED.map((owned) => deleteFrom(owned, userId)),
    ...(email === null
      ? []
      : [
          `DELETE FROM ${quote(API_BY_EMAIL.table)} WHERE ${verificationOf(userId, email)};`,
        ]),
    `DELETE FROM "user" WHERE "id" = ${literal(userId)};`,
  ];
}

export function apiCountSql(userId: string, email: string | null): string {
  assertUserId(userId);
  const parts = [
    ...API_OWNED.map(
      ({ table, column }) =>
        `SELECT ${literal(table)} AS t, COUNT(*) AS n FROM ${quote(table)} WHERE ${quote(column)} = ${literal(userId)}`,
    ),
    ...(email === null
      ? []
      : [
          `SELECT ${literal(API_BY_EMAIL.table)} AS t, COUNT(*) AS n FROM ${quote(API_BY_EMAIL.table)} WHERE ${verificationOf(userId, email)}`,
        ]),
    `SELECT 'user' AS t, COUNT(*) AS n FROM "user" WHERE "id" = ${literal(userId)}`,
  ];
  return parts.join(" UNION ALL ");
}

export const userEmailSql = (userId: string) =>
  `SELECT email FROM "user" WHERE "id" = ${literal(assertUserId(userId))}`;
