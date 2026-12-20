import type { ProgressMeta } from "./progress-view";
import type { TopicOverrides } from "./current-topic";

export interface ProgressMetaFile extends ProgressMeta {
  topics: TopicOverrides;
}
