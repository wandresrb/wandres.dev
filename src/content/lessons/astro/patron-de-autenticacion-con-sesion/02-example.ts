// src/actions/index.ts
import { defineAction } from 'astro:actions';
import { z } from 'astro/zod';

export const server = {
  entrar: defineAction({
    accept: 'form',
    input: z.object({ email: z.string().email(), password: z.string() }),
    handler: async ({ email, password }, context) => {
      const usuario = await buscarUsuario(email);
      if (!usuario || !(await verificarHash(password, usuario.hash))) {
        throw new Error('Credenciales invalidas');
      }
      context.session?.regenerate();            // nuevo id: anti-fijacion
      context.session?.set('userId', usuario.id); // guarda la referencia, no el objeto
      return { ok: true };
    },
  }),
};
