import { defineAction, ActionError } from 'astro:actions';
import { z } from 'astro:schema';

export const server = {
  borrarTarea: defineAction({
    input: z.object({ id: z.string() }),
    handler: async (input, context) => {
      const usuario = context.locals.usuario;
      if (!usuario) {
        throw new ActionError({ code: 'UNAUTHORIZED', message: 'Inicia sesion' });
      }
      const tarea = await buscarTarea(input.id);
      if (!tarea) throw new ActionError({ code: 'NOT_FOUND' });
      if (tarea.dueno !== usuario.id) throw new ActionError({ code: 'FORBIDDEN' });
      await eliminar(input.id);
      return { borrada: input.id };
    },
  }),
};
