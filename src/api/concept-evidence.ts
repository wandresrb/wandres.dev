import catalog from "./concept-catalog.generated.json";
import type { Database, Statement } from "./env";
import type { EvidenceRow } from "./mastery";
import { recomputeTrio, type TrioOptions } from "./mastery-store";

export type MasteryTarget = {
  conceptId: string;
  level: number;
  formId: string | null;
};

export type GradedEvidence = {
  userId: string;
  verification?: "server_evaluated" | "client_reported" | "server_verified";
  eventId: string;
  origin: "web" | "app" | "repaso";
  routeId: string;
  topicId: string | null;
  variantId: string;
  instanceId: string | null;
  versionHash?: string;
  taskId?: string | null;
  grade?: string | null;
  passed: boolean;
  hint: boolean;
  targets: MasteryTarget[];
  context: Record<string, string | number | boolean>;
  occurredAt: string;
};

async function triedBefore(db: Database, userId: string, instanceId: string) {
  const row = await db
    .prepare(
      "SELECT 1 AS tried FROM concept_evidence WHERE user_id=? AND instance_id=? LIMIT 1",
    )
    .bind(userId, instanceId)
    .first<{ tried: number }>();
  return row !== null;
}

export async function gradedEvidenceStatements(
  db: Database,
  evidence: GradedEvidence,
  options: Omit<TrioOptions, "pending"> = {},
): Promise<Statement[]> {
  if (evidence.targets.length === 0) return [];
  const verification = evidence.verification ?? "server_evaluated";
  const firstAttempt =
    evidence.instanceId === null ||
    !(await triedBefore(db, evidence.userId, evidence.instanceId));
  const assisted = evidence.hint || (!firstAttempt && evidence.passed);
  const context = JSON.stringify({
    ...evidence.context,
    hint: evidence.hint,
  });
  const statements: Statement[] = [];
  for (const target of evidence.targets) {
    statements.push(
      db
        .prepare(
          `INSERT OR IGNORE INTO concept_evidence(event_id,concept_id,level,route_id,topic_id,task_id,grade,user_id,origin,verification,passed,variant_id,form_id,assisted,version_hash,instance_id,first_attempt,context,occurred_at)
           VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
        )
        .bind(
          evidence.eventId,
          target.conceptId,
          target.level,
          evidence.routeId,
          evidence.topicId,
          evidence.taskId ?? null,
          evidence.grade ?? null,
          evidence.userId,
          evidence.origin,
          verification,
          evidence.passed ? 1 : 0,
          evidence.variantId,
          target.formId,
          assisted ? 1 : 0,
          evidence.versionHash ?? null,
          evidence.instanceId,
          firstAttempt ? 1 : 0,
          context,
          evidence.occurredAt,
        ),
    );
    const pending: EvidenceRow = {
      eventId: evidence.eventId,
      origin: evidence.origin,
      verification,
      passed: evidence.passed,
      formId: target.formId,
      assisted,
      firstAttempt,
      hint: evidence.hint,
      versionHash: evidence.versionHash ?? null,
      occurredAt: evidence.occurredAt,
    };
    statements.push(
      ...(await recomputeTrio(
        db,
        evidence.userId,
        target.conceptId,
        target.level,
        { ...options, pending: [pending] },
      )),
    );
  }
  return statements;
}

const known = new Set(catalog.concepts);
const passes = catalog.passes as Record<string, Record<string, number[]>>;

export function reportedTargets(
  routeId: string,
  concepts: string[],
): { unknown: string[] } | { targets: MasteryTarget[] } {
  const unknown = concepts.filter((id) => !known.has(id));
  if (unknown.length) return { unknown };
  return {
    targets: [...new Set(concepts)].flatMap((conceptId) => {
      const levels = passes[routeId]?.[conceptId] ?? [];
      return levels.length === 1
        ? [{ conceptId, level: levels[0]!, formId: null }]
        : [];
    }),
  };
}

export type LabAttempt = {
  activityId: string;
  firstAt: string;
  lastAt: string;
  lastOutcome: "passed" | "failed";
  attempts: number;
};

export async function labAttempts(
  db: Database,
  userId: string,
): Promise<LabAttempt[]> {
  const { results } = await db
    .prepare(
      `SELECT e.instance_id,MIN(e.occurred_at) AS first_at,MAX(e.occurred_at) AS last_at,
              COUNT(DISTINCT e.event_id) AS attempts,
              (SELECT l.passed FROM concept_evidence l WHERE l.user_id=e.user_id AND l.instance_id=e.instance_id
                ORDER BY l.occurred_at DESC,l.event_id DESC LIMIT 1) AS last_passed
       FROM concept_evidence e
       WHERE e.user_id=? AND e.instance_id IS NOT NULL
       GROUP BY e.instance_id ORDER BY first_at,e.instance_id`,
    )
    .bind(userId)
    .all<{
      instance_id: string;
      first_at: string;
      last_at: string;
      attempts: number;
      last_passed: number;
    }>();
  return results.map((row) => ({
    activityId: row.instance_id,
    firstAt: row.first_at,
    lastAt: row.last_at,
    lastOutcome: row.last_passed === 1 ? "passed" : "failed",
    attempts: row.attempts,
  }));
}
