ctx.beginPath();
ctx.moveTo(60, 20);
ctx.lineTo(110, 100);
ctx.lineTo(10, 100);
ctx.closePath();

ctx.fillStyle = '#89b4fa';
ctx.fill();              // rellena
ctx.strokeStyle = '#1e1e2e';
ctx.lineWidth = 4;
ctx.stroke();            // traza la MISMA ruta, sin reconstruirla
