import { describe, expect, test } from "bun:test";
import {
  levels,
  projectTrio,
  type EvidenceRow,
  type FormSpec,
} from "../src/api/mastery";
import { MASTERY_RULE } from "../src/api/mastery-rule";

const day = (n: number) => new Date(Date.UTC(2026, 9, 1 + n, 12)).toISOString();
let counter = 0;
const ev = (over: Partial<EvidenceRow> & { day: number }): EvidenceRow => {
  const { day: d, ...rest } = over;
  return {
    eventId: `e${String(++counter).padStart(4, "0")}`,
    origin: "web",
    verification: "server_evaluated",
    passed: true,
    formId: "a",
    assisted: false,
    versionHash: null,
    occurredAt: day(d),
    ...rest,
  };
};
const forms = (...ids: string[]): FormSpec[] => ids.map((id) => ({ id }));
const states = (rows: EvidenceRow[], f: FormSpec[], rule = MASTERY_RULE) =>
  projectTrio({ evidence: rows, forms: f }, rule)!;

describe("estados y transiciones", () => {
  test("visto, practicando y dominado con todas las formas y una semana de separación", () => {
    const p = states(
      [
        ev({ day: 0, passed: false }),
        ev({ day: 1, formId: "a" }),
        ev({ day: 3, formId: "b" }),
        ev({ day: 8, formId: "b" }),
      ],
      forms("a", "b"),
    );
    expect(p.transitions).toEqual([
      { at: day(0), from: null, to: "visto" },
      { at: day(1), from: "visto", to: "practicando" },
      { at: day(8), from: "practicando", to: "dominado" },
    ]);
    expect(p.state).toMatchObject({
      state: "dominado",
      formsPassed: 2,
      formsRequired: 2,
    });
    expect(p.missingForms).toEqual([]);
  });

  test("sin todas las formas no hay dominado, y las que faltan salen listadas", () => {
    const p = states(
      [ev({ day: 0, formId: "a" }), ev({ day: 20, formId: "a" })],
      forms("a", "b"),
    );
    expect(p.state).toMatchObject({
      state: "practicando",
      formsPassed: 1,
      formsRequired: 2,
    });
    expect(p.missingForms).toEqual(["b"]);
  });

  test("menos de minSpreadDays no domina; con otra regla sobre la misma evidencia sí", () => {
    const rows = [ev({ day: 0, formId: "a" }), ev({ day: 3, formId: "b" })];
    expect(states(rows, forms("a", "b")).state.state).toBe("practicando");
    const alt = states(rows, forms("a", "b"), {
      ...MASTERY_RULE,
      version: 2,
      minSpreadDays: 0,
    });
    expect(alt.state.state).toBe("dominado");
    expect(alt.transitions.at(-1)).toEqual({
      at: day(3),
      from: "practicando",
      to: "dominado",
    });
    expect(alt.state.ruleVersion).toBe(2);
  });

  test("forms_required = 0 (nivel sin análisis) nunca es dominado", () => {
    const rows = Array.from({ length: 12 }, (_, i) =>
      ev({ day: i * 3, formId: "a" }),
    );
    const p = states(rows, []);
    expect(p.state.formsRequired).toBe(0);
    expect(p.state.state).toBe("practicando");
    expect(p.transitions.map((t) => t.to)).not.toContain("dominado");
    expect(
      states(rows, [], { ...MASTERY_RULE, minSpreadDays: 0 }).state.state,
    ).toBe("practicando");
  });

  test("un acierto con ayuda no cubre su forma, salvo que la regla lo permita", () => {
    const rows = [
      ev({ day: 0, formId: "a" }),
      ev({ day: 9, formId: "b", assisted: true }),
    ];
    expect(states(rows, forms("a", "b")).state.state).toBe("practicando");
    expect(
      states(rows, forms("a", "b"), { ...MASTERY_RULE, countAssisted: true })
        .state.state,
    ).toBe("dominado");
  });

  test("client_reported se guarda pero no cuenta para el dominio por omisión; con la regla en true sí", () => {
    const rows = [
      ev({ day: 0, formId: "a", verification: "client_reported" }),
      ev({ day: 9, formId: "b", verification: "client_reported" }),
    ];
    expect(MASTERY_RULE.countClientReported).toBe(false);
    expect(projectTrio({ evidence: rows, forms: forms("a", "b") })).toBeNull();
    expect(
      states(rows, forms("a", "b"), {
        ...MASTERY_RULE,
        countClientReported: true,
      }).state.state,
    ).toBe("dominado");
  });

  test("con la regla por omisión, lo informado por el cliente no suma ni baja el nivel", () => {
    const verified = [ev({ day: 0, formId: "a" }), ev({ day: 8, formId: "b" })];
    const noisy = [
      ...verified,
      ev({
        day: 3,
        formId: "a",
        verification: "client_reported",
        passed: false,
        origin: "repaso",
      }),
      ev({
        day: 9,
        formId: "b",
        verification: "client_reported",
        passed: false,
        origin: "repaso",
      }),
    ];
    const p = states(noisy, forms("a", "b"));
    expect(p.state).toMatchObject({
      state: "dominado",
      passesWeb: 2,
      passesReview: 0,
    });
    expect(p.transitions).toEqual(
      states(verified, forms("a", "b")).transitions,
    );
  });
});

