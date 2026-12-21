const impares = (n: number) =>
  Array.from({ length: n }, (_, i) => 2 * i + 1).reduce((a, b) => a + b, 0)

// Verde hasta cien mil. No demuestra nada: quedan infinitos casos.
[...Array(100_000).keys()].every(k => impares(k + 1) === (k + 1) ** 2)
