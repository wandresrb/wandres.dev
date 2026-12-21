// src/actions/index.ts
import { defineAction } from 'astro:actions';
import { z } from 'astro:schema';

export const server = {
  crearTarea: defineAction({
    input: z.object({
      titulo: z.string().min(1).max(120),
      prioridad: z.enum(['baja', 'media', 'alta']).default('media'),
      vence: z.coerce.date().optional(),
    }),
    handler: async (input) => {
      // input.titulo es string; input.prioridad, uno de tres literales
      return await guardarTarea(input);
    },
  }),
};
