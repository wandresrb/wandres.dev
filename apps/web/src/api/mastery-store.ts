import catalog from "./concept-catalog.generated.json";
import type { Database, Statement } from "./env";
import {
  levels,
  projectTrio,
  type ConceptStateName,
  type EvidenceRow,
  type FormSpec,
} from "./mastery";
import { MASTERY_RULE, type MasteryRule } from "./mastery-rule";
import type { Alternative } from "./exercise-content";

export type FormsCatalog = (conceptId: string, level: number) => FormSpec[];
export const buildFormsCatalog: FormsCatalog = (conceptId, level) =>
  (catalog.forms as Record<string, Record<string, FormSpec[]>>)[conceptId]?.[
    String(level)
  ] ?? [];

type EvidenceDbRow = {
  event_id: string;
  origin: EvidenceRow["origin"];
  verification: EvidenceRow["verification"];
  passed: number;
  form_id: string | null;
  assisted: number;
  first_attempt: number;
  hint: number | null;
  version_hash: string | null;
  occurred_at: string;
};

const toEvidence = (row: EvidenceDbRow): EvidenceRow => ({
  eventId: row.event_id,
  origin: row.origin,
  verification: row.verification,
  passed: row.passed === 1,
  formId: row.form_id,
  assisted: row.assisted === 1,
  firstAttempt: row.first_attempt === 1,
  ...(row.hint !== null && { hint: row.hint === 1 }),
  versionHash: row.version_hash,
  occurredAt: row.occurred_at,
});

const EVIDENCE_SQL =
  "SELECT event_id,origin,verification,passed,form_id,assisted,first_attempt,json_extract(context,'$.hint') AS hint,version_hash,occurred_at FROM concept_evidence WHERE user_id=? AND concept_id=? AND level=?";

const ALL_EVIDENCE_SQL =
  "SELECT concept_id,level,event_id,origin,verification,passed,form_id,assisted,first_attempt,json_extract(context,'$.hint') AS hint,version_hash,occurred_at FROM concept_evidence WHERE user_id=?";

export async function readInvalidated(db: Database) {
  const { results } = await db
    .prepare("SELECT version_hash,invalidated_at FROM invalidated_version")
    .all<{ version_hash: string; invalidated_at: string }>();
  return new Map(results.map((row) => [row.version_hash, row.invalidated_at]));
}

export type TrioOptions = {
  rule?: MasteryRule;
  forms?: FormsCatalog;
  pending?: EvidenceRow[];
  invalidated?: ReadonlyMap<string, string>;
};

export async function recomputeTrio(
  db: Database,
  userId: string,
  conceptId: string,
  level: number,
  options: TrioOptions = {},
): Promise<Statement[]> {
  const rule = options.rule ?? MASTERY_RULE;
  const { results } = await db
    .prepare(EVIDENCE_SQL)
    .bind(userId, conceptId, level)
    .all<EvidenceDbRow>();
  const stored = results.map(toEvidence);
  const seen = new Set(stored.map((row) => row.eventId));
  const evidence = [
    ...stored,
    ...(options.pending ?? []).filter((row) => !seen.has(row.eventId)),
  ];
  const projection = projectTrio(
    {
      evidence,
      forms: (options.forms ?? buildFormsCatalog)(conceptId, level),
      invalidated: options.invalidated ?? (await readInvalidated(db)),
    },
    rule,
  );
  if (!projection)
    return [
      db
        .prepare(
          "DELETE FROM concept_state WHERE user_id=? AND concept_id=? AND level=?",
        )
        .bind(userId, conceptId, level),
    ];
  const s = projection.state;
  return [
    db
      .prepare(
        `INSERT INTO concept_state(user_id,concept_id,level,state,passes_web,passes_app,passes_review,forms_passed,forms_required,first_pass_at,last_pass_at,last_fail_at,lost_by_version,rule_version,updated_at)
         VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
         ON CONFLICT(user_id,concept_id,level) DO UPDATE SET state=excluded.state,passes_web=excluded.passes_web,passes_app=excluded.passes_app,passes_review=excluded.passes_review,forms_passed=excluded.forms_passed,forms_required=excluded.forms_required,first_pass_at=excluded.first_pass_at,last_pass_at=excluded.last_pass_at,last_fail_at=excluded.last_fail_at,lost_by_version=excluded.lost_by_version,rule_version=excluded.rule_version,updated_at=excluded.updated_at`,
      )
      .bind(
        userId,
        conceptId,
        level,
        s.state,
        s.passesWeb,
        s.passesApp,
        s.passesReview,
        s.formsPassed,
        s.formsRequired,
        s.firstPassAt,
        s.lastPassAt,
        s.lastFailAt,
        s.lostByVersion,
        s.ruleVersion,
        s.updatedAt,
      ),
  ];
}

