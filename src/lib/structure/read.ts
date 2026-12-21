import { asc, eq, inArray } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import {
  lesson,
  lessonBlock,
  module,
  offering,
  route,
} from "../../db/neon/curriculum";

const LOCAL_DATABASE_URL = "postgres://wandres:wandres@127.0.0.1:5432/wandres";

function databaseUrl(): string {
  return process.env.DATABASE_URL || LOCAL_DATABASE_URL;
}

export async function readStructure() {
  const client = postgres(databaseUrl(), { max: 1 });
  const db = drizzle(client);
  try {
    const routes = await db
      .select()
      .from(route)
      .where(eq(route.status, "published"))
      .orderBy(asc(route.position));
    const offerings = routes.length
      ? await db
          .select()
          .from(offering)
          .where(
            inArray(
              offering.routeId,
              routes.map((r) => r.id),
            ),
          )
          .orderBy(asc(offering.position))
      : [];
    const published = offerings.filter((o) => o.status === "published");
    const modules = published.length
      ? await db
          .select()
          .from(module)
          .where(
            inArray(
              module.offeringId,
              published.map((o) => o.id),
            ),
          )
          .orderBy(asc(module.position))
      : [];
    const lessons = modules.length
      ? await db
          .select()
          .from(lesson)
          .where(
            inArray(
              lesson.moduleId,
              modules.map((m) => m.id),
            ),
          )
          .orderBy(asc(lesson.position))
      : [];
    const blocks = lessons.length
      ? await db
          .select()
          .from(lessonBlock)
          .where(
            inArray(
              lessonBlock.lessonId,
              lessons.map((l) => l.id),
            ),
          )
          .orderBy(asc(lessonBlock.lessonId), asc(lessonBlock.position))
      : [];
    return { routes, offerings: published, modules, lessons, blocks };
  } finally {
    await client.end();
  }
}

export type StructureRows = Awaited<ReturnType<typeof readStructure>>;
