ctx.save();
ctx.beginPath();
ctx.arc(120, 120, 60, 0, Math.PI * 2);
ctx.moveTo(260, 120);
ctx.arc(200, 120, 60, 0, Math.PI * 2);     // segunda subruta en la MISMA ruta
ctx.rect(80, 200, 160, 60);                 // tercera
ctx.clip();                                  // recorta a la union de las tres
dibujarFondo(ctx);
ctx.restore();
