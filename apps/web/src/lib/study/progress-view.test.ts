import { describe, expect, test } from "bun:test";
import type {
  EvidenceRecord,
  LearningPosition,
  ReviewDue,
  ReviewEvent,
  ReviewItemState,
} from "@lib/contract/index";
import {
  dayKey,
  evidenceSummary,
  relativeDay,
  reviewOverview,
  routeAdvance,
  weeklyChecks,
  weeklyReviewed,
  type ProgressMeta,
} from "./progress-view";

const TZ = "America/Bogota";
const REV = "a".repeat(64);
const now = new Date("2026-10-12T01:00:00Z");

const meta: ProgressMeta = {
  tracks: [
    {
      id: "estructuras-datos",
      name: "Estructuras de datos",
      total: 50,
      href: "/study-backup/estructuras-datos/recorridos/principal/n1",
    },
    {
      id: "rust",
      name: "Rust",
      total: 256,
      href: "/study-backup/rust/recorridos/principal/r1",
    },
  ],
  lessons: {
    "estructuras-datos/n1": {
      title: "Arrays",
      trackId: "estructuras-datos",
      href: "/study-backup/estructuras-datos/recorridos/principal/n1",
    },
    "estructuras-datos/n2": {
      title: "Vectores",
      trackId: "estructuras-datos",
      href: "/study-backup/estructuras-datos/recorridos/principal/n2",
    },
    "rust/r1": {
      title: "Ownership",
      trackId: "rust",
      href: "/study-backup/rust/recorridos/principal/r1",
    },
  },
  activities: {
    "estructuras-datos/n1/check": {
      lessonId: "estructuras-datos/n1",
      prompt: "¿Dónde vive el elemento 3?",
    },
    "estructuras-datos/n2/check": {
      lessonId: "estructuras-datos/n2",
      prompt: "¿Qué pasa al llenarse?",
    },
    "rust/r1/check": { lessonId: "rust/r1", prompt: "¿Quién es dueño?" },
  },
  exercises: {
    "rust/move-semantics": { title: "Mover un String", lessonId: "rust/r1" },
  },
};

let n = 0;
const uuid = () => `00000000-0000-4000-8000-${String(++n).padStart(12, "0")}`;

function evidence(
  activityId: string,
  lessonId: string,
  passed: boolean,
  recordedAt?: string,
  extra: Partial<EvidenceRecord> = {},
): EvidenceRecord {
  return {
    eventId: uuid(),
    lessonId,
    revision: REV,
    activityId,
    passed,
    ...(recordedAt && { recordedAt }),
    ...extra,
  };
}

function item(
  ref: string,
  due: string,
  app: ReviewItemState["app"] = "any",
): ReviewItemState {
  return {
    itemId: `activity:${ref}`,
    itemKind: "comprehension",
    app,
    ref,
    revision: REV,
    state: "review",
    due,
    reps: 1,
    lapses: 0,
    stability: 1,
    difficulty: 5,
  };
}

function position(trackId: string, title: string, updatedAt: string) {
  return {
    trackId,
    lessonId: "rust/r1",
    revision: REV,
    mode: "route",
    route: { journeyId: "principal", stepId: "rust/r1", position: "1.1" },
    href: "/study-backup/rust/recorridos/principal/r1",
    title,
    updatedAt,
  } as LearningPosition;
}

describe("días de calendario", () => {
  test("usa la zona horaria de la persona", () => {
    expect(dayKey(now, TZ)).toBe("2026-10-11");
    expect(dayKey(now, "UTC")).toBe("2026-10-12");
  });

  test("dice hoy, ayer, hace N días o la fecha", () => {
    expect(relativeDay("2026-10-11T13:00:00Z", now, TZ)).toBe("hoy");
    expect(relativeDay("2026-10-10T23:00:00Z", now, TZ)).toBe("ayer");
    expect(relativeDay("2026-10-08T15:00:00Z", now, TZ)).toBe("hace 3 días");
    expect(relativeDay("2026-09-14T15:00:00Z", now, TZ)).toBe("14 sep");
  });
});

