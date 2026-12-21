import {
  type AnyPgColumn,
  boolean,
  date,
  foreignKey,
  index,
  integer,
  numeric,
  pgSchema,
  primaryKey,
  text,
} from "drizzle-orm/pg-core";

// Marcos de referencia externos (CS2023, SWEBOK): catálogos versionados y de
// solo lectura. Una fila por versión, porque las versiones renumeran.
export const frameworksSchema = pgSchema("frameworks");

export const nodeKind = frameworksSchema.enum("node_kind", [
  "area",
  "unit", // Knowledge Unit de CS2023
  "topic", // tema o subtema, de CS2023 o SWEBOK
]);

export const coreTier = frameworksSchema.enum("core_tier", [
  "cs_core", // lo que todo graduado debe saber (CS2023)
  "ka_core", // profundidad recomendada del área (CS2023)
  "non_core",
]);

export const skill = frameworksSchema.enum("skill", [
  "explain",
  "apply",
  "evaluate",
  "develop",
]);

export const framework = frameworksSchema.table("framework", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  publisher: text("publisher").notNull(),
  version: text("version").notNull(),
  publishedOn: date("published_on"),
  sourceUrl: text("source_url"),
  supersedesId: text("supersedes_id").references(
    (): AnyPgColumn => framework.id,
  ),
});

// Un árbol genérico aguanta los dos marcos: CS2023 (área > unidad > tema,
// regular) y SWEBOK (área > tema > subtema, irregular, hasta 3 niveles).
// Códigos: SDF, SDF-Fundamentals, SDF-Fundamentals:1.a / CON, CON:4.1.
export const node = frameworksSchema.table(
  "node",
  {
    frameworkId: text("framework_id")
      .notNull()
      .references(() => framework.id),
    code: text("code").notNull(),
    parentCode: text("parent_code"),
    kind: nodeKind("kind").notNull(),
    // Título oficial, en inglés.
    title: text("title").notNull(),
    titleEs: text("title_es"),
    // Solo temas de CS2023.
    tier: coreTier("tier"),
    position: integer("position").notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.frameworkId, t.code] }),
    index().on(t.frameworkId, t.parentCode),
    foreignKey({
      name: "node_parent_fk",
      columns: [t.frameworkId, t.parentCode],
      foreignColumns: [t.frameworkId, t.code],
    }),
  ],
);

// Horas de CS2023 por unidad. "2 + 3 (AL)" son dos filas: 2 propias y 3
// compartidas con AL; counted_here dice en qué total cuentan.
export const unitHours = frameworksSchema.table(
  "unit_hours",
  {
    frameworkId: text("framework_id").notNull(),
    unitCode: text("unit_code").notNull(),
    tier: coreTier("tier").notNull(),
    position: integer("position").notNull(),
    hours: numeric("hours", { precision: 5, scale: 2 }).notNull(),
    // Código del área con que se comparten; null si son propias.
    sharedWith: text("shared_with"),
    countedHere: boolean("counted_here").notNull().default(true),
  },
  (t) => [
    primaryKey({ columns: [t.frameworkId, t.unitCode, t.tier, t.position] }),
    foreignKey({
      name: "unit_hours_unit_fk",
      columns: [t.frameworkId, t.unitCode],
      foreignColumns: [node.frameworkId, node.code],
    }),
  ],
);

// Core Topics Table de CS2023: un grupo de temas con su habilidad y sus horas.
export const topicGroup = frameworksSchema.table(
  "topic_group",
  {
    frameworkId: text("framework_id").notNull(),
    unitCode: text("unit_code").notNull(),
    position: integer("position").notNull(),
    tier: coreTier("tier").notNull(),
    hours: numeric("hours", { precision: 5, scale: 2 }),
  },
  (t) => [
    primaryKey({ columns: [t.frameworkId, t.unitCode, t.position] }),
    foreignKey({
      name: "topic_group_unit_fk",
      columns: [t.frameworkId, t.unitCode],
      foreignColumns: [node.frameworkId, node.code],
    }),
  ],
);

