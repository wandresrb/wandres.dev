import { evaluateStudyResponse, type StudyActivity } from "./contract/study";
import lab from "./lab-activities.generated.json";

const activities = new Map(
  (lab.activities as unknown as StudyActivity[]).map((activity) => [
    activity.id,
    activity,
  ]),
);

export type ResolvedMastery = {
  routeId: string;
  topicId: string;
  variantId: string;
  targets: { conceptId: string; level: number; formId: string }[];
};
const mastery =
  (lab as { mastery?: Record<string, ResolvedMastery> }).mastery ?? {};

export const labMastery = (activityId: string): ResolvedMastery | undefined =>
  mastery[activityId];

export type LabGrade =
  | { lab: false }
  | {
      lab: true;
      error:
        "response_required" | "unknown_activity" | "invalid_activity_response";
    }
  | { lab: true; outcome: "passed" | "failed"; feedback: string };

export const isLabActivity = (activityId: string) =>
  activityId.startsWith(lab.prefix);

export function gradeLabActivity(
  activityId: string,
  response: unknown,
): LabGrade {
  if (!isLabActivity(activityId)) return { lab: false };
  const activity = activities.get(activityId);
  if (!activity) return { lab: true, error: "unknown_activity" };
  if (response === undefined || response === null)
    return { lab: true, error: "response_required" };
  const result = evaluateStudyResponse(activity, response);
  return { lab: true, ...result };
}
