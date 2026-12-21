// Linea de puntos redondos perfectos
ctx.lineCap = 'round';
ctx.lineWidth = 6;
ctx.setLineDash([0, 14]);    // guion de longitud cero + hueco
ctx.stroke();
