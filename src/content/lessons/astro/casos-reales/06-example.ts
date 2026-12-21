// src/middleware/logging.ts
export const logging = defineMiddleware(async (context, next) => {
  const inicio = Date.now();
  const response = await next();
  console.log(JSON.stringify({
    metodo: context.request.method,
    ruta: context.url.pathname,
    estado: response.status,
    ms: Date.now() - inicio,
  }));
  return response;
});