describe("semanas", () => {
  test("cuenta las comprobaciones de lunes a domingo, la actual al final", () => {
    const weeks = weeklyChecks(
      [
        evidence("a", "estructuras-datos/n1", true, "2026-10-05T15:00:00Z"),
        evidence("a", "estructuras-datos/n1", false, "2026-10-11T23:00:00Z"),
        evidence("a", "estructuras-datos/n1", true, "2026-10-04T15:00:00Z"),
        evidence("a", "estructuras-datos/n1", true, "2026-01-01T15:00:00Z"),
        evidence("a", "estructuras-datos/n1", true),
      ],
      now,
      8,
      TZ,
    );
    expect(weeks).toHaveLength(8);
    expect(weeks.at(-1)).toEqual({
      start: "2026-10-05",
      label: "5 oct",
      value: 2,
    });
    expect(weeks.at(-2)?.value).toBe(1);
    expect(weeks[0]?.start).toBe("2026-08-17");
    expect(weeks.reduce((sum, week) => sum + week.value, 0)).toBe(3);
  });

  test("solo los resultados cuentan como repasos, sin repetir eventos", () => {
    const result = (eventId: string, occurredAt: string): ReviewEvent => ({
      version: 1,
      eventId,
      deviceId: uuid(),
      occurredAt,
      itemId: "activity:rust/r1/check",
      kind: "review.result",
      rating: "good",
      app: "web",
      revision: REV,
    });
    const repeated = result(uuid(), "2026-10-06T15:00:00Z");
    const { weeks, total } = weeklyReviewed(
      [
        repeated,
        repeated,
        result(uuid(), "2026-09-30T15:00:00Z"),
        {
          version: 1,
          eventId: uuid(),
          deviceId: uuid(),
          occurredAt: "2026-10-06T15:00:00Z",
          itemId: "activity:rust/r1/check",
          kind: "review.item_retired",
        },
      ],
      now,
      8,
      TZ,
    );
    expect(weeks.at(-1)?.value).toBe(1);
    expect(weeks.at(-2)?.value).toBe(1);
    expect(total).toBe(2);
  });
});

describe("repaso", () => {
  test("agrupa la cola de hoy por ruta y cuenta los próximos días", () => {
    const due: ReviewDue = {
      at: now.toISOString(),
      due: [
        item("estructuras-datos/n1/check", "2026-10-10T15:00:00Z"),
        item("estructuras-datos/n2/check", "2026-10-11T15:00:00Z"),
        item("rust/r1/check", "2026-10-11T16:00:00Z", "desktop"),
        item("retirada/check", "2026-10-11T16:00:00Z"),
      ],
      upcoming: [
        item("rust/r1/check", "2026-10-12T15:00:00Z"),
        item("rust/r1/check", "2026-10-12T20:00:00Z"),
        item("rust/r1/check", "2026-10-13T15:00:00Z"),
        item("rust/r1/check", "2026-10-20T15:00:00Z"),
      ],
    };
    expect(reviewOverview(due, meta, TZ)).toEqual({
      dueCount: 4,
      desktopOnly: 1,
      tomorrow: 2,
      dayAfter: 1,
      next: "2026-10-12",
      byRoute: [
        {
          trackId: "estructuras-datos",
          name: "Estructuras de datos",
          count: 2,
        },
        { trackId: "rust", name: "Rust", count: 1 },
        { trackId: "", name: "Otros", count: 1 },
      ],
    });
  });
});

