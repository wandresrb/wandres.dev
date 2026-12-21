ctx.fillStyle = '#a6e3a1';
ctx.fill(ruta);
ctx.stroke(ruta);
ctx.fill(ruta, 'evenodd');
ctx.clip(ruta);
ctx.isPointInPath(ruta, x, y);
ctx.isPointInStroke(ruta, x, y);
