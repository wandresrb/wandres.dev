const cara = new FontFace('Mi Fuente', 'url(/fuentes/mifuente.woff2)', {
  weight: '400 700',       // rango, para una fuente variable
  style: 'normal',
});
await cara.load();
document.fonts.add(cara);
ctx.font = '600 32px "Mi Fuente"';
