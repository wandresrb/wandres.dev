import { asc, eq, inArray } from "drizzle-orm";
import {
  offering,
  route,
  routePrerequisite,
} from "../../db/neon/curriculum";
import type { AdminDb } from "./db";
import { FormError } from "./form";

type Edge = { routeId: string; requiresRouteId: string };

const tierOrder = [
  "junior",
  "mid",
  "senior",
  "staff",
  "principal",
  "distinguished",
] as const;
export type Tier = (typeof tierOrder)[number];

function requiresOf(edges: Edge[]) {
  const map = new Map<string, string[]>();
  for (const e of edges)
    map.set(e.routeId, [...(map.get(e.routeId) ?? []), e.requiresRouteId]);
  return map;
}

function requiredByOf(edges: Edge[]) {
  const map = new Map<string, string[]>();
  for (const e of edges)
    map.set(e.requiresRouteId, [
      ...(map.get(e.requiresRouteId) ?? []),
      e.routeId,
    ]);
  return map;
}

// Todo lo alcanzable desde `start` siguiendo `next`, sin incluir `start`.
function reach(start: string, next: Map<string, string[]>) {
  const seen = new Set<string>();
  const stack = [...(next.get(start) ?? [])];
  while (stack.length) {
    const id = stack.pop()!;
    if (seen.has(id)) continue;
    seen.add(id);
    stack.push(...(next.get(id) ?? []));
  }
  return seen;
}

// Nivel 1: no requiere nada. Nivel n: 1 + el mayor nivel de lo que requiere.
// El nivel no se guarda: sale de los requisitos.
export function levels(ids: string[], edges: Edge[]) {
  const requires = requiresOf(edges);
  const level = new Map<string, number>();
  const visiting = new Set<string>();
  const of = (id: string): number => {
    const known = level.get(id);
    if (known !== undefined) return known;
    if (visiting.has(id)) return 1; // ciclo: no debería existir, se corta aquí
    visiting.add(id);
    const value = 1 + Math.max(0, ...(requires.get(id) ?? []).map(of));
    visiting.delete(id);
    level.set(id, value);
    return value;
  };
  for (const id of ids) of(id);
  return level;
}

// Las rutas que dependen de `routeId`, directa o indirectamente. Ninguna de
// ellas puede ser requisito suyo: cerraría un ciclo.
export function dependentsOf(routeId: string, edges: Edge[]) {
  return reach(routeId, requiredByOf(edges));
}

export async function setRoutePrerequisites(
  db: AdminDb,
  routeId: string,
  requiredIds: string[],
) {
  const wanted = [...new Set(requiredIds)];
  if (wanted.includes(routeId)) throw new FormError("cycle");
  if (wanted.length) {
    const found = await db
      .select({ id: route.id })
      .from(route)
      .where(inArray(route.id, wanted));
    if (found.length !== wanted.length) throw new FormError("invalid");
  }
  const edges = await db.select().from(routePrerequisite);
  const dependents = dependentsOf(routeId, edges);
  if (wanted.some((id) => dependents.has(id))) throw new FormError("cycle");
  await db.transaction(async (tx) => {
    await tx
      .delete(routePrerequisite)
      .where(eq(routePrerequisite.routeId, routeId));
    if (wanted.length)
      await tx
        .insert(routePrerequisite)
        .values(wanted.map((requiresRouteId) => ({ routeId, requiresRouteId })));
  });
}

// Antes de borrar una ruta: falla si otra la requiere; si no, suelta sus requisitos.
export async function releasePrerequisites(db: AdminDb, routeId: string) {
  const [dependent] = await db
    .select({ id: routePrerequisite.routeId })
    .from(routePrerequisite)
    .where(eq(routePrerequisite.requiresRouteId, routeId))
    .limit(1);
  if (dependent) throw new FormError("required");
  await db
    .delete(routePrerequisite)
    .where(eq(routePrerequisite.routeId, routeId));
}

// La malla: cada ruta con su nivel, lo que requiere, quién la requiere y qué
// tramos cubre, agrupadas en columnas por nivel.
export async function curriculumGrid(db: AdminDb) {
  const [routes, edges, offerings] = await Promise.all([
    db
      .select({
        id: route.id,
        slug: route.slug,
        title: route.title,
        layer: route.layer,
        type: route.type,
        status: route.status,
        position: route.position,
      })
      .from(route)
      .orderBy(asc(route.position)),
    db.select().from(routePrerequisite),
    db
      .select({
        routeId: offering.routeId,
        kind: offering.kind,
        tier: offering.tier,
      })
      .from(offering),
  ]);
  const level = levels(
    routes.map((r) => r.id),
    edges,
  );
  const requires = requiresOf(edges);
  const requiredBy = requiredByOf(edges);
  const cards = routes.map((r) => {
    const own = offerings.filter((o) => o.routeId === r.id);
    return {
      ...r,
      level: level.get(r.id) ?? 1,
      requires: requires.get(r.id) ?? [],
      requiredBy: requiredBy.get(r.id) ?? [],
      // Cuántas rutas dependen de esta, directa o indirectamente.
      unlocks: reach(r.id, requiredBy).size,
      // Planeada: está en el pensum y todavía no tiene contenido.
      planned: r.status === "planned",
      tiers: tierOrder.filter((t) => own.some((o) => o.tier === t)),
      project: own.some((o) => o.kind === "project"),
    };
  });
  const max = Math.max(0, ...cards.map((c) => c.level));
  const columns = Array.from({ length: max }, (_, i) => ({
    level: i + 1,
    routes: cards.filter((c) => c.level === i + 1),
  }));
  return { routes: cards, columns };
}

type Card = Awaited<ReturnType<typeof curriculumGrid>>["routes"][number];

// Qué sigue, solo con lo que hay en la base:
// - ready: rutas planeadas cuyos requisitos ya no están planeados (o no tienen
//   requisitos); primero las que desbloquean más rutas.
// - waiting: rutas planeadas con algún requisito todavía planeado.
export function nextSteps(routes: Card[]) {
  const byId = new Map(routes.map((r) => [r.id, r]));
  const planned = routes.filter((r) => r.planned);
  const missingOf = (r: Card) =>
    r.requires
      .map((id) => byId.get(id))
      .filter((x): x is Card => !!x && x.planned);
  const ready = planned
    .filter((r) => missingOf(r).length === 0)
    .sort((a, b) => b.unlocks - a.unlocks || a.level - b.level);
  const waiting = planned
    .map((r) => ({ ...r, missing: missingOf(r) }))
    .filter((r) => r.missing.length > 0)
    .sort((a, b) => a.missing.length - b.missing.length || b.unlocks - a.unlocks);
  return {
    total: routes.length,
    withContent: routes.length - planned.length,
    ready,
    waiting,
  };
}
