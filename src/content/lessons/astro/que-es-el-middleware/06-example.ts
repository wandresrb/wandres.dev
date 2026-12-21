export const onRequest = defineMiddleware((context, next) => {
  console.log('entra:', context.request.method, context.url.pathname);
  return next();
});
