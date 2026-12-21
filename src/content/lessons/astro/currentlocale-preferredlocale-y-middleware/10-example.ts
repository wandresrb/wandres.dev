// src/middleware.ts
import { defineMiddleware } from 'astro:middleware';

export const onRequest = defineMiddleware((context, next) => {
  if (context.url.pathname === '/') {
    const guardado = context.cookies.get('idioma')?.value;
    const idioma = guardado ?? context.preferredLocale ?? 'es';
    return context.redirect(`/${idioma}/`);
  }
  return next();
});
