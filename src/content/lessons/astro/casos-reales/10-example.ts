// src/middleware/experimento.ts
export const experimento = defineMiddleware((context, next) => {
  let grupo = context.cookies.get('ab')?.value;
  if (!grupo) {
    grupo = Math.random() < 0.5 ? 'a' : 'b';
    context.cookies.set('ab', grupo, { path: '/' });
  }
  context.locals.grupo = grupo;
  return next();
});
