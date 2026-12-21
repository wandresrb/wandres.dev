export const onRequest = defineMiddleware(async (context, next) => {
  const token = context.cookies.get('sid')?.value;                 // fuente duradera
  context.locals.usuario = token ? await verificar(token) : null;  // maletin efimero
  return next();
});
