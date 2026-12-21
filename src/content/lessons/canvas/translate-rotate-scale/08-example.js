// A: trasladar y luego rotar
ctx.save();
ctx.translate(150, 100);
ctx.rotate(Math.PI / 4);
ctx.fillStyle = '#89b4fa';
ctx.fillRect(-30, -20, 60, 40);
ctx.restore();

// B: rotar y luego trasladar
ctx.save();
ctx.rotate(Math.PI / 4);
ctx.translate(150, 100);
ctx.fillStyle = '#f38ba8';
ctx.fillRect(-30, -20, 60, 40);
ctx.restore();
