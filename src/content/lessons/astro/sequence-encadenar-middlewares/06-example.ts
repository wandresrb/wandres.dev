// src/middleware/i18n.ts
import { defineMiddleware } from 'astro:middleware';

export const i18n = defineMiddleware((context, next) => {
  const preferido = context.locals.usuario?.idioma;
  context.locals.idioma = preferido ?? 'es';
  return next();
});
