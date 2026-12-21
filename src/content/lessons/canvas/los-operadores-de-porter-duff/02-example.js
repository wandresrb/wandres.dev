// Goma de borrar con borde suave
ctx.globalCompositeOperation = 'destination-out';
ctx.beginPath();
ctx.arc(x, y, 24, 0, Math.PI * 2);
ctx.fill();
ctx.globalCompositeOperation = 'source-over';
