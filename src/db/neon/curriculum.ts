import { sql } from "drizzle-orm";
import {
  type AnyPgColumn,
  boolean,
  check,
  foreignKey,
  index,
  integer,
  numeric,
  pgSchema,
  primaryKey,
  smallint,
  text,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { concept, conceptLevel } from "./concepts";
import { node, skill } from "./frameworks";
import { activity, offeringVersion } from "./publishing";

export const curriculumSchema = pgSchema("curriculum");

// Estado de una ruta del pensum. planned: está en el pensum y aún no tiene
// contenido; draft: tiene contenido que no se publica.
export const routeStatus = curriculumSchema.enum("route_status", [
  "planned",
  "draft",
  "published",
  "archived",
]);

export const publishStatus = curriculumSchema.enum("publish_status", [
  "draft",
  "published",
  "archived",
]);

export const layer = curriculumSchema.enum("layer", [
  "foundations",
  "theory",
  "machine",
  "languages",
  "systems",
  "engineering",
  "security",
  "intelligence",
  "product",
  "craft",
]);

export const routeType = curriculumSchema.enum("route_type", [
  "core",
  "specialty",
  "tool",
]);

export const origin = curriculumSchema.enum("origin", ["academic", "industry"]);

export const grade = curriculumSchema.enum("grade", [
  "apply",
  "choose",
  "define",
  "propose",
]);

export const offeringKind = curriculumSchema.enum("offering_kind", [
  "course",
  "project",
]);

export const tier = curriculumSchema.enum("tier", [
  "junior",
  "mid",
  "senior",
  "staff",
  "principal",
  "distinguished",
]);

export const revisitKind = curriculumSchema.enum("revisit_kind", [
  "returns_to",
  "picks_up",
]);

export const conceptRole = curriculumSchema.enum("concept_role", [
  "introduce",
  "deepen",
  "review",
]);

export const blockKind = curriculumSchema.enum("block_kind", [
  "prose",
  "code",
  "figure",
  "activity",
]);

export const route = curriculumSchema.table(
  "route",
  {
    id: text("id").primaryKey(),
    slug: text("slug").notNull().unique(),
    title: text("title").notNull(),
    layer: layer("layer").notNull(),
    type: routeType("type").notNull(),
    status: routeStatus("status").notNull(),
    origin: origin("origin").notNull(),
    outcome: text("outcome").notNull(),
    examAsks: text("exam_asks"),
    examVerifies: text("exam_verifies"),
    usedIn: text("used_in").array(),
    parentId: text("parent_id").references((): AnyPgColumn => route.id),
    branchesFrom: text("branches_from").references(
      (): AnyPgColumn => module.id,
    ),
    familyId: text("family_id").references(
      (): AnyPgColumn => routeFamily.id,
    ),
    position: integer("position").notNull(),
    contentPath: text("content_path"),
  },
  (t) => [
    index().on(t.parentId),
    index().on(t.familyId),
    // Solo una especialidad es subruta; una herramienta va en route_tool.
    check(
      "route_parent_is_specialty",
      sql`${t.parentId} is null or ${t.type} = 'specialty'`,
    ),
  ],
);

// "requiere" de una ruta y "retoma" de una subruta: el mismo hecho.
export const routePrerequisite = curriculumSchema.table(
  "route_prerequisite",
  {
    routeId: text("route_id")
      .notNull()
      .references(() => route.id),
    requiresRouteId: text("requires_route_id")
      .notNull()
      .references(() => route.id),
  },
  (t) => [
    primaryKey({ columns: [t.routeId, t.requiresRouteId] }),
    index().on(t.requiresRouteId),
  ],
);

export const routeFamily = curriculumSchema.table(
  "route_family",
  {
    id: text("id").primaryKey(),
    routeId: text("route_id")
      .notNull()
      .references((): AnyPgColumn => route.id),
    slug: text("slug").notNull(),
    title: text("title").notNull(),
    trunkId: text("trunk_id").references((): AnyPgColumn => route.id),
    transversal: boolean("transversal").notNull().default(false),
    position: integer("position").notNull(),
  },
  (t) => [
    uniqueIndex().on(t.routeId, t.slug),
    uniqueIndex().on(t.routeId, t.position),
  ],
);

// Una subruta de tipo herramienta es una arista hacia otra ruta del pensum.
export const routeTool = curriculumSchema.table(
  "route_tool",
  {
    routeId: text("route_id")
      .notNull()
      .references(() => route.id),
    toolRouteId: text("tool_route_id")
      .notNull()
      .references(() => route.id),
    familyId: text("family_id").references(() => routeFamily.id),
  },
  (t) => [
    primaryKey({ columns: [t.routeId, t.toolRouteId] }),
    index().on(t.toolRouteId),
  ],
);

export const routeGrade = curriculumSchema.table(
  "route_grade",
  {
    routeId: text("route_id")
      .notNull()
      .references(() => route.id),
    grade: grade("grade").notNull(),
    description: text("description").notNull(),
  },
  (t) => [primaryKey({ columns: [t.routeId, t.grade] })],
);

export const routeInterleave = curriculumSchema.table(
  "route_interleave",
  {
    routeId: text("route_id")
      .notNull()
      .references(() => route.id),
    position: integer("position").notNull(),
    // Cómo se nombra el par mientras sus conceptos no existan.
    label: text("label").notNull(),
  },
  (t) => [primaryKey({ columns: [t.routeId, t.position] })],
);

// Lo que se intercala son conceptos.
export const routeInterleaveConcept = curriculumSchema.table(
  "route_interleave_concept",
  {
    routeId: text("route_id").notNull(),
    position: integer("position").notNull(),
    conceptId: text("concept_id")
      .notNull()
      .references(() => concept.id),
  },
  (t) => [
    primaryKey({ columns: [t.routeId, t.position, t.conceptId] }),
    foreignKey({
      name: "route_interleave_concept_pair_fk",
      columns: [t.routeId, t.position],
      foreignColumns: [routeInterleave.routeId, routeInterleave.position],
    }).onDelete("cascade"),
  ],
);

export const routeReference = curriculumSchema.table(
  "route_reference",
  {
    routeId: text("route_id")
      .notNull()
      .references(() => route.id),
    position: integer("position").notNull(),
    citation: text("citation").notNull(),
  },
  (t) => [primaryKey({ columns: [t.routeId, t.position] })],
);

// Alcance planeado de la ruta contra los marcos: un área o una unidad. Es la
// intención; lo cubierto de verdad sale de module_coverage.
export const routeScope = curriculumSchema.table(
  "route_scope",
  {
    routeId: text("route_id")
      .notNull()
      .references(() => route.id),
    frameworkId: text("framework_id").notNull(),
    nodeCode: text("node_code").notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.routeId, t.frameworkId, t.nodeCode] }),
    index().on(t.frameworkId, t.nodeCode),
    foreignKey({
      name: "route_scope_node_fk",
      columns: [t.frameworkId, t.nodeCode],
      foreignColumns: [node.frameworkId, node.code],
    }),
  ],
);

