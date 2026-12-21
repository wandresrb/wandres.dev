// Mal: el gradiente esta en el origen, la forma esta lejos
const g = ctx.createLinearGradient(0, 0, 100, 0);
g.addColorStop(0, '#89b4fa'); g.addColorStop(1, '#f38ba8');
ctx.fillStyle = g;
ctx.fillRect(300, 20, 100, 60);      // sale rosa plano

// Bien: coordenadas del gradiente relativas a la forma
const g2 = ctx.createLinearGradient(300, 0, 400, 0);
g2.addColorStop(0, '#89b4fa'); g2.addColorStop(1, '#f38ba8');
ctx.fillStyle = g2;
ctx.fillRect(300, 20, 100, 60);      // degradado correcto
