// El paso de la demostración, ejecutado: la llamada nunca baja a n - 1.
function factorizar(n: number): number[] {
  for (let d = 2; d * d <= n; d++) {
    if (n % d === 0) return [...factorizar(d), ...factorizar(n / d)]
  }
  return [n] // n es primo: el producto de un solo factor
}
