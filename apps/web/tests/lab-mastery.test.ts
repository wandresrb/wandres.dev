import {
  afterEach,
  beforeEach,
  describe,
  expect,
  mock,
  setSystemTime,
  test,
} from "bun:test";
import { readdirSync } from "node:fs";
import { join } from "node:path";
import { resolveMastery } from "../scripts/lab-mastery";
import type { StudyActivity } from "../src/api/contract/study";
import { conceptsProgressSchema } from "../src/api/contract/concepts";
import * as grading from "../src/api/lab-grading";
import lab from "../src/api/lab-activities.generated.json";
import { sqliteD1 } from "./support/sqlite-d1";

const activities = lab.activities as unknown as StudyActivity[];
const byId = new Map(activities.map((a) => [a.id, a]));
const A = `${lab.prefix}heap/a1-i1`;
const B = `${lab.prefix}heap/a2-i1`;
const C = `${lab.prefix}heap/a3-i1`;
const A2 = `${lab.prefix}heap/a1-i2`;
const mastery: Record<string, grading.ResolvedMastery> = {
  [A]: {
    routeId: "estructuras-datos",
    topicId: "heap",
    variantId: `${lab.prefix}heap/a1`,
    targets: [{ conceptId: "heap-binario", level: 1, formId: "juzgar-array" }],
  },
  [B]: {
    routeId: "estructuras-datos",
    topicId: "heap",
    variantId: `${lab.prefix}heap/a2`,
    targets: [
      { conceptId: "heap-binario", level: 1, formId: "juzgar-arbol-dibujado" },
    ],
  },
};
mastery[C] = {
  routeId: "estructuras-datos",
  topicId: "heap",
  variantId: `${lab.prefix}heap/a3`,
  targets: [{ conceptId: "heap-binario", level: 1, formId: "de-hijo-a-padre" }],
};
mastery[A2] = { ...mastery[A]! };
mock.module("../src/api/lab-grading", () => ({
  ...grading,
  labMastery: (id: string) => mastery[id],
}));
const { learningRequest, deterministicUuid } =
  await import("../src/api/learning");
const { reviewRequest } = await import("../src/api/review");

const migrations = readdirSync(join(import.meta.dir, "../migrations"))
  .filter((file) => file.endsWith(".sql") && file !== "0001_auth.sql")
  .sort();
let db: Awaited<ReturnType<typeof sqliteD1>>["db"];
let sqlite: Awaited<ReturnType<typeof sqliteD1>>["sqlite"];
beforeEach(async () => {
  ({ db, sqlite } = await sqliteD1(migrations));
  setSystemTime(new Date("2026-11-01T12:00:00.000Z"));
});
afterEach(() => setSystemTime());
const at = (day: number) =>
  setSystemTime(new Date(Date.UTC(2026, 10, 1, 12) + day * 86_400_000));

const answer = (a: StudyActivity, right: boolean) => {
  if (a.kind !== "single-choice") throw new Error("se esperaba single-choice");
  const wrong = a.choices.find((c) => c.id !== a.answer)!.id;
  return { choiceId: right ? a.answer : wrong };
};
const submit = async (
  activityId: string,
  right: boolean,
  fields: Record<string, unknown> = {},
) => {
  const eventId = crypto.randomUUID();
  const response = await learningRequest(
    new Request("https://test/api/progress/events", {
      method: "POST",
      body: JSON.stringify({
        version: 2,
        eventId,
        deviceId: crypto.randomUUID(),
        kind: "activity.submitted",
        occurredAt: new Date().toISOString(),
        content: {
          trackId: "estructuras-datos",
          lessonId: "estructuras-datos/temas/heap",
        },
        context: { journeyId: "principal", stepId: "heap", position: "1" },
        activityId,
        attemptId: crypto.randomUUID(),
        response: byId.has(activityId)
          ? answer(byId.get(activityId)!, right)
          : undefined,
        ...fields,
      }),
    }),
    "progress/events",
    { DB: db },
    "alice",
  );
  return { response, eventId };
};
const evidence = () =>
  sqlite
    .query(
      "SELECT concept_id,level,origin,verification,passed,variant_id,form_id,assisted,instance_id,first_attempt FROM concept_evidence ORDER BY occurred_at,event_id",
    )
    .all() as Record<string, unknown>[];
const state = () =>
  (
    sqlite
      .query(
        "SELECT state FROM concept_state WHERE user_id='alice' AND concept_id='heap-binario' AND level=1",
      )
      .get() as { state: string } | null
  )?.state;
const concepts = async () =>
  conceptsProgressSchema.parse(
    await (
      await learningRequest(
        new Request("https://test/api/progress/concepts"),
        "progress/concepts",
        { DB: db },
        "alice",
      )
    ).json(),
  );

