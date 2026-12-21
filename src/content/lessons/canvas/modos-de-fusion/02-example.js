// Sombra proyectada realista sobre un fondo con textura
ctx.globalCompositeOperation = 'multiply';
ctx.fillStyle = 'rgba(0,0,0,0.35)';
ctx.beginPath();
ctx.ellipse(cx, cy + 60, 70, 18, 0, 0, Math.PI * 2);
ctx.fill();
ctx.globalCompositeOperation = 'source-over';
