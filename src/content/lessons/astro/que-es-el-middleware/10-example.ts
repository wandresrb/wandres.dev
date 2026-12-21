export const onRequest = defineMiddleware(async (context, next) => {
  const inicio = Date.now();        // ida: antes de renderizar
  const response = await next();    // se renderiza la ruta
  const ms = Date.now() - inicio;   // vuelta: ya hay respuesta
  console.log(`${context.url.pathname} tardo ${ms}ms`);
  return response;
});
