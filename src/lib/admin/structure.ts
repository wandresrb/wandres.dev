import { and, asc, eq, sql } from "drizzle-orm";
import {
  lesson,
  module,
  offering,
  route,
  routePrerequisite,
  routeScope,
} from "../../db/neon/curriculum";
import { framework, node } from "../../db/neon/frameworks";
import type { AdminDb } from "./db";
import {
  dependentsOf,
  levels,
  releasePrerequisites,
  setRoutePrerequisites,
} from "./prerequisites";
import { FormError, type Fields } from "./form";

export const layers = {
  foundations: "Matemática",
  theory: "Teoría",
  machine: "Máquina",
  languages: "Lenguajes",
  systems: "Sistemas",
  engineering: "Ingeniería",
  security: "Seguridad",
  intelligence: "Inteligencia artificial",
  product: "Producto",
  craft: "Oficio",
} as const;
export const routeTypes = {
  core: "Núcleo",
  specialty: "Especialidad",
  tool: "Herramienta",
} as const;
export const origins = {
  academic: "Académico",
  industry: "Industria",
} as const;
export const offeringKinds = { course: "Curso", project: "Proyecto" } as const;
export const tiers = {
  junior: "Junior",
  mid: "Mid",
  senior: "Senior",
  staff: "Staff",
  principal: "Principal",
  distinguished: "Distinguido",
} as const;
export const statuses = {
  draft: "Borrador",
  published: "Publicado",
  archived: "Archivado",
} as const;
// Una ruta además puede estar planeada: en el pensum, sin contenido todavía.
export const routeStatuses = { planned: "Planeada", ...statuses } as const;

const keys = <T extends object>(o: T) => Object.keys(o) as (keyof T & string)[];

type Sortable = "route" | "offering" | "module" | "lesson";
const parentColumn: Record<Sortable, string | null> = {
  route: "type",
  offering: "route_id",
  module: "offering_id",
  lesson: "module_id",
};

async function nextPosition(
  db: AdminDb,
  table: Sortable,
  parentId: string | null,
) {
  const parent = parentColumn[table];
  const where =
    parent && parentId ? sql` where ${sql.raw(parent)} = ${parentId}` : sql``;
  const [row] = await db.execute<{ next: number }>(
    sql`select coalesce(max(position), -1)::int + 1 as next from ${sql.raw(`curriculum.${table}`)}${where}`,
  );
  return row?.next ?? 0;
}

async function move(
  db: AdminDb,
  table: Sortable,
  id: string,
  direction: "up" | "down",
) {
  const parent = parentColumn[table];
  const name = sql.raw(`curriculum.${table}`);
  await db.transaction(async (tx) => {
    const [item] = await tx.execute<{
      position: number;
      parent: string | null;
    }>(
      sql`select position, ${parent ? sql.raw(parent) : sql`null`} as parent from ${name} where id = ${id} for update`,
    );
    if (!item) throw new FormError("invalid");
    const sameParent = parent
      ? sql` and ${sql.raw(parent)} = ${item.parent}`
      : sql``;
    const [neighbor] = await tx.execute<{ id: string; position: number }>(
      direction === "up"
        ? sql`select id, position from ${name} where position < ${item.position}${sameParent} order by position desc limit 1 for update`
        : sql`select id, position from ${name} where position > ${item.position}${sameParent} order by position asc limit 1 for update`,
    );
    if (!neighbor) return;
    await tx.execute(
      sql`update ${name} set position = -1 - ${item.position} where id = ${id}`,
    );
    await tx.execute(
      sql`update ${name} set position = ${item.position} where id = ${neighbor.id}`,
    );
    await tx.execute(
      sql`update ${name} set position = ${neighbor.position} where id = ${id}`,
    );
  });
}

// Un curso es un tramo y lleva su tier; el proyecto de la ruta no lleva.
function offeringTier(fields: Fields) {
  const kind = fields.oneOf("kind", keys(offeringKinds));
  const tier = fields.optionalOneOf("tier", keys(tiers));
  if ((kind === "course") !== (tier !== null)) throw new FormError("invalid");
  return { kind, tier };
}

const direction = (fields: Fields) => fields.oneOf("direction", ["up", "down"]);