describe("web, app verificada y repaso", () => {
  test("una fila web con server_verified no cuenta como app", () => {
    const p = states(
      [
        ev({
          day: 0,
          origin: "web",
          verification: "server_verified",
          versionHash: "h",
        }),
      ],
      forms("a", "b"),
    );
    expect(p.state).toMatchObject({ passesWeb: 1, passesApp: 0 });
  });

  test("cuenta los aciertos por origen; la app solo si es server_verified", () => {
    const p = states(
      [
        ev({ day: 0, origin: "web" }),
        ev({ day: 1, origin: "web", formId: "b" }),
        ev({
          day: 2,
          origin: "app",
          verification: "server_verified",
          versionHash: "h1",
        }),
        ev({ day: 3, origin: "app", verification: "server_evaluated" }),
        ev({ day: 4, origin: "repaso" }),
        ev({ day: 5, origin: "repaso", passed: false }),
      ],
      forms("a", "b"),
    );
    expect(p.state).toMatchObject({
      passesWeb: 2,
      passesApp: 1,
      passesReview: 1,
    });
    expect(p.state.firstPassAt).toBe(day(0));
    expect(p.state.lastFailAt).toBe(day(5));
  });
});

describe("repaso", () => {
  const mastered = () => [
    ev({ day: 0, formId: "a" }),
    ev({ day: 8, formId: "b" }),
  ];

  test("solo un fallo de repaso baja el nivel", () => {
    const outside = states(
      [
        ...mastered(),
        ev({ day: 9, passed: false, origin: "web" }),
        ev({
          day: 10,
          passed: false,
          origin: "app",
          verification: "server_verified",
          versionHash: "h",
        }),
      ],
      forms("a", "b"),
    );
    expect(outside.state.state).toBe("dominado");
    expect(outside.transitions.map((t) => t.to)).toEqual([
      "visto",
      "practicando",
      "dominado",
    ]);
    const review = states(
      [...mastered(), ev({ day: 9, passed: false, origin: "repaso" })],
      forms("a", "b"),
    );
    expect(review.state.state).toBe("por_repasar");
    expect(review.transitions.at(-1)).toEqual({
      at: day(9),
      from: "dominado",
      to: "por_repasar",
    });
  });

  test("vuelve a dominado cuando el repaso se acierta", () => {
    const p = states(
      [
        ...mastered(),
        ev({ day: 9, passed: false, origin: "repaso" }),
        ev({ day: 12, origin: "repaso" }),
      ],
      forms("a", "b"),
    );
    expect(p.state.state).toBe("dominado");
    expect(p.transitions.map((t) => t.to)).toEqual([
      "visto",
      "practicando",
      "dominado",
      "por_repasar",
      "dominado",
    ]);
  });

  test("con el último repaso fallido no se llega a dominado", () => {
    const p = states(
      [
        ev({ day: 0, formId: "a" }),
        ev({ day: 5, origin: "repaso", passed: false }),
        ev({ day: 9, formId: "b" }),
      ],
      forms("a", "b"),
    );
    expect(p.state.state).toBe("practicando");
  });
});