describe("avance por ruta", () => {
  test("cuenta lecciones aprobadas distintas y ordena por actividad reciente", () => {
    const advance = routeAdvance(
      {
        positions: [position("rust", "Ownership", "2026-10-11T12:00:00Z")],
        evidence: [
          evidence(
            "estructuras-datos/n1/check",
            "estructuras-datos/n1",
            true,
            "2026-10-01T12:00:00Z",
          ),
          evidence(
            "estructuras-datos/n1/check",
            "estructuras-datos/n1",
            true,
            "2026-10-02T12:00:00Z",
          ),
          evidence(
            "estructuras-datos/n2/check",
            "estructuras-datos/n2",
            false,
            "2026-10-03T12:00:00Z",
          ),
          evidence("vieja/check", "vieja", true, "2026-10-12T00:00:00Z"),
        ],
      },
      meta,
    );
    expect(advance.map((route) => [route.track.id, route.done])).toEqual([
      ["rust", 0],
      ["estructuras-datos", 1],
    ]);
    expect(advance[0]?.current?.title).toBe("Ownership");
    expect(advance[1]?.current).toBeUndefined();
  });

  test("el tema siguiente es el primero pendiente después de la posición", () => {
    const advance = routeAdvance(
      {
        positions: [],
        evidence: [
          evidence(
            "estructuras-datos/n1/check",
            "estructuras-datos/n1",
            true,
            "2026-10-01T12:00:00Z",
          ),
        ],
      },
      meta,
    );
    expect(advance[0]?.next).toEqual({
      lessonId: "estructuras-datos/n2",
      title: "Vectores",
      href: "/study-backup/estructuras-datos/recorridos/principal/n2",
    });
  });

  test("una lección unlisted no cuenta: ni hechos, ni posición, ni siguiente", () => {
    const withV3: ProgressMeta = {
      ...meta,
      lessons: {
        ...meta.lessons,
        "estructuras-datos/v3": {
          title: "Tema v3",
          trackId: "estructuras-datos",
          href: "/ed/v3",
          unlisted: true,
        },
      },
    };
    const edPosition = (lessonId: string, title: string, at: string) => ({
      ...position("estructuras-datos", title, at),
      lessonId,
    });
    const snapshot = (extra: LearningPosition[]) => ({
      positions: [
        edPosition("estructuras-datos/n1", "Arrays", "2026-10-01T12:00:00Z"),
        ...extra,
      ],
      evidence: [
        evidence(
          "v3/check",
          "estructuras-datos/v3",
          true,
          "2026-10-05T12:00:00Z",
        ),
      ],
    });
    const v3 = edPosition(
      "estructuras-datos/v3",
      "Tema v3",
      "2026-10-06T12:00:00Z",
    );
    const [base] = routeAdvance(snapshot([]), meta);
    const [advance] = routeAdvance(snapshot([v3]), withV3);
    expect(advance?.done).toBe(base?.done ?? -1);
    expect(advance?.current).toEqual({
      title: "Arrays",
      href: "/study-backup/rust/recorridos/principal/r1",
    });
    expect(advance?.next?.lessonId).toBe(base?.next?.lessonId ?? "");
    expect(routeAdvance({ positions: [v3], evidence: [] }, withV3)).toEqual([]);
  });

  test("sin posición ni evidencia no hay rutas", () => {
    expect(routeAdvance({ positions: [], evidence: [] }, meta)).toEqual([]);
  });
});

describe("evidencia reciente", () => {
  test("resume ok y revisar y nombra cada comprobación", () => {
    const summary = evidenceSummary(
      [
        evidence(
          "estructuras-datos/n1/check",
          "estructuras-datos/n1",
          true,
          "2026-10-09T12:00:00Z",
        ),
        evidence(
          "rust/move-semantics",
          "rust/r1",
          true,
          "2026-10-11T12:00:00Z",
          { source: "server_verified", exerciseId: "rust/move-semantics" },
        ),
        evidence("vieja/check", "vieja", false, "2026-10-10T12:00:00Z"),
      ],
      meta,
      now,
      2,
      TZ,
    );
    expect(summary).toMatchObject({ total: 3, ok: 2, review: 1 });
    expect(summary.recent).toEqual([
      {
        eventId: expect.any(String),
        label: "Mover un String",
        verified: true,
        lessonTitle: "Ownership",
        href: "/study-backup/rust/recorridos/principal/r1",
        passed: true,
        when: "hoy",
      },
      {
        eventId: expect.any(String),
        label: "Comprobación",
        verified: false,
        lessonTitle: "Lección que ya no está publicada",
        passed: false,
        when: "ayer",
      },
    ]);
  });
});
