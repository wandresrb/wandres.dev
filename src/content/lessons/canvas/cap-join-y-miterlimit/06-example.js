ctx.lineCap = 'round';
ctx.lineWidth = 8;
ctx.beginPath();
for (const p of puntos) { ctx.moveTo(p.x, p.y); ctx.lineTo(p.x, p.y); }
ctx.stroke();   // un punto redondo por cada par moveTo/lineTo
