import { beforeEach, describe, expect, test } from "bun:test";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { buildLabActivities, render } from "../scripts/lab-activities";
import type { StudyActivity } from "../src/api/contract/study";
import lab from "../src/api/lab-activities.generated.json";
import { learningRequest } from "../src/api/learning";
import { sqliteD1 } from "./support/sqlite-d1";

const activities = lab.activities as unknown as StudyActivity[];
const migrations = readdirSync(join(import.meta.dir, "../migrations"))
  .filter((file) => file.endsWith(".sql") && file !== "0001_auth.sql")
  .sort();

let db: Awaited<ReturnType<typeof sqliteD1>>["db"];
let sqlite: Awaited<ReturnType<typeof sqliteD1>>["sqlite"];
beforeEach(async () => {
  ({ db, sqlite } = await sqliteD1(migrations));
});

const submit = (activityId: string, fields: Record<string, unknown>) =>
  learningRequest(
    new Request("https://test/api/progress/events", {
      method: "POST",
      body: JSON.stringify({
        version: 2,
        eventId: crypto.randomUUID(),
        deviceId: crypto.randomUUID(),
        kind: "activity.submitted",
        occurredAt: "2026-10-28T10:00:00.000Z",
        content: {
          trackId: "estructuras-datos",
          lessonId: "estructuras-datos/temas/heap",
        },
        context: {
          journeyId: "principal",
          stepId: "heap",
          position: "1",
        },
        activityId,
        attemptId: crypto.randomUUID(),
        ...fields,
      }),
    }),
    "progress/events",
    { DB: db },
    "alice",
  );

const right = (a: StudyActivity) =>
  a.kind === "numeric"
    ? { values: a.answer }
    : a.kind === "single-choice"
      ? { choiceId: a.answer }
      : { choiceIds: a.answer };

const wrong = (a: StudyActivity) => {
  if (a.kind === "numeric")
    return {
      values: Object.fromEntries(
        Object.entries(a.answer).map(([k, v]) => [k, v + 1]),
      ),
    };
  if (a.kind === "single-choice")
    return { choiceId: a.choices.find((c) => c.id !== a.answer)!.id };
  if (a.kind === "ordering") return { choiceIds: [...a.answer].reverse() };
  const rest = a.choices
    .map((c) => c.id)
    .filter((id) => !(a.answer as string[]).includes(id));
  return { choiceIds: rest.length ? rest : [(a.answer as string[])[0]!] };
};

const evidence = () =>
  sqlite
    .query(
      "SELECT activity_id, passed, source FROM learning_evidence ORDER BY rowid",
    )
    .all() as { activity_id: string; passed: number; source: string }[];

