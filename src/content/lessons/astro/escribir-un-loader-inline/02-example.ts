import { defineCollection, z } from 'astro:content';

const productos = defineCollection({
  loader: async () => {
    return [
      { id: 'teclado', nombre: 'Teclado', precio: 80 },
      { id: 'raton', nombre: 'Raton', precio: 30 },
    ];
  },
  schema: z.object({
    id: z.string(),
    nombre: z.string(),
    precio: z.number(),
  }),
});

export const collections = { productos };
