// Anillo: exterior en un sentido, interior en el contrario
ctx.beginPath();
ctx.arc(120, 120, 80, 0, Math.PI * 2, false);
ctx.arc(120, 120, 45, 0, Math.PI * 2, true);   // sentido inverso: agujero
ctx.fillStyle = '#94e2d5';
ctx.fill();
