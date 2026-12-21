// Virado calido sobre una foto
ctx.drawImage(foto, 0, 0);
ctx.globalCompositeOperation = 'soft-light';
const g = ctx.createLinearGradient(0, 0, 0, alto);
g.addColorStop(0, '#f9e2af');
g.addColorStop(1, '#89b4fa');
ctx.fillStyle = g;
ctx.fillRect(0, 0, ancho, alto);
ctx.globalCompositeOperation = 'source-over';
