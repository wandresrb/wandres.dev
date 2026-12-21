// Diagnostico: mitad de pixeles, misma escena
canvas.width = Math.round(ancho * dpr * 0.5);
canvas.height = Math.round(alto * dpr * 0.5);
ctx.setTransform(dpr * 0.5, 0, 0, dpr * 0.5, 0, 0);
