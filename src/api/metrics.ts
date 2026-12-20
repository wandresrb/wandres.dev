import type { ProgressEvent } from "./contract/index";

export interface MetricsDataset {
  writeDataPoint(point: {
    blobs?: string[];
    doubles?: number[];
    indexes?: string[];
  }): void;
}

export type MetricPoint = Parameters<MetricsDataset["writeDataPoint"]>[0];

export function learningMetric(
  event: ProgressEvent,
  evaluation?: { outcome: "passed" | "failed" },
): MetricPoint | null {
  if (event.version !== 2) return null;
  const { trackId = "", lessonId = "", revision = "" } = event.content ?? {};
  const point = (
    itemId: string,
    outcome: string,
    runtimeMs = 0,
  ): MetricPoint => ({
    blobs: [event.kind, trackId, lessonId, itemId, outcome, revision],
    doubles: [outcome === "passed" ? 1 : 0, runtimeMs],
    indexes: [lessonId || itemId],
  });
  switch (event.kind) {
    case "activity.submitted":
      return evaluation ? point(event.activityId, evaluation.outcome) : null;
    case "exercise.started":
      return point(event.exerciseId, "started");
    case "exercise.result_recorded":
      return point(event.exerciseId, event.outcome, event.runtimeMs);
    default:
      return null;
  }
}
