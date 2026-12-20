import { join } from "node:path";
import { coursePatterns } from "./lib/study/courses";
import { curriculumDir } from "./lib/study/curriculum-dir";
import { defineCollection, reference } from "astro:content";
import { file, glob } from "astro/loaders";
import { z } from "astro/zod";
import { parse } from "yaml";
import { AREAS } from "./components/learn/routes";
import { TECH } from "./ui/primitives/tech";
import { studyActivitySchema, studyTopicSchema } from "./lib/contract/study";
import {
  conceptoSchema,
  crearTemaEjercicioSchema,
  crearTemaSchema,
} from "./lib/study/tema-model";

const contentRoot = new URL("./content/", import.meta.url);
const contentId = z
  .string()
  .min(1)
  .max(240)
  .regex(/^[a-z0-9][a-z0-9-]*(?:\/[a-z0-9][a-z0-9-]*)*$/);

const reviewItemDeclaration = z
  .object({
    itemKind: z.enum(["comprehension", "skill"]),
    ref: contentId,
    app: z.enum(["web", "desktop", "any"]),
  })
  .superRefine((item, ctx) => {
    if (
      item.itemKind === "skill"
        ? item.app !== "desktop"
        : item.app === "desktop"
    )
      ctx.addIssue({
        code: "custom",
        path: ["app"],
        message: "Comprensión admite web/any; habilidad requiere desktop.",
      });
  });

const routeFields = {
  title: z.string(),
  area: z.enum(Object.keys(AREAS) as [keyof typeof AREAS]),
  mark: z.union([
    z
      .object({ tech: z.enum(Object.keys(TECH) as [keyof typeof TECH]) })
      .strict(),
    z.object({ lucide: z.string().regex(/^[a-z0-9-]+$/) }).strict(),
  ]),
};

const studyTracks = defineCollection({
  loader: glob({
    base: contentRoot,
    pattern: coursePatterns.tracks,
    generateId: ({ entry }) => entry.replace(/\/_track\.md$/, ""),
  }),
  schema: z
    .object({
      ...routeFields,
      description: z.string(),
      requires: z.array(z.string()).default([]),
      units: z
        .array(z.object({ level: z.number().int(), title: z.string() }))
        .default([]),
    })
    .strict(),
});

const plannedRoutes = defineCollection({
  loader: file("src/content/rutas-planeadas.yaml"),
  schema: z
    .object({
      id: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
      ...routeFields,
    })
    .strict(),
});

const studyLessons = defineCollection({
  loader: glob({
    base: contentRoot,
    pattern: coursePatterns.lessons,
    generateId: ({ entry }) => entry.replace(/\.mdx$/, ""),
  }),
  schema: z
    .object({
      id: z.string().optional(),
      title: z.string(),
      description: z.string(),
      level: z.number().int(),
      order: z.number().int(),
      position: z.string().optional(),
      duration: z.string().optional(),
      outcomes: z
        .array(
          z.object({
            id: z.string(),
            description: z.string(),
          }),
        )
        .default([]),
      activities: z.array(z.string()).default([]),
      reviewItems: z.array(reviewItemDeclaration).optional(),
      editorialStatus: z
        .enum(["recovered", "draft", "reviewed", "published"])
        .default("recovered"),
      experienceStatus: z
        .enum(["readable", "guided", "interactive", "executable"])
        .default("readable"),
    })
    .superRefine((lesson, ctx) => {
      const items = lesson.reviewItems;
      if (items === undefined) return;
      if (!lesson.id)
        ctx.addIssue({
          code: "custom",
          path: ["id"],
          message: "Una lección con reviewItems necesita id estable.",
        });
      const seen = new Set<string>();
      for (const [index, item] of items.entries()) {
        if (seen.has(`${item.itemKind}:${item.ref}`))
          ctx.addIssue({
            code: "custom",
            path: ["reviewItems", index, "ref"],
            message: "ID de repaso duplicado.",
          });
        seen.add(`${item.itemKind}:${item.ref}`);
      }
    }),
});

const studyActivities = defineCollection({
  loader: glob({
    base: contentRoot,
    pattern: coursePatterns.activities,
    generateId: ({ entry }) => entry.replace(/\.yaml$/, ""),
  }),
  schema: z
    .object({
      id: z.string(),
      lessonId: z.string(),
      kind: z.literal("single-choice"),
      placement: z.enum(["before", "after"]).default("after"),
      prompt: z.string(),
      choices: z
        .array(
          z.object({
            id: z.string(),
            label: z.string(),
          }),
        )
        .min(2),
      correctChoiceId: z.string(),
      feedback: z.object({
        correct: z.string(),
        incorrect: z.string(),
      }),
      reviewAnchor: z
        .string()
        .regex(/^[a-z0-9-]+$/)
        .optional(),
    })
    .superRefine((activity, context) => {
      if (
        !activity.choices.some(
          (choice) => choice.id === activity.correctChoiceId,
        )
      ) {
        context.addIssue({
          code: "custom",
          message: "correctChoiceId debe referenciar una opción existente.",
          path: ["correctChoiceId"],
        });
      }
    }),
});

