import { and, asc, eq, inArray, sql } from "drizzle-orm";
import type { AnyPgColumn } from "drizzle-orm/pg-core";
import { route, routeScope } from "../../db/neon/curriculum";
import {
  competencyArea,
  competencyAreaMember,
  disposition,
  framework,
  learningOutcome,
  node,
  nodeSeeAlso,
  topicGroupMember,
  unitHours,
} from "../../db/neon/frameworks";
import type { AdminDb } from "./db";

export type Tier = "cs_core" | "ka_core" | "non_core";
export type Skill = "explain" | "apply" | "evaluate" | "develop";

export const tierLabels: Record<Tier, string> = {
  cs_core: "CS Core",
  ka_core: "KA Core",
  non_core: "Non-core",
};

export const skillLabels: Record<Skill, string> = {
  explain: "Explicar",
  apply: "Aplicar",
  evaluate: "Evaluar",
  develop: "Construir",
};

export interface TopicNode {
  code: string;
  // Numeración visible dentro de la unidad o del área: "1", "1.a", "2.1.3".
  label: string;
  // En español cuando hay traducción; el oficial en inglés siempre en titleEn.
  title: string;
  titleEn: string;
  tier: Tier | null;
  skills: Skill[];
  seeAlso: string[];
  children: TopicNode[];
}

export interface UnitHours {
  tier: Tier;
  hours: number;
  sharedWith: string | null;
  countedHere: boolean;
}

export interface Unit {
  code: string;
  title: string;
  titleEn: string;
  hours: UnitHours[];
  seeAlso: string[];
  topics: TopicNode[];
  outcomes: { number: number; tier: Tier | null; text: string; textEn: string }[];
}

// Horas por nivel que el área cuenta como propias (las compartidas que se
// cuentan en otra área no suman aquí).
function hoursByTier(rows: { tier: Tier; hours: string; countedHere: boolean }[]) {
  const total: Record<Tier, number> = { cs_core: 0, ka_core: 0, non_core: 0 };
  for (const r of rows) if (r.countedHere) total[r.tier] += Number(r.hours);
  return total;
}

// Todo lo de un área: sus unidades (CS2023) o directamente sus temas
// (SWEBOK), con horas, habilidades, resultados y referencias cruzadas.
export async function frameworkArea(db: AdminDb, frameworkId: string, areaCode: string) {
  const [fw] = await db.select().from(framework).where(eq(framework.id, frameworkId));
  if (!fw) return null;
  const [area] = await db
    .select()
    .from(node)
    .where(and(eq(node.frameworkId, frameworkId), eq(node.code, areaCode), eq(node.kind, "area")));
  if (!area) return null;

  const tree = await db.execute<{
    code: string;
    parent_code: string;
    kind: "unit" | "topic";
    title: string;
    title_es: string | null;
    tier: Tier | null;
    position: number;
  }>(sql`
    with recursive tree as (
      select code, parent_code, kind, title, title_es, tier, position
      from ${node}
      where framework_id = ${frameworkId} and parent_code = ${areaCode}
      union all
      select n.code, n.parent_code, n.kind, n.title, n.title_es, n.tier, n.position
      from ${node} n join tree t on n.parent_code = t.code
      where n.framework_id = ${frameworkId}
    )
    select * from tree order by position, code`);
  const nodes = [...tree];
  const unitCodes = nodes.filter((n) => n.kind === "unit").map((n) => n.code);
  const codes = nodes.map((n) => n.code);
  const fwNode = (col: AnyPgColumn, list: string[]) =>
    list.length ? inArray(col, list) : sql`false`;

  const [hours, skills, outcomes, seeAlso, dispositions, competency, routes] = await Promise.all([
    db
      .select()
      .from(unitHours)
      .where(and(eq(unitHours.frameworkId, frameworkId), fwNode(unitHours.unitCode, unitCodes)))
      .orderBy(asc(unitHours.unitCode), asc(unitHours.position)),
    db
      .select({ topic: topicGroupMember.topicCode, skill: topicGroupMember.skill })
      .from(topicGroupMember)
      .where(
        and(
          eq(topicGroupMember.frameworkId, frameworkId),
          fwNode(topicGroupMember.unitCode, unitCodes),
        ),
      ),
    db
      .select()
      .from(learningOutcome)
      .where(
        and(eq(learningOutcome.frameworkId, frameworkId), fwNode(learningOutcome.unitCode, unitCodes)),
      )
      .orderBy(asc(learningOutcome.number)),
    db
      .select({ from: nodeSeeAlso.fromCode, to: nodeSeeAlso.toCode })
      .from(nodeSeeAlso)
      .where(and(eq(nodeSeeAlso.frameworkId, frameworkId), fwNode(nodeSeeAlso.fromCode, codes)))
      .orderBy(asc(nodeSeeAlso.toCode)),
    db
      .select({
        name: disposition.name,
        nameEs: disposition.nameEs,
        justification: disposition.justification,
        justificationEs: disposition.justificationEs,
      })
      .from(disposition)
      .where(and(eq(disposition.frameworkId, frameworkId), eq(disposition.areaCode, areaCode))),
    db
      .select({ name: competencyArea.name })
      .from(competencyAreaMember)
      .innerJoin(
        competencyArea,
        and(
          eq(competencyArea.frameworkId, competencyAreaMember.frameworkId),
          eq(competencyArea.id, competencyAreaMember.competencyAreaId),
        ),
      )
      .where(
        and(
          eq(competencyAreaMember.frameworkId, frameworkId),
          eq(competencyAreaMember.areaCode, areaCode),
        ),
      ),
    db
      .select({ slug: route.slug, title: route.title })
      .from(routeScope)
      .innerJoin(route, eq(route.id, routeScope.routeId))
      .where(and(eq(routeScope.frameworkId, frameworkId), eq(routeScope.nodeCode, areaCode)))
      .orderBy(asc(route.type), asc(route.position)),
  ]);

  const seeAlsoOf = (code: string) => seeAlso.filter((s) => s.from === code).map((s) => s.to);
  const label = (code: string) => code.slice(code.indexOf(":") + 1);
  const topicsUnder = (parent: string): TopicNode[] =>
    nodes
      .filter((n) => n.kind === "topic" && n.parent_code === parent)
      .map((n) => ({
        code: n.code,
        label: label(n.code),
        title: n.title_es ?? n.title,
        titleEn: n.title,
        tier: n.tier,
        skills: [...new Set(skills.filter((s) => s.topic === n.code).map((s) => s.skill))],
        seeAlso: seeAlsoOf(n.code),
        children: topicsUnder(n.code),
      }));

  const units: Unit[] = nodes
    .filter((n) => n.kind === "unit")
    .map((u) => ({
      code: u.code,
      title: u.title_es ?? u.title,
      titleEn: u.title,
      hours: hours
        .filter((h) => h.unitCode === u.code)
        .map((h) => ({
          tier: h.tier,
          hours: Number(h.hours),
          sharedWith: h.sharedWith,
          countedHere: h.countedHere,
        })),
      seeAlso: seeAlsoOf(u.code),
      topics: topicsUnder(u.code),
      outcomes: outcomes
        .filter((o) => o.unitCode === u.code)
        .map((o) => ({ number: o.number, tier: o.tier, text: o.textEs ?? o.text, textEn: o.text })),
    }));

  return {
    framework: { id: fw.id, name: fw.name, version: fw.version },
    area: { code: area.code, title: area.title, titleEs: area.titleEs },
    competency: competency.map((c) => c.name),
    hours: hoursByTier(hours),
    routes,
    dispositions: dispositions.map((d) => ({
      name: d.nameEs ?? d.name,
      nameEn: d.name,
      justification: d.justificationEs ?? d.justification,
      justificationEn: d.justification,
    })),
    units,
    // En SWEBOK los temas cuelgan directamente del área.
    topics: topicsUnder(areaCode),
  };
}

