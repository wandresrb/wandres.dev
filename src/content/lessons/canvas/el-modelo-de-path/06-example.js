// A: cerrar con closePath
ctx.beginPath();
ctx.moveTo(30, 30); ctx.lineTo(90, 30); ctx.lineTo(60, 85);
ctx.closePath();
ctx.lineWidth = 12; ctx.strokeStyle = '#a6e3a1';
ctx.stroke();

// B: "cerrar" volviendo al inicio con lineTo
ctx.beginPath();
ctx.moveTo(160, 30); ctx.lineTo(220, 30); ctx.lineTo(190, 85);
ctx.lineTo(160, 30);
ctx.stroke();
