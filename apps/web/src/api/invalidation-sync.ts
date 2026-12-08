import type { Database } from "./env";
import type { ExerciseContent } from "./exercise-content";
import {
  readInvalidated,
  recomputeTrio,
  trios,
  type TrioOptions,
} from "./mastery-store";

const BATCH = 50;

export async function syncInvalidations(
  db: Database,
  content: Pick<ExerciseContent, "invalidations">,
  options: Omit<TrioOptions, "invalidated"> & { batchSize?: number } = {},
) {
  const known = await readInvalidated(db);
  const fresh = (await content.invalidations()).filter(
    (item) => !known.has(item.versionHash),
  );
  const size = options.batchSize ?? BATCH;
  let recalculated = 0;
  for (const item of fresh) {
    const invalidated = new Map(known).set(
      item.versionHash,
      item.invalidatedAt,
    );
    const affected = await trios(db, { versionHash: item.versionHash });
    for (let i = 0; i < affected.length; i += size) {
      const statements = [];
      for (const trio of affected.slice(i, i + size))
        statements.push(
          ...(await recomputeTrio(db, trio.userId, trio.conceptId, trio.level, {
            ...options,
            invalidated,
          })),
        );
      await db.batch(statements);
    }
    await db
      .prepare(
        "INSERT OR IGNORE INTO invalidated_version(version_hash,invalidated_at,reason) VALUES(?,?,?)",
      )
      .bind(item.versionHash, item.invalidatedAt, item.reason)
      .run();
    known.set(item.versionHash, item.invalidatedAt);
    recalculated += affected.length;
  }
  return { added: fresh.length, recalculated };
}
