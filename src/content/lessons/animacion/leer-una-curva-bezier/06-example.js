// Progreso maximo de una curva: cuanto se pasa del destino.
function sobrepaso(x1, y1, x2, y2, muestras = 1000) {
  const y = (t) => 3 * (1 - t) ** 2 * t * y1 + 3 * (1 - t) * t ** 2 * y2 + t ** 3;
  let max = 0;
  for (let i = 0; i <= muestras; i++) max = Math.max(max, y(i / muestras));
  return max;
}

console.log(sobrepaso(0.34, 1.56, 0.64, 1).toFixed(3));  // ~1.101
console.log(sobrepaso(0.34, 1.16, 0.64, 1).toFixed(3));  // ~1.021