export async function updateRoutes(
  db: AdminDb,
  fields: Fields,
  intent: string,
) {
  switch (intent) {
    case "create": {
      const slug = fields.slug("slug");
      const type = fields.oneOf("type", keys(routeTypes));
      const id = crypto.randomUUID();
      const values = {
        id,
        slug,
        title: fields.text("title"),
        layer: fields.oneOf("layer", keys(layers)),
        type,
        status: "planned" as const,
        origin: fields.oneOf("origin", keys(origins)),
        outcome: fields.text("outcome"),
        position: await nextPosition(db, "route", type),
        contentPath: null,
      };
      const requires = fields.all("requires");
      const areas = fields.all("area");
      await db.transaction(async (tx) => {
        await tx.insert(route).values(values);
        if (requires.length) await setRoutePrerequisites(tx, id, requires);
        if (areas.length) await setRouteAreas(tx, id, areas);
      });
      // "Crear otra": vuelve a la malla con el modal abierto.
      return fields.optional("more")
        ? "/admin/curriculum?nueva"
        : `/admin/curriculum/${slug}`;
    }
    case "move":
      await move(db, "route", fields.text("id"), direction(fields));
      return;
    default:
      throw new FormError("invalid");
  }
}

// Un área se nombra "marco:código", p. ej. "cs2023:FPL" o "swebok-v4.0a:CON".
export const areaKey = (frameworkId: string, code: string) =>
  `${frameworkId}:${code}`;

export async function listKnowledgeAreas(db: AdminDb) {
  const [frameworks, areas] = await Promise.all([
    db.select().from(framework).orderBy(asc(framework.id)),
    db
      .select({
        frameworkId: node.frameworkId,
        code: node.code,
        name: sql<string>`coalesce(${node.titleEs}, ${node.title})`,
      })
      .from(node)
      .where(eq(node.kind, "area"))
      .orderBy(asc(node.code)),
  ]);
  return frameworks.map((f) => ({
    id: f.id,
    name: f.name,
    publisher: f.publisher,
    version: f.version,
    areas: areas
      .filter((a) => a.frameworkId === f.id)
      .map((a) => ({ code: a.code, name: a.name })),
  }));
}

// Cada marco con sus áreas y, por área, las rutas que la cubren.
export async function frameworkOverview(db: AdminDb) {
  const [frameworks, uses] = await Promise.all([
    listKnowledgeAreas(db),
    db
      .select({
        frameworkId: routeScope.frameworkId,
        code: routeScope.nodeCode,
        slug: route.slug,
        title: route.title,
      })
      .from(routeScope)
      .innerJoin(route, eq(route.id, routeScope.routeId))
      .orderBy(asc(route.type), asc(route.position)),
  ]);
  return frameworks.map((f) => {
    const areas = f.areas.map((a) => ({
      ...a,
      routes: uses
        .filter((u) => u.frameworkId === f.id && u.code === a.code)
        .map((u) => ({ slug: u.slug, title: u.title })),
    }));
    const mapped = new Set(areas.flatMap((a) => a.routes.map((r) => r.slug)));
    return { ...f, areas, routes: mapped.size };
  });
}

async function routeAreas(db: AdminDb, routeId: string) {
  const rows = await db
    .select({ frameworkId: routeScope.frameworkId, code: routeScope.nodeCode })
    .from(routeScope)
    .where(eq(routeScope.routeId, routeId))
    .orderBy(asc(routeScope.frameworkId), asc(routeScope.nodeCode));
  return rows.map((r) => areaKey(r.frameworkId, r.code));
}

// Reemplaza el alcance planeado de la ruta (sus áreas) por el dado; cada
// área debe existir en el catálogo.
export async function setRouteAreas(
  db: AdminDb,
  routeId: string,
  keys: string[],
) {
  const catalog = new Set(
    (
      await db
        .select({ frameworkId: node.frameworkId, code: node.code })
        .from(node)
        .where(eq(node.kind, "area"))
    ).map((a) => areaKey(a.frameworkId, a.code)),
  );
  const chosen = [...new Set(keys)];
  if (chosen.some((k) => !catalog.has(k))) throw new FormError("invalid");
  await db.transaction(async (tx) => {
    await tx.delete(routeScope).where(eq(routeScope.routeId, routeId));
    if (chosen.length)
      await tx.insert(routeScope).values(
        chosen.map((k) => {
          const [frameworkId, nodeCode] = k.split(":") as [string, string];
          return { routeId, frameworkId, nodeCode };
        }),
      );
  });
}

