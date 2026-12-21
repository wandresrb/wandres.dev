// Ruido sutil sobre un degradado para romper las bandas
const g = ctx.createLinearGradient(0, 0, 800, 0);
g.addColorStop(0, '#11111b');
g.addColorStop(1, '#585b70');
ctx.fillStyle = g;
ctx.fillRect(0, 0, 800, 200);

ctx.globalAlpha = 0.025;
for (let i = 0; i < 20000; i++) {
  ctx.fillStyle = Math.random() < 0.5 ? '#000' : '#fff';
  ctx.fillRect(Math.random() * 800 | 0, Math.random() * 200 | 0, 1, 1);
}
ctx.globalAlpha = 1;
