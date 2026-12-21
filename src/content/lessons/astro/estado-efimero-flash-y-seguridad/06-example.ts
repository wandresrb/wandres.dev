// middleware: expiracion absoluta a las 8 horas
const creada = await context.session?.get('creadaEn');
if (creada && Date.now() - creada > 8 * 60 * 60 * 1000) {
  context.session?.destroy();
  return context.redirect('/entrar');
}
