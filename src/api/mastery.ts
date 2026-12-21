import { MASTERY_RULE, type MasteryRule } from "./mastery-rule";

export type EvidenceRow = {
  eventId: string;
  origin: "web" | "app" | "repaso";
  verification: "client_reported" | "server_evaluated" | "server_verified";
  passed: boolean;
  formId: string | null;
  assisted: boolean;
  firstAttempt?: boolean;
  hint?: boolean;
  versionHash: string | null;
  occurredAt: string;
};
export type FormSpec = { id: string; desde?: string };
export type ConceptStateName =
  "visto" | "practicando" | "dominado" | "por_repasar";
export type Transition = {
  at: string;
  from: ConceptStateName | null;
  to: ConceptStateName;
};
export type ConceptStateRow = {
  state: ConceptStateName;
  passesWeb: number;
  passesApp: number;
  passesReview: number;
  formsPassed: number;
  formsRequired: number;
  firstPassAt: string | null;
  lastPassAt: string | null;
  lastFailAt: string | null;
  lostByVersion: string | null;
  ruleVersion: number;
  updatedAt: string;
};
export type Projection = {
  state: ConceptStateRow;
  transitions: Transition[];
  missingForms: string[];
};
export type ProjectionInput = {
  evidence: EvidenceRow[];
  forms: FormSpec[];
  invalidated?: ReadonlyMap<string, string>;
};

const DAY_MS = 24 * 60 * 60 * 1000;
const byTime = (a: EvidenceRow, b: EvidenceRow) =>
  a.occurredAt < b.occurredAt
    ? -1
    : a.occurredAt > b.occurredAt
      ? 1
      : a.eventId < b.eventId
        ? -1
        : a.eventId > b.eventId
          ? 1
          : 0;

const requiredAt = (forms: FormSpec[], at: string) =>
  forms.filter((form) => form.desde === undefined || form.desde <= at);

const isAssisted = (row: EvidenceRow, rule: MasteryRule) =>
  rule.webFirstAttemptOnly || row.firstAttempt !== false
    ? row.assisted
    : (row.hint ?? row.assisted);
const covers = (row: EvidenceRow, rule: MasteryRule) =>
  row.passed &&
  row.formId !== null &&
  (rule.countAssisted || !isAssisted(row, rule));

function walk(
  rows: EvidenceRow[],
  forms: FormSpec[],
  rule: MasteryRule,
): Projection | null {
  const counted = rows
    .filter(
      (row) =>
        rule.countClientReported || row.verification !== "client_reported",
    )
    .sort(byTime);
  if (counted.length === 0) return null;

  let state: ConceptStateName | null = null;
  const transitions: Transition[] = [];
  const move = (to: ConceptStateName, at: string) => {
    if (to === state) return;
    transitions.push({ at, from: state, to });
    state = to;
  };
  let masteredRequired: FormSpec[] | undefined;

  const meets = (upTo: EvidenceRow[], at: string) => {
    const required = requiredAt(forms, at);
    if (required.length === 0) return undefined;
    const covering = upTo.filter(
      (row) =>
        covers(row, rule) && required.some((form) => form.id === row.formId),
    );
    const covered = required.every((form) =>
      covering.some((row) => row.formId === form.id),
    );
    if (!covered) return undefined;
    const times = covering.map((row) => Date.parse(row.occurredAt));
    const spread = Math.max(...times) - Math.min(...times);
    if (spread < rule.minSpreadDays * DAY_MS) return undefined;
    if (rule.reviewMustHold) {
      const lastReview = [...upTo]
        .reverse()
        .find((row) => row.origin === "repaso");
      if (lastReview && !lastReview.passed) return undefined;
    }
    return required;
  };

  for (let i = 0; i < counted.length; i++) {
    const row = counted[i]!;
    const upTo = counted.slice(0, i + 1);
    if (state === null) move("visto", row.occurredAt);
    if (state === "visto" && row.passed) move("practicando", row.occurredAt);
    if (state === "dominado") {
      if (row.origin === "repaso" && !row.passed)
        move("por_repasar", row.occurredAt);
    } else if (row.passed || state === "por_repasar") {
      const required = meets(upTo, row.occurredAt);
      if (required) {
        masteredRequired = required;
        move("dominado", row.occurredAt);
      }
    }
  }

  const last = counted[counted.length - 1]!;
  const required =
    state === "dominado" && masteredRequired
      ? masteredRequired
      : requiredAt(forms, last.occurredAt);
  const covering = counted.filter((row) => covers(row, rule));
  const missingForms = required
    .filter((form) => !covering.some((row) => row.formId === form.id))
    .map((form) => form.id);
  const passes = counted.filter((row) => row.passed);
  const fails = counted.filter((row) => !row.passed);
  return {
    state: {
      state: state!,
      passesWeb: passes.filter((row) => row.origin === "web").length,
      passesApp: passes.filter(
        (row) => row.origin === "app" && row.verification === "server_verified",
      ).length,
      passesReview: passes.filter((row) => row.origin === "repaso").length,
      formsPassed: required.length - missingForms.length,
      formsRequired: required.length,
      firstPassAt: passes[0]?.occurredAt ?? null,
      lastPassAt: passes[passes.length - 1]?.occurredAt ?? null,
      lastFailAt: fails[fails.length - 1]?.occurredAt ?? null,
      lostByVersion: null,
      ruleVersion: rule.version,
      updatedAt: last.occurredAt,
    },
    transitions,
    missingForms,
  };
}

export function projectTrio(
  input: ProjectionInput,
  rule: MasteryRule = MASTERY_RULE,
): Projection | null {
  const invalidated = input.invalidated ?? new Map<string, string>();
  const live = input.evidence.filter(
    (row) => row.versionHash === null || !invalidated.has(row.versionHash),
  );
  const full = walk(input.evidence, input.forms, rule);
  if (!full) return null;
  const projection = walk(live, input.forms, rule) ?? {
    state: {
      ...full.state,
      state: "visto" as const,
      passesWeb: 0,
      passesApp: 0,
      passesReview: 0,
      formsPassed: 0,
      firstPassAt: null,
      lastPassAt: null,
      lastFailAt: null,
    },
    transitions: [
      { at: full.state.updatedAt, from: null, to: "visto" as const },
    ],
    missingForms: input.forms.map((form) => form.id),
  };
  if (
    full.state.state === "dominado" &&
    projection.state.state !== "dominado"
  ) {
    const hashes = [
      ...new Set(
        input.evidence.flatMap((row) =>
          row.versionHash !== null && invalidated.has(row.versionHash)
            ? [row.versionHash]
            : [],
        ),
      ),
    ].sort((a, b) => {
      const at = invalidated.get(a)!;
      const bt = invalidated.get(b)!;
      return at < bt ? -1 : at > bt ? 1 : a < b ? -1 : 1;
    });
    projection.state.lostByVersion = hashes[hashes.length - 1] ?? null;
  }
  return projection;
}

export function levels(rows: { level: number; state: ConceptStateName }[]) {
  const sorted = [...rows].sort((a, b) => a.level - b.level);
  const sustained =
    sorted.filter((row) => row.state === "dominado").pop()?.level ?? null;
  const current =
    sorted.find((row) => row.level > (sustained ?? 0))?.level ?? null;
  return { sustainedLevel: sustained, currentLevel: current };
}