describe("formas nuevas (desde)", () => {
  const catalog: FormSpec[] = [
    { id: "a" },
    { id: "b" },
    { id: "c", desde: day(20).slice(0, 10) },
  ];

  test("un acierto posterior a la forma nueva, ya dominado, no cambia el dominio ni la N que aplicó", () => {
    const base = [ev({ day: 0, formId: "a" }), ev({ day: 8, formId: "b" })];
    const p = states(
      [...base, ev({ day: 25, formId: "a" }), ev({ day: 26, formId: "b" })],
      catalog,
    );
    expect(p.state).toMatchObject({
      state: "dominado",
      formsRequired: 2,
      formsPassed: 2,
    });
    expect(p.transitions.at(-1)).toEqual({
      at: day(8),
      from: "practicando",
      to: "dominado",
    });
    expect(p.missingForms).toEqual([]);
  });

  test("una forma nueva no quita el dominio, y volver a dominar la exige", () => {
    const base = [ev({ day: 0, formId: "a" }), ev({ day: 8, formId: "b" })];
    const kept = states(base, catalog);
    expect(kept.state).toMatchObject({ state: "dominado", formsRequired: 2 });
    const failed = states(
      [
        ...base,
        ev({ day: 25, origin: "repaso", passed: false }),
        ev({ day: 26, origin: "repaso", formId: "a" }),
      ],
      catalog,
    );
    expect(failed.state).toMatchObject({
      state: "por_repasar",
      formsRequired: 3,
      formsPassed: 2,
    });
    expect(failed.missingForms).toEqual(["c"]);
    const back = states(
      [
        ...base,
        ev({ day: 25, origin: "repaso", passed: false }),
        ev({ day: 26, origin: "repaso", formId: "c" }),
      ],
      catalog,
    );
    expect(back.state).toMatchObject({
      state: "dominado",
      formsRequired: 3,
      formsPassed: 3,
    });
  });
});

describe("versiones invalidadas", () => {
  const rows = [
    ev({
      day: 0,
      formId: "a",
      origin: "app",
      verification: "server_verified",
      versionHash: "bad",
    }),
    ev({ day: 8, formId: "b" }),
  ];
  const invalidated = new Map([["bad", day(30)]]);

  test("la proyección ignora sus filas y dice por qué se perdió el nivel", () => {
    const p = projectTrio({
      evidence: rows,
      forms: forms("a", "b"),
      invalidated,
    })!;
    expect(p.state).toMatchObject({
      state: "practicando",
      lostByVersion: "bad",
      passesApp: 0,
      formsPassed: 1,
    });
    expect(p.missingForms).toEqual(["a"]);
  });

  test("es lo mismo que recalcular sin esas filas y volver a demostrarlo limpia el aviso", () => {
    const without = projectTrio({
      evidence: rows.filter((r) => r.versionHash === null),
      forms: forms("a", "b"),
    })!;
    const p = projectTrio({
      evidence: rows,
      forms: forms("a", "b"),
      invalidated,
    })!;
    expect({ ...p.state, lostByVersion: null as string | null }).toEqual(
      without.state,
    );
    const redone = projectTrio({
      evidence: [...rows, ev({ day: 31, formId: "a" })],
      forms: forms("a", "b"),
      invalidated,
    })!;
    expect(redone.state).toMatchObject({
      state: "dominado",
      lostByVersion: null,
    });
  });

  test("si toda la evidencia era de la versión invalidada, queda visto", () => {
    const only = [ev({ day: 0, formId: "a", versionHash: "bad" })];
    const p = projectTrio({ evidence: only, forms: forms("a"), invalidated })!;
    expect(p.state).toMatchObject({ state: "visto", passesWeb: 0 });
  });
});

