// src/middleware.ts
import { defineMiddleware } from 'astro:middleware';
import { getActionContext } from 'astro:actions';

export const onRequest = defineMiddleware(async (context, next) => {
  const { action, setActionResult, serializeActionResult } =
    getActionContext(context);

  if (action?.calledFrom === 'form') {
    const resultado = await action.handler();
    // guarda el resultado en la sesion para que sobreviva al redirect
    await context.session?.set('ultimoResultado', serializeActionResult(resultado));
    setActionResult(action.name, serializeActionResult(resultado));
  }
  return next();
});
