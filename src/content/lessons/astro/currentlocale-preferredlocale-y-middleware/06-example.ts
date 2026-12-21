// src/middleware.ts
import { defineMiddleware } from 'astro:middleware';

export const onRequest = defineMiddleware((context, next) => {
  if (context.url.pathname === '/') {
    const idioma = context.preferredLocale ?? 'es';
    return context.redirect(`/${idioma}/`);
  }
  return next();
});
