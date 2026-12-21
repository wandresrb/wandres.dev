// Pendiente de la recta en escala logaritmica: el exponente del coste.
function exponente(medidas) {
  const n = medidas.length;
  const lx = medidas.map(([x]) => Math.log(x));
  const ly = medidas.map(([, y]) => Math.log(y));
  const mx = lx.reduce((a, v) => a + v, 0) / n;
  const my = ly.reduce((a, v) => a + v, 0) / n;
  let num = 0, den = 0;
  for (let i = 0; i < n; i += 1) {
    num += (lx[i] - mx) * (ly[i] - my);
    den += (lx[i] - mx) ** 2;
  }
  return num / den;
}

console.log(exponente([[100, 100], [200, 200], [400, 400], [800, 800]]));   // 1
console.log(exponente([[100, 1e4], [200, 4e4], [400, 16e4], [800, 64e4]])); // 2
