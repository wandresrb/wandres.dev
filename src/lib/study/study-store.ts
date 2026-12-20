import { createSignal } from "solid-js";
import { publishedAccount } from "../account";
import { createStore, reconcile } from "solid-js/store";
import {
  type LearningPosition,
  type ProgressEventV2,
  type ReviewEvent,
} from "@lib/contract/index";
import {
  evaluateStudyResponse,
  type StudyTopic,
  type StudyActivity,
  type NarrativeEvent,
} from "@lib/contract/study";
import { reloadApi } from "../api/resources";
import { apiSend } from "../api/client";
import { studyDeviceId } from "./device";

export type SessionEvent = {
  id: string;
  at: string;
  kind: "progress" | "narrative" | "review";
  payload: ProgressEventV2 | NarrativeEvent | ReviewEvent;
  passed?: boolean;
  feedback?: string | undefined;
  confirmed?: boolean;
  error?: string | undefined;
};

const account = publishedAccount;
const [eventRows, setEventRows] = createStore<SessionEvent[]>([]);
const [message, setMessage] = createSignal("");
let rows: SessionEvent[] = [];

const NOT_SAVED = "No se guardó. Revisa tu conexión y reintenta.";

function publish() {
  setEventRows(
    reconcile(
      rows.map((row) => ({ ...row })),
      { key: "id" },
    ),
  );
  setMessage(
    rows.some((row) => row.error)
      ? "Hay respuestas sin guardar."
      : rows.some((row) => row.confirmed)
        ? "Guardado en tu cuenta."
        : "",
  );
}

const ENDPOINT: Record<SessionEvent["kind"], string> = {
  progress: "/api/progress/events/batch",
  review: "/api/review/events",
  narrative: "/api/study/moments/events",
};

function acknowledgement(body: unknown, id: string) {
  if (!body || typeof body !== "object") return "failed" as const;
  const b = body as Record<string, unknown>;
  if (
    [b.accepted, b.duplicates].some((v) => Array.isArray(v) && v.includes(id))
  )
    return "accepted" as const;
  if (Array.isArray(b.conflicts) && b.conflicts.includes(id))
    return "rejected" as const;
  if (Array.isArray(b.results)) {
    const row = b.results.find(
      (r: { eventId?: string }) => r?.eventId === id,
    ) as { status?: string; error?: string } | undefined;
    if (row?.status === "accepted" || row?.status === "duplicate")
      return "accepted" as const;
    if (row?.status === "rejected" && row.error?.endsWith("_unavailable"))
      return "failed" as const;
    if (row?.status === "conflict" || row?.status === "rejected")
      return "rejected" as const;
  }
  return "failed" as const;
}

async function send(row: SessionEvent) {
  row.error = undefined;
  let body: Record<string, unknown> | undefined;
  try {
    const response = await apiSend(ENDPOINT[row.kind], {
      events: [row.payload],
    });
    body = (await response.json().catch(() => undefined)) as
      Record<string, unknown> | undefined;
    const ack = acknowledgement(body, row.id);
    if (ack === "accepted") {
      row.confirmed = true;
      const evaluation = (
        body?.results as
          | {
              eventId: string;
              evaluation?: { outcome: string; feedback?: string };
            }[]
          | undefined
      )?.find((r) => r.eventId === row.id)?.evaluation;
      if (evaluation) {
        row.passed = evaluation.outcome === "passed";
        if (evaluation.feedback) row.feedback = evaluation.feedback;
      }
    } else if (ack === "rejected") {
      row.error =
        response.status === 403
          ? "El servidor rechazó el envío. Recarga la página e inténtalo de nuevo."
          : typeof body?.error === "string"
            ? body.error
            : "El servidor rechazó este envío.";
    } else row.error = NOT_SAVED;
  } catch {
    row.error = NOT_SAVED;
  }
  publish();
  if (row.confirmed) reloadApi();
  return row.confirmed === true;
}

async function save(
  kind: SessionEvent["kind"],
  payload: SessionEvent["payload"],
  result?: { outcome: string; feedback: string },
) {
  if (!account()) return false;
  const row: SessionEvent = {
    id: payload.eventId,
    at: payload.occurredAt,
    kind,
    payload,
    passed: result?.outcome === "passed",
    feedback: result?.feedback,
  };
  rows = [...rows, row];
  publish();
  return send(row);
}

export async function resolvePending(id: string, remove: boolean) {
  const row = rows.find((r) => r.id === id);
  if (!row) return;
  if (remove) {
    rows = rows.filter((r) => r.id !== id);
    publish();
    return;
  }
  await send(row);
}