test("sin evidencia no hay trío", () => {
  expect(projectTrio({ evidence: [], forms: forms("a") })).toBeNull();
});

test("el nivel sostenido es el más alto dominado y el en curso, el siguiente con evidencia", () => {
  expect(
    levels([
      { level: 1, state: "dominado" },
      { level: 2, state: "practicando" },
    ]),
  ).toEqual({ sustainedLevel: 1, currentLevel: 2 });
  expect(
    levels([
      { level: 1, state: "dominado" },
      { level: 2, state: "por_repasar" },
      { level: 3, state: "dominado" },
    ]),
  ).toEqual({ sustainedLevel: 3, currentLevel: null });
  expect(levels([{ level: 1, state: "visto" }])).toEqual({
    sustainedLevel: null,
    currentLevel: 1,
  });
});

describe("determinismo", () => {
  const rng = (seed: number) => () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  test("el orden de llegada de las filas no cambia el resultado", () => {
    for (let seed = 1; seed <= 40; seed++) {
      const r = rng(seed);
      const rows = Array.from({ length: 4 + Math.floor(r() * 12) }, () =>
        ev({
          day: Math.floor(r() * 30),
          passed: r() < 0.7,
          formId: ["a", "b", "c"][Math.floor(r() * 3)]!,
          origin: (["web", "app", "repaso"] as const)[Math.floor(r() * 3)]!,
          assisted: r() < 0.2,
          versionHash: r() < 0.2 ? "bad" : null,
        }),
      );
      const shuffled = [...rows].sort(() => r() - 0.5);
      const input = (evidence: EvidenceRow[]) => ({
        evidence,
        forms: forms("a", "b", "c"),
        invalidated: new Map([["bad", day(40)]]),
      });
      expect(projectTrio(input(shuffled))).toEqual(projectTrio(input(rows)));
    }
  });
});

describe("primer intento por instancia (WAN-415)", () => {
  const third = (d: number) =>
    ev({
      day: d,
      formId: "b",
      firstAttempt: false,
      assisted: true,
      hint: false,
    });

  test("acertar a la tercera la misma instancia no cubre la forma", () => {
    const p = states(
      [
        ev({ day: 0, formId: "a" }),
        ev({ day: 7, formId: "b", passed: false }),
        ev({ day: 7, formId: "b", passed: false, firstAttempt: false }),
        third(8),
      ],
      forms("a", "b"),
    );
    expect(p.state.state).toBe("practicando");
    expect(p.missingForms).toEqual(["b"]);
  });

  test("con webFirstAttemptOnly en false, el mismo acierto sin pista sí cubre la forma", () => {
    const p = states([ev({ day: 0, formId: "a" }), third(8)], forms("a", "b"), {
      ...MASTERY_RULE,
      webFirstAttemptOnly: false,
    });
    expect(p.state.state).toBe("dominado");
  });

  test("con webFirstAttemptOnly en false, un acierto con pista sigue sin cubrir", () => {
    const p = states(
      [
        ev({ day: 0, formId: "a" }),
        ev({
          day: 8,
          formId: "b",
          firstAttempt: false,
          assisted: true,
          hint: true,
        }),
      ],
      forms("a", "b"),
      { ...MASTERY_RULE, webFirstAttemptOnly: false },
    );
    expect(p.state.state).toBe("practicando");
  });

  test("sin context.hint (filas viejas), la regla alternativa se queda con assisted", () => {
    const p = states(
      [
        ev({ day: 0, formId: "a" }),
        ev({ day: 8, formId: "b", firstAttempt: false, assisted: true }),
      ],
      forms("a", "b"),
      { ...MASTERY_RULE, webFirstAttemptOnly: false },
    );
    expect(p.state.state).toBe("practicando");
  });

  test("el primer intento de otra instancia de la misma forma sí cubre", () => {
    const p = states(
      [
        ev({ day: 0, formId: "a" }),
        ev({ day: 7, formId: "b", passed: false }),
        ev({ day: 8, formId: "b" }),
      ],
      forms("a", "b"),
    );
    expect(p.state.state).toBe("dominado");
  });
});
