// src/middleware/logging.ts
import { defineMiddleware } from 'astro:middleware';

export const logging = defineMiddleware(async (context, next) => {
  const inicio = Date.now();       // ida: primero de todos
  const response = await next();   // deja correr al resto y al render
  const ms = Date.now() - inicio;  // vuelta: ultimo de todos
  console.log(context.url.pathname, `${ms}ms`);
  return response;
});
