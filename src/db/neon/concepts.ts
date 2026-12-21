import {
  foreignKey,
  index,
  pgSchema,
  primaryKey,
  smallint,
  text,
  timestamp,
} from "drizzle-orm/pg-core";
import { skill } from "./frameworks";

export const conceptsSchema = pgSchema("concepts");

export const misconceptionEvidence = conceptsSchema.enum(
  "misconception_evidence",
  ["proposed", "documented"],
);

export const concept = conceptsSchema.table("concept", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull(),
});

export const conceptLevel = conceptsSchema.table(
  "concept_level",
  {
    conceptId: text("concept_id")
      .notNull()
      .references(() => concept.id),
    level: smallint("level").notNull(),
    description: text("description").notNull(),
  },
  (t) => [primaryKey({ columns: [t.conceptId, t.level] })],
);

export const conceptForm = conceptsSchema.table(
  "concept_form",
  {
    conceptId: text("concept_id").notNull(),
    level: smallint("level").notNull(),
    formId: text("form_id").notNull(),
    description: text("description").notNull(),
    // Una forma es una conducta observable del nivel, lo más parecido a un
    // resultado de aprendizaje: lleva la habilidad de CS2023 que ejercita.
    skill: skill("skill"),
  },
  (t) => [
    primaryKey({ columns: [t.conceptId, t.level, t.formId] }),
    foreignKey({
      columns: [t.conceptId, t.level],
      foreignColumns: [conceptLevel.conceptId, conceptLevel.level],
    }).onDelete("cascade"),
  ],
);

export const conceptPrerequisite = conceptsSchema.table(
  "concept_prerequisite",
  {
    conceptId: text("concept_id").notNull(),
    level: smallint("level").notNull(),
    requiresConceptId: text("requires_concept_id").notNull(),
    requiresLevel: smallint("requires_level").notNull(),
  },
  (t) => [
    primaryKey({
      name: "concept_prerequisite_pk",
      columns: [t.conceptId, t.level, t.requiresConceptId, t.requiresLevel],
    }),
    index().on(t.requiresConceptId, t.requiresLevel),
    foreignKey({
      name: "concept_prerequisite_level_fk",
      columns: [t.conceptId, t.level],
      foreignColumns: [conceptLevel.conceptId, conceptLevel.level],
    }).onDelete("cascade"),
    foreignKey({
      name: "concept_prerequisite_requires_level_fk",
      columns: [t.requiresConceptId, t.requiresLevel],
      foreignColumns: [conceptLevel.conceptId, conceptLevel.level],
    }),
  ],
);

export const conceptConfusion = conceptsSchema.table(
  "concept_confusion",
  {
    conceptId: text("concept_id")
      .notNull()
      .references(() => concept.id),
    confusedWithId: text("confused_with_id")
      .notNull()
      .references(() => concept.id),
  },
  (t) => [primaryKey({ columns: [t.conceptId, t.confusedWithId] })],
);

export const misconception = conceptsSchema.table(
  "misconception",
  {
    id: text("id").primaryKey(),
    conceptId: text("concept_id")
      .notNull()
      .references(() => concept.id),
    level: smallint("level"),
    description: text("description").notNull(),
    evidence: misconceptionEvidence("evidence").notNull().default("proposed"),
    source: text("source"),
  },
  (t) => [
    index().on(t.conceptId, t.level),
    foreignKey({
      name: "misconception_concept_level_fk",
      columns: [t.conceptId, t.level],
      foreignColumns: [conceptLevel.conceptId, conceptLevel.level],
    }),
  ],
);
