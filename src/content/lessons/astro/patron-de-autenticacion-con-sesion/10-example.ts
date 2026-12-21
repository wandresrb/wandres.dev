export const onRequest = defineMiddleware(async (context, next) => {
  const userId = await context.session?.get('userId');
  context.locals.user = userId ? await cargarUsuario(userId) : null;

  const esPrivada = context.url.pathname.startsWith('/panel');
  if (esPrivada && !context.locals.user) {
    return context.redirect('/entrar');
  }
  return next();
});
