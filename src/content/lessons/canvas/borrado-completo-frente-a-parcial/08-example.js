const HISTORIA = 40;

function actualizar(m, dt) {
  for (const p of m.puntos) {
    p.a += p.v * dt;
    p.rastro.push({ x: p.x, y: p.y });
    if (p.rastro.length > HISTORIA) p.rastro.shift();
  }
}

function dibujarRastro(ctx, p) {
  const n = p.rastro.length;
  ctx.lineCap = 'round';
  for (let i = 1; i < n; i++) {
    const t = i / n;                            // 0 el mas viejo, 1 el mas nuevo
    ctx.globalAlpha = t * t;                    // cuadratico: se apaga antes
    ctx.lineWidth = 1 + t * 3;
    ctx.strokeStyle = p.color;
    ctx.beginPath();
    ctx.moveTo(p.rastro[i - 1].x, p.rastro[i - 1].y);
    ctx.lineTo(p.rastro[i].x, p.rastro[i].y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}
