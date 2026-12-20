export const PARTS = ["Modelo mental", "Criterio", "Aplicación"] as const;

export type SegmentState = "done" | "current" | "pending";

export interface PartProgress {
  name: (typeof PARTS)[number];
  segments: SegmentState[];
}

export const HERO_PARTS: PartProgress[] = [
  {
    name: "Modelo mental",
    segments: ["done", "done", "current", "pending", "pending"],
  },
  { name: "Criterio", segments: ["done", "pending", "pending"] },
  {
    name: "Aplicación",
    segments: ["done", "pending", "pending", "pending", "pending", "pending"],
  },
];

export const STREAK_DAYS = [1, 2, 3, 0, 2, 3, 2, 2, 3, 1, 3, 2, 0, 3] as const;
export const STREAK = 12;
export const REVIEW_READY = 8;

export const ROUTE_STATES = ["done", "current", "next", "later"] as const;
export type RouteState = (typeof ROUTE_STATES)[number];

export const LESSON = {
  part: 1,
  parts: [3, 4, 3],
  partDone: [3, 1, 0],
} as const;

export const WEB_STEPS = [
  { icon: "book", text: "Lees el tema" },
  { icon: "question", text: "Respondes las preguntas" },
  { icon: "review", text: "Repasas lo que toca" },
] as const;
export const WEB_RESULT = "Progreso actualizado: 4 de 4 tests";

export const TERMINAL: { text: string; tone?: "prompt" | "dim" | "ok" }[][] = [
  [{ text: "$", tone: "prompt" }, { text: " cargo test" }],
  [{ text: "   Compiling secuencia v0.1.0", tone: "dim" }],
  [{ text: "running 4 tests" }],
  [{ text: "test push_en_vacio ... " }, { text: "ok", tone: "ok" }],
  [{ text: "test crece_al_llenarse ... " }, { text: "ok", tone: "ok" }],
  [{ text: "test conserva_el_orden ... " }, { text: "ok", tone: "ok" }],
  [
    { text: "test result: " },
    { text: "ok", tone: "ok" },
    { text: ". 4 passed" },
  ],
];
