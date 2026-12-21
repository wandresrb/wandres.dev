// Verificacion exhaustiva de una red de n posiciones con el principio 0-1.
function verificarRed(n, aplicarRed) {
  for (let m = 0; m < (1 << n); m++) {
    const a = Array.from({ length: n }, (_, i) => (m >> i) & 1);
    aplicarRed(a);
    for (let i = 1; i < n; i++) {
      if (a[i - 1] > a[i]) return { fallo: m, resultado: a };
    }
  }
  return null;   // la red es correcta para cualquier entrada
}
