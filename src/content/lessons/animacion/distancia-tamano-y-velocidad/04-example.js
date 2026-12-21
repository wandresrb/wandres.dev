const ESCALA = [100, 150, 250, 320, 400, 600];

function ajustarAEscala(ms) {
  return ESCALA.reduce((mejor, v) => (Math.abs(v - ms) < Math.abs(mejor - ms) ? v : mejor));
}

/**
 * Duracion perceptivamente coherente para un recorrido dado.
 * base y distanciaBase definen el punto de anclaje de la curva.
 */
export function duracionPorDistancia(distancia, { base = 250, distanciaBase = 200 } = {}) {
  const d = Math.max(Math.abs(distancia), 1);
  const cruda = base * Math.sqrt(d / distanciaBase);
  return ajustarAEscala(Math.min(cruda, 500));
}

/** Recorrido real entre dos cajas, en pixeles. */
export function recorrido(cajaA, cajaB) {
  const dx = cajaB.left - cajaA.left;
  const dy = cajaB.top - cajaA.top;
  return Math.hypot(dx, dy);
}