export const topicGroupMember = frameworksSchema.table(
  "topic_group_member",
  {
    frameworkId: text("framework_id").notNull(),
    unitCode: text("unit_code").notNull(),
    groupPosition: integer("group_position").notNull(),
    topicCode: text("topic_code").notNull(),
    skill: skill("skill").notNull(),
  },
  (t) => [
    primaryKey({
      name: "topic_group_member_pk",
      columns: [
        t.frameworkId,
        t.unitCode,
        t.groupPosition,
        t.topicCode,
        t.skill,
      ],
    }),
    foreignKey({
      name: "topic_group_member_group_fk",
      columns: [t.frameworkId, t.unitCode, t.groupPosition],
      foreignColumns: [
        topicGroup.frameworkId,
        topicGroup.unitCode,
        topicGroup.position,
      ],
    }),
    foreignKey({
      name: "topic_group_member_topic_fk",
      columns: [t.frameworkId, t.topicCode],
      foreignColumns: [node.frameworkId, node.code],
    }),
  ],
);

// Illustrative Learning Outcomes: van por unidad, no por tema, y sin
// habilidad (el verbo la da). El tier es null cuando el texto no lo dice
// (en AI los resultados de unidades mixtas no van separados por tier).
export const learningOutcome = frameworksSchema.table(
  "learning_outcome",
  {
    frameworkId: text("framework_id").notNull(),
    unitCode: text("unit_code").notNull(),
    number: integer("number").notNull(),
    tier: coreTier("tier"),
    text: text("text").notNull(),
    textEs: text("text_es"),
  },
  (t) => [
    primaryKey({ columns: [t.frameworkId, t.unitCode, t.number] }),
    foreignKey({
      name: "learning_outcome_unit_fk",
      columns: [t.frameworkId, t.unitCode],
      foreignColumns: [node.frameworkId, node.code],
    }),
  ],
);

// Disposiciones profesionales: van por área.
export const disposition = frameworksSchema.table(
  "disposition",
  {
    frameworkId: text("framework_id").notNull(),
    areaCode: text("area_code").notNull(),
    name: text("name").notNull(),
    nameEs: text("name_es"),
    justification: text("justification"),
    justificationEs: text("justification_es"),
  },
  (t) => [
    primaryKey({ columns: [t.frameworkId, t.areaCode, t.name] }),
    foreignKey({
      name: "disposition_area_fk",
      columns: [t.frameworkId, t.areaCode],
      foreignColumns: [node.frameworkId, node.code],
    }),
  ],
);

// "See also" entre temas o unidades.
export const nodeSeeAlso = frameworksSchema.table(
  "node_see_also",
  {
    frameworkId: text("framework_id").notNull(),
    fromCode: text("from_code").notNull(),
    toCode: text("to_code").notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.frameworkId, t.fromCode, t.toCode] }),
    foreignKey({
      name: "node_see_also_from_fk",
      columns: [t.frameworkId, t.fromCode],
      foreignColumns: [node.frameworkId, node.code],
    }),
    foreignKey({
      name: "node_see_also_to_fk",
      columns: [t.frameworkId, t.toCode],
      foreignColumns: [node.frameworkId, node.code],
    }),
  ],
);

// Áreas de competencia de CS2023 (Software, Systems, Applications).
export const competencyArea = frameworksSchema.table(
  "competency_area",
  {
    frameworkId: text("framework_id")
      .notNull()
      .references(() => framework.id),
    id: text("id").notNull(),
    name: text("name").notNull(),
  },
  (t) => [primaryKey({ columns: [t.frameworkId, t.id] })],
);

export const competencyAreaMember = frameworksSchema.table(
  "competency_area_member",
  {
    frameworkId: text("framework_id").notNull(),
    competencyAreaId: text("competency_area_id").notNull(),
    areaCode: text("area_code").notNull(),
  },
  (t) => [
    primaryKey({
      name: "competency_area_member_pk",
      columns: [t.frameworkId, t.competencyAreaId, t.areaCode],
    }),
    foreignKey({
      name: "competency_area_member_competency_fk",
      columns: [t.frameworkId, t.competencyAreaId],
      foreignColumns: [competencyArea.frameworkId, competencyArea.id],
    }),
    foreignKey({
      name: "competency_area_member_area_fk",
      columns: [t.frameworkId, t.areaCode],
      foreignColumns: [node.frameworkId, node.code],
    }),
  ],
);
