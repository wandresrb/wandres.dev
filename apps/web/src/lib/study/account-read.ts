import type { ProgressSnapshot, ReviewDue } from "@lib/contract/index";
import { achievementsSchema, type Achievements } from "../achievements-schema";
import { readAppPages, readAsset } from "./app-pages-read";
import type { AppPages } from "./app-pages";
import type { ProgressMetaFile } from "./progress-meta-client";
import type { TopicsRemote } from "./study-view";
import type { Intento } from "./tema-isomorfos";

export interface AccountData {
  pages: AppPages;
  meta: ProgressMetaFile;
  snapshot: ProgressSnapshot;
  remote: TopicsRemote;
  queue: ReviewDue;
}

export async function readAccount(
  userId: string,
  base: URL,
): Promise<AccountData> {
  const [{ runtimeEnv }, reads, pages] = await Promise.all([
    import("@api/env"),
    import("@api/reads"),
    readAppPages(base),
  ]);
  const db = runtimeEnv().DB;
  const [snapshot, remote, queue, meta] = await Promise.all([
    reads.progressSnapshot(db, userId),
    reads.topicsProgress(db, userId),
    reads.reviewDue(db, userId),
    readAsset<ProgressMetaFile>(pages.metaUrl, base),
  ]);
  return { pages, meta, snapshot, remote, queue };
}

export async function readAchievements(userId: string): Promise<Achievements> {
  const [{ runtimeEnv }, reads] = await Promise.all([
    import("@api/env"),
    import("@api/reads"),
  ]);
  return achievementsSchema.parse(
    await reads.achievements(runtimeEnv().DB, userId),
  );
}

export async function readConceptos(userId: string) {
  const [{ runtimeEnv }, reads, { exerciseContent }] = await Promise.all([
    import("@api/env"),
    import("@api/reads"),
    import("@api/exercise-catalog"),
  ]);
  const env = runtimeEnv();
  return reads.conceptStates(
    env.DB,
    userId,
    undefined,
    undefined,
    (conceptId, level) => exerciseContent.alternatives(conceptId, level),
  );
}

export async function readTemaIntentos(userId: string): Promise<Intento[]> {
  const [{ runtimeEnv }, reads] = await Promise.all([
    import("@api/env"),
    import("@api/reads"),
  ]);
  return reads.labAttempts(runtimeEnv().DB, userId);
}

export async function readEjerciciosCompletados(
  userId: string,
): Promise<string[]> {
  const [{ runtimeEnv }, reads] = await Promise.all([
    import("@api/env"),
    import("@api/reads"),
  ]);
  return reads.completedExercises(runtimeEnv().DB, userId);
}

export async function readResultadosEjercicios(userId: string) {
  const [{ runtimeEnv }, reads] = await Promise.all([
    import("@api/env"),
    import("@api/reads"),
  ]);
  return reads.exerciseResults(runtimeEnv().DB, userId);
}
