export const onRequest = defineMiddleware(async (context, next) => {
  const response = await next();
  return response;
});
