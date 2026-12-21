import { createHash } from "node:crypto";
import {
  compactStudySearchGroups,
  type StudySearchGroup,
} from "./search-model";

export function serializeStudySearchIndex(groups: StudySearchGroup[]) {
  const json = JSON.stringify(compactStudySearchGroups(groups));
  const hash = createHash("sha256").update(json).digest("hex");
  return { json, hash, url: `/search-index/${hash}.json` };
}
