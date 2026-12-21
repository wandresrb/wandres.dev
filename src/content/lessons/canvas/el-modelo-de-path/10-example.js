/** Traza un poligono a partir de una lista de puntos. */
function poligono(ctx, puntos, cerrar = true) {
  if (puntos.length === 0) return;
  ctx.beginPath();
  ctx.moveTo(puntos[0].x, puntos[0].y);
  for (let i = 1; i < puntos.length; i++) {
    ctx.lineTo(puntos[i].x, puntos[i].y);
  }
  if (cerrar) ctx.closePath();
}

/** Poligono regular de n lados centrado en (cx, cy). */
function regular(ctx, cx, cy, radio, n, giro = -Math.PI / 2) {
  const puntos = Array.from({ length: n }, (_, i) => {
    const a = giro + (i * 2 * Math.PI) / n;
    return { x: cx + radio * Math.cos(a), y: cy + radio * Math.sin(a) };
  });
  poligono(ctx, puntos);
}

// Uso
regular(ctx, 120, 120, 80, 6);
ctx.fillStyle = '#cba6f7'; ctx.fill();
ctx.strokeStyle = '#11111b'; ctx.lineWidth = 3; ctx.stroke();
