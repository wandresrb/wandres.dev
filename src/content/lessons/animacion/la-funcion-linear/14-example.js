// Reparte los puntos segun la variacion de f, no uniformemente.
function aLinearAdaptativo(f, puntos = 20, decimales = 4) {
  const N = 400;
  // Longitud acumulada de la poligonal fina.
  const acum = [0];
  for (let i = 1; i <= N; i++) {
    const t0 = (i - 1) / N, t1 = i / N;
    const d = Math.hypot(t1 - t0, f(t1) - f(t0));
    acum.push(acum[i - 1] + d);
  }
  const total = acum[N];

  const salida = [];
  for (let k = 0; k < puntos; k++) {
    const objetivo = (total * k) / (puntos - 1);
    let i = acum.findIndex((v) => v >= objetivo);
    if (i < 0) i = N;
    const t = i / N;
    const y = k === 0 ? 0 : k === puntos - 1 ? 1 : Number(f(t).toFixed(decimales));
    const pos = Number((t * 100).toFixed(2));
    salida.push(k === 0 || k === puntos - 1 ? `${y}` : `${y} ${pos}%`);
  }
  return `linear(${salida.join(', ')})`;
}