// Una tarea de ingeniero es una especificación de competencia al estilo
// CS2023: la tarea, la competencia, el conocimiento y las habilidades.
export const task = curriculumSchema.table("task", {
  id: text("id").primaryKey(),
  // La tarea en palabras simples.
  name: text("name").notNull(),
  // La competencia en términos técnicos.
  competency: text("competency"),
});

export const taskKnowledge = curriculumSchema.table(
  "task_knowledge",
  {
    taskId: text("task_id")
      .notNull()
      .references(() => task.id),
    frameworkId: text("framework_id").notNull(),
    nodeCode: text("node_code").notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.taskId, t.frameworkId, t.nodeCode] }),
    foreignKey({
      name: "task_knowledge_node_fk",
      columns: [t.frameworkId, t.nodeCode],
      foreignColumns: [node.frameworkId, node.code],
    }),
  ],
);

export const taskSkill = curriculumSchema.table(
  "task_skill",
  {
    taskId: text("task_id")
      .notNull()
      .references(() => task.id),
    skill: skill("skill").notNull(),
  },
  (t) => [primaryKey({ columns: [t.taskId, t.skill] })],
);

export const routeTask = curriculumSchema.table(
  "route_task",
  {
    routeId: text("route_id")
      .notNull()
      .references(() => route.id),
    taskId: text("task_id")
      .notNull()
      .references(() => task.id),
  },
  (t) => [primaryKey({ columns: [t.routeId, t.taskId] })],
);

export const offering = curriculumSchema.table(
  "offering",
  {
    id: text("id").primaryKey(),
    routeId: text("route_id")
      .notNull()
      .references(() => route.id),
    kind: offeringKind("kind").notNull(),
    tier: tier("tier"),
    slug: text("slug").notNull(),
    title: text("title").notNull(),
    description: text("description"),
    status: publishStatus("status").notNull(),
    position: integer("position").notNull(),
    contentPath: text("content_path"),
    currentVersionId: text("current_version_id").references(
      (): AnyPgColumn => offeringVersion.id,
    ),
  },
  (t) => [
    uniqueIndex().on(t.routeId, t.slug),
    uniqueIndex().on(t.routeId, t.position),
    uniqueIndex().on(t.routeId, t.tier),
    check(
      "offering_course_has_tier",
      sql`(${t.kind} = 'course') = (${t.tier} is not null)`,
    ),
  ],
);

