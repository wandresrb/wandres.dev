// dentro de un worker
const cara = new FontFace('Mi Fuente', 'url(/fuentes/mifuente.woff2)');
await cara.load();
self.fonts.add(cara);
ctx.font = '16px "Mi Fuente"';
