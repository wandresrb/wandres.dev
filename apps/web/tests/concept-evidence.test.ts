import { beforeEach, describe, expect, test } from "bun:test";
import { readdirSync } from "node:fs";
import { join } from "node:path";
import {
  gradedEvidenceStatements,
  type GradedEvidence,
} from "../src/api/concept-evidence";
import { MASTERY_RULE } from "../src/api/mastery-rule";
import { recomputeTrio } from "../src/api/mastery-store";
import { sqliteD1 } from "./support/sqlite-d1";

const migrations = readdirSync(join(import.meta.dir, "../migrations"))
  .filter((file) => file.endsWith(".sql") && file !== "0001_auth.sql")
  .sort();

let db: Awaited<ReturnType<typeof sqliteD1>>["db"];
let sqlite: Awaited<ReturnType<typeof sqliteD1>>["sqlite"];
beforeEach(async () => {
  ({ db, sqlite } = await sqliteD1(migrations));
});

const FORMS = (conceptId: string, level: number) =>
  conceptId === "heap-binario" && level === 1
    ? [{ id: "juzgar-array" }, { id: "juzgar-arbol-dibujado" }]
    : [];
const day = (n: number) =>
  new Date(Date.UTC(2026, 10, 1 + n, 12)).toISOString();
let seq = 0;

const submit = async (
  over: Partial<GradedEvidence> & { day: number; form?: string },
) => {
  const { day: d, form = "juzgar-array", ...rest } = over;
  const evidence: GradedEvidence = {
    userId: "alice",
    eventId: `ev-${String(++seq).padStart(4, "0")}`,
    origin: "web",
    routeId: "estructuras-datos",
    topicId: "heap",
    variantId: `act-${form}/a`,
    instanceId: `act-${form}-i1`,
    passed: true,
    hint: false,
    targets: [{ conceptId: "heap-binario", level: 1, formId: form }],
    context: { activityId: `act-${form}-i1` },
    occurredAt: day(d),
    ...rest,
  };
  await db.batch(
    await gradedEvidenceStatements(db, evidence, { forms: FORMS }),
  );
  return evidence.eventId;
};
const row = (eventId: string) =>
  sqlite
    .query(
      "SELECT passed,assisted,first_attempt,context,verification,instance_id FROM concept_evidence WHERE event_id=?",
    )
    .get(eventId) as {
    passed: number;
    assisted: number;
    first_attempt: number;
    context: string;
    verification: string;
    instance_id: string;
  };
const state = () =>
  sqlite
    .query(
      "SELECT state,forms_passed,forms_required,passes_web FROM concept_state WHERE user_id='alice' AND concept_id='heap-binario' AND level=1",
    )
    .get() as {
    state: string;
    forms_passed: number;
    forms_required: number;
    passes_web: number;
  } | null;

