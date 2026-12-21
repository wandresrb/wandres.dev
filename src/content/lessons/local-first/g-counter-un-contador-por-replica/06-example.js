// El orden parcial del reticulo: a es menor o igual que b si lo es casilla a casilla
function menorOIgual(a, b) {
  return Object.keys(a).every((r) => a[r] <= (b[r] ?? 0));
}

function comparar(a, b) {
  const ab = menorOIgual(a, b);
  const ba = menorOIgual(b, a);
  if (ab && ba) return "iguales";
  if (ab) return "a precede a b";
  if (ba) return "b precede a a";
  return "concurrentes";
}
