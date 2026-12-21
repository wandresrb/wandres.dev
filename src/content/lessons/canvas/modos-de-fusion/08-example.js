// Recolorear conservando el detalle de luz
ctx.drawImage(objeto, 0, 0);
ctx.globalCompositeOperation = 'color';
ctx.fillStyle = '#cba6f7';
ctx.fillRect(0, 0, ancho, alto);
ctx.globalCompositeOperation = 'source-over';
