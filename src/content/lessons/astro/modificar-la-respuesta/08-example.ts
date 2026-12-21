export const onRequest = defineMiddleware((context, next) => {
  const privado = context.url.pathname.startsWith('/panel');
  if (privado && !context.locals.usuario) {
    return context.redirect('/entrar');
  }
  return next();
});
