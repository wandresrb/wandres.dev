import { defineCollection, z } from 'astro:content';
import { file } from 'astro/loaders';

const autores = defineCollection({
  loader: file('src/data/autores.json'),
  schema: z.object({
    id: z.string(),
    nombre: z.string(),
  }),
});