describe("laboratorio con mastery", () => {
  test("un acierto escribe la evidencia, la proyección y el ítem de repaso ligado a su forma", async () => {
    const { response } = await submit(A, true);
    expect(response.status).toBe(201);
    expect(evidence()).toEqual([
      {
        concept_id: "heap-binario",
        level: 1,
        origin: "web",
        verification: "server_evaluated",
        passed: 1,
        variant_id: `${lab.prefix}heap/a1`,
        form_id: "juzgar-array",
        assisted: 0,
        instance_id: A,
        first_attempt: 1,
      },
    ]);
    expect(state()).toBe("practicando");
    expect(
      sqlite
        .query(
          "SELECT item_id,concept_id,level,form_id FROM review_item_concept",
        )
        .all(),
    ).toEqual([
      {
        item_id: `activity:${A}`,
        concept_id: "heap-binario",
        level: 1,
        form_id: "juzgar-array",
      },
    ]);
    const added = sqlite
      .query("SELECT payload FROM review_event WHERE kind='review.item_added'")
      .get() as { payload: string };
    expect(JSON.parse(added.payload).app).toBe("web");
  });

  test("el outcome del cliente se ignora: un fallo con outcome passed es un fallo", async () => {
    await submit(A, false, { outcome: "passed" });
    expect(evidence()[0]).toMatchObject({ passed: 0 });
  });

  test("acierta a la tercera la misma instancia: assisted y no cubre la forma", async () => {
    await submit(A, false);
    at(0.1);
    await submit(A, false);
    at(0.2);
    await submit(A, true);
    expect(
      evidence().map((r) => [r.passed, r.first_attempt, r.assisted]),
    ).toEqual([
      [0, 1, 0],
      [0, 0, 0],
      [1, 0, 1],
    ]);
    expect((await concepts())[0]!.levels[0]!.missingForms).toContain(
      "juzgar-array",
    );
  });

  test("con pista no cubre la forma", async () => {
    await submit(A, true, { assisted: true });
    expect(evidence()[0]).toMatchObject({ assisted: 1, first_attempt: 1 });
  });

  test("dos formas con 7 días: dominado; un fallo de repaso lo baja a por_repasar", async () => {
    await submit(A, true);
    at(3);
    await submit(C, true);
    at(7);
    await submit(B, true);
    expect(state()).toBe("dominado");
    at(8);
    await submit(A, false);
    expect(state()).toBe("dominado");
    at(9);
    const { eventId } = await submit(B, false, { origin: "repaso" });
    expect(state()).toBe("por_repasar");
    expect(evidence().at(-1)).toMatchObject({
      origin: "repaso",
      instance_id: B,
      first_attempt: 0,
      passed: 0,
    });
    const graded = sqlite
      .query("SELECT payload FROM review_event WHERE event_id=?")
      .get(await deterministicUuid(`wandres:review-graded:v1:${eventId}`)) as {
      payload: string;
    };
    expect(JSON.parse(graded.payload)).toMatchObject({
      kind: "review.result",
      rating: "again",
      itemId: `activity:${B}`,
    });
  });

  test("labAttempts lista cada instancia con su primer intento y el último resultado", async () => {
    const { labAttempts } = await import("../src/api/reads");
    await submit(A, false);
    at(1);
    await submit(A, true);
    at(2);
    await submit(B, true);
    expect(await labAttempts(db, "alice")).toEqual([
      {
        activityId: A,
        firstAt: "2026-11-01T12:00:00.000Z",
        lastAt: "2026-11-02T12:00:00.000Z",
        lastOutcome: "passed",
        attempts: 2,
      },
      {
        activityId: B,
        firstAt: "2026-11-03T12:00:00.000Z",
        lastAt: "2026-11-03T12:00:00.000Z",
        lastOutcome: "passed",
        attempts: 1,
      },
    ]);
    expect(await labAttempts(db, "bob")).toEqual([]);
  });

  test("C7 devuelve los aciertos por quién calificó", async () => {
    await submit(A, true);
    const [concept] = await concepts();
    expect(concept!.levels[0]!.verification).toEqual({
      serverVerified: 0,
      serverEvaluated: 1,
      clientReported: 0,
    });
  });
});

describe("repaso del laboratorio en review/events", () => {
  const post = (events: unknown[]) =>
    reviewRequest(
      new Request("https://test/api/review/events", {
        method: "POST",
        body: JSON.stringify({ events }),
      }),
      "review/events",
      { DB: db },
      "alice",
    );
  const result = (itemId: string) => ({
    version: 1,
    eventId: crypto.randomUUID(),
    deviceId: crypto.randomUUID(),
    occurredAt: "2026-11-01T12:00:00.000Z",
    itemId,
    kind: "review.result",
    rating: "good",
    app: "web",
  });

  test("un review.result del cliente para un ítem del laboratorio se rechaza; el resto se guarda", async () => {
    const lab1 = result(`activity:${A}`);
    const other = result("activity:estructuras-datos/otra-leccion/check");
    const response = await post([lab1, other]);
    expect(response.status).toBe(409);
    expect(await response.json()).toEqual({
      accepted: [other.eventId],
      duplicates: [],
      conflicts: [],
      rejected: [{ eventId: lab1.eventId, error: "graded_by_server" }],
    });
  });

  test("el review.result que derivó el servidor, devuelto igual, es un duplicado", async () => {
    await submit(A, true);
    at(1);
    const { eventId } = await submit(A, true, { origin: "repaso" });
    const stored = sqlite
      .query("SELECT payload FROM review_event WHERE event_id=?")
      .get(await deterministicUuid(`wandres:review-graded:v1:${eventId}`)) as {
      payload: string;
    };
    const response = await post([JSON.parse(stored.payload)]);
    expect(response.status).toBe(200);
    expect((await response.json()).duplicates).toHaveLength(1);
  });
});