export interface PensumUnit {
  code: string;
  area: string;
  title: string;
  titleEn: string;
  // Por nivel: horas que el área cuenta como propias y cuántos temas tiene.
  tiers: Partial<Record<Tier, { hours: number; topics: number }>>;
  // Unidades con las que se cruza ("ver también" de la unidad o de sus temas).
  related: string[];
  // Coincidencias de la búsqueda en la unidad y todo lo que cuelga de ella.
  matches: number;
}

// Tema de primer nivel de un área (SWEBOK): la "materia" de su malla.
export interface PensumTopic {
  code: string;
  label: string;
  title: string;
  titleEn: string;
  // Temas que cuelgan de él, a cualquier profundidad.
  below: number;
  matches: number;
}

export interface PensumArea {
  code: string;
  name: string;
  nameEn: string;
  competency: string | null;
  // Horas que el área cuenta como propias, por nivel.
  hours: Record<Tier, number>;
  // Temas del área, a cualquier profundidad.
  below: number;
  topics: PensumTopic[];
  units: PensumUnit[];
  matches: number;
}

// Sin tildes ni mayúsculas: "introducción" encuentra "Introduccion".
const fold = (text: string) =>
  text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

// Un marco entero visto como malla: áreas con sus unidades (CS2023) o sus
// temas de primer nivel (SWEBOK), con lo que cuelga de cada uno contado, y
// dónde cae la búsqueda. No agrega datos: solo los reúne.
export async function frameworkPensum(db: AdminDb, frameworkId: string, query = "") {
  const [nodes, hours, seeAlso, members, groups] = await Promise.all([
    db
      .select({
        code: node.code,
        parentCode: node.parentCode,
        kind: node.kind,
        title: node.title,
        titleEs: node.titleEs,
        tier: node.tier,
      })
      .from(node)
      .where(eq(node.frameworkId, frameworkId))
      .orderBy(asc(node.position), asc(node.code)),
    db
      .select({
        unitCode: unitHours.unitCode,
        tier: unitHours.tier,
        hours: unitHours.hours,
        countedHere: unitHours.countedHere,
      })
      .from(unitHours)
      .where(eq(unitHours.frameworkId, frameworkId)),
    db
      .select({ from: nodeSeeAlso.fromCode, to: nodeSeeAlso.toCode })
      .from(nodeSeeAlso)
      .where(eq(nodeSeeAlso.frameworkId, frameworkId)),
    db
      .select({ area: competencyAreaMember.areaCode, competency: competencyAreaMember.competencyAreaId })
      .from(competencyAreaMember)
      .where(eq(competencyAreaMember.frameworkId, frameworkId)),
    db
      .select({ id: competencyArea.id, name: competencyArea.name })
      .from(competencyArea)
      .where(eq(competencyArea.frameworkId, frameworkId))
      .orderBy(asc(competencyArea.id)),
  ]);

  const byCode = new Map(nodes.map((n) => [n.code, n]));
  // Sube por los padres hasta encontrar el nodo del tipo pedido.
  const ancestor = (code: string, kind: "unit" | "area") => {
    let n = byCode.get(code);
    while (n && n.kind !== kind) n = n.parentCode ? byCode.get(n.parentCode) : undefined;
    return n?.code;
  };
  // Suma uno a cada antepasado del nodo (y al nodo mismo, si se pide).
  const countUp = (counter: Map<string, number>, code: string, self: boolean) => {
    let n = self ? byCode.get(code) : byCode.get(byCode.get(code)?.parentCode ?? "");
    while (n) {
      counter.set(n.code, (counter.get(n.code) ?? 0) + 1);
      n = n.parentCode ? byCode.get(n.parentCode) : undefined;
    }
  };

  const below = new Map<string, number>();
  for (const n of nodes) if (n.kind === "topic") countUp(below, n.code, false);

  const terms = fold(query.trim()).split(/\s+/).filter((t) => t.length > 1);
  const matched = new Set<string>();
  const matches = new Map<string, number>();
  if (terms.length)
    for (const n of nodes) {
      const text = fold(`${n.titleEs ?? ""} ${n.title}`);
      if (!terms.every((t) => text.includes(t))) continue;
      matched.add(n.code);
      countUp(matches, n.code, true);
    }

  const units = new Map<string, PensumUnit>();
  for (const n of nodes)
    if (n.kind === "unit")
      units.set(n.code, {
        code: n.code,
        area: n.parentCode!,
        title: n.titleEs ?? n.title,
        titleEn: n.title,
        tiers: {},
        related: [],
        matches: matches.get(n.code) ?? 0,
      });
  for (const n of nodes) {
    if (n.kind !== "topic" || !n.tier) continue;
    const unit = units.get(ancestor(n.code, "unit") ?? "");
    if (!unit) continue;
    const slot = (unit.tiers[n.tier] ??= { hours: 0, topics: 0 });
    slot.topics += 1;
  }
  for (const h of hours) {
    const unit = units.get(h.unitCode);
    if (!unit || !h.countedHere) continue;
    const slot = (unit.tiers[h.tier] ??= { hours: 0, topics: 0 });
    slot.hours += Number(h.hours);
  }
  for (const s of seeAlso) {
    const from = ancestor(s.from, "unit");
    const to = ancestor(s.to, "unit");
    if (!from || !to || from === to) continue;
    for (const [a, b] of [[from, to], [to, from]] as const) {
      const u = units.get(a);
      if (u && !u.related.includes(b)) u.related.push(b);
    }
  }

  const competency = new Map(members.map((m) => [m.area, m.competency]));
  const label = (code: string) => code.slice(code.indexOf(":") + 1);
  const areas: PensumArea[] = nodes
    .filter((n) => n.kind === "area")
    .map((a) => {
      const areaUnits = [...units.values()].filter((u) => u.area === a.code);
      const areaHours: Record<Tier, number> = { cs_core: 0, ka_core: 0, non_core: 0 };
      for (const u of areaUnits)
        for (const t of Object.keys(u.tiers) as Tier[]) areaHours[t] += u.tiers[t]!.hours;
      return {
        code: a.code,
        name: a.titleEs ?? a.title,
        nameEn: a.title,
        competency: competency.get(a.code) ?? null,
        hours: areaHours,
        below: below.get(a.code) ?? 0,
        topics: nodes
          .filter((n) => n.kind === "topic" && n.parentCode === a.code)
          .map((t) => ({
            code: t.code,
            label: label(t.code),
            title: t.titleEs ?? t.title,
            titleEn: t.title,
            below: below.get(t.code) ?? 0,
            matches: matches.get(t.code) ?? 0,
          })),
        units: areaUnits,
        matches: matches.get(a.code) ?? 0,
      };
    });

  const totals: Record<Tier, number> = { cs_core: 0, ka_core: 0, non_core: 0 };
  for (const a of areas) for (const t of Object.keys(totals) as Tier[]) totals[t] += a.hours[t];
  return { areas, totals, groups, matched, searched: terms.length > 0 };
}

// Deja solo los temas de un nivel, y los que tienen debajo alguno de ese nivel.
export function topicsOfTier(topics: TopicNode[], tier: Tier): TopicNode[] {
  return topics.flatMap((t) => {
    const children = topicsOfTier(t.children, tier);
    return t.tier === tier || children.length ? [{ ...t, children }] : [];
  });
}
