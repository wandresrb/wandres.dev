// src/content.config.ts
import { defineCollection, reference, z } from 'astro:content';
import { glob } from 'astro/loaders';

const posts = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/posts' }),
  schema: z.object({
    title: z.string(),
    lang: z.enum(['es', 'en', 'pt']),
    autor: reference('autores'),
    relacionados: z.array(reference('posts')).default([]),
  }),
});

const autores = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/autores' }),
  schema: z.object({ nombre: z.string(), bio: z.string() }),
});

export const collections = { posts, autores };
