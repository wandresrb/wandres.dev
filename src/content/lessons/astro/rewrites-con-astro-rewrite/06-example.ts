// src/middleware.ts
import { defineMiddleware } from 'astro:middleware';

export const onRequest = defineMiddleware((context, next) => {
  if (enMantenimiento && !context.url.pathname.startsWith('/admin')) {
    return next('/mantenimiento');
  }
  return next();
});
