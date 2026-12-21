// src/middleware/i18n.ts
import { defineMiddleware } from 'astro:middleware';

const IDIOMAS = ['es', 'en', 'fr'];

export const i18n = defineMiddleware((context, next) => {
  const segmento = context.url.pathname.split('/')[1];
  context.locals.idioma = IDIOMAS.includes(segmento) ? segmento : 'es';
  return next();
});
