export type MasteryRule = {
  version: number;
  minSpreadDays: number;
  countAssisted: boolean;
  webFirstAttemptOnly: boolean;
  reviewMustHold: boolean;
  countClientReported: boolean;
};

export const MASTERY_RULE: MasteryRule = {
  version: 1,
  minSpreadDays: 7,
  countAssisted: false,
  webFirstAttemptOnly: true,
  reviewMustHold: true,
  countClientReported: false,
};
