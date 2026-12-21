import { defineCollection } from "astro:content";
import { z } from "astro/zod";
import {
  lessonsLoader,
  modulesLoader,
  offeringsLoader,
  routesLoader,
} from "./lib/structure/loaders";

const routes = defineCollection({
  loader: routesLoader(),
  schema: z.object({
    title: z.string(),
    layer: z.enum([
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
    ]),
    type: z.enum(["core", "specialty", "tool"]),
    position: z.number().int(),
  }),
});

const offerings = defineCollection({
  loader: offeringsLoader(),
  schema: z.object({
    route: z.string(),
    slug: z.string(),
    kind: z.enum(["course", "project"]),
    title: z.string(),
    tier: z
      .enum(["junior", "mid", "senior", "staff", "principal", "distinguished"])
      .nullable(),
    position: z.number().int(),
  }),
});

const modules = defineCollection({
  loader: modulesLoader(),
  schema: z.object({
    offering: z.string(),
    slug: z.string(),
    title: z.string(),
    position: z.number().int(),
  }),
});

const blockFields = {
  position: z.number().int(),
  reveal: z.string().nullable(),
  conceptId: z.string().nullable(),
  level: z.number().int().nullable(),
};

const lessons = defineCollection({
  loader: lessonsLoader(),
  schema: z.object({
    module: z.string(),
    slug: z.string(),
    title: z.string(),
    position: z.number().int(),
    blocks: z.array(
      z.discriminatedUnion("kind", [
        z.object({
          ...blockFields,
          kind: z.literal("prose"),
          html: z.string(),
        }),
        z.object({
          ...blockFields,
          kind: z.literal("code"),
          code: z.string(),
          lang: z.string(),
        }),
      ]),
    ),
  }),
});

export const collections = { routes, offerings, modules, lessons };
