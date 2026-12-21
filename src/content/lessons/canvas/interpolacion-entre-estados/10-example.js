const TAU = Math.PI * 2;

function mezclarAngulo(a, b, t) {
  const d = ((b - a + Math.PI) % TAU + TAU) % TAU - Math.PI;   // el camino corto
  return a + d * t;
}
