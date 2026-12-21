const g = ctx.createRadialGradient(90, 80, 5, 110, 110, 90);
g.addColorStop(0, '#f9e2af');
g.addColorStop(0.5, '#fab387');
g.addColorStop(1, '#11111b');
ctx.fillStyle = g;
ctx.beginPath();
ctx.arc(110, 110, 90, 0, Math.PI * 2);
ctx.fill();