const studyMoments = defineCollection({
  loader: glob({
    base: contentRoot,
    pattern: coursePatterns.moments,
    generateId: ({ entry }) => entry.replace(/\.mdx$/, ""),
  }),
  schema: z.object({
    title: z.string(),
    topicId: contentId,
    momentId: z.string(),
    scene: z.string().optional(),
  }),
});
const studyTopics = defineCollection({
  loader: glob({
    base: contentRoot,
    pattern: coursePatterns.topics,
    generateId: ({ entry }) => entry.replace(/\/topic\.json$/, ""),
  }),
  schema: studyTopicSchema,
});

const studyTopicActivities = defineCollection({
  loader: glob({
    base: contentRoot,
    pattern: coursePatterns.topicActivities,
    generateId: ({ entry }) => entry.replace(/\.yaml$/, ""),
  }),
  schema: studyActivitySchema,
});

const studyTemas = defineCollection({
  loader: glob({
    base: contentRoot,
    pattern: coursePatterns.temas,
    generateId: ({ entry }) => entry.replace(/\/tema\.json$/, ""),
  }),
  schema: crearTemaSchema({
    tema: z.string(),
    ejercicio: reference("ejercicios"),
  }),
});

const studyTemaTextos = defineCollection({
  loader: glob({
    base: contentRoot,
    pattern: coursePatterns.temaTextos,
    generateId: ({ entry }) => entry.replace(/\/tema\.mdx$/, ""),
  }),
});

const studyTemaEjercicios = defineCollection({
  loader: glob({
    base: contentRoot,
    pattern: coursePatterns.temaEjercicios,
    generateId: ({ entry }) => entry.replace(/\.yaml$/, ""),
  }),
  schema: crearTemaEjercicioSchema(reference("errores")),
});

const studyConceptos = defineCollection({
  loader: glob({
    base: join(curriculumDir(), "conceptos"),
    pattern: "*.yaml",
    generateId: ({ entry }) => entry.replace(/\.yaml$/, ""),
  }),
  schema: conceptoSchema.extend({
    prerrequisitos: z.array(reference("studyConceptos")).default([]),
    reemplazadoPor: reference("studyConceptos").optional(),
  }),
});

const cadaSlug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const errores = defineCollection({
  loader: glob({
    base: join(curriculumDir(), "errores"),
    pattern: "*.yaml",
    generateId: ({ entry }) => entry.replace(/\.yaml$/, ""),
  }),
  schema: z
    .object({
      id: z.string().regex(cadaSlug),
      nombre: z.object({ es: z.string() }),
      concepto: reference("studyConceptos"),
      evidencia: z.string(),
      reemplazadoPor: reference("errores").optional(),
    })
    .passthrough(),
});

const tareas = defineCollection({
  loader: glob({
    base: join(curriculumDir(), "tareas"),
    pattern: "*.yaml",
    generateId: ({ entry }) => entry.replace(/\.yaml$/, ""),
  }),
  schema: z
    .object({
      id: z.string().regex(cadaSlug),
      nombre: z.object({ es: z.string() }),
      reemplazadoPor: reference("tareas").optional(),
    })
    .passthrough(),
});

const pasadaSchema = z.union([
  z
    .object({
      tema: z.string(),
      concepto: z.string(),
      nivel: z.number().int(),
      planeado: z.literal(true),
    })
    .passthrough(),
  z
    .object({
      tema: z.string(),
      concepto: reference("studyConceptos"),
      nivel: z.number().int(),
      planeado: z.literal(false).optional(),
    })
    .passthrough(),
]);

const rutasCurriculo = defineCollection({
  loader: glob({
    base: join(curriculumDir(), "rutas"),
    pattern: "*.yaml",
    generateId: ({ entry }) => entry.replace(/\.yaml$/, ""),
  }),
  schema: z
    .object({
      ruta: z.string().regex(cadaSlug),
      titulo: z.string(),
      estado: z.string().optional(),
      pasadas: z.array(pasadaSchema),
    })
    .passthrough(),
});

const grados = defineCollection({
  loader: file("src/curriculum/grados.yaml", {
    parser: (text) =>
      (parse(text) as { grados: string[] }).grados.map((id) => ({ id })),
  }),
  schema: z.object({ id: z.string().regex(cadaSlug) }),
});

const ejercicios = defineCollection({
  loader: glob({
    base: join(curriculumDir(), "exercises"),
    pattern: "*/problema.yaml",
    generateId: ({ entry }) => entry.split("/")[0]!,
  }),
  schema: z.object({ id: z.string().regex(cadaSlug) }).passthrough(),
});

export const collections = {
  studyTemas,
  studyTemaTextos,
  studyTemaEjercicios,
  studyConceptos,
  rutasCurriculo,
  errores,
  tareas,
  grados,
  ejercicios,
  studyTopics,
  studyTopicActivities,
  studyMoments,
  studyTracks,
  plannedRoutes,
  studyLessons,
  studyActivities,
};
