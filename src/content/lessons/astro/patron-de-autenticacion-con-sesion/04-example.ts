// src/middleware.ts
import { defineMiddleware } from 'astro:middleware';

export const onRequest = defineMiddleware(async (context, next) => {
  const userId = await context.session?.get('userId');
  context.locals.user = userId ? await cargarUsuario(userId) : null;
  return next();
});
