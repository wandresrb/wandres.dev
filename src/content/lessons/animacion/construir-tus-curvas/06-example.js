// Instante en que la curva alcanza un progreso dado, como fraccion
// de la duracion total. Resuelve x(t) = p por biseccion.
function instanteDeProgreso(x1, y1, x2, y2, objetivo = 0.8) {
  const bez = (a, b, t) =>
    3 * (1 - t) ** 2 * t * a + 3 * (1 - t) * t ** 2 * b + t ** 3;

  // Busca el parametro t donde y(t) = objetivo.
  let lo = 0, hi = 1, t = 0.5;
  for (let i = 0; i < 60; i++) {
    t = (lo + hi) / 2;
    if (bez(y1, y2, t) < objetivo) lo = t; else hi = t;
  }
  // Devuelve la coordenada temporal correspondiente a ese parametro.
  return bez(x1, x2, t);
}

const f = instanteDeProgreso(0.2, 0, 0, 1);
console.log('80% del recorrido a los', (f * 300).toFixed(0), 'ms de 300');
