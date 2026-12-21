// Textura de particula, creada UNA vez
const textura = document.createElement('canvas');
textura.width = textura.height = 64;
(() => {
  const c = textura.getContext('2d');
  const g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = g; c.fillRect(0, 0, 64, 64);
})();

// En el bucle: solo drawImage
ctx.globalCompositeOperation = 'lighter';
for (const p of particulas) {
  ctx.globalAlpha = p.vida;
  ctx.drawImage(textura, p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
}
ctx.globalAlpha = 1;
ctx.globalCompositeOperation = 'source-over';
