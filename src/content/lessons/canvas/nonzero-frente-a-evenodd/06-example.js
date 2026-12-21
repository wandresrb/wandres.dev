function pentagrama(ctx, cx, cy, r) {
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i * 4 * Math.PI) / 5;   // saltar de 2 en 2
    const x = cx + r * Math.cos(a), y = cy + r * Math.sin(a);
    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  }
  ctx.closePath();
}

pentagrama(ctx, 100, 110, 80);
ctx.fillStyle = '#cba6f7'; ctx.fill();            // nonzero: estrella maciza

pentagrama(ctx, 300, 110, 80);
ctx.fillStyle = '#f38ba8'; ctx.fill('evenodd');   // evenodd: pentagono hueco
