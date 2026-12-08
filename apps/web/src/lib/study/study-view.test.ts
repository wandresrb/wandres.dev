import { expect, test } from "bun:test";
import {
  lessonsDone,
  momentNumber,
  partViews,
  routeUnits,
  routeView,
  studyHomeView,
  topicOutline,
  topicSegments,
  weekDots,
  withTopicTitles,
} from "./study-view";

const moment = (id: string, part: "model" | "criterion" | "application") =>
  ({ id, part }) as never;
const topic = {
  moments: [
    moment("a", "model"),
    moment("b", "model"),
    moment("c", "model"),
    moment("d", "criterion"),
    moment("e", "application"),
  ],
};

test("weekDots marca la semana de lunes a domingo", () => {
  const dots = weekDots(
    [{ date: "2026-10-19" }, { date: "2026-10-22" }, { date: "2026-10-12" }],
    "2026-10-22",
  );
  expect(dots.map((d) => d.letter).join("")).toBe("LMMJVSD");
  expect(dots[0]?.date).toBe("2026-10-19");
  expect(dots[6]?.date).toBe("2026-10-25");
  expect(dots.map((d) => d.studied)).toEqual([
    true,
    false,
    false,
    true,
    false,
    false,
    false,
  ]);
  expect(dots.findIndex((d) => d.today)).toBe(3);
});

test("weekDots en domingo cuenta hacia atrás hasta el lunes", () => {
  const dots = weekDots([], "2026-10-25");
  expect(dots[0]?.date).toBe("2026-10-19");
  expect(dots[6]?.today).toBe(true);
});

test("topicSegments marca hechos, actual y pendientes por parte", () => {
  const result = topicSegments(topic, new Set(["a"]), "c");
  expect(result.map((p) => p.segments.map((s) => s.state))).toEqual([
    ["done", "pending", "current"],
    ["pending"],
    ["pending"],
  ]);
});

test("topicSegments sin actual usa el primer momento sin hacer", () => {
  const result = topicSegments(topic, new Set(["a", "b"]));
  expect(result[0]?.segments.map((s) => s.state)).toEqual([
    "done",
    "done",
    "current",
  ]);
});

test("el actual gana sobre hecho", () => {
  const result = topicSegments(topic, new Set(["a"]), "a");
  expect(result[0]?.segments[0]?.state).toBe("current");
});

test("momentNumber numera por parte", () => {
  expect(momentNumber(topic, "c")).toBe("1.3");
  expect(momentNumber(topic, "d")).toBe("2.1");
  expect(momentNumber(topic, "zz")).toBeUndefined();
});

test("withTopicTitles reemplaza solo el título de los temas piloto", () => {
  const meta = withTopicTitles({
    tracks: [],
    activities: {},
    exercises: {},
    topics: { l1: { title: "Tema" } },
    lessons: {
      l1: { title: "Lección", trackId: "t", href: "/a", duration: "5 min" },
      l2: { title: "Otra", trackId: "t", href: "/b" },
    },
  });
  expect(meta.lessons.l1).toEqual({
    title: "Tema",
    trackId: "t",
    href: "/a",
    duration: "5 min",
  });
  expect(meta.lessons.l2?.title).toBe("Otra");
});

test("partViews cuenta por parte y marca el momento en curso con su nombre", () => {
  const titled = {
    moments: ["a", "b", "c", "d", "e"].map((id, i) => ({
      id,
      part: i < 3 ? "model" : i === 3 ? "criterion" : "application",
      title: `M${i}`,
    })),
  } as never;
  const views = partViews(titled, new Set(["a"]), "b");
  expect(views[0]).toEqual({
    n: "01",
    name: "Modelo mental",
    total: 3,
    done: 1,
    current: 1,
    currentName: "M1",
  });
  expect(views[1]).toEqual({ n: "02", name: "Criterio", total: 1, done: 0 });
});

test("studyHomeView sin posición ni evidencia no tiene dónde seguir", () => {
  const view = studyHomeView(
    { positions: [], evidence: [] } as never,
    { evidence: [], narrative: [] },
    { tracks: [], lessons: {}, activities: {}, exercises: {}, topics: {} },
    [],
  );
  expect(view).toEqual({ routes: {} });
});

const pilot = {
  id: "t1",
  trackId: "estructuras-datos",
  lessonId: "l1",
  slug: "tema",
  title: "Tema",
  moments: [
    { id: "lee", part: "model", title: "Lee" },
    { id: "responde", part: "model", title: "Responde", activityId: "a1" },
  ],
} as never as Parameters<typeof lessonsDone>[2][number];
const meta = {
  tracks: [{ id: "estructuras-datos", name: "ED", total: 2, href: "/ed" }],
  lessons: {
    l1: {
      title: "Lección",
      trackId: "estructuras-datos",
      href: "/ed/tema",
      unit: 1,
      section: "Arrays",
    },
    l2: {
      title: "Otra",
      trackId: "estructuras-datos",
      href: "/ed/otra",
      unit: 2,
      section: "Listas",
    },
  },
  activities: {
    a1: { lessonId: "l1", prompt: "¿?" },
    a2: { lessonId: "l2", prompt: "¿?" },
  },
  exercises: {},
  topics: { l1: { title: "Tema", moments: [] } },
};
const read = { topicId: "t1", momentId: "lee" };
const passed = (activityId: string) => ({
  activityId,
  passed: true,
  source: "server_evaluated" as const,
});
const position = (href: string) => ({
  trackId: "estructuras-datos",
  lessonId: "l1",
  mode: "route",
  route: { journeyId: "principal", stepId: "l1", position: "1" },
  href,
  title: "Tema · Lee",
  updatedAt: "2026-10-25T10:00:00.000Z",
});

