// Cubos de 100 ms hasta 10 s, mas un cubo de desbordamiento.
const ANCHO = 100;
const CUBOS = 100;
const histograma = new Uint32Array(CUBOS + 1);

function anadir(valorMs) {
  const i = Math.min(Math.floor(valorMs / ANCHO), CUBOS);
  histograma[i]++;
}

function percentil(p) {
  const total = histograma.reduce((a, b) => a + b, 0);
  if (total === 0) return null;
  const objetivo = total * (p / 100);
  let acumulado = 0;
  for (let i = 0; i < histograma.length; i++) {
    acumulado += histograma[i];
    if (acumulado >= objetivo) {
      return i === CUBOS ? Infinity : (i + 1) * ANCHO;   // limite superior del cubo
    }
  }
  return null;
}
