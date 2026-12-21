// Un tipo es un enunciado; la función es su demostración.
function primero<T>(xs: readonly [T, ...T[]]): T {
  return xs[0]
}
