// src/middleware/auth.ts
import { defineMiddleware } from 'astro:middleware';

export const auth = defineMiddleware(async (context, next) => {
  const sid = context.cookies.get('sid')?.value;
  context.locals.usuario = await buscarSesion(sid);

  const privado = context.url.pathname.startsWith('/panel');
  if (privado && !context.locals.usuario) {
    return context.redirect('/entrar');
  }
  return next();
});