test("lessonsDone: un tema piloto está hecho solo con todos sus momentos", () => {
  const evidence = [{ lessonId: "l1", activityId: "a1", passed: true }];
  const half = lessonsDone(
    { evidence } as never,
    { evidence: [passed("a1")], narrative: [] },
    [pilot],
  );
  expect(half.has("l1")).toBe(false);
  const all = lessonsDone(
    { evidence } as never,
    { evidence: [passed("a1")], narrative: [read] },
    [pilot],
  );
  expect(all.has("l1")).toBe(true);
});

test("lessonsDone: una lección sin tema está hecha con una comprobación aprobada", () => {
  const done = lessonsDone(
    { evidence: [{ lessonId: "l2", activityId: "a2", passed: true }] } as never,
    { evidence: [], narrative: [] },
    [pilot],
  );
  expect([...done]).toEqual(["l2"]);
});

test("la ruta y Estudiar cuentan los mismos temas hechos", () => {
  const snapshot = {
    positions: [position("/datastructures/tema/lee")],
    evidence: [
      {
        lessonId: "l2",
        activityId: "a2",
        passed: true,
        recordedAt: "2026-10-25T09:00:00.000Z",
      },
    ],
  };
  const remote = { evidence: [passed("a1")], narrative: [read] };
  const route = routeView(
    "estructuras-datos",
    snapshot as never,
    remote,
    meta as never,
    [pilot],
    { due: [] },
  );
  const home = studyHomeView(snapshot as never, remote, meta as never, [pilot]);
  expect(route.done).toBe(2);
  expect(home.routes["estructuras-datos"]?.done).toBe(route.done);
  expect(route.states).toEqual({ l1: "done", l2: "done" });
});

test("routeView retoma en el momento guardado y cuenta los repasos de la ruta", () => {
  const route = routeView(
    "estructuras-datos",
    {
      positions: [position("/datastructures/tema/lee")],
      evidence: [],
    } as never,
    { evidence: [], narrative: [] },
    meta as never,
    [pilot],
    { due: [{ ref: "a1" }, { ref: "otra-cosa" }] as never },
  );
  expect(route.current).toEqual({
    id: "l1",
    title: "Tema",
    href: "/datastructures/tema/lee",
  });
  expect(route.states).toEqual({ l1: "current" });
  expect(route.reviewDue).toBe(1);
});

test("routeView ignora una lección unlisted: conteos, hechos y «Continuar» no cambian", () => {
  const withV3 = {
    ...meta,
    lessons: {
      ...meta.lessons,
      v3: {
        title: "Tema v3",
        trackId: "estructuras-datos",
        href: "/ed/v3",
        unlisted: true,
      },
    },
    activities: { ...meta.activities, av3: { lessonId: "v3", prompt: "¿?" } },
  };
  const view = (positions: unknown[], m: unknown) =>
    routeView(
      "estructuras-datos",
      {
        positions,
        evidence: [{ lessonId: "v3", activityId: "av3", passed: true }],
      } as never,
      { evidence: [], narrative: [] },
      m as never,
      [pilot],
      { due: [] },
    );
  const v3Position = {
    ...position("/ed/v3"),
    lessonId: "v3",
    updatedAt: "2026-10-26T10:00:00.000Z",
  };
  const base = view([position("/datastructures/tema/lee")], meta);
  const withPosition = view(
    [position("/datastructures/tema/lee"), v3Position],
    withV3,
  );
  expect(withPosition.total).toBe(base.total);
  expect(withPosition.done).toBe(base.done);
  expect(withPosition.current).toEqual(base.current);
  expect(withPosition.states).toEqual(base.states);
  expect(view([v3Position], withV3).current).toBeUndefined();
});

test("routeUnits agrupa los temas por unidad en el orden del build", () => {
  expect(routeUnits(meta as never, "estructuras-datos")).toEqual([
    {
      number: 1,
      title: "Arrays",
      lessons: [{ id: "l1", title: "Tema", href: "/ed/tema" }],
    },
    {
      number: 2,
      title: "Listas",
      lessons: [{ id: "l2", title: "Otra", href: "/ed/otra" }],
    },
  ]);
});

test("topicOutline marca lo hecho y dónde está la cuenta", () => {
  const parts = topicOutline(
    pilot,
    { evidence: [], narrative: [read] },
    "responde",
  );
  expect(parts[0]?.items.map((i) => [i.status, i.current])).toEqual([
    ["done", false],
    ["here", false],
  ]);
  const open = topicOutline(pilot, undefined, "lee", true);
  expect(open[0]?.items.map((i) => [i.status, i.current])).toEqual([
    ["here", true],
    [undefined, false],
  ]);
});
