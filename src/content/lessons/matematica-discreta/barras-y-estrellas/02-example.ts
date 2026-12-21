const soluciones = (n: number, k: number): number =>
  n === 1 ? 1 : [...Array(k + 1).keys()]
    .reduce((s, i) => s + soluciones(n - 1, k - i), 0)

soluciones(3, 4)    // 15
soluciones(10, 3)   // 220