describe("actividades del tema laboratorio", () => {
  test("hay actividades de opción, numéricas y de ordenar", () => {
    expect(new Set(activities.map((a) => a.kind))).toEqual(
      new Set(["single-choice", "numeric", "ordering"]),
    );
  });

  test("el acierto llega como server_evaluated aunque el cliente diga que falló", async () => {
    for (const activity of activities) {
      const response = await submit(activity.id, {
        response: right(activity),
        outcome: "failed",
      });
      expect(response.status, activity.id).toBe(201);
      const body = (await response.json()) as {
        evaluation: { outcome: string; feedback: string };
      };
      expect(body.evaluation.outcome).toBe("passed");
      expect(body.evaluation.feedback).toBe(activity.feedback.correct);
    }
    expect(evidence()).toEqual(
      activities.map((a) => ({
        activity_id: a.id,
        passed: 1,
        source: "server_evaluated",
      })),
    );
  });

  test("el fallo llega como fallo aunque el cliente diga que acertó", async () => {
    for (const activity of activities) {
      const response = await submit(activity.id, {
        response: wrong(activity),
        outcome: "passed",
      });
      expect(response.status, activity.id).toBe(201);
      expect(
        ((await response.json()) as { evaluation: { outcome: string } })
          .evaluation.outcome,
      ).toBe("failed");
    }
    expect(
      evidence().every(
        (row) => row.passed === 0 && row.source === "server_evaluated",
      ),
    ).toBe(true);
  });

  test("sin response: 422 response_required y no escribe nada", async () => {
    const [activity] = activities;
    for (const fields of [{ outcome: "passed" }, {}]) {
      const response = await submit(activity!.id, fields);
      expect(response.status).toBe(422);
      expect(await response.json()).toEqual({ error: "response_required" });
    }
    expect(
      sqlite.query("SELECT count(*) AS n FROM study_progress_event").get(),
    ).toEqual({ n: 0 });
  });

  test("response mal formada: 422", async () => {
    const single = activities.find((a) => a.kind === "single-choice")!;
    for (const bad of [
      { choiceId: "no-existe" },
      { choiceId: 3 },
      "texto",
      [],
      {},
    ]) {
      const response = await submit(single.id, {
        response: bad,
        outcome: "passed",
      });
      expect(response.status, JSON.stringify(bad)).toBe(422);
      expect(await response.json()).toEqual({
        error: "invalid_activity_response",
      });
    }
    expect(evidence()).toEqual([]);
  });

  test("una actividad del tema que no existe: 422 unknown_activity", async () => {
    const response = await submit(`${lab.prefix}heap/no-existe`, {
      response: { choiceId: "o0" },
      outcome: "passed",
    });
    expect(response.status).toBe(422);
    expect(await response.json()).toEqual({ error: "unknown_activity" });
  });

  test("nunca se escribe client_reported para el laboratorio", async () => {
    for (const activity of activities) {
      await submit(activity.id, {
        response: right(activity),
        outcome: "passed",
      });
      await submit(activity.id, { outcome: "passed" });
    }
    expect(
      sqlite
        .query(
          "SELECT count(*) AS n FROM learning_evidence WHERE source = 'client_reported' AND activity_id LIKE ?",
        )
        .get(`${lab.prefix}%`),
    ).toEqual({ n: 0 });
  });

  test("un id de prefijo parecido no es del laboratorio", async () => {
    const lookalike = lab.prefix.replace(/\/$/, "-2/") + "case/check";
    const response = await submit(lookalike, {
      response: { choiceId: "o0" },
      outcome: "failed",
    });
    expect(response.status).toBe(201);
    expect(evidence()).toEqual([
      { activity_id: lookalike, passed: 0, source: "client_reported" },
    ]);
  });

  test("los demás temas no cambian: lo califica la página y queda client_reported", async () => {
    const response = await submit("rust/ownership/check", {
      response: { choiceId: "borrow" },
      outcome: "failed",
    });
    expect(response.status).toBe(201);
    expect(
      ((await response.json()) as { evaluation: object }).evaluation,
    ).not.toHaveProperty("feedback");
    expect(evidence()).toEqual([
      {
        activity_id: "rust/ownership/check",
        passed: 0,
        source: "client_reported",
      },
    ]);
    expect(
      (await submit("rust/ownership/other", { response: { choiceId: "x" } }))
        .status,
    ).toBe(422);
  });
});

describe("las definiciones del laboratorio", () => {
  test("el archivo versionado es byte a byte lo que genera el script (ya con prettier)", async () => {
    expect(
      readFileSync(
        join(import.meta.dir, "../src/api/lab-activities.generated.json"),
        "utf8",
      ),
    ).toBe(await render());
  });

  test("el JSON generado coincide con curriculum/ y los YAML del tema", () => {
    expect(buildLabActivities()).toEqual(
      lab as unknown as ReturnType<typeof buildLabActivities>,
    );
  });

  test("los temas salen de la carpeta de contenido, no de una constante", () => {
    expect(lab.prefix).toBe("estructuras-datos/temas/");
    const temas = readdirSync(
      join(import.meta.dir, "../src/content/estructuras-datos/temas"),
    );
    for (const tema of temas)
      expect(
        lab.activities.some((a) => a.id.startsWith(`${lab.prefix}${tema}/`)),
        tema,
      ).toBe(true);
  });

  test("nada del cliente importa las respuestas ni la calificación", () => {
    const web = join(import.meta.dir, "..");
    const server = join(web, "src", "api");
    const offenders: string[] = [];
    const walk = (dir: string) => {
      for (const name of readdirSync(dir)) {
        if (name === "node_modules" || name === "dist" || name === ".astro")
          continue;
        const path = join(dir, name);
        if (path === server) continue;
        if (statSync(path).isDirectory()) walk(path);
        else if (
          /\.(ts|tsx|astro|mjs|js|json|mdx)$/.test(name) &&
          /lab-activities|lab-grading/.test(readFileSync(path, "utf8"))
        )
          offenders.push(path);
      }
    };
    walk(join(web, "src"));
    expect(offenders).toEqual([]);
  }, 60_000);
});