describe("repaso con otro isomorfo (reviewItemId)", () => {
  const itemOf = (id: string) => `activity:${id}`;

  test("otro isomorfo de la misma forma responde el ítem inscrito, sin crear otro", async () => {
    await submit(A, true);
    at(1);
    const { response, eventId } = await submit(A2, false, {
      origin: "repaso",
      reviewItemId: itemOf(A),
    });
    expect(response.status).toBe(201);
    const graded = sqlite
      .query("SELECT item_id,payload FROM review_event WHERE event_id=?")
      .get(await deterministicUuid(`wandres:review-graded:v1:${eventId}`)) as {
      item_id: string;
      payload: string;
    };
    expect(graded.item_id).toBe(itemOf(A));
    expect(JSON.parse(graded.payload).rating).toBe("again");
    expect(
      sqlite
        .query("SELECT COUNT(*) AS n FROM review_event WHERE item_id=?")
        .get(itemOf(A2)),
    ).toEqual({ n: 0 });
    expect(evidence().at(-1)).toMatchObject({
      origin: "repaso",
      instance_id: A2,
      first_attempt: 1,
    });
  });

  test("un ítem de otra forma da 422 y no guarda nada", async () => {
    await submit(B, true);
    const before = evidence().length;
    const { response } = await submit(A, true, {
      origin: "repaso",
      reviewItemId: itemOf(B),
    });
    expect(response.status).toBe(422);
    expect(await response.json()).toEqual({ error: "review_item_mismatch" });
    expect(evidence()).toHaveLength(before);
  });

  test("un ítem que no está en la cola del alumno da 422", async () => {
    const { response } = await submit(A, true, { origin: "repaso" });
    expect(response.status).toBe(422);
  });

  test("reviewItemId sin origin repaso es un evento inválido", async () => {
    const { response } = await submit(A, true, { reviewItemId: itemOf(A) });
    expect(response.status).toBe(400);
  });
});

describe("fuera del laboratorio (client_reported)", () => {
  const outside = (concepts: string[]) =>
    submit("estructuras-datos/otra-leccion/check", true, {
      response: { choiceId: "o1" },
      outcome: "passed",
      concepts,
    });

  test("un concepto desconocido da 422 y no guarda nada", async () => {
    const { response } = await outside(["no-existe"]);
    expect(response.status).toBe(422);
    expect(await response.json()).toEqual({ error: "unknown_concept" });
    expect(
      sqlite.query("SELECT COUNT(*) AS n FROM study_progress_event").get(),
    ).toEqual({ n: 0 });
  });

  test("se guarda como client_reported con el nivel de la pasada y no cuenta para el dominio", async () => {
    const { response } = await outside(["acceso-por-indice"]);
    expect(response.status).toBe(201);
    expect(evidence()).toEqual([
      expect.objectContaining({
        concept_id: "acceso-por-indice",
        level: 1,
        verification: "client_reported",
        form_id: null,
        instance_id: null,
      }),
    ]);
    expect(
      sqlite.query("SELECT COUNT(*) AS n FROM concept_state").get(),
    ).toEqual({ n: 0 });
  });
});

describe("resolveMastery en el build", () => {
  const route = {
    ruta: "estructuras-datos",
    pasadas: [{ tema: "heap", concepto: "heap-binario", nivel: 1 }],
  };
  const forms = { "heap-binario": { "1": [{ id: "juzgar-array" }] } };
  const activity = (concept: string, form: string) =>
    ({
      ...activities[0]!,
      id: "estructuras-datos/temas/heap/a1-i1",
      mastery: { variant: "a1", concepts: [{ concept, form }] },
    }) as StudyActivity;

  test("toma el nivel de la pasada y agrupa la variante por el prefijo", () => {
    expect(
      resolveMastery(
        route,
        "heap",
        "estructuras-datos/temas/heap/",
        [activity("heap-binario", "juzgar-array")],
        forms,
      ),
    ).toEqual({
      "estructuras-datos/temas/heap/a1-i1": {
        routeId: "estructuras-datos",
        topicId: "heap",
        variantId: "estructuras-datos/temas/heap/a1",
        targets: [
          { conceptId: "heap-binario", level: 1, formId: "juzgar-array" },
        ],
      },
    });
  });

  test("falla el build si el concepto no tiene pasada en el tema o la forma no existe", () => {
    expect(() =>
      resolveMastery(
        route,
        "heap",
        "p/",
        [activity("construir-heap", "x")],
        forms,
      ),
    ).toThrow("pasada");
    expect(() =>
      resolveMastery(
        route,
        "heap",
        "p/",
        [activity("heap-binario", "no-esta")],
        forms,
      ),
    ).toThrow("forma");
  });
});