export async function trios(
  db: Database,
  filter: { versionHash?: string; staleRuleVersion?: number } = {},
) {
  const sql = filter.versionHash
    ? "SELECT DISTINCT user_id,concept_id,level FROM concept_evidence WHERE version_hash=? ORDER BY user_id,concept_id,level"
    : filter.staleRuleVersion !== undefined
      ? "SELECT DISTINCT e.user_id,e.concept_id,e.level FROM concept_evidence e LEFT JOIN concept_state s ON s.user_id=e.user_id AND s.concept_id=e.concept_id AND s.level=e.level WHERE s.rule_version IS NULL OR s.rule_version<>? ORDER BY 1,2,3"
      : "SELECT DISTINCT user_id,concept_id,level FROM concept_evidence ORDER BY user_id,concept_id,level";
  const statement = db.prepare(sql);
  const bound = filter.versionHash
    ? statement.bind(filter.versionHash)
    : filter.staleRuleVersion !== undefined
      ? statement.bind(filter.staleRuleVersion)
      : statement;
  const { results } = await bound.all<{
    user_id: string;
    concept_id: string;
    level: number;
  }>();
  return results.map((row) => ({
    userId: row.user_id,
    conceptId: row.concept_id,
    level: row.level,
  }));
}

export async function recalculateAll(
  db: Database,
  options: TrioOptions & { versionHash?: string; batchSize?: number } = {},
) {
  const rule = options.rule ?? MASTERY_RULE;
  const filter = options.versionHash
    ? { versionHash: options.versionHash }
    : { staleRuleVersion: rule.version };
  const all = await trios(db, filter);
  const invalidated = options.invalidated ?? (await readInvalidated(db));
  const size = options.batchSize ?? 50;
  for (let i = 0; i < all.length; i += size) {
    const statements: Statement[] = [];
    for (const trio of all.slice(i, i + size))
      statements.push(
        ...(await recomputeTrio(db, trio.userId, trio.conceptId, trio.level, {
          ...options,
          rule,
          invalidated,
        })),
      );
    await db.batch(statements);
  }
  return all.length;
}

type StateDbRow = {
  concept_id: string;
  level: number;
  state: ConceptStateName;
  passes_web: number;
  passes_app: number;
  passes_review: number;
  forms_passed: number;
  forms_required: number;
  first_pass_at: string | null;
  last_pass_at: string | null;
  last_fail_at: string | null;
  lost_by_version: string | null;
  rule_version: number;
  invalidated_reason: string | null;
};

export type AlternativesLookup = (
  conceptId: string,
  level: number,
) => Promise<Alternative[]>;

export const suggestAlternative = (
  alternatives: readonly Alternative[],
  missingForms: readonly string[],
) => {
  const pick =
    alternatives.find((option) => missingForms.includes(option.formId)) ??
    alternatives[0];
  return pick ? { problemId: pick.problemId, variant: pick.variant } : null;
};

const trioKey = (conceptId: string, level: number) =>
  `${conceptId}\u0000${level}`;