export const submitProgress = (
  payload: ProgressEventV2,
  result?: { outcome: string; feedback: string },
) => save("progress", payload, result);

export const submitReview = (payload: ReviewEvent) => save("review", payload);

export function positionEvent(p: LearningPosition): ProgressEventV2 {
  return {
    version: 2,
    eventId: crypto.randomUUID(),
    deviceId: studyDeviceId(),
    occurredAt: p.updatedAt,
    kind: "position.saved",
    content: { trackId: p.trackId, lessonId: p.lessonId },
    context: p.route,
    position: p,
  };
}

export async function submitStudy(
  topic: StudyTopic,
  activity: StudyActivity,
  response: unknown,
  review?: { app: "web" | "any" } | null,
  options: { serverEvaluated?: boolean } = {},
): Promise<
  | { outcome: "passed" | "failed"; feedback: string }
  | { error: "invalid_activity_response" }
  | { error: "not_graded"; message: string }
> {
  const local = options.serverEvaluated
    ? undefined
    : evaluateStudyResponse(activity, response);
  if (local && "error" in local) return local;
  const payload: ProgressEventV2 = {
    version: 2,
    eventId: crypto.randomUUID(),
    deviceId: studyDeviceId(),
    occurredAt: new Date().toISOString(),
    kind: "activity.submitted",
    content: { trackId: topic.trackId, lessonId: topic.lessonId },
    context: {
      journeyId: "principal",
      stepId: topic.lessonId,
      position: String(
        topic.moments.findIndex((m) => m.activityId === activity.id) + 1,
      ),
    },
    activityId: activity.id,
    attemptId: crypto.randomUUID(),
    response,
    ...(local && { outcome: local.outcome }),
    ...(review !== undefined && { review }),
  };
  if (local) {
    await save("progress", payload, local);
    return local;
  }
  if (!account())
    return {
      error: "not_graded",
      message: "Inicia sesión para que el servidor califique tu respuesta.",
    };
  const row: SessionEvent = {
    id: payload.eventId,
    at: payload.occurredAt,
    kind: "progress",
    payload,
  };
  rows = [...rows, row];
  publish();
  const saved = await send(row);
  if (saved && row.feedback !== undefined && row.passed !== undefined)
    return {
      outcome: row.passed ? "passed" : "failed",
      feedback: row.feedback,
    };
  rows = rows.filter((r) => r.id !== row.id);
  publish();
  if (
    row.error === "invalid_activity_response" ||
    row.error === "response_required"
  )
    return { error: "invalid_activity_response" };
  return {
    error: "not_graded",
    message:
      row.error === undefined ||
      row.error === NOT_SAVED ||
      /^[a-z_]+$/.test(row.error)
        ? "No pudimos comprobar tu respuesta: el servidor no respondió. Reintenta, tu selección sigue marcada."
        : row.error,
  };
}

export async function submitTemaExercise(
  tema: { trackId: string; lessonId: string },
  activity: StudyActivity,
  response: unknown,
  position: number,
  review?: { app: "web" | "any" },
) {
  const result = evaluateStudyResponse(activity, response);
  if ("error" in result) return result;
  const payload: ProgressEventV2 = {
    version: 2,
    eventId: crypto.randomUUID(),
    deviceId: studyDeviceId(),
    occurredAt: new Date().toISOString(),
    kind: "activity.submitted",
    content: { trackId: tema.trackId, lessonId: tema.lessonId },
    context: {
      journeyId: "principal",
      stepId: tema.lessonId,
      position: String(position),
    },
    activityId: activity.id,
    attemptId: crypto.randomUUID(),
    response,
    outcome: result.outcome,
    ...(review && { review }),
  };
  await save("progress", payload, result);
  return result;
}

export async function submitLabReview(
  activity: StudyActivity,
  response: unknown,
  reviewItemId: string,
) {
  const result = evaluateStudyResponse(activity, response);
  if ("error" in result) return result;
  const payload: ProgressEventV2 = {
    version: 2,
    eventId: crypto.randomUUID(),
    deviceId: studyDeviceId(),
    occurredAt: new Date().toISOString(),
    kind: "activity.submitted",
    content: { trackId: "estructuras-datos", lessonId: activity.lessonId },
    context: {
      journeyId: "principal",
      stepId: activity.lessonId,
      position: "1",
    },
    activityId: activity.id,
    attemptId: crypto.randomUUID(),
    response,
    outcome: result.outcome,
    origin: "repaso",
    reviewItemId,
  };
  const stored = await save("progress", payload, result);
  return { ...result, stored };
}

export const studyStore = {
  account,
  events: () => eventRows,
  message,
  resolvePending,
};
