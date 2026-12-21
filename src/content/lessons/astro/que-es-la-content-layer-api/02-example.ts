// Modelo antiguo (Astro < 5): la carpeta manda
import { defineCollection, z } from 'astro:content';

const blog = defineCollection({
  type: 'content', // 'content' | 'data'
  schema: z.object({ title: z.string(), pubDate: z.date() }),
});

export const collections = { blog };
