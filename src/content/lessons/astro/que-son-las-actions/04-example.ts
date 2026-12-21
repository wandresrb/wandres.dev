// src/actions/index.ts
import { defineAction } from 'astro:actions';
import { z } from 'astro:schema';

export const server = {
  saludar: defineAction({
    input: z.object({ nombre: z.string() }),
    handler: async (input) => {
      return `Hola, ${input.nombre}`;
    },
  }),
};