export const module = curriculumSchema.table(
  "module",
  {
    id: text("id").primaryKey(),
    offeringId: text("offering_id")
      .notNull()
      .references(() => offering.id),
    slug: text("slug").notNull(),
    title: text("title").notNull(),
    idea: text("idea"),
    error: text("error"),
    question: text("question"),
    practice: text("practice"),
    exam: text("exam"),
    level: smallint("level"),
    // Horas de instrucción estimadas, comparables con las de CS2023.
    hours: numeric("hours", { precision: 5, scale: 2 }),
    position: integer("position").notNull(),
  },
  (t) => [
    uniqueIndex().on(t.offeringId, t.slug),
    uniqueIndex().on(t.offeringId, t.position),
  ],
);

// Lo que el tema cubre de verdad: una unidad o un tema del marco, con la
// habilidad que ejercita. Lo cubierto por una ruta sale de aquí.
export const moduleCoverage = curriculumSchema.table(
  "module_coverage",
  {
    moduleId: text("module_id")
      .notNull()
      .references(() => module.id),
    frameworkId: text("framework_id").notNull(),
    nodeCode: text("node_code").notNull(),
    skill: skill("skill"),
  },
  (t) => [
    primaryKey({ columns: [t.moduleId, t.frameworkId, t.nodeCode] }),
    index().on(t.frameworkId, t.nodeCode),
    foreignKey({
      name: "module_coverage_node_fk",
      columns: [t.frameworkId, t.nodeCode],
      foreignColumns: [node.frameworkId, node.code],
    }),
  ],
);

export const moduleRevisit = curriculumSchema.table(
  "module_revisit",
  {
    moduleId: text("module_id")
      .notNull()
      .references(() => module.id),
    routeId: text("route_id")
      .notNull()
      .references(() => route.id),
    kind: revisitKind("kind").notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.moduleId, t.routeId, t.kind] }),
    index().on(t.routeId),
  ],
);

export const moduleConcept = curriculumSchema.table(
  "module_concept",
  {
    moduleId: text("module_id")
      .notNull()
      .references(() => module.id),
    conceptId: text("concept_id").notNull(),
    level: smallint("level").notNull(),
    planned: boolean("planned").notNull().default(false),
  },
  (t) => [
    primaryKey({ columns: [t.moduleId, t.conceptId, t.level] }),
    index().on(t.conceptId, t.level),
    foreignKey({
      name: "module_concept_concept_level_fk",
      columns: [t.conceptId, t.level],
      foreignColumns: [conceptLevel.conceptId, conceptLevel.level],
    }),
  ],
);

export const lesson = curriculumSchema.table(
  "lesson",
  {
    id: text("id").primaryKey(),
    moduleId: text("module_id")
      .notNull()
      .references(() => module.id),
    slug: text("slug").notNull(),
    title: text("title").notNull(),
    position: integer("position").notNull(),
  },
  (t) => [
    uniqueIndex().on(t.moduleId, t.slug),
    uniqueIndex().on(t.moduleId, t.position),
  ],
);

export const lessonConcept = curriculumSchema.table(
  "lesson_concept",
  {
    lessonId: text("lesson_id")
      .notNull()
      .references(() => lesson.id),
    conceptId: text("concept_id").notNull(),
    level: smallint("level").notNull(),
    role: conceptRole("role").notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.lessonId, t.conceptId, t.level] }),
    index().on(t.conceptId, t.level),
    foreignKey({
      name: "lesson_concept_concept_level_fk",
      columns: [t.conceptId, t.level],
      foreignColumns: [conceptLevel.conceptId, conceptLevel.level],
    }),
  ],
);

export const lessonBlock = curriculumSchema.table(
  "lesson_block",
  {
    lessonId: text("lesson_id")
      .notNull()
      .references(() => lesson.id),
    position: integer("position").notNull(),
    kind: blockKind("kind").notNull(),
    contentPath: text("content_path"),
    component: text("component"),
    reveal: text("reveal"),
    conceptId: text("concept_id"),
    level: smallint("level"),
    activityId: text("activity_id").references(() => activity.id),
  },
  (t) => [
    primaryKey({ columns: [t.lessonId, t.position] }),
    index().on(t.conceptId, t.level),
    index().on(t.activityId),
    foreignKey({
      name: "lesson_block_concept_level_fk",
      columns: [t.conceptId, t.level],
      foreignColumns: [conceptLevel.conceptId, conceptLevel.level],
    }),
  ],
);