describe("evidencia del laboratorio en concept_evidence", () => {
  test("el primer intento acertado cubre su forma y proyecta el trío en el mismo batch", async () => {
    const id = await submit({ day: 0 });
    expect(row(id)).toMatchObject({
      passed: 1,
      assisted: 0,
      first_attempt: 1,
      verification: "server_evaluated",
      instance_id: "act-juzgar-array-i1",
    });
    expect(JSON.parse(row(id).context)).toEqual({
      activityId: "act-juzgar-array-i1",
      hint: false,
    });
    expect(state()).toMatchObject({
      state: "practicando",
      forms_passed: 1,
      forms_required: 2,
      passes_web: 1,
    });
  });

  test("acierta a la tercera la misma instancia: assisted, no cubre la forma", async () => {
    await submit({ day: 0, form: "juzgar-array" });
    const fail1 = await submit({
      day: 7,
      form: "juzgar-arbol-dibujado",
      passed: false,
    });
    const fail2 = await submit({
      day: 7,
      form: "juzgar-arbol-dibujado",
      passed: false,
    });
    const third = await submit({ day: 8, form: "juzgar-arbol-dibujado" });
    expect(row(fail1)).toMatchObject({ first_attempt: 1, assisted: 0 });
    expect(row(fail2)).toMatchObject({ first_attempt: 0, assisted: 0 });
    expect(row(third)).toMatchObject({
      passed: 1,
      first_attempt: 0,
      assisted: 1,
    });
    expect(JSON.parse(row(third).context).hint).toBe(false);
    expect(state()).toMatchObject({ state: "practicando", forms_passed: 1 });
  });

  test("tras un fallo, otro isomorfo de la misma forma sí cubre y llega a dominado", async () => {
    await submit({ day: 0, form: "juzgar-array" });
    await submit({ day: 7, form: "juzgar-arbol-dibujado", passed: false });
    await submit({
      day: 8,
      form: "juzgar-arbol-dibujado",
      instanceId: "act-juzgar-arbol-dibujado-i2",
    });
    expect(state()).toMatchObject({ state: "dominado", forms_passed: 2 });
  });

  test("con pista no cubre aunque sea el primer intento", async () => {
    await submit({ day: 0, form: "juzgar-array" });
    const id = await submit({
      day: 8,
      form: "juzgar-arbol-dibujado",
      hint: true,
    });
    expect(row(id)).toMatchObject({ first_attempt: 1, assisted: 1 });
    expect(state()).toMatchObject({ state: "practicando" });
  });

  test("dos formas con menos de 7 días entre aciertos no dominan", async () => {
    await submit({ day: 0, form: "juzgar-array" });
    await submit({ day: 6, form: "juzgar-arbol-dibujado" });
    expect(state()).toMatchObject({ state: "practicando", forms_passed: 2 });
  });

  test("la instancia es por alumno: la de otro no cuenta como intento previo", async () => {
    await submit({ day: 0, userId: "bob", passed: false });
    const id = await submit({ day: 1 });
    expect(row(id)).toMatchObject({ first_attempt: 1, assisted: 0 });
  });

  test("un fallo de repaso baja de dominado a por_repasar; uno de la web, no", async () => {
    await submit({ day: 0, form: "juzgar-array" });
    await submit({ day: 8, form: "juzgar-arbol-dibujado" });
    expect(state()?.state).toBe("dominado");
    await submit({
      day: 9,
      passed: false,
      instanceId: "act-juzgar-array-i3",
    });
    expect(state()?.state).toBe("dominado");
    await submit({
      day: 10,
      origin: "repaso",
      passed: false,
      instanceId: "act-juzgar-array-i4",
    });
    expect(state()?.state).toBe("por_repasar");
  });

  test("con webFirstAttemptOnly en false, el acierto a la tercera sin pista cuenta", async () => {
    await submit({ day: 0, form: "juzgar-array" });
    await submit({ day: 7, form: "juzgar-arbol-dibujado", passed: false });
    const id = await submit({ day: 8, form: "juzgar-arbol-dibujado" });
    expect(row(id)).toMatchObject({ first_attempt: 0, assisted: 1 });
    await db.batch(
      await recomputeTrio(db, "alice", "heap-binario", 1, {
        forms: FORMS,
        rule: { ...MASTERY_RULE, webFirstAttemptOnly: false },
      }),
    );
    expect(state()?.state).toBe("dominado");
  });

  test("repetir el mismo evento no duplica filas", async () => {
    const evidence: GradedEvidence = {
      userId: "alice",
      eventId: "ev-dup",
      origin: "web",
      routeId: "estructuras-datos",
      topicId: "heap",
      variantId: "x/a",
      instanceId: "x-i1",
      passed: true,
      hint: false,
      targets: [
        { conceptId: "heap-binario", level: 1, formId: "juzgar-array" },
      ],
      context: {},
      occurredAt: day(0),
    };
    await db.batch(
      await gradedEvidenceStatements(db, evidence, { forms: FORMS }),
    );
    await db.batch(
      await gradedEvidenceStatements(db, evidence, { forms: FORMS }),
    );
    expect(
      sqlite.query("SELECT COUNT(*) AS n FROM concept_evidence").get(),
    ).toEqual({ n: 1 });
  });
});
