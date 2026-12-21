export const onRequest = defineMiddleware(async (context, next) => {
  const response = await next();
  if (response.status === 404) {
    console.warn('no encontrada:', context.url.pathname);
  }
  return response;
});
