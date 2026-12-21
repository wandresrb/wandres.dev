function tablaDeCurva(fn) {
  const t = new Uint8ClampedArray(256);
  for (let v = 0; v < 256; v++) t[v] = fn(v);
  return t;
}

function aplicarTabla(ctx, x, y, w, h, tR, tG = tR, tB = tR) {
  const img = ctx.getImageData(x, y, w, h);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    d[i]     = tR[d[i]];
    d[i + 1] = tG[d[i + 1]];
    d[i + 2] = tB[d[i + 2]];
  }
  ctx.putImageData(img, x, y);
}

// Gamma
const gamma = g => tablaDeCurva(v => 255 * Math.pow(v / 255, 1 / g));
// Contraste en S: sube las luces, baja las sombras
const contrasteS = tablaDeCurva(v => {
  const t = v / 255;
  return 255 * (t * t * (3 - 2 * t));
});
// Virado sepia por canal
aplicarTabla(ctx, 0, 0, W, H,
  tablaDeCurva(v => v * 1.07 + 12),
  tablaDeCurva(v => v * 0.98),
  tablaDeCurva(v => v * 0.82 - 6));
