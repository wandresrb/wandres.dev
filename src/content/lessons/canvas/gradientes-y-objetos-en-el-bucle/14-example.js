ctx.fillStyle = '#89b4fa';                 // una sola vez
for (const p of particulas) {
  ctx.globalAlpha = p.vida / p.vidaMaxima; // solo un numero
  ctx.fillRect(p.x, p.y, 3, 3);
}
ctx.globalAlpha = 1;
