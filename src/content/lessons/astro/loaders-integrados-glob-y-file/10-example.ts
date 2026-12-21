import { defineCollection, z } from 'astro:content';
import { glob, file } from 'astro/loaders';

const blog = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/blog' }),
  schema: z.object({ title: z.string(), autor: z.string() }),
});

const autores = defineCollection({
  loader: file('src/data/autores.json'),
  schema: z.object({ id: z.string(), nombre: z.string() }),
});

export const collections = { blog, autores };
