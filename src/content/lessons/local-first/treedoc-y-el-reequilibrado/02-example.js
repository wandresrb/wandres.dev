// Un camino de Treedoc: bits de decision desde la raiz
const idIzquierdo = [0, 1];       // izquierda y luego derecha
const idDerecho   = [1];          // derecha desde la raiz

function comparar(a, b) {
  for (let i = 0; i < Math.min(a.length, b.length); i += 1) {
    if (a[i] !== b[i]) return a[i] - b[i];
  }
  if (a.length === b.length) return 0;
  // El mas largo continua descendiendo: su primer bit extra decide el lado
  return a.length > b.length ? (a[b.length] === 0 ? -1 : 1)
                             : (b[a.length] === 0 ? 1 : -1);
}
