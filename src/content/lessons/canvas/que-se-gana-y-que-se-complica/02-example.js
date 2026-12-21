// Dentro del worker
const fuente = new FontFace('Inter', 'url(/fuentes/inter-var.woff2)', { weight: '100 900' });
await fuente.load();
self.fonts.add(fuente);
ctx.font = '600 16px Inter';