export async function conceptStates(
  db: Database,
  userId: string,
  forms: FormsCatalog = buildFormsCatalog,
  rule: MasteryRule = MASTERY_RULE,
  alternatives?: AlternativesLookup,
) {
  const [states, evidenceRows, verified, invalidated] = await Promise.all([
    db
      .prepare(
        `SELECT s.concept_id,s.level,s.state,s.passes_web,s.passes_app,s.passes_review,s.forms_passed,s.forms_required,s.first_pass_at,s.last_pass_at,s.last_fail_at,s.lost_by_version,s.rule_version,v.reason AS invalidated_reason
         FROM concept_state s LEFT JOIN invalidated_version v ON v.version_hash=s.lost_by_version
         WHERE s.user_id=? ORDER BY s.concept_id,s.level`,
      )
      .bind(userId)
      .all<StateDbRow>(),
    db
      .prepare(ALL_EVIDENCE_SQL)
      .bind(userId)
      .all<EvidenceDbRow & { concept_id: string; level: number }>(),
    db
      .prepare(
        `SELECT concept_id,level,verification,COUNT(*) AS n FROM concept_evidence
         WHERE user_id=? AND passed=1
         AND (version_hash IS NULL OR version_hash NOT IN (SELECT version_hash FROM invalidated_version))
         GROUP BY concept_id,level,verification`,
      )
      .bind(userId)
      .all<{
        concept_id: string;
        level: number;
        verification: EvidenceRow["verification"];
        n: number;
      }>(),
    readInvalidated(db),
  ]);
  const evidenceByTrio = new Map<string, EvidenceRow[]>();
  for (const row of evidenceRows.results) {
    const key = trioKey(row.concept_id, row.level);
    evidenceByTrio.set(key, [
      ...(evidenceByTrio.get(key) ?? []),
      toEvidence(row),
    ]);
  }
  const missingFormsOf = (conceptId: string, level: number) => {
    const catalog = forms(conceptId, level);
    const projection = projectTrio(
      {
        evidence: evidenceByTrio.get(trioKey(conceptId, level)) ?? [],
        forms: catalog,
        invalidated,
      },
      rule,
    );
    return projection?.missingForms ?? catalog.map((form) => form.id);
  };
  const byVerification = new Map<string, number>();
  for (const row of verified.results)
    byVerification.set(
      `${row.concept_id}\u0000${row.level}\u0000${row.verification}`,
      row.n,
    );
  const passesBy = (
    conceptId: string,
    level: number,
    verification: EvidenceRow["verification"],
  ) =>
    byVerification.get(`${conceptId}\u0000${level}\u0000${verification}`) ?? 0;
  const byConcept = new Map<string, StateDbRow[]>();
  for (const row of states.results)
    byConcept.set(row.concept_id, [
      ...(byConcept.get(row.concept_id) ?? []),
      row,
    ]);
  const suggestions = new Map<string, ReturnType<typeof suggestAlternative>>();
  await Promise.all(
    states.results
      .filter((row) => row.lost_by_version)
      .map(async (row) => {
        const options = alternatives
          ? await alternatives(row.concept_id, row.level).catch(() => [])
          : [];
        suggestions.set(
          trioKey(row.concept_id, row.level),
          suggestAlternative(
            options,
            missingFormsOf(row.concept_id, row.level),
          ),
        );
      }),
  );
  return [...byConcept].map(([conceptId, rows]) => ({
    conceptId,
    ...levels(rows.map((row) => ({ level: row.level, state: row.state }))),
    levels: rows.map((row) => ({
      level: row.level,
      state: row.state,
      passes: {
        web: row.passes_web,
        app: row.passes_app,
        review: row.passes_review,
      },
      verification: {
        serverVerified: passesBy(conceptId, row.level, "server_verified"),
        serverEvaluated: passesBy(conceptId, row.level, "server_evaluated"),
        clientReported: passesBy(conceptId, row.level, "client_reported"),
      },
      formsPassed: row.forms_passed,
      formsRequired: row.forms_required,
      analyzed: row.forms_required > 0,
      missingForms: missingFormsOf(conceptId, row.level),
      ...(row.lost_by_version && {
        invalidated: {
          reason: row.invalidated_reason,
          version: row.lost_by_version,
          suggested: suggestions.get(trioKey(conceptId, row.level)) ?? null,
        },
      }),
    })),
    ruleVersion: rows[0]!.rule_version,
  }));
}
