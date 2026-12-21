// Reflejar: la mejor opcion general para fotografia
function reflejar(v, max) {
  if (v < 0) return -v - 1;
  if (v >= max) return 2 * max - v - 1;
  return v;
}