export async function readRoute(db: AdminDb, slug: string) {
  const [row] = await db.select().from(route).where(eq(route.slug, slug));
  if (!row) return null;
  const offerings = await db
    .select({
      id: offering.id,
      slug: offering.slug,
      title: offering.title,
      kind: offering.kind,
      tier: offering.tier,
      status: offering.status,
      modules: sql<number>`(select count(*)::int from curriculum.module m where m.offering_id = "offering"."id")`,
    })
    .from(offering)
    .where(eq(offering.routeId, row.id))
    .orderBy(asc(offering.position));
  const [all, edges] = await Promise.all([
    db
      .select({ id: route.id, slug: route.slug, title: route.title, type: route.type })
      .from(route)
      .orderBy(asc(route.position)),
    db.select().from(routePrerequisite),
  ]);
  const level = levels(
    all.map((r) => r.id),
    edges,
  );
  const dependents = dependentsOf(row.id, edges);
  const withLevel = (r: (typeof all)[number]) => ({
    ...r,
    level: level.get(r.id) ?? 1,
  });
  return {
    route: row,
    offerings,
    areas: await routeAreas(db, row.id),
    level: level.get(row.id) ?? 1,
    requires: all
      .filter((r) => edges.some((e) => e.routeId === row.id && e.requiresRouteId === r.id))
      .map(withLevel),
    requiredBy: all
      .filter((r) => edges.some((e) => e.requiresRouteId === row.id && e.routeId === r.id))
      .map(withLevel),
    // Candidatas a requisito: todas menos ella misma; las que dependen de ella cerrarían un ciclo.
    candidates: all
      .filter((r) => r.id !== row.id)
      .map((r) => ({ ...withLevel(r), blocked: dependents.has(r.id) }))
      .sort((a, b) => a.level - b.level),
  };
}

export async function updateRoute(
  db: AdminDb,
  current: { id: string; slug: string; type: keyof typeof routeTypes },
  fields: Fields,
  intent: string,
): Promise<string | void> {
  switch (intent) {
    case "update": {
      const slug = fields.slug("slug");
      const type = fields.oneOf("type", keys(routeTypes));
      await db
        .update(route)
        .set({
          slug,
          title: fields.text("title"),
          layer: fields.oneOf("layer", keys(layers)),
          type,
          status: fields.oneOf("status", keys(routeStatuses)),
          ...(type === current.type
            ? {}
            : { position: await nextPosition(db, "route", type) }),
        })
        .where(eq(route.id, current.id));
      return `/admin/curriculum/${slug}`;
    }
    case "delete":
      // Las áreas describen la ruta, no son contenido: se van con ella.
      await db.transaction(async (tx) => {
        await releasePrerequisites(tx, current.id);
        await tx.delete(routeScope).where(eq(routeScope.routeId, current.id));
        await tx.delete(route).where(eq(route.id, current.id));
      });
      return "/admin/curriculum";
    case "set-prerequisites":
      await setRoutePrerequisites(db, current.id, fields.all("requires"));
      return;
    case "set-areas":
      await setRouteAreas(db, current.id, fields.all("area"));
      return;
    case "create-offering": {
      const slug = fields.slug("slug");
      await db.insert(offering).values({
        id: crypto.randomUUID(),
        routeId: current.id,
        ...offeringTier(fields),
        slug,
        title: fields.text("title"),
        status: "draft",
        position: await nextPosition(db, "offering", current.id),
        contentPath: null,
        currentVersionId: null,
      });
      return `/admin/curriculum/${current.slug}/${slug}`;
    }
    case "move-offering": {
      const [row] = await db
        .select({ id: offering.id })
        .from(offering)
        .where(
          and(
            eq(offering.id, fields.text("id")),
            eq(offering.routeId, current.id),
          ),
        );
      if (!row) throw new FormError("invalid");
      await move(db, "offering", row.id, direction(fields));
      return;
    }
    default:
      throw new FormError("invalid");
  }
}

export async function readOffering(
  db: AdminDb,
  routeSlug: string,
  offeringSlug: string,
) {
  const [row] = await db
    .select({ route, offering })
    .from(offering)
    .innerJoin(route, eq(route.id, offering.routeId))
    .where(and(eq(route.slug, routeSlug), eq(offering.slug, offeringSlug)));
  if (!row) return null;
  const [modules, lessons] = await Promise.all([
    db
      .select()
      .from(module)
      .where(eq(module.offeringId, row.offering.id))
      .orderBy(asc(module.position)),
    db
      .select({
        id: lesson.id,
        moduleId: lesson.moduleId,
        slug: lesson.slug,
        title: lesson.title,
      })
      .from(lesson)
      .innerJoin(module, eq(module.id, lesson.moduleId))
      .where(eq(module.offeringId, row.offering.id))
      .orderBy(asc(lesson.position)),
  ]);
  return {
    route: row.route,
    offering: row.offering,
    modules: modules.map((m) => ({
      ...m,
      lessons: lessons.filter((l) => l.moduleId === m.id),
    })),
  };
}

