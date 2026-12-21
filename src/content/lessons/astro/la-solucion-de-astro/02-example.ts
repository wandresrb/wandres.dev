import { defineCollection, z } from 'astro:content';

const blog = defineCollection({
  schema: z.object({
    title: z.string(),
    fecha: z.date(),
    destacado: z.boolean().default(false),
  }),
});

export const collections = { blog };
