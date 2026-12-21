const muestras = [];
function medir(dt) {
  muestras.push(dt);
  if (muestras.length < 120) return null;
  const media = muestras.reduce((a, b) => a + b, 0) / muestras.length;
  const peor = Math.max(...muestras);
  muestras.length = 0;
  return { fps: Math.round(1000 / media), peorMs: Math.round(peor) };
}
