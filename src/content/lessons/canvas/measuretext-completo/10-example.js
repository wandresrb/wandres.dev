// Fondo ajustado detras de una etiqueta centrada
ctx.textAlign = 'center';
ctx.textBaseline = 'middle';
ctx.font = '600 20px system-ui';
const caja = cajaDeTexto(ctx, 'Etiqueta', 200, 100);
const p = 8;
ctx.fillStyle = 'rgba(137,180,250,0.2)';
ctx.beginPath();
ctx.roundRect(caja.x - p, caja.y - p, caja.ancho + p * 2, caja.alto + p * 2, 6);
ctx.fill();
ctx.fillStyle = '#cdd6f4';
ctx.fillText('Etiqueta', 200, 100);