export async function updateOffering(
  db: AdminDb,
  current: { id: string; slug: string; routeSlug: string },
  fields: Fields,
  intent: string,
): Promise<string | void> {
  const inOffering = (moduleId: string) =>
    and(eq(module.id, moduleId), eq(module.offeringId, current.id));
  const ownedModule = async (moduleId: string) => {
    const [row] = await db
      .select({ id: module.id })
      .from(module)
      .where(inOffering(moduleId));
    if (!row) throw new FormError("invalid");
    return row.id;
  };
  const ownedLesson = async (lessonId: string) => {
    const [row] = await db
      .select({ id: lesson.id })
      .from(lesson)
      .innerJoin(module, eq(module.id, lesson.moduleId))
      .where(and(eq(lesson.id, lessonId), eq(module.offeringId, current.id)));
    if (!row) throw new FormError("invalid");
    return row.id;
  };
  switch (intent) {
    case "update": {
      const slug = fields.slug("slug");
      await db
        .update(offering)
        .set({
          slug,
          title: fields.text("title"),
          ...offeringTier(fields),
          status: fields.oneOf("status", keys(statuses)),
        })
        .where(eq(offering.id, current.id));
      return `/admin/curriculum/${current.routeSlug}/${slug}`;
    }
    case "delete":
      await db.delete(offering).where(eq(offering.id, current.id));
      return `/admin/curriculum/${current.routeSlug}`;
    case "create-module":
      await db.insert(module).values({
        id: crypto.randomUUID(),
        offeringId: current.id,
        slug: fields.slug("slug"),
        title: fields.text("title"),
        position: await nextPosition(db, "module", current.id),
      });
      return;
    case "update-module":
      await db
        .update(module)
        .set({ slug: fields.slug("slug"), title: fields.text("title") })
        .where(inOffering(fields.text("id")));
      return;
    case "move-module":
      await move(
        db,
        "module",
        await ownedModule(fields.text("id")),
        direction(fields),
      );
      return;
    case "delete-module":
      await db.delete(module).where(inOffering(fields.text("id")));
      return;
    case "create-lesson": {
      const moduleId = await ownedModule(fields.text("module_id"));
      await db.insert(lesson).values({
        id: crypto.randomUUID(),
        moduleId,
        slug: fields.slug("slug"),
        title: fields.text("title"),
        position: await nextPosition(db, "lesson", moduleId),
      });
      return;
    }
    case "update-lesson":
      await db
        .update(lesson)
        .set({ slug: fields.slug("slug"), title: fields.text("title") })
        .where(eq(lesson.id, await ownedLesson(fields.text("id"))));
      return;
    case "move-lesson":
      await move(
        db,
        "lesson",
        await ownedLesson(fields.text("id")),
        direction(fields),
      );
      return;
    case "delete-lesson":
      await db
        .delete(lesson)
        .where(eq(lesson.id, await ownedLesson(fields.text("id"))));
      return;
    default:
      throw new FormError("invalid");
  }
}

export async function structureCounts(db: AdminDb) {
  const [row] = await db.execute<{
    routes: number;
    offerings: number;
    modules: number;
    lessons: number;
  }>(
    sql`select (select count(*)::int from curriculum.route) as routes, (select count(*)::int from curriculum.offering) as offerings, (select count(*)::int from curriculum.module) as modules, (select count(*)::int from curriculum.lesson) as lessons`,
  );
  return row ?? { routes: 0, offerings: 0, modules: 0, lessons: 0 };
}

export async function structureTree(db: AdminDb) {
  const [routes, edges, areas, offerings, modules, lessons] = await Promise.all([
    db.select().from(route).orderBy(asc(route.type), asc(route.position)),
    db.select().from(routePrerequisite),
    db
      .select()
      .from(routeScope)
      .orderBy(asc(routeScope.frameworkId), asc(routeScope.nodeCode)),
    db.select().from(offering).orderBy(asc(offering.position)),
    db.select().from(module).orderBy(asc(module.position)),
    db.select().from(lesson).orderBy(asc(lesson.position)),
  ]);
  const level = levels(
    routes.map((r) => r.id),
    edges,
  );
  const slugOf = new Map(routes.map((r) => [r.id, r.slug]));
  return routes.map((r) => ({
    slug: r.slug,
    title: r.title,
    layer: r.layer,
    type: r.type,
    status: r.status,
    level: level.get(r.id) ?? 1,
    requires: edges
      .filter((e) => e.routeId === r.id)
      .map((e) => slugOf.get(e.requiresRouteId)),
    areas: areas
      .filter((a) => a.routeId === r.id)
      .map((a) => areaKey(a.frameworkId, a.nodeCode)),
    offerings: offerings
      .filter((o) => o.routeId === r.id)
      .map((o) => ({
        slug: o.slug,
        title: o.title,
        kind: o.kind,
        tier: o.tier,
        status: o.status,
        modules: modules
          .filter((m) => m.offeringId === o.id)
          .map((m) => ({
            slug: m.slug,
            title: m.title,
            lessons: lessons
              .filter((l) => l.moduleId === m.id)
              .map((l) => ({ slug: l.slug, title: l.title })),
          })),
      })),
  }));
}
